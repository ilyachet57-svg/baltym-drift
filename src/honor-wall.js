import { avatar } from './avatars.js';
import { CUP_TRACKS } from './cup-course.js';
import { mark, sampleCourse, sectorProjection } from './cup-guide.js';
import { HONORS, unlocked } from './cup-honors.js';
import { CUT, FILL } from './cup-series.js';
import { icon } from './icons.js';
import { number } from './math.js';
import { panel } from './menu.js';
import { nickname } from './profile.js';

// Engrave the same section that the driver sees in the judging brief.
// Keep only a handful of points at this scale. No rendering work during a run.
function engraving(track) {
  const points = sampleCourse(track);
  const { pos } = sectorProjection(track, points, 27, 18, 1);
  return points.filter((_, n) => n % 6 === 0 || n === points.length - 1).map(p => pos(p).join(',')).join(' ');
}

const bowls = [
  'M33 23H99Q98 67 66 73Q34 67 33 23Z',
  'M34 23H98L92 53L81 67L66 74L51 67L40 53Z',
  'M29 23H103L95 37Q93 56 77 63L71 73H61L55 63Q39 56 37 37Z',
  'M35 23H97L93 36L96 42L88 61L66 75L44 61L36 42L39 36Z',
];

const laurel = `<path d="M47 95Q3 79 15 33" fill="none" stroke="currentColor" stroke-width="1.8"/>
  <path fill="currentColor" d="M15 39Q8 31 19 20Q22 32 15 39ZM13 51Q2 46 3 35Q13 39 13 51ZM13 58Q12 48 22 42Q22 54 13 58ZM16 64Q4 63 1 51Q13 53 16 64ZM20 72Q14 61 24 54Q26 65 20 72ZM23 77Q10 78 5 66Q16 66 23 77ZM30 83Q21 75 28 67Q34 74 30 83ZM34 88Q20 91 13 80Q24 78 34 88ZM44 94Q31 98 25 93Q34 88 44 94ZM44 92Q35 89 35 78Q45 82 44 92Z"/>`;

function trophy(i, earned) {
  const id = 'hwMetal' + i;
  const colors = earned
    ? ['#a74e0a', '#ffbc38', '#fff8c4', '#ffc64a', '#d67d12', '#fff7b2']
    : ['#30465c', '#617b93', '#9eb6c5', '#64849c', '#3b576d', '#a7beca'];
  const rim = earned ? '#fff1ab' : '#93adbe';
  const base = earned ? '#713309' : '#31485f';
  const body = bowls[i];
  return `<svg class="hwTrophy" aria-hidden="true" viewBox="0 0 132 108">
    <defs>
      <linearGradient id="${id}">
        ${colors.map((color,n)=>`<stop offset="${[0, .12, .29, .45, .74, 1][n]}" stop-color="${color}"/>`).join('')}
      </linearGradient>
    </defs>
    <ellipse cx="66" cy="104" rx="38" ry="3" fill="#060e19" opacity=".8"/>
    ${earned ? `<g color="#fbd06e">${laurel}<g transform="translate(132) scale(-1 1)">${laurel}</g></g>
      <path d="M66 0L69 6L76 7L71 12L72 18L66 15L60 18L61 12L56 7L63 6Z" fill="${rim}"/>` : ''}
    <path d="M40 31H24Q22 55 49 58M92 31H108Q110 55 83 58" stroke="url(#${id})" stroke-width="5.6" fill="none" stroke-linejoin="round"/>
    <g fill="url(#${id})" stroke="${base}">
      <path d="M57 66H75Q64 83 84 87V91H48V87Q68 83 57 66Z"/>
      <rect x="57" y="71" width="18" height="5" rx="2.5"/>
      <path d="${body}"/>
      <rect x="${[30,31,26,32][i]}" y="19" width="${[72,70,80,68][i]}" height="7" rx="3"/>
      <rect x="43" y="89" width="46" height="4" rx="2"/>
      <path d="M43 93H89L93 103H39Z" fill="#142335"/>
      <rect x="50" y="95" width="32" height="6" rx="1"/>
    </g>
    <path d="M42 25H90M52 89H81" stroke="${rim}" stroke-width="2"/>
    <circle cx="66" cy="46" r="17" stroke="${rim}" stroke-width="2" fill="${base}"/>
    <polyline points="${engraving(CUP_TRACKS[i])}" transform="translate(52.5 37)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" stroke="${rim}" fill="none"/>
  </svg>`;
}

const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
function caseEntry(track, i, stats) {
  const row = stats.journal.rows[i];
  const saved = stats.records.rows[i];
  // The journal and personal record overlap. A trophy is counted once.
  const wins = Math.max(count(row.victories), count(saved.wins));
  const place = wins ? 1 : [2,3,4].includes(saved.place) ? saved.place : 0;
  const best = Math.max(count(row.high), Math.round(saved.best * 10) || 0);
  const record = best >= CUT * 10 && best <= 1000 ? mark(best / 10) : '';
  return { label:track.cup.label, wins, place, record };
}

function shelf({label, wins, place, record}, i) {
  const status = wins ? 'Побед ' + number(wins) : place ? place + '-е место' : record ? 'Квала взята' : 'Ждёт заезда';
  return `<article class="hwShelf${wins ? ' hwGold' : ''}">
    <h3>${label}</h3>
    ${trophy(i, wins > 0)}
    <div><b>${status}</b><span>Квала <strong>${record || '—'}</strong></span></div>
  </article>`;
}

function achievement(a, career) {
  const value = count(career[a.key]);
  const earned = value >= a.goal;
  const label = n => ['high', 'angle', 'gain', 'stable'].includes(a.key) ? mark(n / 10)
    : number(n) + (a.key === 'coverage' ? '%' : '');
  return `<details class="hwBadge${earned ? ' won' : ''}">
    <summary>
      <i class="awardBadge tier${Math.floor(a.i/4)}">${icon(a.icon)}</i>
      <span>${a.name}<small>${earned ? 'Получено' : label(value) + ' / ' + label(a.goal)}</small></span>
      ${icon('next')}
    </summary>
    <p>${a.detail}</p>
  </details>`;
}

export function honorWall(p, stats, linked) {
  const career = stats.journal.career;
  const tracks = CUP_TRACKS.map((t, i) => caseEntry(t, i, stats));
  const victories = tracks.reduce((n, t) => n + t.wins, 0);
  const gold = tracks.filter(t => t.wins).length;
  const awards = unlocked(career);
  const next = HONORS.filter(a => !awards.includes(a));
  const help = !tracks.some(t => t.record)
    ? `Для зачёта на квале возьми ${CUT} балла и заполни одну зону хотя бы на ${FILL}% за проезд.`
    : gold === tracks.length ? 'Все четыре конфига твои. Каждая новая победа идёт в счёт.' : 'На чаше выгравирован конфиг, где ты взял золото.';
  return panel('Стена почёта', `
    <div class="hwDriver">
      ${avatar(p.avatar)}
      <div><b>${nickname(p.name)}</b><small>${linked ? 'Облачный профиль' : 'На этом устройстве'}</small></div>
      <button type="button" data-action="daily">${icon('flag')}Задания дня${icon('next')}</button>
    </div>
    <div class="hwCaption">
      <h3>Кубки Балтыма</h3>
      <span>Побед <b>${number(victories)}</b></span>
      <span>Подиумов <b>${number(count(career.medals))}</b></span>
    </div>
    <div class="hwShowcase">${tracks.map(shelf).join('')}</div>
    <p class="hwHint">Выиграй финал ТОП-4, чтобы поставить кубок на полку. ${help}</p>
    <div class="hwCaption"><h3>Достижения</h3><span><b>${awards.length}</b> из ${HONORS.length}</span></div>
    <div class="hwBadges">${[...awards, ...next].map(a => achievement(a,career)).join('')}</div>
    ${linked ? '' : '<p class="hwHint">Подключи облако в профиле, чтобы сохранить кубки и достижения на других устройствах.</p>'}
  `, 'honorWall');
}
