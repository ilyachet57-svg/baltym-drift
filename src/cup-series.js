import { CUP_TRACKS } from './cup-course.js';
import { QUALIFYING, OTHER_HEATS } from './cup-grid.js';

const STORE = 'baltym-cup-v1';
export const CUT = 32;
export const FILL = 25;
export const OMT = 2;
export const ROUNDS = ['Полуфинал', 'За третье место', 'Финал'];
const tenth = (n) => Math.round(n * 10) / 10;
const valid = (n) => Number.isFinite(n) && n >= 0 && n <= 100;

// Both cutoffs apply to a single pass. A good line on one pass must not
// qualify a higher, entirely off-line mark from the other pass.
export const qualifyingMark = ({ score, fills }) =>
  score >= CUT && fills?.some((n) => n >= FILL) ? score : 0;

// A challenge contains the two marks only. No driver info, room tokens
// or install ID are put in the link, and no server records come from it.
export function cupLink(hash) {
  const match = /^#cup(?:=([0-3])(?:\.(\d{1,4})\.(\d{1,4}))?)?$/.exec(hash);
  if (!match) return null;
  const id = Number(match[1] || 0);
  const target = match[2] === undefined ? null : [Number(match[2]) / 10, Number(match[3]) / 10];
  if (target && !target.every(valid)) return null;
  return { id, target };
}
export function cupHash(id, attempts) {
  const scores = attempts.map((v) => (v.fills && valid(v.score) ? qualifyingMark(v) : v.score));
  if (scores.length !== 2 || !scores.every(valid) || !Number.isInteger(id) || !CUP_TRACKS[id]) return null;
  return '#cup=' + id + '.' + scores.map((v) => Math.round(v * 10)).join('.');
}

export class CupRecords {
  constructor(storage) {
    this.rows = CUP_TRACKS.map(() => ({ best: 0, place: 0, wins: 0 }));
    try {
      this.storage = storage || globalThis.localStorage;
      const rows = JSON.parse(this.storage.getItem(STORE));
      for (const [i, row] of this.rows.entries()) {
        const saved = rows?.[i];
        if (!saved) continue;
        if (valid(saved.best)) row.best = tenth(saved.best);
        if ([1, 2, 3, 4].includes(saved.place)) row.place = saved.place;
        if (Number.isSafeInteger(saved.wins) && saved.wins >= 0) row.wins = saved.wins;
      }
    } catch {
      /* Safari with persistent storage disabled. */
    }
  }
  save(id, score, place = 0) {
    const row = this.rows[id];
    if (!row || !valid(score)) return false;
    const pb = score > row.best;
    row.best = Math.max(score, row.best);
    if (place && (!row.place || place < row.place)) row.place = place;
    if (place === 1) row.wins++;
    if (pb || place) {
      try {
        this.storage.setItem(STORE, JSON.stringify(this.rows));
      } catch {
        /* Still keep the result for this tab. */
      }
    }
    return pb;
  }
}

// A higher top mark advances first. Break an equal top mark with the
// other pass, and preserve the original order in an absolute tie.
export function compareMarks(a, b) {
  return Math.max(...b) - Math.max(...a) || Math.min(...b) - Math.min(...a);
}
export function decision(points, repeat, higher) {
  const gap = tenth(points[0] - points[1]);
  if (!repeat && Math.abs(gap) <= OMT) return 'omt';
  return gap > 0 || (!gap && higher) ? 'win' : 'loss';
}
function sum(a, b) {
  return [tenth(a[0] + b[0]), tenth(a[1] + b[1])];
}

export function otherBattle(id, first, second) {
  const battles = OTHER_HEATS[id];
  for (let n = 0; n < 2; n++) {
    const a = battles[first][second][n],
      b = battles[second][first][n];
    const total = sum(a, [b[1], b[0]]);
    const verdict = decision(total, n === 1, true);
    if (verdict !== 'omt')
      return {
        first,
        second,
        total,
        repeat: !!n,
        winner: verdict === 'win' ? first : second,
        loser: verdict === 'win' ? second : first,
      };
  }
}

export class CupSeries {
  constructor(id = 0, target = null) {
    this.id = id;
    this.track = CUP_TRACKS[id];
    this.target = target;
    this.attempts = [];
    this.ranking = [];
    this.next = { type: 'qual', attempt: 1 };
    this.matches = [];
    this.place = 0;
    this.result = null;
  }
  get best() {
    return Math.max(0, ...this.attempts.map(qualifyingMark));
  }
  get rival() {
    return this.match?.rival;
  }
  beginRound(round, rival, repeat = false) {
    const higher = this.seed < this.ranking.findIndex((row) => row.driver === rival);
    this.match = { round, rival, repeat, higher, heats: [], points: [0, 0] };
    this.matches.push(this.match);
    this.next = { type: 'battle', round, rival, lead: higher, repeat, heat: 1 };
  }
  qualify(self) {
    this.attempts.push(self);
    if (this.attempts.length === 1) {
      this.next = { type: 'qual', attempt: 2 };
      return;
    }
    const marks = this.attempts.map(qualifyingMark);
    this.next = null;
    if (this.target) this.duel = Math.sign(compareMarks(this.target, marks));
    if (!marks.some(Boolean)) return;
    this.ranking = [
      ...QUALIFYING[this.id].map((scores, driver) => ({ driver, scores })),
      { driver: -1, scores: marks },
    ];
    this.ranking.sort((a, b) => compareMarks(a.scores, b.scores));
    this.seed = this.ranking.findIndex((row) => row.driver === -1);
    const rival = this.ranking[3 - this.seed].driver;
    const other = this.ranking.filter((row) => row.driver !== -1 && row.driver !== rival);
    this.parallel = otherBattle(this.id, other[0].driver, other[1].driver);
    this.beginRound(0, rival);
  }
  battle(heat) {
    const match = this.match;
    match.heats.push({ cup: heat.cup, points: heat.points });
    match.points = sum(match.points, heat.points);
    if (match.heats.length === 1) {
      this.next = { ...this.next, lead: !this.next.lead, heat: 2 };
      return;
    }
    match.verdict = decision(match.points, match.repeat, match.higher);
    if (match.verdict === 'omt') return this.beginRound(match.round, match.rival, true);
    const won = match.verdict === 'win';
    if (match.round === 0)
      return this.beginRound(won ? 2 : 1, won ? this.parallel.winner : this.parallel.loser);
    this.place = (match.round === 2 ? 1 : 3) + (won ? 0 : 1);
    this.next = null;
  }
  finish(run, records) {
    if (!run.done || run.cup !== this.next || run.track !== this.track) return;
    const result = { ...run.result(), cup: run.cup, match: this.match };
    this.result = result;
    if (run.cup.type === 'qual') this.qualify(result.self);
    else this.battle(result);
    result.pb = records.save(
      this.id,
      result.self.zero || result.cup.type !== 'qual' ? 0 : qualifyingMark(result.self),
      this.place
    );
    return result;
  }
}
