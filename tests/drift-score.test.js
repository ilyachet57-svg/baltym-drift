import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/physics.js';
import { Run } from '../src/session.js';
import { TRACKS } from '../src/tracks.js';
import { PLAZA } from '../src/plaza.js';
import { DEG } from '../src/math.js';
import { newProfile, reward } from '../src/profile.js';

function arc(run, seconds, deg = 32, { speed = 14, r = 0.36, lever = 0, gap = Infinity, forward = 1 } = {}) {
  run.angle = Math.abs(deg);
  run.drifting = Math.abs(deg) > 8.5 && forward > 0;
  run.car.u = run.car.speed = speed;
  run.car.beta = deg * DEG;
  run.car.r = Math.sign(deg) * r;
  run.car.hand = lever;
  run.pairGap = gap;
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    run.time += STEP;
    run.flow.step(run, forward * speed * STEP, STEP);
  }
  return run.total;
}
test('a flick, shallow weave, crawling, reverse and over-rotation earn nothing', () => {
  const run = new Run(TRACKS[0]);
  assert.equal(arc(run, 4, 11.9), 0);
  assert.equal(arc(run, 3, 39, { speed: 6 }), 0);
  assert.equal(arc(run, 1, 71), 0);
  assert.equal(arc(run, 1, 32, { forward: 0 }), 0);
  for (let i = 0; i < 60; i++) arc(run, 0.2, i % 2 ? 40 : -40);
  assert.equal(run.total, 0);
  assert.equal(run.transitions, 0);
  assert.equal(run.combo, 1);
});
test('only a second held arc links, and the base combo caps at two', () => {
  const run = new Run(TRACKS[0]);
  assert.ok(arc(run, 1) > 10);
  arc(run, 0.28, -37);
  arc(run, 0.4, 32);
  assert.equal(run.transitions, 0);
  arc(run, 0.8, -31);
  assert.equal(run.transitions, 1);
  arc(run, 0.8, 33);
  for (let i = 0; i < 5; i++) arc(run, 3, i % 2 ? -38 : 38);
  assert.equal(run.combo, 2);
  assert.ok(run.pending > 500);
  arc(run, 1.3, 0);
  assert.equal(run.combo, 1);
  assert.equal(run.pending, 0);
  assert.ok(run.score > 500);
});
test('holding the handbrake, impact recovery and a stationary circle cannot farm points', () => {
  const run = new Run(TRACKS[1]);
  const initial = arc(run, 1.4, 32, { lever: 0.8 });
  assert.ok(initial > 0);
  assert.equal(arc(run, 5, 39, { lever: 0.8 }), initial);
  run.hardTouch = run.time;
  assert.equal(arc(run, 0.4), initial);
  const lake = new Run(PLAZA);
  const first = arc(lake, 10, 36, { r: 0.74 });
  assert.ok(first > 0 && first < 2400);
  lake.bank();
  assert.equal(arc(lake, 25, 36, { r: 0.74 }), first);
  arc(lake, 2.4, 0, { r: 0 });
  assert.ok(arc(lake, 1) > first);
});
test('briefly driving past a flag is insufficient and a real outside clip pays once', () => {
  const t = TRACKS[0];
  const flag = t.clips[0];
  const run = new Run(t);
  const side = flag.side;
  run.near = { s: flag.s, offset: 0, yaw: 0 };
  run.car.yaw = -side * 33 * DEG;
  arc(run, 1, -side * 33);
  assert.equal(run.clipCount, 0);
  run.near.offset = side * (t.half - 3);
  arc(run, 0.38, side * 33);
  assert.equal(run.clipCount, 0);
  arc(run, 0.4, -side * 33);
  assert.equal(run.clipCount, 1);
  arc(run, 2, -side * 33);
  assert.equal(run.clipCount, 1);
  assert.ok(run.total > 175);
});
test('a scoreless completed lap does not mint credits or repair points', () => {
  const p = newProfile(),
    r = new Run(TRACKS[1]);
  const before = [p.credits, p.repairPoints];
  r.time = 40;
  r.completeLap();
  assert.equal(r.lastLap.credits, 0);
  assert.equal(r.reward, 0);
  assert.equal(reward(p, r), 0);
  assert.deepEqual([p.credits, p.repairPoints], before);
});
test('the same distance at real speed and angle pays more, and clean close tandem is still valuable', () => {
  const take = (a, boost = 1) => {
    const run = new Run(TRACKS[1]);
    run.pairBoost = boost;
    return arc(run, 3, a);
  };
  assert.ok(take(15) < take(34));
  assert.ok(take(40) > take(65));
  assert.ok(take(34, 8) > 7.8 * take(34));
});
