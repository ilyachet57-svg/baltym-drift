import { action, panel } from './menu.js';
import { icon, stars } from './icons.js';
import { LESSONS } from './school-track.js';

function medals(value) {
  return (
    '<span class="schoolMedals" role="img" aria-label="Звёзды ' + value + ' из 3">' + stars(value) + '</span>'
  );
}
export function schoolGrid(p, selected) {
  const progress = p.school;
  const index = LESSONS[selected]
    ? selected
    : Math.max(
        0,
        progress.findIndex((x) => !x)
      );
  const task = LESSONS[index];
  const total = progress.reduce((sum, n) => sum + n, 0);
  const assist = p.settings.assist;
  const tip = (assist === 0 && task.manual) || task.tip;
  const tiles = LESSONS.map(
    (
      t,
      i
    ) => `<button class="schoolTile" data-action="school-choice" data-value="${i}" aria-pressed="${i === index}">
   <span>${icon(t.icon)}<i>0${i + 1}</i></span>
   <b>${t.name}</b>${medals(progress[i])}</button>`
  ).join('');
  return panel(
    'Школа дрифта',
    `
   <div class="schoolLayout">
    <div class="schoolCourses">
      <div class="schoolRow"><b>Пройдено ${progress.filter(Boolean).length} из ${LESSONS.length}</b><span>${icon('star')} ${total} / ${3 * LESSONS.length}</span></div>
      <div class="schoolTiles">${tiles}</div>
    </div>
    <div class="schoolCard">
     <div class="schoolRow"><b>Урок 0${index + 1}</b><i>${['Сам', 'Спорт', 'Помощь'][assist]}${p.settings.manual ? ' · МКПП' : ''}</i></div>
     <h3>${task.goal}</h3>
     <p>${tip}</p>
     <div class="schoolGold">${icon('star')}${task.gold}</div>
     <button class="primary skew" data-action="school-start" data-value="${index}"><span>На лёд</span>${icon('go')}</button>
    </div>
   </div>`,
    'schoolWindow'
  );
}
export function schoolResult(run, p) {
  const [labelA, a, labelB, b] = run.measures;
  const again = run.success && run.index + 1 < LESSONS.length;
  const full = run.success && p.school.every(Boolean);
  const title = run.success ? (full && run.index === 5 ? 'Школа пройдена' : 'Урок пройден') : 'Ещё попытка';
  const next = again
    ? action('school-next', 'Урок 0' + (run.index + 2) + ' · ' + LESSONS[run.index + 1].short)
    : full
      ? action('practice-pair', 'В парный заезд', 'users')
      : action('school', 'К упражнениям', 'route');
  return panel(
    title,
    `<div class="schoolReport">
   <div class="schoolRow"><b>0${run.index + 1} · ${run.school.name}</b>${medals(run.stars)}</div>
   <div class="lessonStats"><div><small>${labelA}</small><b>${a}</b></div>${icon(run.school.icon)}<div><small>${labelB}</small><b>${b}</b></div></div>
   <p class="helpText">${run.reason}</p>
  </div>
  <div class="buttonStack">
   ${run.success ? next : action('restart', 'Ещё раз', 'reset')}
   <div class="actions">
    ${run.success ? action('restart', 'Ещё раз', 'reset', 'secondary') : action('school', 'Уроки', 'route', 'secondary')}
    ${run.hasReplay ? action('replay', 'Повтор', 'play', 'secondary') : action('home', 'Меню', 'home', 'secondary')}
   </div>
   <div class="schoolLinks">
   ${run.success && (again || full) ? ' <button data-action="school">' + icon('route') + 'Уроки</button>' : ''}
   ${run.hasClip ? '<button data-action="clips">' + icon('film') + 'Записи</button>' : ''}
   ${run.hasReplay ? '<button data-action="home">' + icon('home') + 'В меню</button>' : ''}
   </div>
  </div>`,
    'short schoolResult'
  );
}
