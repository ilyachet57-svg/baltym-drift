import { ceremony } from './cup-board.js';
import { avatar } from './avatars.js';
import { panel, action } from './menu.js';
import { icon } from './icons.js';
import { LIGHTS, themeFor } from './rules.js';
import { CUP_TRACKS } from './cup-course.js';
import { mark, scheme, turnName } from './cup-guide.js';
import { breakdown } from './cup-ui.js';
import { CUT, FILL } from './cup-series.js';
import { order, canLaunch, inRun, finished, points } from './qualifying.js';

const secondary = (id, text, ic) => action(id, text, ic, 'secondary');
const back = () => secondary('qual-back', 'К конфигу', 'prev');
const note = (text) => `<p class="qualNote" role="status">${text}</p>`;
const split = (a, b) =>
  `<div class="cupSplit"><div class="cupSummary">${a}</div><div class="cupSummary">${b}</div></div>`;
const chart = (t, light) => {
  const p = t.cup;
  return `<div class="cupChart">
  <div class="cupLegend"><b>${p.label} · ${t.name}</b><span>${LIGHTS[themeFor(t, light)]}</span></div>
  ${scheme(t, -1)}
  <div class="cupLegend"><span>Постановка ${turnName(p.first)}</span><span>${p.length} м · ${p.angle}°</span></div>
 </div>`;
};
export function setup(id, light, code = '', error = '') {
  const course =
    chart(CUP_TRACKS[id], light) +
    `<p>Общий старт, у каждого чистый лёд. В зачёт идут попытки от ${CUT} баллов с заполнением хотя бы одной зоны от ${FILL}%.</p>`;
  const enter = `<form id="qualForm">
 <label for="qualCode">Есть приглашение?</label>
 <div><input id="qualCode" type="text" aria-label="Код квалы или ссылка" placeholder="Код или ссылка" value="${code}" maxlength="256" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false">
 <button class="secondary skew" type="submit"><span>Войти</span>${icon('next')}</button></div></form>`;
  return panel(
    'Квала с друзьями',
    split(
      course,
      '<h3>Закрытая · 2–4 пилота</h3>' +
        action('qual-host', 'Создать комнату', 'users') +
        enter +
        (error ? note(error) : '') +
        back()
    ),
    'cupSheet qualSheet qualSetup',
    'qual-back'
  );
}
export function linking(host) {
  return panel(
    host ? 'Создаём комнату' : 'Входим на квалу',
    '<p>Подключаемся к закрытому заезду…</p>' + secondary('qual-cancel', 'Отменить', 'prev'),
    'cupSheet cupRules',
    'qual-cancel'
  );
}
const small = (id, text, ic) => `<button class="cupMinor" data-action="${id}">${icon(ic)}${text}</button>`;
const controller = (room) => {
  const t = room.grid,
    q = 'Q' + (t.attempt + 1);
  if (room.closed) return back();
  if (inRun(t)) {
    const missing = t.drivers.filter((d) => d.scores[t.attempt - 1] === null);
    const status = missing.some((d) => d.slot === room.slot)
      ? 'Передаём оценку…'
      : 'На трассе · ' + missing.map((d) => d.name).join(', ');
    return note(status);
  }
  if (room.host) {
    const ready = canLaunch(t);
    const button = action('qual-go', 'Старт ' + q, 'flag');
    if (ready) return button;
    const pending = t.drivers.filter((d) => d.slot && d.here && !d.ready);
    return (
      button.replace('<button ', '<button disabled ') +
      note(
        !pending.length
          ? 'Пригласи ещё хотя бы одного пилота'
          : 'Ждём · ' + pending.map((d) => d.name).join(', ')
      )
    );
  }
  const on = room.me.ready;
  const toggle = on
    ? secondary('qual-ready', 'Снять готовность', 'reset')
    : action('qual-ready', 'Готов на ' + q, 'flag');
  if (room.pending !== undefined) return toggle.replace('<button ', '<button disabled ');
  return toggle + (on ? note('Организатор даст старт ' + q) : '');
};
const foot = (room) => `<div class="cupFoot">
 ${small('qual-back', room.closed ? 'К конфигу' : room.host ? 'Закрыть комнату' : 'Выйти из комнаты', 'prev')}
 <span>${room.closed ? 'Связь закрыта' : room.host ? 'Организатор' : 'Пилот'} · ${room.code}</span>
 </div>`;
export function lobby(room, fallback) {
  const t = room.grid,
    track = CUP_TRACKS[t.id];
  const group = [0, 1, 2, 3]
    .map((slot) => {
      const p = t.drivers.find((v) => v.slot === slot);
      const title = !p ? 'Свободно' : p.name + (room.slot === slot ? ' · ты' : '');
      return `<div class="qualSeat ${p ? 'occupied' : ''}">
   ${p ? avatar(p.avatar) : '<span>0' + (slot + 1) + '</span>'}<b>${title}</b><span>${!p ? '—' : !slot ? 'Организатор' : p.ready ? 'Готов' : 'В комнате'}</span>
   </div>`;
    })
    .join('');
  const share = `<div class="qualShare"><strong>${room.code}</strong>${small('qual-copy', 'Ссылка', 'copy')}${globalThis.navigator?.share ? '<button class="cupMinor qualSend" data-action="qual-share" aria-label="Поделиться приглашением">' + icon('share') + '</button>' : ''}</div>`;
  return panel(
    'Квала с друзьями',
    split(
      chart(track, t.light) +
        share +
        (fallback ? '<input id="qualCopy" type="text" readonly aria-label="Ссылка на квалу">' : ''),
      `<div class="cupHeading"><strong>На старте</strong><span>${t.drivers.length} / 4</span></div>
    <div class="qualRoster">${group}</div><p>Две попытки по 90 с. Для зачёта набери от ${CUT} баллов и заполни хотя бы ${FILL}% одной зоны.</p>${controller(room)}`
    ) + foot(room),
    'cupSheet qualSheet qualLobby',
    ''
  );
}
function table(room, rows, view) {
  const cells = rows
    .map((p) => {
      const name = `<span class="qualDriver"><i>${p.place || '–'}</i>${avatar(p.avatar)}<span>${p.name}</span>${!p.here ? '<small>вышел</small>' : p.ready ? '<b>✓</b>' : ''}</span>`;
      const tries = p.scores
        .map((n, i) => {
          if (!n) return `<span>${n === 0 ? '0,0' : room.grid.attempt === i + 1 ? '…' : '—'}</span>`;
          const ref = p.slot * 2 + i;
          const grade = mark(points(n));
          return `<button data-action="qual-sheet" data-value="${ref}" class="${p.marks[i] ? '' : 'unrated'}" aria-pressed="${ref === view}" aria-label="${p.name} · Q${i + 1} · ${grade}${p.marks[i] ? '' : ' · вне зачёта'}">${grade}</button>`;
        })
        .join('');
      const best = p.scores.every((v) => v === null) ? '—' : mark(p.best);
      return `<div class="cupGridLine ${p.slot === room.slot ? 'mine' : ''}">${name}${tries}<b>${best}</b></div>`;
    })
    .join('');
  return `<div class="cupBoard qualBoard">
 <div class="cupGridLine"><span>Пилот</span><span>Q1</span><span>Q2</span><b>Зачёт</b></div>${cells}</div>`;
}
function compare(t, row, attempt, mine) {
  const data = row.scores[attempt],
    markRow = ['Линия', 'Угол', 'Стиль'];
  const delta = (n, d = 1) => {
    if (!mine || !n) return '<em>—</em>';
    return `<em class="${n > 0 ? 'plus' : 'minus'}">${n > 0 ? '+' : '−'}${d === 10 ? mark(Math.abs(n) / 10) : Math.abs(n) + '%'}</em>`;
  };
  const split = markRow
    .map((label, i) => `<div>${label}<b>${mark(data[i] / 10)}</b>${delta(data[i] - mine?.[i], 10)}</div>`)
    .join('');
  const zones = t.cup.zones
    .map(
      (z, i) =>
        `<span style="--tone:${z.color}">${z.label}<b>${data[i + 4]}%</b>${delta(data[i + 4] - mine?.[i + 4])}</span>`
    )
    .join('');
  return `<div class="cupRead qualRead">
 <div class="cupHeading"><strong>${row.name} · Q${attempt + 1}</strong><b>${mark(points(data))}</b></div>
 <div class="qualParts">${split}</div><div class="cupMarks">${zones}</div>
 <p>${mine ? 'Разница с твоим лучшим проездом.' : 'Заполнение зон за этот проезд.'}</p>
 ${small('qual-mine', 'Мой проезд', 'prev')}</div>`;
}
export function board(room, last, view, issue) {
  const t = room.grid,
    rows = order(t),
    done = finished(t),
    my = rows.find((p) => p.slot === room.slot);
  const focus = rows.find((p) => p.slot === Math.floor(view / 2));
  const left = focus?.scores[view % 2]
    ? compare(CUP_TRACKS[t.id], focus, view % 2, my.scores[my.bestIndex])
    : breakdown(last.run, last.self, last.pb);
  const places = rows.filter((p) => p.place === 1);
  const result = !places.length
    ? rows.some((p) => p.scores.some(Boolean))
      ? 'Без зачётных попыток'
      : 'Все получили зеро'
    : places.length > 1
      ? 'Делят первое место'
      : places[0].slot === room.slot
        ? 'Ты выиграл квалу'
        : 'Победил ' + places[0].name;
  const header = done ? result : 'Квала · Q' + t.attempt + ' / 2';
  let buttons = '';
  if (!room.closed) {
    if (done) {
      buttons = room.host
        ? `<div class="actions">${action('qual-again', 'Реванш', 'reset')}${secondary('qual-next', 'Другой конфиг', 'route')}</div>`
        : note('Организатор может дать реванш');
    } else buttons = controller(room);
  }
  const hint = rows.some((p) => p.scores.some((v, i) => v && !p.marks[i]))
    ? '<small>Зачёркнутые баллы вне зачёта. Нажми для разбора.</small>'
    : rows.some((p) => p.best)
      ? '<small>Нажми на оценку Q1 или Q2 для разбора</small>'
      : '';
  const right = `<div class="cupSummary">${table(room, rows, view)}${ceremony(last.earned, false)}${hint}
 <div class="cupGo">${issue ? note(issue) : ''}${buttons}</div></div>`;
  return panel(
    header,
    `<div class="cupSplit">${left}${right}</div>` + foot(room),
    'cupSheet cupResult qualSheet qualResults',
    ''
  );
}
export const livePause = () =>
  panel(
    'Квала онлайн',
    '<p>Время попытки идёт. Если снимешь проезд, в таблицу уйдёт зеро.</p>' +
      action('resume', 'Продолжить', 'go') +
      secondary('cup-withdraw', 'Снять попытку · зеро', 'flag'),
    'cupSheet cupRules',
    'resume'
  );
export const confirmExit = (host) =>
  panel(
    host ? 'Закрыть комнату?' : 'Выйти из комнаты?',
    '<p>' +
      (host ? 'Закончится заезд для всех участников.' : 'Вернуться после старта первой попытки нельзя.') +
      '</p>' +
      action('qual-stay', 'Остаться', 'prev') +
      secondary('qual-leave', host ? 'Закрыть для всех' : 'Выйти', 'home'),
    'cupSheet cupRules',
    'qual-stay'
  );
export const rematchMenu = (id) =>
  panel(
    'Выбери конфиг',
    CUP_TRACKS.map((t, i) =>
      secondary('qual-rematch', t.cup.label + ' · ' + t.name, i === id ? 'reset' : 'route').replace(
        '<button ',
        `<button data-value="${i}" `
      )
    ).join('') + secondary('qual-stay', 'Назад', 'prev'),
    'cupSheet cupRules',
    'qual-stay'
  );
