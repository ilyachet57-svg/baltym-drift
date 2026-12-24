import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/physics.js';
import { Run } from '../src/session.js';
import { PLAZA } from '../src/plaza.js';
import { DEG } from '../src/math.js';

test('a real backwards entry on the lake survives the catch but a full spin drops the chain', () => {
  for (const dir of [-1, 1]) {
    for (const spin of [false, true]) {
      const run = new Run(PLAZA, { engine: 3, rack: 3, springs: 3, tires: 3 });
      const car = run.car;
      car.reset({ x: 0, z: 0, yaw: 0 });
      for (let i = 0; i < Math.round(5.5 / STEP); i++) run.step({ gas: 1 }, 0);
      // One more tick of handbrake here makes the difference between a
      // recoverable entry past 90° and the nose rotating through 180°.
      for (let i = 0; i < Math.round(0.92 / STEP) + Number(spin); i++)
        run.step({ gas: 1, hand: 0.7, steer: dir }, 0);
      let peak = 0, backwards = 0, caught = false, spun = false;
      for (let i = 0; i < Math.round(4 / STEP); i++) {
        const a = dir * car.bodySlip;
        const points = run.pending;
        run.step({ gas: 0.5, steer: dir * (a < 0.54 ? 0 : a < 1.2 ? -0.68 : -1) }, 0);
        peak = Math.max(peak, run.angle);
        if (run.spinout) {
          spun = true;
          assert.equal(run.pending, 0);
          assert.equal(run.chain, 0);
        }
        if (car.u < 0 && !spin) {
          backwards += STEP;
          assert.ok(points > 0 && run.catching);
          assert.equal(run.pending, points);
          assert.equal(run.idle, 0);
        }
        if (!caught && backwards && car.u > 0) {
          assert.ok(run.pending > 0 && run.chain > 0);
          caught = true;
        }
      }
      assert.equal(spun, spin);
      if (spin) assert.ok(peak > 165 && run.total === 0);
      else assert.ok(peak > 100 && backwards > 1.8 && caught && run.total > 0);
    }
  }
});

// Prescribe travel along a straight so neither steering noise nor changes
// to a real course affect the timing of the scoring thresholds.
function straight(mode = 'online') {
  const run = new Run({
    at: (s, x) => ({ x, z: -s, yaw: 0 }),
    nearest: (_, z) => ({ s: -z, rx: 1, rz: 0, offset: 0, index: 0, yaw: 0 }),
    delta: (s, last) => s - last,
    gates: 1, spacing: 1000, length: 1000, clips: [], half: 10,
  }, {}, 0, mode);
  run.started = true;
  const car = run.car;
  run.arc = (seconds, angle, speed = 14, gear = 2) => {
    car.step = () => {
      car.speed = speed;
      car.yaw = car.bodySlip = angle * DEG;
      car.beta = Math.atan2(Math.sin(car.yaw), Math.abs(Math.cos(car.yaw)));
      car.u = speed * Math.cos(car.yaw);
      car.vx = 0;
      car.vz = -speed;
      car.z -= speed * STEP;
      car.gear = gear;
    };
    for (let i = 0; i < Math.round(seconds / STEP); i++) run.step({}, 0);
  };
  return run;
}

test('both online and solo can continue scoring at 82°, pause at 106° and link the next arc', () => {
  for (const mode of ['online', 'solo', 'pair']) {
    const run = straight(mode);
    run.arc(5, 38);
    assert.ok(run.combo > 1);
    const normal = run.total;
    run.arc(3, 82);
    assert.ok(run.pending > normal);
    const { chain, combo, pending } = run;
    run.arc(1.6, 106);
    assert.equal(run.chain, chain);
    assert.equal(run.combo, combo);
    assert.equal(run.pending, pending);
    run.arc(0.45, 34);
    run.arc(0.6, -32);
    assert.ok(run.pending > pending);
    assert.equal(run.transitions, 1);
    assert.ok(run.combo > combo);
  }
});

test('no reward for reverse travel, prolonged backwards, crawling or a spin', () => {
  for (const [angle, gear] of [[106, 2], [135, 2], [106, -1]]) {
    const run = straight();
    run.arc(3, 38);
    assert.ok(run.total > 0);
    run.arc(3, angle, 14, gear);
    assert.ok(run.spinout);
    assert.equal(run.total, 0);
  }
  const slow = straight();
  slow.arc(3, 38);
  const before = slow.total;
  slow.arc(5, 86, 3);
  assert.equal(slow.total, before);
  assert.equal(slow.chain, 0);
});

test('cup and training keep their existing spin threshold', () => {
  for (const mode of ['cup', 'practice']) {
    const run = straight(mode);
    run.arc(2, 38);
    run.arc(0.1, 82);
    assert.ok(run.spinout);
    assert.equal(run.pending, 0);
  }
});
