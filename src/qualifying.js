import { avatarId } from './avatars.js';
import { nickname } from './profile.js';
import { roomCode } from './netcode.js';
export const QUAL_SIZE = 4;
import { daylight } from './rules.js';
import { CUP_TRACKS } from './cup-course.js';
import { compareMarks, qualifyingMark } from './cup-series.js';

// Compact judging sheets for a private two-pass session. A pending pass
// is null, an incomplete pass is 0. No video, controls or garage data.
export function sheet(report) {
  if (report.zero || !report.score) return 0;
  return [...report.parts.map((n) => Math.round(n * 10)), report.hits, ...report.fills];
}
export const points = (v) => (v ? (v[0] + v[1] + v[2]) / 10 : 0);
const uint = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;

function validSheet(track, row) {
  if (row === 0) return true;
  if (!Array.isArray(row) || row.length !== track.cup.zones.length + 4) return false;
  const [line, angle, style, hits, ...fills] = row;
  if (!uint(line, 400) || !uint(angle, 400) || !uint(style, 200) || !uint(hits, 65535)) return false;
  if (style > Math.max(0, 200 - 10 * hits) || !fills.every((n) => uint(n, 100))) return false;
  // A published line mark and the percentages round independently.
  const plan = track.cup;
  const filled = fills.reduce((n, f, i) => n + f * plan.zones[i].weight, 0);
  return Math.abs(line - Math.max(0, (4 * filled) / plan.weight - 20 * hits)) <= 2.501;
}

function driver(slot, name, avatar) {
  return {
    slot,
    name: nickname(name),
    avatar: avatarId(avatar),
    here: true,
    ready: false,
    scores: [null, null],
  };
}

export function newGrid(id, light, name, avatar) {
  return { id, light: daylight(light), series: 1, attempt: 0, drivers: [driver(0, name, avatar)] };
}

export function readGrid(t, slot) {
  if (
    !t ||
    !uint(t.id, CUP_TRACKS.length - 1) ||
    !uint(t.attempt, t.seeds ? 4 : 2) ||
    !uint(t.series, 65535) ||
    !t.series ||
    t.light !== daylight(t.light) ||
    !Array.isArray(t.drivers) ||
    !t.drivers.length ||
    t.drivers.length > QUAL_SIZE
  )
    return null;
  const clean = [];
  const seats = new Set();
  for (const p of t.drivers) {
    if (
      !p ||
      !uint(p.slot, QUAL_SIZE - 1) ||
      seats.has(p.slot) ||
      typeof p.name !== 'string' ||
      typeof p.here !== 'boolean' ||
      typeof p.ready !== 'boolean' ||
      !Array.isArray(p.scores) ||
      p.scores.length !== Math.max(2, t.attempt) ||
      !p.scores.every((row, i) =>
        row === null ? i >= t.attempt - 1 : i < t.attempt && validSheet(CUP_TRACKS[t.id], row)
      )
    )
      return null;
    seats.add(p.slot);
    clean.push({
      slot: p.slot,
      name: nickname(p.name),
      avatar: avatarId(p.avatar),
      here: p.here,
      ready: p.ready,
      scores: p.scores,
    });
  }
  if (!clean.some((p) => p.slot === 0 && p.here) || !clean.some((p) => p.slot === slot && p.here))
    return null;
  const grid = { id: t.id, light: t.light, series: t.series, attempt: t.attempt, drivers: clean };
  if (t.seeds !== undefined) {
    if (!Array.isArray(t.seeds) || t.seeds.length < 2 || t.seeds.length > QUAL_SIZE ||
        typeof t.drawId !== 'string' || !/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/.test(t.drawId) ||
        t.attempt < 2 || (t.seeds.length === 2 && t.attempt > 3) ||
        clean.some(p => p.scores[1] === null)) return null;
    // Keep the original draw even when a seeded opponent leaves. Never allow
    // an extra slot, a duplicate or an unqualified driver into the bracket.
    const seed = order(grid).filter(p => p.best && (p.here || t.seeds.includes(p.slot))).map(p => p.slot);
    if (seed.length !== t.seeds.length || seed.some((s,i)=>s !== t.seeds[i])) return null;
    grid.seeds = seed;
    grid.drawId = t.drawId;
    for (let q=3; q<=t.attempt; q++) {
      const active = entrants(grid, q);
      if (!active.length || clean.some(p => !active.includes(p.slot) && p.scores[q-1] !== 0)) return null;
    }
  }
  return grid;
}

export const inRun = (t) => t.attempt > 0 && t.drivers.some((p) => p.scores[t.attempt - 1] === null);
export const finalPass = (t) => t.seeds?.length > 2 ? 4 : 3;
export const roundName = (t, q) => q < 3 ? 'Q' + q : q === finalPass(t) ? 'Финал' : 'Полуфинал';
export const rankedSeeds = t => order(t).filter(p => p.here && p.best).map(p => p.slot);
export function draw(t) {
  if (t.seeds || t.attempt !== 2 || inRun(t)) return false;
  const seats = rankedSeeds(t);
  if (seats.length < 2) return false;
  t.seeds = seats;
  t.drawId = roomCode()+roomCode(); // local achievement ID, never the invitation code
  for (const p of t.drivers) p.ready = false;
  return true;
}
export function official(row) {
  return row ? qualifyingMark({score:points(row),fills:row.slice(4)}) : 0;
}
export function pairs(t,q) {
  const s = t.seeds;
  if (!s || q < 3 || q > finalPass(t)) return [];
  if (s.length === 2) return [[s[0],s[1]]];
  if (q === 3) return [[s[0],s[3]],[s[1],s[2]]];
  return [pairs(t,3).map(pair=>winner(t,3,pair))];
}
export function winner(t,q,pair) {
  const [a,b] = pair;
  if (b == null && q === 3 && t.seeds.length === 3) return a;
  if (q > t.attempt || a == null || b == null) return;
  const scores = pair.map(slot=>t.drivers.find(p=>p.slot===slot)?.scores[q-1]);
  if (scores.some(row=>row==null)) return;
  const [x,y] = scores.map(official);
  if (!x && !y) return;
  if (x === y) return t.seeds.indexOf(a)<t.seeds.indexOf(b)?a:b;
  return x > y ? a : b;
}
export function entrants(t,q=t.attempt+1) {
  return q<=2?t.drivers.map(p=>p.slot):pairs(t,q).filter(pair=>pair.every(slot=>slot!=null)).flat();
}
export const due = (t,p) => p.here && entrants(t).includes(p.slot);
export const finished = (t) => !inRun(t) && (t.seeds
  ? t.attempt === finalPass(t) || !t.drivers.some(p=>due(t,p))
  : t.attempt === 2);
export function podium(t) {
  if (!t.seeds || !finished(t) || t.attempt !== finalPass(t)) return null;
  const pair=pairs(t,t.attempt)[0];
  const top=winner(t,t.attempt,pair);
  if (top == null) return null;
  return [top,pair.find(slot=>slot!==top)];
}
export const canLaunch = (t) =>
  !inRun(t) &&
  !finished(t) &&
  t.drivers.length >= 2 &&
  t.drivers.every((p) => !p.slot || !due(t,p) || p.ready);

export function order(t) {
  const rows = t.drivers.map((p) => ({
    ...p,
    scores: p.scores.slice(0,2),
    marks: p.scores.slice(0,2).map(official),
  }));
  rows.sort((a, b) => compareMarks(a.marks, b.marks) || a.slot - b.slot);
  for (const [i, row] of rows.entries()) {
    row.best = Math.max(...row.marks);
    row.place = !row.best ? 0 : i && !compareMarks(rows[i - 1].marks, row.marks) ? rows[i - 1].place : i + 1;
    row.bestIndex = row.best
      ? row.marks[1] > row.marks[0]
        ? 1
        : 0
      : points(row.scores[1]) > points(row.scores[0])
        ? 1
        : 0;
  }
  return rows;
}

// Only the session owner mutates the grid. A report is bound to the link
// that supplied it, the series and the attempt, and is final once accepted.
export function admit(t, name, avatar) {
  if (t.attempt || typeof name !== 'string' || t.drivers.length >= QUAL_SIZE) return;
  let slot = 1;
  while (t.drivers.some((p) => p.slot === slot)) slot++;
  t.drivers.push(driver(slot, name, avatar));
  return slot;
}
export function leaveGrid(t, slot) {
  const p = t.drivers.find((v) => v.slot === slot);
  if (!p || !slot || !p.here) return false;
  if (!t.attempt) t.drivers = t.drivers.filter((v) => v !== p);
  else {
    p.here = p.ready = false;
    if (p.scores[t.attempt - 1] === null) p.scores[t.attempt - 1] = 0;
  }
  return true;
}
export function ready(t, slot, series, attempt, on) {
  if (
    series !== t.series ||
    attempt !== t.attempt + 1 ||
    !slot ||
    finished(t) ||
    inRun(t) ||
    typeof on !== 'boolean'
  )
    return false;
  const p = t.drivers.find((v) => v.slot === slot && v.here);
  if (!p || !due(t,p) || p.ready === on) return false;
  p.ready = on;
  return true;
}
export function launch(t) {
  if (!canLaunch(t)) return false;
  const active = entrants(t);
  t.attempt++;
  for (const p of t.drivers) {
    p.ready = false;
    p.scores[t.attempt - 1] = p.here && active.includes(p.slot) ? null : 0;
  }
  return true;
}
export function record(t, slot, series, attempt, row) {
  if (!t.attempt || series !== t.series || attempt !== t.attempt || !validSheet(CUP_TRACKS[t.id], row))
    return false;
  const p = t.drivers.find((v) => v.slot === slot && v.here);
  if (!p || p.scores[t.attempt - 1] !== null) return false;
  p.scores[t.attempt - 1] = row;
  return true;
}
export function rematch(t, id) {
  if (!finished(t) || !uint(id, CUP_TRACKS.length - 1) || t.series >= 65535) return false;
  t.series++;
  delete t.seeds;
  delete t.drawId;
  t.attempt = 0;
  t.id = id;
  t.drivers = t.drivers.filter((p) => p.here).map((p) => driver(p.slot, p.name, p.avatar));
  return true;
}
