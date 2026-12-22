import { CUT, FILL } from './cup-series.js';

const key = 'baltym-cup-honors-v1';
// Scores travel in tenths. The same catalogue describes the pilot's private
// progress and the public evidence on a driver's card. No award IDs on wire.
export const HONORS = [
  ['Первая квала', 'Набери 32 балла и заполни хотя бы одну зону на 25% за один проезд.', 'flag', 'high', 320],
  ['На одной волне', 'Проведи зачётный проезд на квале с друзьями.', 'users', 'live', 1],
  ['Чистая линия', 'Возьми каждую зону минимум на 25% без касаний снежного вала.', 'route', 'coverage', 25],
  ['Клуб 60', 'Набери 60 баллов за одну попытку.', 'race', 'high', 600],
  ['Держи угол', 'Получи за угол не меньше 30 баллов из 40.', 'steer', 'angle', 300],
  ['Вторая подача', 'Прибавь 10 баллов в Q2 после зачётной Q1.', 'go', 'gain', 100],
  ['Под копирку', 'Две попытки от 45 баллов с разницей до 3 баллов.', 'copy', 'stable', 450],
  ['Весь Балтым', 'Пройди квалу на всех четырёх конфигах.', 'location', 'tracks', 4],
  ['На тумбе', 'Войди в тройку в парных баттлах Кубка.', 'star', 'medals', 1],
  ['Золото Балтыма', 'Выиграй финал ТОП-4.', 'trophy', 'victories', 1],
  ['Снайпер', 'Заполни все зоны на 60% без касаний вала.', 'snow', 'coverage', 60],
  ['Клуб 80', 'Набери 80 баллов в зачётном проезде.', 'timer', 'high', 800],
  ['Хет-трик', 'Выиграй три финала Кубка.', 'trophy', 'victories', 3],
].map(([name, detail, icon, key, goal], i) => ({ name, detail, icon, key, goal, i }));
export const unlocked = (row) => HONORS.filter((a) => row?.[a.key] >= a.goal);

function pass(row) {
  if (!Array.isArray(row)) return 0;
  const [line, angle, style, , ...fills] = row;
  const score = line + angle + style;
  return score >= CUT * 10 && fills.some((p) => p >= FILL) ? score : 0;
}
const keys = ['high', 'coverage', 'angle', 'live', 'gain', 'stable', 'victories', 'medals', 'series'];
export class CupJournal {
  constructor(storage, old = []) {
    this.storage = storage;
    let previous;
    try {
      previous = JSON.parse(storage?.getItem(key));
    } catch {}
    this.rows = Array.from({ length: 4 }, (_, i) => {
      const row = {};
      for (const field of keys) {
        const x = previous?.[i]?.[field];
        row[field] = Number.isSafeInteger(x) && x > 0 ? x : 0;
      }
      // Recover only facts contained in old personal bests. Never submit
      // synthetic runs, zones, or previous private results to the service.
      const legacy = old[i];
      if (legacy?.best >= CUT) row.high = Math.max(row.high, Math.round(legacy.best * 10));
      row.victories = Math.max(row.victories, legacy?.wins || 0);
      row.medals = Math.max(row.medals, row.victories, legacy?.place > 0 && legacy.place <= 3 ? 1 : 0);
      return row;
    });
  }
  get career() {
    const out = { tracks: this.rows.filter((r) => r.high).length };
    for (const k of keys) {
      const values = this.rows.map((r) => r[k]);
      out[k] = ['victories', 'medals', 'series'].includes(k)
        ? values.reduce((a, b) => a + b, 0)
        : Math.max(...values);
    }
    return out;
  }
  record(cup) {
    const row = this.rows[cup.track];
    const [q1, q2 = 0] = cup.passes.map(pass);
    if (!row || (!q1 && !q2)) return null;
    const before = unlocked(this.career);
    if (this.last?.race !== cup.race) {
      row.series++;
      this.last = { race: cup.race, count: 0, placed: false };
    }
    if (this.last.placed || (!cup.place && this.last.count >= cup.passes.length)) return null;
    this.last.count = cup.passes.length;
    row.high = Math.max(row.high, q1, q2);
    if (cup.mode === 'live') row.live = 1;
    if (q1 && q2) {
      row.gain = Math.max(row.gain, q2 - q1);
      if (Math.abs(q2 - q1) <= 30) row.stable = Math.max(row.stable, Math.min(q1, q2));
    }
    for (const r of cup.passes) {
      if (!pass(r)) continue;
      row.angle = Math.max(row.angle, r[1]);
      if (!r[3]) row.coverage = Math.max(row.coverage, Math.min(...r.slice(4)));
    }
    if (cup.place) {
      this.last.placed = true;
      if (cup.place === 1) row.victories++;
      if (cup.place <= 3) row.medals++;
    }
    try {
      this.storage?.setItem(key, JSON.stringify(this.rows));
    } catch {}
    return unlocked(this.career).filter((a) => !before.includes(a));
  }
}
