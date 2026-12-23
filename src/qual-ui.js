import { ceremony } from './cup-board.js';
import { avatar } from './avatars.js';
import { panel, action } from './menu.js';
import { icon } from './icons.js';
import { LIGHTS, themeFor } from './rules.js';
import { CUP_TRACKS } from './cup-course.js';
import { mark, scheme, turnName } from './cup-guide.js';
import { breakdown } from './cup-ui.js';
import { CUT, FILL } from './cup-series.js';
import {
  order, canLaunch, inRun, finished, points, rankedSeeds, due,
  pairs, winner, finalPass, roundName, podium, official,
} from './qualifying.js';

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
    `<p>Общий старт, у каждого чистый лёд. Для зачёта нужно ${CUT} балла и ${FILL}% хотя бы одной зоны. После Q2 организатор может открыть сетку на выбывание.</p>`;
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
    q = roundName(t, t.attempt + 1);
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
    const button = action('qual-go', t.seeds ? 'Старт · ' + q : 'Старт ' + q, 'flag');
    if (ready) return button;
    const pending = t.drivers.filter((d) => d.slot && due(t,d) && !d.ready);
    return (
      button.replace('<button ', '<button disabled ') +
      note(
        !pending.length
          ? 'Пригласи ещё хотя бы одного пилота'
          : 'Ждём · ' + pending.map((d) => d.name).join(', ')
      )
    );
  }
  if (!due(t,room.me)) return note('Смотри результаты здесь. Они обновятся автоматически.');
  const on = room.me.ready;
  const toggle = on
    ? secondary('qual-ready', 'Снять готовность', 'reset')
    : action('qual-ready', t.seeds ? 'Готов · ' + q : 'Готов на ' + q, 'flag');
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
function rematchActions(room) {
  return room.host
    ? `<div class="actions">${action('qual-again', 'Реванш', 'reset')}${secondary('qual-next', 'Другой конфиг', 'route')}</div>`
    : note('Организатор может дать реванш');
}
function elimination(room,issue) {
  const t=room.grid, done=finished(t), result=podium(t);
  const pilot=slot=>t.drivers.find(p=>p.slot===slot);
  const idx=finalPass(t);
  const card=(q,pair)=>{
    const win=winner(t,q,pair);
    const row=(slot,i)=>{
      if(slot==null){
        const label=q===3?'Без соперника':('Победитель ' + (i+1) + '-й пары');
        return `<div class="pending"><span>${label}</span></div>`;
      }
      const p=pilot(slot), v=p.scores[q-1];
      const grade=pair[1]==null&&q===3?'Бай':v==null?(v===null?'…':p.ready?'✓':'—'):mark(official(v));
      const title=p.name+(slot===room.slot?' · ты':'');
      return `<div class="${win===slot?'won':''}"><i>${t.seeds.indexOf(slot)+1}</i><span>${title}</span><b>${p.here?grade:'вышел'}</b></div>`;
    };
    return '<div class="qualPair">'+pair.map(row).join('')+'</div>';
  };
  const column=q=>`<section class="qualHeat"><h3>${roundName(t,q)}</h3>${pairs(t,q).map(pair=>card(q,pair)).join('')}</section>`;
  const lead=result?pilot(result[0]):null;
  const title=lead?(lead.slot===room.slot?'Ты выиграл турнир':'Победил '+lead.name):done?'Нет победителя':'Сетка на выбывание';
  const current=inRun(t)?t.attempt:t.attempt+1;
  const next=pairs(t,current).find(pair=>pair.includes(room.slot));
  const rival=next?.find(slot=>slot!==room.slot);
  const heading=done?(lead?'Результаты турнира':'Серия завершена'):roundName(t,current);
  const me=done?(lead?(lead.slot===room.slot?'Первое место':result[1]===room.slot?'Второе место':t.seeds.includes(room.slot)?'Полуфиналист':'Зритель'):'Нет зачётной пары')
    :rival!=null?'Соперник · '+pilot(rival).name:next?'Ты сразу в финале':'Ты смотришь сетку';
  const controls=room.closed?'':done?rematchActions(room):controller(room);
  const explanation=done
    ? lead?'Серия завершена. Реванш начнётся с новой квалы.':'Для победы нужен зачётный проезд. Попробуйте ещё раз с квалы.'
    : `Один новый проезд по зонам на каждую стадию. От ${CUT} баллов и ${FILL}% хотя бы одной зоны. При равных баллах решает посев. Два зеро оставляют пару без победителя.`;
  return panel(title,split(
    '<div class="qualTree">'+(idx===4?column(3):'')+column(idx)+'</div>',
    `<div class="cupHeading"><strong>${heading}</strong><span>${t.seeds.length} пил.</span></div>
     <b class="qualPairMe">${me}</b><p>${explanation}</p>
     <div class="cupGo">${issue?note(issue):''}${controls}</div>`
  )+foot(room),'cupSheet qualSheet qualBracket','');
}
export function board(room, last, view, issue) {
  if (room.grid.seeds) return elimination(room,issue);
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
      const count = rankedSeeds(t).length;
      const draw = !room.host ? '' : !room.supportsDraw
        ? note('Для турнира всем нужна новая версия игры.')
        : count < 2 ? note('Для сетки нужны два пилота с зачётом.')
        : action('qual-draw','Турнир · ' + count + ' пил.','flag');
      buttons = draw + rematchActions(room);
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
