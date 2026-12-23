import { avatar } from './avatars.js';
import { icon, iconButton } from './icons.js';
import { HONORS, unlocked } from './cup-honors.js';
import { mark } from './cup-guide.js';
import { CUP_TRACKS } from './cup-course.js';
import { nickname } from './profile.js';
import { CARS } from './specs.js';
import { number } from './math.js';

const badge = (a) => `<i class="awardBadge tier${Math.floor(a.i / 4)}">${icon(a.icon)}</i>`;
const grade = (n) => (n ? mark(n / 10) : n === 0 ? '0' : '—');
const awardsCount = (row) => unlocked(row).length + ' / ' + HONORS.length;
const goal = (a, v) =>
  ['high', 'gain', 'angle', 'stable'].includes(a.key)
    ? mark(v / 10)
    : number(v) + (a.key === 'coverage' ? '%' : '');
export function ceremony(earned, link = true) {
  if (!earned?.length) return '';
  const best = earned.at(-1);
  const title = earned.map((a) => a.name).join(' · ');
  const content =
    badge(best) + '<span>' + best.name + (earned.length > 1 ? ' +' + (earned.length - 1) : '') + '</span>';
  return link
    ? `<button data-action="cup-awards" class="newAward" title="${title}" aria-label="Получены награды · ${title}">${content}${icon('next')}</button>`
    : `<details class="liveHonors"><summary class="newAward">${content}${icon('next')}</summary>${earned.map((a) => '<p><b>' + a.name + '</b> · ' + a.detail + '</p>').join('')}</details>`;
}

export function collection(s) {
  const career = s.journal.career;
  const cards = HONORS.map((a) => {
    const v = career[a.key] || 0,
      got = v >= a.goal;
    const percent = Math.round(100 * Math.min(v / a.goal, 1));
    return `<article class="awardCard ${got ? 'won' : ''}">${badge(a)}
    <div><h4>${a.name}${got ? icon('tick') : ''}</h4>
    <p>${a.detail}</p>
    ${got ? '' : `<div class="awardMeter"><progress value="${percent}" max="100" aria-label="${a.name}"></progress><small>${goal(a, v)} / ${goal(a, a.goal)}</small></div>`}
    </div></article>`;
  }).join('');
  return `<div class="awardTitle">${avatar(s.profile.avatar)}<div><b>${nickname(s.profile.name)}</b><small>${awardsCount(career)} наград${career.victories ? ' · Побед ' + number(career.victories) : ''}</small></div><button class="textButton" data-action="stats-cup-board">${icon('trophy')} Зачёт</button></div>
  <div class="honorList">${cards}</div>
  <p class="helpText">Засчитываются результаты Кубка и квалы с друзьями. Чтобы перенести награды на другой телефон, подключи облако в профиле. В общей таблице видны награды за опубликованные результаты.</p>`;
}

export function classFilters(s, list) {
  const options = Object.fromEntries(CUP_TRACKS.map((t, i) => [i, t.cup.label]));
  const modes = { all: 'Все серии', cup: 'ТОП-4', live: 'С друзьями' };
  return `<div class="boardFilters cupFilters">${list('cupTrack', 'Конфиг', options, s.cupTrack)}${list('cupMode', 'Серия', modes, s.cupMode)}${iconButton('reset', 'stats-refresh', 'Обновить зачёт Кубка')}</div>`;
}

export function personalCup(s) {
  const own = s.journal.rows[s.cupTrack];
  return `<div class="awardTitle cupMine">
    <div><b>${CUP_TRACKS[s.cupTrack].cup.label} · ${grade(own.high || null)}</b><small>Личный рекорд · Побед ${number(own.victories)}</small></div>
    <button class="openHonors" data-action="stats-awards">${icon('star')}<span>Достижения<small>${awardsCount(s.journal.career)}</small></span>${icon('next')}</button>
  </div>`;
}
function driver(r, me) {
  const achieved = unlocked(r);
  const top = achieved.at(-1);
  const who = Number.isInteger(r.avatar) ? avatar(r.avatar) : icon('player', 'aliasArt');
  const label = r.mode === 'live' ? 'Квала с друзьями' : 'ТОП-4';
  const car = CARS[r.model]?.id;
  return `<details class="cupPilot ${me ? 'myScore' : ''}"><summary class="cupBoardRow">
    <b>${number(+r.place)}</b><span>${who}<span><b>${nickname(r.nick)}${me ? ' · ты' : ''}</b><small>${top ? top.name : label}</small></span></span>
    <span>${grade(r.q1)}</span><span>${grade(r.q2)}</span><strong>${grade(r.best)}</strong>${icon('next')}</summary>
    <div class="pilotDetail">
      <b>${label}${car ? ' · ВАЗ-' + car : ''} · Q1 ${grade(r.q1)} · Q2 ${grade(r.q2)}</b>
      <p>Серий ${number(+r.series)}${r.podiums ? ' · Подиумов ' + number(+r.podiums) + ' · Побед ' + number(+r.wins) : ''}</p>
      <p>Достижения на всех конфигах · ${awardsCount(r)}</p>
      <div>${achieved.map((a) => `<span title="${a.detail}">${badge(a)}${a.name}</span>`).join('')}</div>
    </div></details>`;
}
export function cupRanking(s, data) {
  const { skip, size, totals } = data;
  const here = (r) => r.n > skip && r.n <= skip + size;
  const me = (r) => r.tag === s.state.tag;
  const list = data.rows.filter(here);
  const own = data.rows.find((r) => !here(r) && me(r));
  const controls =
    totals.pilots <= size
      ? ''
      : `<div class="line boardMore">
  <button class="textButton" data-action="stats-page" data-value="-1" ${skip ? '' : 'disabled'}>Назад</button>
  <span>${skip + 1} – ${skip + list.length} из ${number(+totals.pilots)}</span>
  <button data-action="stats-page" class="textButton" data-value="1" ${skip + list.length >= totals.pilots ? 'disabled' : ''}>Дальше</button></div>`;
  const status =
    s.state.policy === 'off'
      ? 'Новые проезды видны только тебе.'
      : s.state.cups?.length
        ? 'Твои результаты ждут отправки.'
        : '';
  return `<div class="cupTally"><b>Пилотов ${number(+totals.pilots)}</b><span>Серий ${number(+totals.series)}</span><span>Попыток ${number(+totals.attempts)}</span></div>
  ${
    totals.pilots
      ? `<div class="boardTable"><div class="cupBoardRow labels"><span>№</span><span>Пилот</span><span>Q1</span><span>Q2</span><span>Балл</span></div>${own ? driver(own, true) : ''}${list.map((r) => driver(r, me(r))).join('')}</div>`
      : '<p class="boardEmpty">Пока нет зачётных попыток. Для зачёта набери от 32 баллов и возьми 25% хотя бы одной зоны.</p>'
  }
  ${controls}<p class="helpText">${status} ${totals.pilots ? 'Нажми на пилота, чтобы увидеть его награды. При равенстве баллов решает вторая оценка из той же серии.' : ''}</p>`;
}
