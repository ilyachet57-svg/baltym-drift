import { avatarId } from './avatars.js';
import { nickname } from './profile.js';
import { ROOM_SIZE } from './netcode.js';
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
    !uint(t.attempt, 2) ||
    !uint(t.series, 65535) ||
    !t.series ||
    t.light !== daylight(t.light) ||
    !Array.isArray(t.drivers) ||
    !t.drivers.length ||
    t.drivers.length > ROOM_SIZE
  )
    return null;
  const clean = [];
  const seats = new Set();
  for (const p of t.drivers) {
    if (
      !p ||
      !uint(p.slot, ROOM_SIZE - 1) ||
      seats.has(p.slot) ||
      typeof p.name !== 'string' ||
      typeof p.here !== 'boolean' ||
      typeof p.ready !== 'boolean' ||
      !Array.isArray(p.scores) ||
      p.scores.length !== 2 ||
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
  return { id: t.id, light: t.light, series: t.series, attempt: t.attempt, drivers: clean };
}

export const inRun = (t) => t.attempt > 0 && t.drivers.some((p) => p.scores[t.attempt - 1] === null);
export const finished = (t) => t.attempt === 2 && !inRun(t);
export const canLaunch = (t) =>
  !inRun(t) &&
  t.attempt < 2 &&
  t.drivers.length >= 2 &&
  t.drivers.every((p) => !p.slot || !p.here || p.ready);

export function order(t) {
  const rows = t.drivers.map((p) => ({
    ...p,
    marks: p.scores.map((row) => (row ? qualifyingMark({ score: points(row), fills: row.slice(4) }) : 0)),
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
  if (t.attempt || typeof name !== 'string' || t.drivers.length >= ROOM_SIZE) return;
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
    t.attempt === 2 ||
    inRun(t) ||
    typeof on !== 'boolean'
  )
    return false;
  const p = t.drivers.find((v) => v.slot === slot && v.here);
  if (!p || p.ready === on) return false;
  p.ready = on;
  return true;
}
export function launch(t) {
  if (!canLaunch(t)) return false;
  t.attempt++;
  for (const p of t.drivers) {
    p.ready = false;
    if (!p.here) p.scores[t.attempt - 1] = 0;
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
  t.attempt = 0;
  t.id = id;
  t.drivers = t.drivers.filter((p) => p.here).map((p) => driver(p.slot, p.name, p.avatar));
  return true;
}
