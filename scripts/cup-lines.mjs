// Offline trainer for the lead car. Run from the project root:
// node scripts/cup-lines.mjs                      audit all 24 stored passes
// node scripts/cup-lines.mjs 0 8500 106           stage ID, proposals, random seed
// Review the six proposed pedal/steering sequences before changing cup-drivers.js.
// Re-run the audit, then node scripts/cup-grid.mjs --write and the Cup tests.
// The game never imports this script.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { CupRun } from '../src/cup-run.js';
import { CUP_TRACKS, turnAt } from '../src/cup-course.js';
import { CUP_PILOTS, DEMOS, STOCK, tape } from '../src/cup-drivers.js';
import { STEP } from '../src/physics.js';
import { recordedPass } from './cup-grid.mjs';

const copy = (x) => Object.assign(Object.create(Object.getPrototypeOf(x)), x);
function snapshot(s) {
  const leader = copy(s.leader);
  leader.car = copy(s.leader.car);
  const judge = copy(s.judge);
  judge.fills = [...s.judge.fills];
  judge.cursors = [...s.judge.cursors];
  return { ...s, leader, judge };
}

function start(track, rival = 0, repeat = false) {
  const run = new CupRun(track, STOCK, { type: 'battle', rival, lead: false, repeat });
  return { leader: run.foe, judge: run.lineJudge, ticks: 0, meters: 0, angle: 0, drift: 0, speed: 0 };
}

// Reuse only an unchanged prefix during search. Drive a real Rival at the
// normal physics rate, without contact from a chase car. The judge measures
// actual bumper positions. A separate full CupRun below verifies the result.
function measure(track, controls, previous, firstChange = 0) {
  const cache = previous ? previous.cache.slice(0, 1 + Math.floor(firstChange / 4)) : [start(track)];
  const s = snapshot(cache.at(-1));
  const { leader, judge } = s;
  const plan = track.cup;
  leader.inputs = controls;
  while (!judge.done && s.ticks < 75 / STEP) {
    if (leader.dist - plan.spawn >= cache.length * controls.metres * 4) cache.push(snapshot(s));
    s.ticks++;
    const before = judge.progress;
    leader.drive({ lead: false }, STEP);
    const hit = leader.project(STEP);
    judge.step(leader.car, leader.near, leader.dist, STEP, hit);
    const ds = judge.progress - before;
    if (ds <= 0) continue;
    const sign = turnAt(plan, before + ds * 0.5);
    if (!sign) continue;
    // Weight by judged distance. Crawling and lingering in a single corner
    // earn no extra coverage. Ignore designated transition windows.
    const angle = (sign * leader.car.beta * 180) / Math.PI;
    if (angle >= 15 && angle <= 55) s.drift += ds;
    s.angle += ds * angle;
    s.meters += ds;
    s.speed += ds * leader.car.speed * 3.6;
  }
  if (!judge.done) judge.fail('Таймаут');
  const meters = s.meters || 1;
  return { controls, cache, judge, drift: s.drift / meters, angle: s.angle / meters, speed: s.speed / meters };
}

function report(track, candidate) {
  const { controls, judge, drift, angle, speed } = candidate;
  const result = judge.report();
  assert.deepEqual(result, recordedPass(track, controls).result().self);
  return { ...result, drift: +(drift * 100).toFixed(1), angle: +angle.toFixed(1), speed: +speed.toFixed(1) };
}

export function auditLead(track, level, repeat) {
  const initial = start(track, level, repeat);
  const controls = initial.leader.inputs;
  assert.equal(controls, CUP_PILOTS[level].runs[track.id][Number(repeat)]);
  return report(track, measure(track, controls, { cache: [initial] }));
}

// Different safety margins at the snowbank. Penalise a single bad zone
// separately so perfect clips elsewhere cannot compensate for skipping one.
const margins = [
  { floor: 0.40, target: 0.58 },
  { floor: 0.67, target: 0.80 },
  { floor: 0.955, target: 1 },
];
function merit(candidate, level) {
  const { judge: j, drift } = candidate;
  if (j.zero || j.hits || j.late || j.transitions !== j.plan.switches.length) return -Infinity;
  const { floor, target } = margins[level];
  const miss = Math.max(0, floor - Math.min(...j.fills));
  const spread = j.fills.reduce((sum, v) => sum + Math.abs(v - target), 0) / j.fills.length;
  const line = Math.abs(j.line - 40 * target);
  return j.angle + j.style + 52 * drift - 105 * miss - 16 * spread - 1.5 * line;
}

// Keep more than one line into the early corners for the OMT rematch.
function similar(a, b) {
  if (a.metres !== b.metres) return false;
  let differences = 0;
  for (let i = 0; i < Math.floor(a.sequence.length * 0.73); i++) {
    if (a.sequence[i] !== b.sequence[i] && ++differences >= 3) return false;
  }
  return true;
}

function retain(pool, candidate, level) {
  const value = merit(candidate, level);
  if (!Number.isFinite(value) || (pool.length >= 8 && pool.at(-1).value >= value)) return;
  const index = pool.findIndex((x) => similar(x.candidate.controls, candidate.controls));
  if (index >= 0) {
    if (pool[index].value >= value) return;
    pool.splice(index, 1);
  }
  pool.push({ candidate, value });
  pool.sort((a, b) => b.value - a.value);
  if (pool.length > 8) pool.pop();
}

// Each row runs from left to right lock at a fixed throttle/brake setting.
const steering = ['9753102468a', 'ecbdf', 'jhgik', 'omlnp'];
const commands = '0123456789abcdefghijklmnop';
function mutate(sequence, pick) {
  const keys = sequence.split('');
  const start = 1 + pick(keys.length - 3);
  let first = start;
  const edits = 1 + pick(2);
  for (let i = 0; i < edits; i++) {
    const index = Math.max(1, Math.min(keys.length - 1, start + (i ? pick(7) - 3 : 0)));
    const other = Math.max(0, Math.min(keys.length - 1, index + (pick(2) ? -1 : 1)));
    const chain = steering.find((x) => x.includes(keys[index]));
    const next = chain[chain.indexOf(keys[index]) + (pick(2) ? 1 : -1)];
    if (pick(3) && next) keys[index] = next;
    else if (pick(2) && keys[other] !== keys[index]) keys[index] = keys[other];
    else keys[index] = commands[pick(commands.length)];
    first = Math.min(first, index);
  }
  return { first, next: keys.join('') };
}

function search(track, trials, seed) {
  const pick = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  };
  const groups = CUP_PILOTS.map(() => []);
  const seen = new Set();
  function add(candidate) {
    seen.add(candidate.controls.sequence);
    groups.forEach((pool, level) => retain(pool, candidate, level));
  }
  add(measure(track, DEMOS[track.id]));
  for (const pilot of CUP_PILOTS) {
    for (const controls of pilot.runs[track.id]) add(measure(track, controls));
  }
  if (groups.some((pool) => !pool.length)) throw Error('No clean baseline on ' + track.cup.label);
  for (let n = 0; n < trials; n++) {
    const pool = groups[pick(5) > 2 ? 2 : pick(groups.length)];
    const original = pool[pick(pick(pool.length) + 1)].candidate;
    const { metres, sequence } = original.controls;
    const { first, next } = mutate(sequence, pick);
    if (seen.has(next)) continue;
    add(measure(track, tape(metres, next), original, first));
  }
  for (const [level, pool] of groups.entries()) {
    if (pool.length < 2) throw Error('Need more proposals to find a distinct repeat');
    for (const [attempt, { candidate }] of pool.slice(0, 2).entries()) {
      const { metres, sequence } = candidate.controls;
      console.log(JSON.stringify({ id: track.id, level, attempt, metres, sequence, ...report(track, candidate) }));
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [id, trials, seed = 56] = process.argv.slice(2).map(Number);
  if (id !== undefined) {
    if (!CUP_TRACKS[id] || !Number.isInteger(trials) || trials < 1 || !Number.isInteger(seed)) {
      throw Error('Usage: node scripts/cup-lines.mjs [stageId trials [seed]]');
    }
    search(CUP_TRACKS[id], trials, seed);
  } else {
    for (const track of CUP_TRACKS) {
      for (const level of CUP_PILOTS.keys()) {
        for (const repeat of [false, true]) {
          console.log(JSON.stringify({ id: track.id, level, repeat, ...auditLead(track, level, repeat) }));
        }
      }
    }
  }
}
