// V7 SERVICE CATALOG — local draft, no payment or submission.
export const apps = [
 {name:'Мой табель',version:'0.4.6',description:'Приложение для ведения рабочего табеля.',url:'https://www.rustore.ru/catalog/app/ru.incohub.timesheet'},
 {name:'INCO Compress',version:'0.2.4',description:'Приложение для сжатия видео.',url:'https://www.rustore.ru/catalog/app/ru.incohub.videocompressor'}
];
export const services = [
 {id:'brief-check',name:'Проверка технического задания',price:1000,days:2,scope:'Не более 3 страниц и 8000 знаков',deliver:'Список противоречий, пропусков и уточнений; проверка критериев приёмки.',exclude:'Разработка сайта, написание полного нового ТЗ и консультации сверх объёма.'},
 {id:'one-page',name:'Сайт-визитка',price:4900,days:4,scope:'До 5 смысловых блоков',deliver:'Адаптивная одностраничная витрина, согласованные тексты и графика заказчика, исходные файлы; один согласованный цикл правок.',exclude:'Домен, хостинг, платёжная система, сложный backend, покупные материалы и дополнительные циклы правок.'},
 {id:'info-site',name:'Информационный сайт',price:8900,days:7,scope:'До 3 страниц, не более 12 смысловых блоков суммарно',deliver:'Адаптивные страницы, навигация, готовые исходные файлы; один согласованный цикл правок.',exclude:'Домен, хостинг, интернет-магазин, личные кабинеты, платный контент и дополнительные циклы правок.'},
 {id:'mini-program',name:'Локальная мини-программа',price:2500,days:3,scope:'Одна локальная задача на Python по согласованному ТЗ с CSV, JSON или TXT: до 3 файлов по 1 МиБ каждый',deliver:'Локальная утилита на Python с инструкцией и проверкой согласованного сценария; один согласованный цикл правок.',exclude:'Графический интерфейс, персональные данные, сервер, сложные интеграции, подписки, публикация в магазине, платные лицензии и дополнительные правки.'},
 {id:'site-audit',name:'Разбор сайта',price:1500,days:2,scope:'Один сайт, до 3 публичных страниц',deliver:'PDF со списком замечаний по структуре, читаемости, мобильной версии и понятности действий.',exclude:'Внедрение изменений, доступ к закрытым разделам, полноценный SEO- или security-аудит, тестирование безопасности и гарантия повышения продаж.'}
];
export const skills = [
 {name:'Бриф → границы проекта',price:590,description:'Текстовый набор для уточнения требований, изменений и открытых вопросов при работе с ИИ.'},
 {name:'Карточка товара без выдумок',price:490,description:'Текстовый набор для сверки фактов и противоречий в описании товара.'}
];
const money = v => new Intl.NumberFormat('ru-RU').format(v)+' ₽';
export function summary(id){
 const s=services.find(x=>x.id===id);
 if(!s)return null;
 return {name:s.name,price:money(s.price),days:s.days,scope:s.scope,deliver:s.deliver,exclude:s.exclude};
}
export function renderCatalog(){
 return `<section class="shop" aria-labelledby="shop-title">
 <div class="shop-intro"><p class="eyebrow">Продукты · Услуги</p><h1 id="shop-title">Витрина ASG INCO</h1><p class="shop-warning" role="note">Предварительная витрина. Цены утверждены. Заказ и оплата пока не принимаются.</p><p>Бесплатные приложения доступны в RuStore. Услуги и цифровые наборы готовятся к открытию продаж.</p></div>
 <h2>Бесплатные приложения</h2><div class="shop-grid">${apps.map(a=>`<article class="shop-card"><p class="shop-tag">RuStore · версия ${a.version}</p><h3>${a.name}</h3><p>${a.description}</p><strong class="shop-price">Бесплатно</strong><a class="shop-link" href="${a.url}" target="_blank" rel="noopener noreferrer">Открыть в RuStore</a></article>`).join('')}</div>
 <h2>Услуги</h2><p>Предложенные объём, результат и ориентировочные сроки ниже приведены для ознакомления. Условия и сроки подлежат отдельному согласованию. Заказывать и оплачивать услуги на этой странице нельзя.</p><div class="shop-grid">${services.map(s=>`<article class="shop-card"><p class="shop-tag">Предварительный ориентир · ${s.days} раб. дн.</p><h3>${s.name}</h3><strong class="shop-price">${money(s.price)}</strong><p><b>Объём:</b> ${s.scope}</p><p><b>Результат:</b> ${s.deliver}</p><p><b>Не входит:</b> ${s.exclude}</p><p class="shop-tag">Предложение · заказы пока закрыты</p></article>`).join('')}</div>
 <h2>Текстовые навыки</h2><p>На проверке. Пока нельзя купить или скачать.</p><div class="shop-grid">${skills.map(s=>`<article class="shop-card"><p class="shop-tag">Проверяется · недоступно</p><h3>${s.name}</h3><p>${s.description} Это не самостоятельная программа и не подписка на модель.</p><p>Цена: ${money(s.price)}. Продажи пока закрыты.</p></article>`).join('')}</div></section>`;
}
