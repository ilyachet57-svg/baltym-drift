import { icon } from './icons.js';
import { formatTime, number } from './math.js';
import { nickname } from './profile.js';
import { STEP } from './physics.js';
import { COURSES, COURSE_BY_ID } from './tracks.js';

// The goal is expressed in display units. Race messages carry integer
// tenths for timed tasks so a tied display always means a tied result.
export const BATTLE_TASKS = [
  { id: 'angle', title: 'Угол 30°+', goal: 3, unit: 'с',
    description: 'Набери 3 с в зачётном заносе под углом от 30°. Время суммируется.' },
  { id: 'clips', title: 'По клипам', goal: 2, unit: 'клипа',
    description: 'Возьми 2 разных клиппинг-поинта задним бампером в заносе.' },
  { id: 'pair', title: 'Дверь в дверь', goal: 2, unit: 'с',
    description: 'Держись в синхронном заносе рядом 2 с. Зазор между машинами до 1,75 м.' },
  { id: 'chain', title: 'Без разрыва', goal: 500, unit: 'очк.',
    description: 'Набери 500 очков за одну связку. Идёт в зачёт лучшая серия.' },
];
export const DEFAULT_TASK = BATTLE_TASKS[0].id;
export const battleTask = id => BATTLE_TASKS.find(t => t.id === id) ?? null;
const taskFor = options => options?.pairBattle === 'task' ? battleTask(options.taskId) : null;
const scale = task => task?.unit === 'с' ? 10 : 1;
const tenths = seconds => Math.floor(seconds * 10 + 1e-7);
const inRange = (v, max, min = 0) => Number.isSafeInteger(v) && v >= min && v <= max;
const maxClips = Math.max(...COURSES.map(t => t.clips.length));
const angleTimes = new WeakMap();

// Call once after the fixed physics step. DriftScore.held resets on an
// invalid arc, including spins, hard hits and stationary handbrake slides.
export function battleStep(run, options, dt = STEP) {
  if (options?.pairBattle !== 'task' || options.taskId !== 'angle' || !run?.started ||
      !run.drifting || !(run.angle >= 30) || !(run.flow?.held >= 0.22) || !(dt > 0)) return;
  let state = angleTimes.get(run);
  if (!state) {
    state = { time: -1, seconds: 0 };
    angleTimes.set(run, state);
  }
  if (state.time === run.time) return;
  state.time = run.time;
  state.seconds += dt;
}

function taskValue(run, task) {
  switch (task?.id) {
    case 'angle': return tenths(angleTimes.get(run)?.seconds || 0);
    case 'clips': return run.clipCount;
    case 'pair': return tenths(run.closeBest);
    case 'chain': return Math.floor(Math.max(run.bestChain, run.pending));
    default: return run.total;
  }
}

export function battleResult(run, options) {
  if (!run?.done || run.stopEarly || !run.completed) return { done: false, score: 0, value: 0, time: 0 };
  return {
    done: true, score: run.total,
    value: taskValue(run, taskFor(options)),
    time: Math.round(run.time * 1000),
  };
}

// Never copy through arbitrary fields from another device.
export function validBattleResult(raw, options) {
  const task = taskFor(options);
  if (!raw || Array.isArray(raw) || typeof raw.done !== 'boolean' ||
      (!task && options?.pairBattle !== 'score')) return null;
  const { done, score, value, time } = raw;
  if (!done) return score === 0 && value === 0 && time === 0 ? { done, score, value, time } : null;
  if (!inRange(time, 86400000, 1) || !inRange(score, 1e9) || !inRange(value, 1e9)) return null;
  if (!task && value !== score) return null;
  if (task?.id === 'chain' && value > score) return null;
  if (task?.id === 'clips' && value > (COURSE_BY_ID[options.track]?.clips?.length ?? maxClips)) return null;
  if (scale(task) === 10 && value * 100 > time) return null;
  return { done, score, value, time };
}

export function compareBattle(a, b, options) {
  const left = validBattleResult(a, options);
  const right = validBattleResult(b, options);
  if (!left || !right) return 'pending';
  if (!left.done && !right.done) return 'void';
  const task = taskFor(options);
  // Crossing the line alone cannot win a technical challenge. Below the
  // target both starters keep a start in the table, with no win awarded.
  if (task && Math.max(left.value, right.value) < scale(task) * task.goal) return 'draw';
  if (left.done !== right.done) return left.done ? 'left' : 'right';
  if (left.value === right.value) return 'draw';
  return left.value > right.value ? 'left' : 'right';
}

export function battleBrief(options) {
  if (options?.pairBattle === 'score') return 'Один проезд. Побеждает пилот с большей суммой очков.';
  const task = taskFor(options);
  return task ? task.description + ' Для победы выполни цель и финишируй. Если справились оба, побеждает лучший результат.' : '';
}

function progressText(value, task) {
  const amount = scale(task) === 10 ? (value / 10).toFixed(1).replace('.', ',') : number(value);
  return amount + ' / ' + task.goal + ' ' + task.unit;
}

export function battleHint(run, options) {
  if (!run) return '';
  if (options?.pairBattle === 'score') return '1 × 1 · ' + number(run.total) + ' очк.';
  const task = taskFor(options);
  if (!task) return '';
  const v = taskValue(run, task);
  return (v >= scale(task) * task.goal ? '✓ ' : '') + task.title + ' · ' + progressText(v, task);
}

// Membership numbers are assigned by this room only. A replacement in
// the same lane must never inherit another pilot's series or their wins.
const SERIES_LIMIT = 18;
function pilot(entry) {
  if (!inRange(entry?.id, Number.MAX_SAFE_INTEGER, 1) || typeof entry.name !== 'string') return null;
  return { id: entry.id, name: nickname(entry.name) };
}
export function validBattleSeries(raw) {
  if (!Array.isArray(raw) || raw.length > SERIES_LIMIT) return null;
  const rows = [];
  for (const item of raw) {
    const entry = Array.isArray(item)
      ? { id: item[0], name: item[1], wins: item[2], starts: item[3] }
      : item;
    const driver = pilot(entry);
    if (!driver || !inRange(entry.starts, 1e6, 1) || !inRange(entry.wins, entry.starts) ||
        rows.some(row => row.id === driver.id)) return null;
    rows.push({ ...driver, wins: entry.wins, starts: entry.starts });
  }
  return rows;
}

export function packBattleSeries(series) {
  return (validBattleSeries(series) ?? []).map(({ id, name, wins, starts }) => [id, name, wins, starts]);
}

// Called once by the room owner after both results have arrived. Display
// refreshes and reconnects only read the resulting table.
export function nextBattleSeries(series, drivers, results, options) {
  const entries = validBattleSeries(series) ?? [];
  const left = pilot(drivers?.[0]), right = pilot(drivers?.[1]);
  const outcome = compareBattle(results?.[0], results?.[1], options);
  if (!left || !right || left.id === right.id || outcome === 'pending' || outcome === 'void') return entries;
  function update(driver, side) {
    const old = entries.find(e => e.id === driver.id);
    return {
      ...driver,
      wins: Math.min(1e6, (old?.wins || 0) + (outcome === side ? 1 : 0)),
      starts: Math.min(1e6, (old?.starts || 0) + 1),
    };
  }
  const rest = entries.filter(e => e.id !== left.id && e.id !== right.id);
  return [update(left, 'left'), update(right, 'right'), ...rest].slice(0, SERIES_LIMIT);
}

function standings(series, drivers) {
  const rows = validBattleSeries(series);
  if (!rows?.length) return '';
  rows.sort((a, b) => b.wins - a.wins || b.starts - a.starts || a.id - b.id);
  const latest = new Set(drivers.map(p => p.id));
  let rank = 1;
  const body = rows.map((row, i) => {
    if (i && row.wins !== rows[i - 1].wins) rank = i + 1;
    if (i >= 3 && !latest.has(row.id)) return '';
    return `<tr class="${latest.has(row.id) ? 'battleRecent' : ''}">
      <th scope="row"><i>${rank}</i><b>${row.name}</b></th>
      <td>${row.wins}</td><td>${row.starts}</td>
    </tr>`;
  }).join('');
  return `<table class="battleSeries">
    <thead><tr><th scope="col">Серия комнаты</th><th scope="col">Победы</th><th scope="col">Старты</th></tr></thead>
    <tbody>${body}</tbody>
  </table>`;
}

function lane(driver, result, task, won) {
  const tag = won ? icon('trophy') : '';
  let main, detail = '', meter = '';
  if (!result) main = 'В заезде';
  else if (!result.done) main = 'Сход';
  else {
    main = task ? progressText(result.value, task) : number(result.score) + ' очк.';
    if (task) {
      const target = scale(task) * task.goal;
      const percent = Math.min(100, Math.floor(result.value * 100 / target));
      meter = `<span class="battleMeter" aria-hidden="true"><i style="width:${percent}%"></i></span>`;
      if (result.value >= target) main = '✓ ' + main;
    }
    detail = `<small>${task ? number(result.score) + ' очк. · ' : ''}${formatTime(result.time / 1000)}</small>`;
  }
  return `<div class="battleLane${won ? ' battleWon' : ''}">
    <div>${tag}<b>${driver.name}</b></div><strong>${main}</strong>${meter}${detail}
  </div>`;
}

export function battlePanel(options, drivers, results, series = []) {
  const task = taskFor(options);
  if (!task && options?.pairBattle !== 'score') return '';
  const pair = [pilot(drivers?.[0]), pilot(drivers?.[1])];
  if (!pair[0] || !pair[1] || pair[0].id === pair[1].id) return '';
  const rows = pair.map((_, i) => validBattleResult(results?.[i], options));
  const outcome = compareBattle(rows[0], rows[1], options);
  const verdict = {
    pending: rows.some(Boolean) ? 'Ждём второго пилота' : 'Заезд идёт',
    draw: task && !rows.some(r => r?.value >= scale(task) * task.goal) ? 'Цель не взята' : 'Ничья',
    void: 'Оба сошли',
    left: 'Победа · ' + pair[0].name,
    right: 'Победа · ' + pair[1].name,
  }[outcome];
  return `<section class="battlePanel" aria-label="Итоги заезда один на один">
    <div class="battleRound">
      <div class="battleHeading"><span>1 × 1 · ${task?.title || 'По очкам'}</span><b>${verdict}</b></div>
      <div class="battleLanes">
        ${lane(pair[0], rows[0], task, outcome === 'left')}
        ${lane(pair[1], rows[1], task, outcome === 'right')}
      </div>
    </div>
    ${standings(series, pair)}
  </section>`;
}
