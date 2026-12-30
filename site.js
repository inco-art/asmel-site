import {renderCatalog} from './shop.mjs';
// Изменение от 10.12.2026: продлено движение фигур до 3,2 секунды | Для плавного перехода на внутренних страницах | Кто внес: Алина
// Изменение от 10.12.2026: добавлены сравнение дизайна и разделы V7 | Для согласования макетов | Кто внес: Алина
const main = document.querySelector('#main');
// Изменение от 10.12.2026: лента используется на главной и в блоге | Для единого текста публикаций | Кто внес: Алина
const home = main.innerHTML;
const updates = main.querySelector('.updates').cloneNode(true);
updates.querySelector('.updates-all').remove();
const sections = {
  projects: ['Проекты', 'Доступные приложения и проекты в разработке.'],
  blog: ['Блог и новости', 'Авторские публикации, исследования, фотографии и видео.', ['Публикации', 'Исследования', 'Фото и видео']],
  store: ['Витрина', 'Информационная витрина'],
  guide: ['Как уменьшить размер видео', 'Короткая инструкция для отправки видеозаписи.'],
  about: ['О проекте', 'ASG — ASmel Genesis. INCO объединяет четыре направления работы.', ['Intelligence — интеллект', 'Network — сеть', 'Creation — созидание', 'Optimization — оптимизация']],
  contacts: ['Контакты', 'Поддержка приложений и публикации проекта.'],
};
let frame;
function figure(canvas, key) {
  const box = canvas.getBoundingClientRect();
  const dpi = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(box.width * dpi);
  canvas.height = Math.round(box.height * dpi);
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height, scale = Math.min(w,h)*.42;
  const colors = ['#60d8f0', '#8db7ff'];
  const points = Array.from({length: 1750}, (_, i) => {
    const t = i*.117, a = i*2.399963, r = Math.sqrt((i%137)/137);
    const v = (i%35)/34;
    switch(key) {
      case 'projects': return [Math.sin(t)*(.68+.32*Math.cos(a)), v*1.65-.825, Math.cos(t)*(.68+.32*Math.cos(a))];
      case 'blog': return [Math.cos(t)*r, (v-.5)*.8 + .26*Math.sin(t*2), Math.sin(t)*r];
      case 'store': return [(.73+.24*Math.cos(a))*Math.cos(t), .24*Math.sin(a), (.73+.24*Math.cos(a))*Math.sin(t)];
      case 'about': return [Math.cos(t)*(.28+.7*v), Math.sin(t)*(.28+.7*v), (v-.5)*1.5];
      default: return [Math.cos(t)*r, Math.sin(t)*r, .48*Math.cos(r*6.28)];
    }
  });
  const durationMs = 3200;
  const start = performance.now();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(now){
    const progress = reduce ? 1 : Math.min(1, (now-start)/durationMs);
    const eased = progress * (2 - progress);
    const angle = .62 + (1-eased)*.45;
    ctx.clearRect(0,0,w,h);
    points.forEach(([x,y,z],i)=>{
      const depth = z*Math.cos(angle)-x*Math.sin(angle);
      const px = x*Math.cos(angle)+z*Math.sin(angle);
      const py = y*.89+depth*.45;
      ctx.globalAlpha = (.22+.63*(depth+1)/2)*(.45+.55*eased);
      ctx.fillStyle = colors[i%2];
      ctx.beginPath();
      ctx.arc(w/2+px*scale*(.78+.22*eased),h/2+py*scale*(.78+.22*eased),Math.max(.7,dpi*(1.15+.45*depth)),0,2*Math.PI);
      ctx.fill();
    });
    if(progress<1) frame=requestAnimationFrame(draw);
  }
  draw(start);
}
function render(){
  cancelAnimationFrame(frame);
  const hash = location.hash.slice(1);
  const key = Object.hasOwn(sections,hash)?hash:'home';
  document.querySelectorAll('header a[href]').forEach(a=>{
    if(a.getAttribute('href')==='#'+key && !a.classList.contains('brand')) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(key==='home'){main.innerHTML=home;return;}
  if(key==='store'){main.innerHTML=renderCatalog();return;}
  const [title, description, items] = sections[key];
  main.innerHTML=`<section class="inner"><div><h1>${title}</h1><p>${description}</p>${items?`<ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul>`:''}</div><canvas aria-hidden="true"></canvas></section>`;
  if(key==='blog') main.append(updates.cloneNode(true));
  if(key==='projects') main.insertAdjacentHTML('beforeend', `<section class="shop"><h2>Доступные приложения</h2><div class="shop-grid"><article class="shop-card"><p class="shop-tag">Выпущено · бесплатно · Android 0.4.6</p><h3>Мой табель</h3><p>Учёт смен, часов, заработка и выплат.</p><a class="shop-link" href="https://www.rustore.ru/catalog/app/ru.incohub.timesheet">Открыть в RuStore</a></article><article class="shop-card"><p class="shop-tag">Выпущено · бесплатно · Android 0.2.4</p><h3>INCO Compress</h3><p>Уменьшение размера видео. Результат зависит от файла и настроек.</p><a class="shop-link" href="https://www.rustore.ru/catalog/app/ru.incohub.videocompressor">Открыть в RuStore</a><a href="#guide">Инструкция</a></article></div><h2>В разработке</h2><div class="shop-grid"><article class="shop-card"><h3>Digital Studio</h3><p>Работа с дизайном, иконками и макетами.</p></article><article class="shop-card"><h3>INCO Analytics</h3><p>Сбор статистики цифровых продуктов с учётом приватности. Рабочий публичный выпуск ещё не подтверждён.</p></article><article class="shop-card"><h3>Экран в текст · Video Reader</h3><p>Инструменты работы с информацией и видео.</p></article><article class="shop-card"><h3>Key Reserve</h3><p>Локальное хранилище важных данных; релиз готовится.</p></article></div></section>`);
  if(key==='guide') main.insertAdjacentHTML('beforeend', `<section class="shop"><h2>Четыре шага</h2><article class="shop-card"><ol><li>Откройте INCO Compress и выберите видеозапись.</li><li>Выберите степень сжатия и разрешение с учётом задачи.</li><li>Запустите обработку. Сравните размер исходника и готового файла.</li><li>Проверьте изображение и звук. Если качество не подходит, выберите более щадящие настройки.</li></ol><p>Итог зависит от записи и выбранных параметров.</p><h3>Как выбрать настройки</h3><ul><li><strong>В мессенджер:</strong> начните с умеренного сжатия. Если размер всё ещё слишком велик для отправки, выберите более сильное сжатие или, если в выбранном режиме доступно, уменьшите разрешение.</li><li><strong>Для соцсетей:</strong> по возможности сохраните исходное разрешение. Проверьте читаемость мелкого текста, плавность движения и звук.</li><li><strong>Для архива:</strong> храните оригинал важных записей. Сжимайте копию и удаляйте исходник только по собственному решению после проверки и резервного копирования.</li></ul><p><strong>Как понять экономию:</strong> если исходник занимает 200 МБ, а получившаяся копия 40 МБ, размер уменьшился на 80%. Это пример расчёта, а не обещание результата. Меньший файл и исходное разрешение сами по себе не гарантируют прежнее качество.</p><a class="shop-link" href="https://www.rustore.ru/catalog/app/ru.incohub.videocompressor">Открыть в RuStore</a></article></section>`);
  if(key==='contacts') main.insertAdjacentHTML('beforeend', `<section class="shop"><h2>Публичные каналы</h2><div class="shop-grid"><article class="shop-card"><h3>Поддержка приложений</h3><p>Электронная почта, указанная в официальных карточках RuStore.</p><a class="shop-link" href="mailto:incohab75@gmail.com">incohab75@gmail.com</a></article><article class="shop-card"><h3>Наши публикации</h3><p>Новости и материалы INCO.</p><a class="shop-link" href="https://dzen.ru/id/6985e8736597552f8ac927c5" target="_blank" rel="noopener noreferrer">Дзен</a></article></div><p>Коммерческие реквизиты и канал заказа будут размещены отдельно после согласования.</p></section>`);
  figure(main.querySelector('canvas'),key);
}
// Preserve the destination announcement after SPA navigation without stealing initial focus.
const homeTitle = document.title;
function announceRoute(moveFocus = false) {
  const heading = main.querySelector('h1');
  if (!heading) return;
  const key = location.hash.slice(1);
  const title = heading.textContent.trim();
  document.title = Object.hasOwn(sections, key)
    ? (title.endsWith('ASG INCO') ? title : title + ' | ASG INCO')
    : homeTitle;
  if (moveFocus) {
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
}
addEventListener('hashchange',()=>{render();scrollTo(0,0);announceRoute(true);});
addEventListener('resize',()=>{const canvas=main.querySelector('canvas');if(canvas){cancelAnimationFrame(frame);figure(canvas,location.hash.slice(1));}});
render();
announceRoute();
