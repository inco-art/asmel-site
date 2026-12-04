"""Reproduce a lost acknowledgement with local HTTP and temporary SQLite."""
import http.client
import json
import sqlite3
import tempfile
import threading
import unittest
from contextlib import closing, contextmanager
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path


@contextmanager
def receiver(db, dedup, *, lose_ack=False):
    with closing(sqlite3.connect(db)) as conn, conn:
        conn.execute("CREATE TABLE IF NOT EXISTS events(id TEXT NOT NULL)")
        if dedup:
            conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS event_id ON events(id)")

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def do_POST(self):
            event = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            with closing(sqlite3.connect(db)) as conn, conn:
                query = (
                    "INSERT INTO events VALUES (?) ON CONFLICT(id) DO NOTHING"
                    if dedup else "INSERT INTO events VALUES (?)"
                )
                conn.execute(query, (event["id"],))
            if lose_ack:
                # The commit completed; end the connection before sending a response.
                return
            self.send_response(204)
            self.end_headers()

    with HTTPServer(("127.0.0.1", 0), Handler) as server:
        worker = threading.Thread(target=server.serve_forever)
        worker.start()
        try:
            yield server.server_port
        finally:
            server.shutdown()
            worker.join()


def queue(db, *ids):
    with closing(sqlite3.connect(db)) as conn, conn:
        conn.execute("CREATE TABLE IF NOT EXISTS pending(id TEXT PRIMARY KEY NOT NULL)")
        conn.executemany("INSERT INTO pending VALUES (?)", [(i,) for i in ids])


def flush(db, port):
    # A new connection reloads the durable queue on every invocation.
    with closing(sqlite3.connect(db)) as conn:
        for (event_id,) in conn.execute("SELECT id FROM pending ORDER BY id").fetchall():
            with closing(http.client.HTTPConnection("127.0.0.1", port, timeout=2)) as client:
                try:
                    client.request("POST", "/event", json.dumps({"id": event_id}),
                                 {"Content-Type": "application/json"})
                    if client.getresponse().status != 204:
                        continue
                except (OSError, http.client.HTTPException):
                    continue
            with conn:
                conn.execute("DELETE FROM pending WHERE id = ?", (event_id,))


def count(db, table):
    with closing(sqlite3.connect(db)) as conn:
        sql = {"events": "SELECT COUNT(*) FROM events", "pending": "SELECT COUNT(*) FROM pending"}
        return conn.execute(sql[table]).fetchone()[0]


class RetryDemo(unittest.TestCase):
    def scenario(self, dedup, expected):
        with tempfile.TemporaryDirectory() as tmp:
            outbox, events = Path(tmp) / "outbox.db", Path(tmp) / "events.db"
            queue(outbox, "event-001")
            with receiver(events, dedup, lose_ack=True) as port:
                flush(outbox, port)
            self.assertEqual((count(outbox, "pending"), count(events, "events")), (1, 1))
            # Start a new receiver on the same durable database; retry the same ID.
            with receiver(events, dedup) as port:
                flush(outbox, port)
            self.assertEqual((count(outbox, "pending"), count(events, "events")), (0, expected))

    def test_naive_receiver_overcounts(self):
        self.scenario(False, 2)

    def test_dedup_receiver_counts_once(self):
        self.scenario(True, 1)

    def test_distinct_events_are_both_counted(self):
        with tempfile.TemporaryDirectory() as tmp:
            outbox, events = Path(tmp) / "outbox.db", Path(tmp) / "events.db"
            queue(outbox, "event-001", "event-002")
            with receiver(events, True) as port:
                flush(outbox, port)
            self.assertEqual((count(outbox, "pending"), count(events, "events")), (0, 2))


if __name__ == "__main__":
    unittest.main(verbosity=2)
