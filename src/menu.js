import { spikes } from './spikes.js';
import { PARTNERS, partnerId } from './partners.js';
import { pedalPower } from './tuning.js';
import { STANDARD_CONTROLS } from './pad-layout.js';
import { partsGrid } from './workbench.js';
import { cloudField } from './cloud-ui.js';
import { shopForm, startingPrice } from './shop.js';
import { avatar, avatarField } from './avatars.js';
import { QUALITIES, SIZES, DETAIL, FRAME_LIMITS } from './graphics.js';
import { icon, iconButton as btn, credits, stars } from './icons.js';
import { bodyShop, repairSummary } from './body-shop.js';
import { countryOptions } from './countries.js';
import { mapSVG, distance } from './map.js';
import { number, formatTime } from './math.js';
import { current, stylePrice } from './profile.js';
import { CARS, PARTS, STYLES, PAINT, vehicleSpec } from './specs.js';
import { PLAZA_SIZE } from './plaza.js';
import { COURSES, COURSE_BY_ID } from './tracks.js';
import { PAIR_ROUTES } from './pair-routes.js';
import { LIGHTS, LIGHT_ICONS, LAPS, themeFor } from './rules.js';

const action = (id, text, ic = 'go', cls = 'primary') =>
  `<button class="${cls} skew" data-action="${id}"><span>${text}</span>${ic ? icon(ic) : ''}</button>`;
const sound = (p) =>
  btn(p.settings.sound ? 'sound' : 'mute', 'audio', p.settings.sound ? 'Выключить звук' : 'Включить звук');
const full = () => btn(document.fullscreenElement ? 'shrink' : 'fullscreen', 'fullscreen', 'На весь экран');
const vehicleSelector = (p) => {
  const c = vehicleSpec({...current(p),tune:p.tuning[p.model]});
  return `<div class="modelPicker">${btn('prev', 'prev-car', 'Предыдущая машина')}
    <button class="modelName" data-action="garage" aria-label="Открыть гараж">
      <strong>ВАЗ-${c.id}</strong><span>${c.motor} л <i></i> ${c.hp} л.с. <i></i> RWD</span>
    </button>${btn('next', 'next-car', 'Следующая машина')}
  </div>`;
};
const mileagePrize = () => `${spikes('1 000')} Шипов`;
export function mileageBadge(data) {
  const label = data?.won ? 'Твоя победа' : data?.done ? 'Приз разыгран' : 'Первому за 10 000 км';
  return `<span>${label}</span><b>${mileagePrize()}</b>${icon('next')}`;
}
export function mileageRules({ data, linked, error }) {
  const fmt = m => m < 1000 ? m + ' м' : (m / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 3 }) + ' км';
  const meter = (title, m) => `<div class="kmLine"><span>${title}</span><b>${fmt(m)}</b>
    <progress max="10000000" value="${m}" aria-label="${title}"></progress></div>`;
  const info = data?.won ? 'Ты первым проехал 10 000 км! Приз на счёте.' :
    data?.done ? 'Финиш! Победитель получил приз.' : 'Кто первым проедет 10 000 км, получит весь приз.';
  return panel('Марафон Балтыма', `
    <div class="kmPrize">${icon('trophy')}<strong>${mileagePrize()}</strong><span>${info}</span></div>
    <div class="kmProgress" role="status">
      ${data && linked ? meter('Твой пробег',data.metres) : ''}
      ${data ? meter('Лидер',data.leader) : ''}
      ${error || (!data ? 'Проверяем пробег…' : '')}
    </div>
    ${data?.done ? '' : `<p>Все начинают с нуля. ${linked ? '' : 'Войди в профиль перед стартом. '}Катай в соло, в паре, на свободном льду или в зачёте Кубка. Тренировки, показы и повторы не считаются.</p>
    <p>Нужен интернет. Сервер считает пробег с момента подключения к заезду и автоматически начисляет приз первому на финише.</p>`}
    ${!linked && !data?.done ? action('profile','Войти в профиль') :
      error ? action('mileage','Обновить') : ''}
    `, 'kmRules');
}
export function home(p, race) {
  const t = COURSE_BY_ID[p.track];
  return `<section class="home safe">
    <header class="mainTop">
      <button class="profile" data-action="profile">${avatar(p.avatar)}<span>${p.name}</span>${icon('edit')}</button>
      <div class="tools">${credits(p.credits)}${btn('trophy', 'stats', 'Статистика')}${btn('music', 'music', 'Яндекс Музыка')}${sound(p)}${btn('settings', 'settings', 'Настройки')}${full()}</div>
    </header>
    <div class="menuLeft">
      <div class="brand">
        <div class="eyebrow">${icon('snow')}<b>ЗИМНЯЯ СЕРИЯ</b><i></i>УРАЛ</div>
        <h1><span>БАЛТЫМ</span><span>ДРИФТ<em><i></i><i></i><i></i></em></span></h1>
      </div>
      <div class="homeButtons">
        <button class="selectRoute skew" data-action="tracks" aria-label="Выбрать трассу и режим">
          ${mapSVG(t, 128, 100)}<span><b>${t.name}</b><small>${p.mode === 'pair' ? (p.lead ? 'Ведущий' : 'В паре') : 'Соло'} · ${t.sprint ? 'Спринт' : icon('flag') + (p.lapLimit || '∞')} · ${LIGHTS[themeFor(t, p.daylight)]}</small></span>${icon('next')}
        </button>
        ${action('start', 'На старт')}
        <div class="actions">
          <button class="secondary skew" data-action="garage">${icon('garage')}<span>Гараж</span></button>
          <button class="secondary skew" data-action="online">${icon('users')}<span>Онлайн</span></button>
        </div>
        <div class="homeEvents">
          <button class="skew meetEntry" data-action="meet" aria-label="Встреча на льду · до ${PLAZA_SIZE} машин">${icon('chat')}<span>Встреча<span class="meetLong"> на льду</span></span></button>
          <button class="skew cupEntry" data-action="cup" aria-label="Кубок Балтыма · квалификация и парные заезды">${icon('trophy')}<span>Кубок</span></button>
          <button class="skew schoolEntry" data-action="school" aria-label="Школа дрифта · 6 упражнений">${icon('steer')}<span>Школа</span></button>
        </div>
      </div>
    </div>
    <button class="kmBadge" data-action="mileage">${mileageBadge(race)}</button>
    <div class="homeCar">${vehicleSelector(p)}</div>
    <div class="how">
      <button class="homeDaily" data-action="daily" aria-label="Задания дня и зачёт недели">${icon('flag')}<span>Задания</span></button>
      <button data-action="how" aria-label="Как играть">${icon('help')}<span>Как играть</span></button>
      <button data-action="shop" aria-label="Магазин деталей">${icon('shop')}<span>Магазин</span></button>
      <button data-action="clips" aria-label="Записи заездов">${icon('film')}<span>Записи</span></button>
    </div>
  </section>`;
}
const panel = (title, content, cls = '', close = 'close', accessory = '') => `
  <div class="shade" data-backdrop="${close}"><section class="window ${cls}" role="dialog" aria-label="${title}" aria-modal="true">
    <header><h2>${title}</h2>${close ? btn('close', close, 'Закрыть') : accessory}</header>${content}
  </section></div>`;
const tabs = (id, labels, sel) =>
  `<div class="tabs">${labels.map((s, i) => `<button data-action="${id}" data-value="${i}" class="${i === sel ? 'active' : ''}" aria-pressed="${i === sel}">${s}</button>`).join('')}</div>`;

export const storefront = () => panel('Своя Жига по фото', shopForm(), 'shopWindow');

function partnerChip(p) {
  const o = PARTNERS[partnerId(p.partner)];
  return `<button class="chooseRival" data-action="partners" aria-label="Выбрать бота · ${o.name} · ${o.rank}">${icon('users')}<span><b>Бот · ${o.name}</b><small>${o.rank}</small></span>${icon('edit')}</button>`;
}
export function partners(p) {
  const list = PARTNERS.map((r, i) => {
    const tone = '#' + PAINT[r.paint][1].toString(16).padStart(6, '0');
    return `<button class="rivalCard" data-action="partner" data-value="${i}" aria-pressed="${p.partner === i}">
      <i style="--rival:${tone}">${r.number}</i><span><b>${r.name}</b><em>${r.rank}</em><small>${p.lead ? r.chase : r.drive}</small></span>
      ${icon(p.partner === i ? 'tick' : 'next')}
   </button>`;
  }).join('');
  return panel(
    'Напарник',
    `<p class="helpText">${p.lead ? 'Ты лидируешь. Напарник повторяет твою линию.' : 'Ты в погоне. Подбирай темп по машине впереди.'}</p>
 <div class="rivalCards">${list}</div>`,
    'partnerWindow'
  );
}
export function routes(p, network = false) {
  const chosen = COURSE_BY_ID[p.track];
  return panel(
    'Трассы',
    `
    <div class="modeLine">${network ? '' : tabs('mode', [icon('player') + ' Соло', icon('users') + ' В паре'], p.mode === 'pair' ? 1 : 0)}
    ${!network && p.mode === 'pair' ? '<div class="pairRoles">' + tabs('role', ['Я догоняю', 'Я веду'], p.lead ? 1 : 0) + '<span>Рядом до ×8</span></div>' : '<p class="helpText">' + (network ? 'Выбери трассу для комнаты.' : chosen.tip) + '</p>'}</div>
    <div class="routeList">${COURSES.map((t) => {
      const rec = p.records[t.id];
      return `<button data-action="route" class="routeItem ${p.track === t.id ? 'chosen' : ''}" data-value="${t.id}">${mapSVG(t)}
        <span class="routeInfo"><b>${t.name}</b><small>${distance(t)} · ${t.grade}</small></span>
        <span class="best">${stars(rec?.stars || 0)}<small>${rec ? number(rec.score) + ' очк.' : '—'}</small></span>
        ${icon(p.track === t.id ? 'tick' : 'next')}
      </button>`;
    }).join('')}</div>
    ${!network && p.mode === 'pair' ? `<section class="reversePair">
      <div><b>Реверс</b><small>Заезд с ботом вне рейтинга</small></div>
      ${PAIR_ROUTES.map(t => `<button data-action="pair-reverse" data-value="${t.id}" aria-label="На старт · ${t.name}">${mapSVG(t)}<span>${t.name.split(' · ')[0]}<small>${distance(t)} · На старт</small></span>${icon('next')}</button>`).join('')}
    </section>` : ''}
    ${network ? '' : `<button data-action="meet" class="meetLink">${icon('chat')}Большой лёд · площадка до ${PLAZA_SIZE} машин ${icon('next')}</button>`}
    <div class="raceRules">
      ${chosen.sprint ? `<div class="sprintLine"><b>Спринт</b><span>Старт</span>${icon('next')}<span>Финиш</span></div>` :
      `<div class="lapChoice" role="group" aria-label="Круги"><span>Круги</span>${tabs(
        'laps',
        LAPS.map((n) => n || '<span aria-label="Без лимита">∞</span>'),
        LAPS.indexOf(p.lapLimit)
      )}</div>`}
      <div class="skyChoice" role="group" aria-label="Время суток">${tabs(
        'daylight',
        LIGHTS.map((name, i) => icon(LIGHT_ICONS[i]) + name),
        themeFor(chosen, p.daylight)
      )}</div>
    </div>
    <div class="goals" aria-label="Цели за ${chosen.sprint ? 'спринт' : 'круг'}">${chosen.goals.map((goal, i) => '<span>' + stars(i + 1) + number(goal) + '</span>').join('')}</div>
    <div class="inlineEnd">
      ${!network && p.mode === 'pair' ? partnerChip(p) : `<span class="routeRecord">${icon('timer')} ${p.records[p.track] ? formatTime(p.records[p.track].time) : 'Рекорд —'} </span>`}
      ${network ? action('online', 'В комнату') : action('start', 'На старт')}
    </div>
  `,
    'tracks'
  );
}
const stage = (n) =>
  '<span class="stage">' +
  [1, 2, 3].map((i) => '<i class="' + (n >= i ? 'full' : '') + '"></i>').join('') +
  '</span>';
const partValue = (p, index, c) =>
  p.key === 'engine' ? CARS[c.model].hp + p.levels[index] + p.unit : p.levels[index] + (p.unit || '');
function mechanical(p) {
  const cfg = current(p), tune = p.tuning[p.model], s = p.settings;
  const curve = Array.from({length: 21}, (_,i) =>
    `${i * 3},${(25 - 22 * pedalPower(i / 20, tune.pedal)).toFixed(2)}`
  ).join(' ');
  return `<div class="benchTools">
    <button data-action="setup" class="benchTune">
      ${icon('tune')}<span><b>Тонкая настройка</b><small>Возврат ${tune.trail}% · Отклик газа ${tune.pedal}%</small></span>
      <svg class="gasCurve" viewBox="-1 0 62 28" aria-hidden="true">
        <path d="M0 3 V25 H60 M0 14 H60 M30 3 V25" stroke="currentColor" opacity=".23" fill="none"/>
        <polyline points="${curve}" pathLength="1" stroke="currentColor" stroke-width="2.5" fill="none"/>
      </svg>
    </button>
    <button data-action="winter">${icon('snow')}<span><b>Зимний корч</b><small>Сборки и детали</small></span></button>
    <button data-action="handbrake">${icon('hand')}<span><b>Ручник</b>
      <small>${s.handStrength ? s.handStrength+'%' : 'Выкл.'} · ${s.handClutch ? 'Автовыжим' : 'Отдельно'}</small></span></button>
    </div>
    <div class="benchHardware">${PARTS.map((part) => {
      const lv = cfg[part.key];
      return `<div class="part freePart">
      ${icon(part.icon)}
      <div class="desc"><b>${part.title} ${stage(lv)}</b><span>${partValue(part, lv, cfg)}</span></div>
      <div class="stepButtons"><button data-action="downgrade" data-value="${part.key}" aria-label="${part.title}, назад">${icon('prev')}</button>
      <button data-action="upgrade" data-value="${part.key}" aria-label="${part.title}, дальше">${icon('next')}</button></div></div>`;
    }).join('')}</div>`;
}
function garageCabin(s) {
  return `<div class="cabSetup">
    <div class="glowSelect"><b>Подсветка приборов</b>${tabs('cab-tint', ['Янтарь', 'Лёд', 'Мята'], s.tint)}</div>
    <div><b>Посадка за рулём</b>${tabs('cab-seat', ['Ближе', 'Стандарт', 'Дальше'], s.seat)}</div>
    <button class="cabAuto" data-action="cab-wipers" aria-pressed="${s.wipers}">${icon('wiper')}Автодворники<i></i></button>
    <button class="goParts" data-action="cab-parts">${icon('shop')}<span>Детали салона</span><b>Примерить</b>${icon('next')}</button>
    </div>`;
}
function visuals(p, preview) {
  const cfg = current(p);
  return `<div class="bodyOptions"><button class="goParts" data-action="parts">${icon('shop')}<span>Магазин</span>${icon('next')}</button><button class="goParts" data-action="extra-kit">${icon('tune')}<span>Разборка</span>${icon('next')}</button></div><div class="paints">
    <div class="paintLabel"><b>Кузов</b><span>${PAINT[cfg.paint][0]}</span>
      <label>№ <input id="number" type="text" inputmode="numeric" maxlength="2" value="${cfg.number}" aria-label="Номер машины"></label>
    </div>
    <div class="swatches">${PAINT.map(([label, color], i) => `<button data-action="paint" data-value="${i}" aria-label="${label}" aria-pressed="${cfg.paint === i}" style="--paint:#${color.toString(16).padStart(6, '0')}">${cfg.paint === i ? icon('tick') : ''}</button>`).join('')}</div>
  </div>
  ${STYLES.slice(0,4).map((part) => {
    const key = part.key,
      v = preview?.key === key ? preview.value : cfg[key],
      price = stylePrice(p, key, v);
    return `<div class="styleLine">
       <b>${part.title}</b>
       ${price ? `<button data-action="apply-style" class="purchase">${spikes(price)}</button>` : ''}
       <div class="selectPart">
        <button data-action="style-previous" data-value="${key}" aria-label="${part.title} назад">${icon('prev')}</button>
        <span>${part.levels[v]}</span>
        <button data-action="style-next" data-value="${key}" aria-label="${part.title} дальше">${icon('next')}</button>
       </div></div>`;
  }).join('')}
  <button class="shopBanner" data-action="shop">${icon('shop')} <span>Своя Жига по фото</span><b>от ${startingPrice}</b>${icon('next')}</button>`;
}
export function garage(p, style, preview, selected) {
  const c = vehicleSpec(current(p));
  const fix = style === 'repair', inside = style === 'inside';
  const tab = fix ? 2 : inside ? 3 : style ? 1 : 0;
  const modes = [[0,'Техника'],[1,'Стиль'],[3,'Салон'],[2,'Ремонт'+(p.dents[p.model] ? ' <i class="dentDot"></i>' : '')]];
  return `<section class="garage safe ${inside ? 'inWorkshop' : ''}">
    <div class="garageTop"><button data-action="home" class="backBtn">${icon('back')} Меню</button><button class="backBtn inspectBtn" data-action="inspect" aria-label="Осмотр">${icon('orbit')}<span>Осмотр</span></button>${credits(p.credits)}</div>
    ${inside ? '<div class="insideStage" aria-hidden="true"></div>' : ''}
    <div class="garageCar">${vehicleSelector(p)}${inside ? '' : '<span class="subtle">'+icon('orbit')+' Потяни, чтобы осмотреть</span>'}</div>
    <div class="garagePanel">
      <div class="garageHeader"><h2>Гараж</h2><span>${c.mass} кг · ${c.lock}°</span></div>
      <div class="tabs garageTabs" role="group" aria-label="Раздел гаража">${modes.map(([id,label])=>
        `<button data-action="category" data-value="${id}" class="${id === tab ? 'active' : ''}" aria-pressed="${id === tab}">${label}</button>`).join('')}</div>
      <div class="garageParts" data-tab="${tab}">${style==='extra'?partsGrid(current(p)):fix ? bodyShop(p, selected) : inside ? garageCabin(p.settings) : style ? visuals(p, preview) : mechanical(p)}</div>
      <p class="garageFoot" ${fix ? 'hidden' : ''}>${inside ? 'Посадка и подсветка видны в камере из салона.' : preview ? 'Примерка. Нажми на цену для покупки.' : style ? 'Шипы меняют только внешний вид.' : 'Техника за очки · одна покупка на все машины'}</p>
      ${inside ? action('cab-start', 'Сесть за руль', 'steer') : action('start', 'На старт')}
    </div>
  </section>`;
}

export function help(assist = 2) {
  return panel(
    'Как играть',
    `
  <div class="manual">
    <div>${icon('steer')}<p><b>Руль и педали</b>На 40–55 км/ч добавь газ и поверни. На плавной педали середина даёт 50%, верх — 100%. Веди палец вниз для сброса. На клавиатуре W даёт полный газ, цифры 1–9 дают от 10 до 90%.</p></div>
    <div>${icon('hand')}<p><b>Режим «Сам»</b>С началом заноса поверни руль в сторону скольжения задней оси. Пробуй держать газ около 60%. Добавляй тягу для увеличения угла или приотпусти педаль, чтобы выровняться. Резкий сброс меняет баланс.</p></div>
    <div>${icon('hand')}<p><b>Ручник</b>Зажми кнопку или пробел. В плавном режиме веди палец вниз, чтобы ослабить ручник. С автовыжимом веди вбок для перегазовки. Усилие и перегазовку меняй в «Гараж → Техника → Ручник».</p></div>
    <div>${icon('engine')}<p><b>КПП и сцепление</b>Включаются отдельно в «Педали и КПП». На механике меняй передачи кнопками «−» и «+» или Q и E. Задняя идёт после нейтрали. Для срыва колёс выжми сцепление (X), добавь газ и отпусти сцепление.</p></div>
    <div>${icon('tune')}<p><b>Техника за очки</b>В «Зимнем корче» примеряй сборки бесплатно. Плати только за новые детали. Они доступны всем твоим машинам. «Запомнить» сохраняет конфиг для выбранной модели. Ремонт тоже оплачивается очками.</p></div>
    <div>${icon('shop')}<p><b>Внешний вид за Шипы</b>В магазине выбирай диски, обвесы, петли и отделку салона. Шипы можно купить или выиграть. Оформление ручника и кулисы не меняет отклик.</p></div>
    <div>${icon('trophy')}<p><b>Очки</b>Нужны от 22 км/ч и угол от 12°. Подержи занос, свяжи дуги чистой перекладкой и подведи корму к жёлтым вешкам. Разворот сжигает серию. Круги на одном месте перестают приносить очки.</p></div>
    <div>${icon('users')}<p><b>Парный дрифт</b>Скользите в одну сторону с зазором до 1,75 м. Через 4 с зазор до 75 см даёт ×8. Лёгкое касание и быстрая перекладка сохраняют серию.</p></div>
    <div>${icon('flag')}<p><b>Свободный заезд</b>Для кольцевой трассы выбери ∞. На «Ледовом перевале» один спринт от старта до финиша. Награды сохраняются каждый круг. В паузе можно завершить заезд и забрать очки текущего круга.</p></div>
    <div>${icon('chat')}<p><b>Встреча на льду</b>До 20 машин на одной площадке. Нажми на карту или L, чтобы найти друга. Чат открывается кнопкой T, микрофон включается на V. R вернёт машину на стоянку. O открывает обзор.</p></div>
    <div>${icon('gamepad')}<p><b>Геймпад</b>Подключи его к устройству и нажми любую кнопку. Левый стик — руль, RT и LT — педали, A — ручник, LB — сцепление. В ручной КПП передачи меняются крестовиной ↑ и ↓. В настройках можно назначить свои кнопки.</p></div>
    <div>${icon('wiper')}<p><b>Вид из салона</b>Выбери его кнопкой камеры или в настройках. Веди пальцем по стеклу, чтобы осмотреться. Клавиши [ и ] поворачивают голову. Кнопка щёток, B или RB — взмах дворников.</p></div>
    <div>${icon('film')}<p><b>Запись заезда</b>Нажми красный круг или K для старта и остановки. Видео можно скачать в разделе «Записи».</p></div>
    <div>${icon('mic')}<p><b>Голос в комнате</b>Нажми микрофон или V, разреши доступ. Нажми повторно для отключения. После сворачивания игры включи заново.</p></div>
    <div>${icon('reset')}<p><b>Если застрял</b>На автомате держи тормоз до включения заднего хода. На механике остановись, выбери R и нажми газ. Кнопка возврата вернёт тебя на трассу. Возврат прибавляет 2 секунды.</p></div>
  </div>
  <p class="keysText">WASD или стрелки · Пробел — ручник · C — камера · R — возврат · Esc — пауза · F — полный экран</p>
  ${action('practice', assist === 0 ? 'Поймать занос газом' : 'Попробовать перекладку', 'play')}`,
    'help'
  );
}
export function profile(p, policy, first = false, code = '', analysis = false) {
  const field = first && p.name === 'Пилот' ? '' : p.name;
  const join = code ? 'Войти в комнату' : 'Играть без входа';
  const options = [
    ['alias', 'С позывным'],
    ['name', 'С моим ником'],
    ['off', 'Не участвовать'],
  ];
  const form = `<form id="pilotForm" class="pilotForm">
    ${cloudField()}
    <div class="pilotFields">
      ${avatarField(p.avatar)}
      <label>Твой ник<input id="nickname" type="text" aria-label="Твой ник" placeholder="Север" required maxlength="14" autocapitalize="off" spellcheck="false" autocomplete="off" value="${field}" enterkeyhint="next"></label>
      <label>Страна<select id="pilotCountry" aria-label="Страна" required>${countryOptions(p.country, first)}</select></label>
    </div>
    <div id="avatarGrid" class="avatarGrid" role="group" aria-label="Аватары" hidden></div>
    <label class="pilotShare">Общий зачёт<select id="pilotPublish" aria-label="Общий зачёт">${options.map(([v, label]) => '<option value="' + v + '"' + (policy === v ? ' selected' : '') + '>' + label + '</option>').join('')}</select></label>
    <p id="pilotHint" class="helpText">${profileHint(policy)}</p>
    <label class="driveConsent"><input id="driveShare" type="checkbox" ${analysis&&policy!=='off'?'checked':''} ${policy==='off'?'disabled':''}>
      <span>Помочь настроить физику <small>Разрешаю автору видеть по заездам сводку управления, скорость, угол и ошибки. Без записи маршрута и нажатий.</small></span>
      ${analysis ? '<span class="driveRemove">Отключить анализ <small>Сохрани настройки профиля. Игра удалит прежние сводки, как только появится связь. Результаты останутся.</small></span>' : ''}</label>
    ${first ? '' : `<div class="bookActions"><button type="button" data-action="career">Карьера · ${number(p.career?.xp||0)} XP</button><button type="button" data-action="friends">Друзья</button><button type="button" data-action="wall">Стена почёта</button></div>`}
    <button class="primary skew" type="submit"><span>${first ? join : 'Сохранить настройки профиля'}</span>${icon(first ? 'go' : 'tick')}</button>
  </form>`;
  if (!first) return panel('Профиль пилота', form, 'pilotEdit');
  return `<div class="shade firstVisit"><section class="window welcome" role="dialog" aria-modal="true" aria-label="Профиль пилота">
    <div class="pilotBrand">${icon(code ? 'users' : 'snow')} ${code ? 'ПРИГЛАШЕНИЕ' : 'БАЛТЫМ ДРИФТ'}</div>
    <h2>${code ? 'Комната ' + code : 'Профиль пилота'}</h2>${form}
  </section></div>`;
}
export function profileHint(policy) {
  if (policy === 'off')
    return 'В комнате виден ник, на квале ещё и аватар. Результаты и анализ вождения не отправляются.';
  return (
    'В комнате виден ник, на квале ещё и аватар. В зачёт отправим ' +
    (policy === 'name' ? 'ник, аватар' : 'позывной') +
    ' и результаты. Страна видна только в общей сводке.'
  );
}
const qualityNames = ['Авто', 'Низкая', 'Средняя', 'Высокая'];
const qualityTabs = (s) => tabs('quality', qualityNames, QUALITIES.indexOf(s.quality));

export function graphics(p, world, fps = 0) {
  const s = p.settings,
    video = s.video;
  const row = (label, key, items, index) =>
    `<div class="videoRow" role="group" aria-label="${label}"><label>${label}</label>${tabs(key, items, index)}</div>`;
  const detail = (title, key, levels) => row(title, 'video-' + key, ['Авто', ...levels], video[key] + 1);
  const standard = s.quality === 'auto' && !video.resolution && video.frameLimit === 'auto' && DETAIL.every((k) => video[k] === -1);
  const rateHint = video.frameLimit === 'auto' ? 'Авто · до 120 FPS' :
    video.frameLimit === 'max' ? 'Без лимита игры' : 'До ' + video.frameLimit + ' FPS';
  const size = world?.renderer?.domElement;
  const feedback = world?.lite ? 'Вид сверху' : size ? size.width + ' × ' + size.height : '';
  const title = world?.lite ? 'Лёгкий режим' : qualityNames[world?.performance + 1] + ' графика';
  return panel(
    'Графика',
    `
    <div class="videoStatus">${icon('layers')}<strong id="videoPreset">${title}</strong><span id="videoBuffer">${feedback}</span>${fps > 0 ? '<b>' + fps + ' FPS</b>' : ''}</div>
    ${world?.lite ? '<p class="helpText">Сейчас используется вид сверху. Параметры 3D сохранятся для следующего запуска с WebGL.</p>' : ''}
    <div class="videoGrid">
      <div class="videoRow" role="group" aria-label="Профиль"><label>Профиль</label>${qualityTabs(s)}</div>
      ${row(
        'Разрешение',
        'video-resolution',
        SIZES.map((v) => (v ? v + 'p' : 'Авто')),
        SIZES.indexOf(video.resolution)
      )}
      ${detail('Отражения на льду', 'reflection', ['Блики', 'Средние', 'Полные'])}
      ${detail('Тени', 'shadow', ['Мягкие', 'Обычные', 'Чёткие'])}
      ${detail('Снег и шлейфы', 'snow', ['Мало', 'Средне', 'Много'])}
      ${detail('Детали машин вблизи', 'cars', ['Минимум', 'Средне', 'Макс.'])}
    </div>
    <div class="videoRate">
      ${row('Частота кадров · FPS', 'video-rate', ['Авто', '60', '90', '120', 'Макс.'], FRAME_LIMITS.indexOf(video.frameLimit))}
      <p class="helpText videoHint"><b>${rateHint}.</b> Фактическая частота зависит от экрана, браузера и нагрузки.</p>
    </div>
    <div class="videoFooter">
      <button type="button" class="videoToggle" data-action="video-fps" aria-pressed="${video.fps}"><span>${icon('tick')}</span>Показывать FPS</button>
      <button type="button" class="videoReset" data-action="video-defaults" ${standard ? 'disabled' : ''}>${icon('reset')}Сбросить</button>
      <div class="videoDone">${world?.lite && world.show ? action('video-3d', 'Открыть 3D', 'layers', 'secondary') : ''}${action('close', 'Готово', 'tick')}</div>
    </div>
  `,
    'graphics'
  );
}
export function settings(p, canPractice = false) {
  const s = p.settings;
  const standard = Object.entries(STANDARD_CONTROLS).every(([key,v]) => s[key] === v);
  return panel(
    'Настройки',
    `
    <div class="options">
      <div class="driverLinks">
        <button type="button" data-action="pedals">${icon('engine')}<span class="pedalLink"><b>Педали и КПП</b><small>Газ · Ручник · Сцепление</small></span></button>
        <button type="button" data-action="layout">${icon('edit')}Раскладка</button>
        <button type="button" data-action="controller">${icon('gamepad')}Геймпад<small id="padSummary" hidden></small></button>
        <button type="button" data-action="cabin">${icon('camera')}Камера</button>
      </div>
      <div class="steerChoice"><label>Управление</label>${tabs('steering', ['Кнопки', 'Ползунок', 'Наклон', 'Руль'], ['keys', 'slider', 'tilt', 'wheel'].indexOf(s.controls))}
        ${s.controls === 'wheel' ? '<small>Веди пальцем по ободу. Отпусти, чтобы вернуть руль в центр.</small>' : ''}
      </div>
      <div><label>Отклик руля</label>${tabs('response', ['Мягкий', 'Средний', 'Быстрый'], s.response)}</div>
      <div><label>Помощник</label>${tabs('assist', ['Сам', 'Спорт', 'Помощь'], s.assist)}</div>
      <label class="assistRange" for="assistLevel">Сила помощи<input id="assistLevel" type="range" min="0" max="100" step="1" value="${s.assistPercent??s.assist*50}"><output id="assistLabel">${s.assistPercent??s.assist*50}%</output></label>
      <p class="helpText">${['Лови занос контррулением, угол меняй газом.', 'Руль помогает поймать занос и смягчает перекладку. Угол меняй газом, тормози сам.', 'Контрруление и плавное торможение перед крутыми поворотами и при сближении в паре.'][s.assist]}${canPractice && s.assist === 0 ? ' <button class="tryControl" type="button" data-action="practice">Попробовать на льду</button>' : ''}</p>
      ${
        s.controls === 'tilt'
          ? `<section class="tiltBox">
        <div class="tiltReading"><span id="tiltGauge">${icon('steer')}</span><span id="tiltStatus" role="status">Подержи телефон ровно.</span><button type="button" class="tiltButton" data-action="tilt-center" id="tiltCenter">Центр</button></div>
        <div class="tiltTuning"><span>Чувствительность</span>${tabs('tilt-response', ['Ниже', 'Средняя', 'Выше'], s.tiltSensitivity)}
          <button type="button" data-action="tilt-reverse" aria-pressed="${s.tiltReverse}" class="tiltButton">${s.tiltReverse ? '✓ ' : ''}Инверсия</button></div>
        </section>`
          : ''
      }
      <div class="pictureRow"><button type="button" data-action="graphics"><b>Графика</b><small>Настроить ${icon('tune')}</small></button>${qualityTabs(s)}</div>
      <div class="line"><label for="volume">Громкость</label><input id="volume" type="range" min="0" max="100" value="${s.volume}">${sound(p)}</div>
      <section class="inputEnd">
        <button class="useStandard" type="button" data-action="control-standard" ${standard ? 'disabled' : ''}>
          ${icon(standard ? 'tick' : 'reset')}<span><b>Стандарт</b><small>«Сам» · газ, сцепление и ручник кнопками</small></span>
        </button>
        ${navigator.vibrate ? `<div class="line"><span>Вибрация</span><button data-action="vibration" class="textButton">${s.vibration ? 'Вкл.' : 'Выкл.'}</button></div>` : ''}
        ${action('close', 'Готово', 'tick')}
      </section>
    </div>`,
    'settings mainSettings'
  );
}
export function cabinSettings(p, view) {
  const s = p.settings;
  const toggle = (id, title) =>
    `<div class="line"><span>${title}</span><button class="textButton" data-action="cab-${id}" aria-pressed="${s[id]}">${s[id] ? 'Вкл.' : 'Выкл.'}</button></div>`;
  return panel(
    'Камера',
    `
   <div class="options">
    <div><label>Камера</label>${tabs('cab-camera', ['Сзади', 'Сверху', 'Капот', 'Салон'], view ?? s.camera)}</div>
    ${toggle('pairZoom', 'Отдалять камеру рядом с соперником')}
    ${toggle('hands', 'Руки пилота')}${toggle('motion', 'Покачивание головы')}
   </div>
   <p class="helpText">В салоне проведи пальцем по стеклу, чтобы посмотреть в сторону. Для одного взмаха нажми на щётки, B или RB. Посадка, подсветка и автодворники — в гараже.</p>
   ${action('cab-start', 'Сесть за руль', 'steer')}
 `,
    'settings cabinOptions'
  );
}
function gasAdvice(run) {
  if (run.success)
    return 'Попробуй ещё раз. Добавь немного газа для большего угла или приотпусти педаль, чтобы выровняться.';
  if (run.entry < 15)
    return 'Нажми верх педали и поверни вправо. Когда задняя ось пойдёт в сторону, коротко поверни влево.';
  if (run.crashed || run.entry > 45)
    return 'Начни ловить машину чуть раньше. Коротко поверни влево и приотпусти газ до 60%.';
  if (!run.releasedAt)
    return 'После входа отпусти правую стрелку или верни руль. Попробуй удержать 15–45° в течение 0,8 секунды.';
  return 'Если машина выпрямляется, плавно добавь газ. Удерживай 15–45° в течение 0,8 секунды.';
}
function transferAdvice(run) {
  return run.success
    ? run.countered
      ? 'Ты помог рулём. Попробуй ещё раз и после первого заноса оставь только газ.'
      : 'Машину переложило по инерции. Чтобы увеличить угол, коротко нажми влево, когда отпускаешь правую стрелку.'
    : run.onEdge
      ? 'Раньше отпусти руль. Не жди, пока машина окажется у сугроба.'
      : run.lifted
        ? 'Оставь газ нажатым. Сброс газа гасит перекладку.'
        : run.entry < 22
          ? 'Дольше держи газ и вправо. Для перекладки нужен угол хотя бы 25°.'
          : 'На 26° отпусти поворот и держи только газ.';
}
export function lessonResult(run) {
  const title = run.success ? (run.gasLesson ? 'Угол удержан!' : 'Перекладка!') : 'Ещё попытка';
  const tip = run.gasLesson ? gasAdvice(run) : transferAdvice(run);
  const stats = run.gasLesson
    ? `<div><small>Без перерыва</small><b>${run.longest.toFixed(2).replace('.', ',')} с</b></div>${icon('steer')}<div><small>Средний газ</small><b>${run.longest ? Math.round(run.meanGas * 100) + '%' : '—'}</b></div>`
    : `<div><small>Вход вправо</small><b>${Math.round(run.entry)}°</b></div>${icon('go')}<div><small>Выход влево</small><b>${Math.round(run.exit)}°</b></div>`;
  return panel(
    title,
    `
   <div class="lessonStats">${stats}</div>
   <p class="helpText">${tip}</p>
   <div class="buttonStack">
    ${action('practice', 'Ещё раз', 'reset')}
    ${run.hasReplay || run.hasClip ? `<div class="actions">${run.hasReplay ? action('replay', 'Повтор', 'play', 'secondary') : ''}${action('clips', 'Записи', 'film', 'secondary')}</div>` : ''}
    ${action('practice-pair', 'В паре', 'users', 'secondary')}
    ${action('home', 'В меню', 'home', 'secondary')}
   </div>`,
    'short lessonResult'
  );
}
export function paused(run, world, fps = 0, assist = run.assist) {
  const newLesson = run.mode === 'practice' && run.assist !== assist;
  const practiceLabel = (run.school?.name || 'Тренировка') + ' · ' + ['Сам', 'Спорт', 'Помощь'][assist];
  const detail = world?.lite ? '2D' : ['Низкая', 'Средняя', 'Высокая'][world?.performance];
  const automatic = world?.quality === 'auto' && !world.lite ? 'Авто · ' : '';
  const pace =
    detail && fps > 0
      ? '<br><span class="frameRate">Графика · ' + automatic + detail + ' · <b>' + fps + ' FPS</b></span>'
      : '';
  return panel(
    'Пауза',
    `<p class="helpText">${run.cup ? run.track.name + ' · ' + run.total.toFixed(1).replace('.', ',') + ' / 100' : run.mode === 'practice' ? practiceLabel : (run.convoy ? 'Колонна' : run.track.name + (run.bot ? ' · ' + run.bot.name + ' · ' + run.bot.rank : '')) + ' · ' + formatTime(run.track.arena ? run.drivingTime : run.time) + ' · ' + number(run.total) + ' очк.'}${pace}</p>
    <div class="buttonStack">
    ${action('resume', newLesson ? 'Начать упражнение' : 'Продолжить', 'play')}
    ${run.mode !== 'practice' && run.lapLimit !== 1 ? action('finish', 'Завершить заезд', 'flag', 'secondary') : ''}
    ${run.cup ? (run.demo || run.cup.type === 'train' ? action('restart', 'Заново', 'reset', 'secondary') : action('cup-withdraw', 'Снять попытку · зеро', 'flag', 'secondary')) + action('cup-brief', 'К конфигу', 'trophy', 'secondary') : newLesson ? '' : action('restart', run.practice66 ? 'С того же момента' : 'Заново', 'reset', 'secondary')}
    ${run.school ? action('school', 'К упражнениям', 'route', 'secondary') : ''}
    ${run.practice66 ? action('preview-66', 'Выбрать другой момент', 'film', 'secondary') : ''}
    <div class="actions">${action('settings', 'Настройки', 'settings', 'secondary')}${action('music', 'Музыка', 'music', 'secondary')}</div>
    <div class="actions">${action('clips', 'Записи', 'film', 'secondary')}${action('home', 'В меню', 'home', 'secondary')}</div></div>`,
    'short',
    'resume'
  );
}

export function results(run, p, gain, online = false) {
  if (run.practice66)
    return panel(
      'Тренировка №66',
      `<div class="finishScore"><h3>${number(run.total)} <small>очк.</small></h3>
      <p>${run.track.name} · ${formatTime(run.time)}</p></div>
      <div class="stats">
        <div><small>Макс. угол</small><b>${Math.round(run.maxAngle)}°</b></div>
        <div><small>В заносе</small><b>${run.driftTime.toFixed(1)} с</b></div>
        <div><small>Кругов</small><b>${run.completed}</b></div>
      </div>
      <p class="helpText">Тренировка не меняет рекорды и баланс в гараже.</p>
      <div class="buttonStack">
        ${action('restart', 'С того же момента', 'reset')}
        ${action('preview-66', 'Выбрать другой момент', 'film', 'secondary')}
        ${action('home', 'В меню', 'home', 'secondary')}
      </div>`,
      'result',
      'home'
    );
  return panel(
    run.newBest ? 'Новый рекорд' : run.stopEarly ? 'Итоги заезда' : run.track.sprint ? 'Финиш спринта' : 'Финиш',
    `
    <div class="finishScore">${run.track.arena ? '' : stars(run.stars)}
    <h3>${number(run.total)} <small>очк.</small></h3>
    <p>${run.convoy ? 'Колонна' : run.track.name} · ${!run.track.arena && run.lapLimit !== 1 ? 'Кругов ' + run.completed + ' · ' : ''}${formatTime(run.track.arena ? run.drivingTime : run.time)}</p></div>
    <div class="stats">
      <div><small>Макс. угол</small><b>${Math.round(run.maxAngle)}°</b></div>
      <div><small>В заносе</small><b>${run.driftTime.toFixed(1)} с</b></div>
      <div><small>${run.track.arena ? 'Пробег' : run.mode === 'solo' ? 'Клиппинг' : 'В паре'}</small><b>${run.track.arena ? (run.metres / 1000).toFixed(2) + ' км' : run.mode === 'solo' ? run.clipCount + ' / ' + run.track.clips.length * (run.completed + (run.stopEarly ? 1 : 0)) : run.pairTime.toFixed(1) + ' с'}</b></div>
    </div>
    ${run.mode !== 'solo' ? '<p class="helpText">Лучшая серия рядом · ' + run.closeBest.toFixed(1) + ' с &nbsp; Пик ×' + run.bestBoost.toFixed(1) + '</p>' : ''}
    ${run.lapLimit !== 1 && run.completed ? '<p class="helpText">Лучший круг · ' + formatTime(run.bestLapTime) + ' &nbsp; Рекорд заезда · ' + number(run.bestLapScore) + '</p>' : run.stars < 3 && !run.stopEarly ? '<p class="helpText">До следующей звезды ещё ' + number(run.track.goals[run.stars] - run.total) + ' очк.</p>' : ''}
    <div class="line"><span>Награда</span><b>+ ${credits(gain)}</b></div>
    ${repairSummary(p, online)}
    <div class="buttonStack">${online ? action('lobby', 'В комнату', 'users') : action('restart', run.track.sprint ? 'Ещё спринт' : run.lapLimit === 1 ? 'Ещё круг' : 'Ещё заезд', 'reset')}
    ${run.hasReplay || run.hasClip ? `<div class="actions">${run.hasReplay ? action('replay', 'Повтор', 'play', 'secondary') : ''}${action('clips', 'Записи', 'film', 'secondary')}</div>` : ''}
    <div class="actions">${online ? '' : action('garage', 'Гараж', 'garage', 'secondary')}${action('home', 'В меню', 'home', 'secondary')}</div>
    </div>`,
    'result',
    online ? 'lobby' : 'home'
  );
}
export { panel, action, tabs };
