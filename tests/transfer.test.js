import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP } from '../src/physics.js';
import { DEG } from '../src/math.js';
import { buildsFor } from '../src/tuning.js';
import { Lesson } from '../src/lesson.js';
import { TRACKS } from '../src/tracks.js';

function changeSide({
  dir = 1,
  level = 0,
  model = 0,
  assist = 2,
  launch = 4.8,
  hold = 2,
  gas = 1,
  tap = 0,
} = {}) {
  const c = new Car({ model, rack: level, engine: level, tires: level, springs: level });
  const drive = (seconds, steer) => {
    for (let i = 0; i < Math.round(seconds / STEP); i++) c.step({ gas: 1, steer: dir * steer }, STEP, assist);
  };
  drive(launch, 0);
  drive(hold, 1);
  const enter = (c.beta * dir) / DEG,
    speed = c.speed;
  let opposite = 0,
    cross = 0,
    returnSwing = 0,
    peakRate = 0,
    peak = 0;
  for (let i = 1; i <= 420; i++) {
    const previous = c.beta;
    c.step({ gas, steer: i <= tap / STEP ? -dir : 0 }, STEP, assist);
    const angle = (dir * c.beta) / DEG;
    peakRate = Math.max(peakRate, Math.abs(c.beta - previous) / DEG / STEP);
    peak = Math.max(peak, Math.abs(angle));
    if (!cross && angle < -1) cross = i * STEP;
    opposite = Math.max(opposite, -angle);
    if (cross && opposite > 5) returnSwing = Math.max(returnSwing, angle);
    assert.ok(c.speed > 0 && c.u > 0);
    assert.ok(Math.abs(c.steer) <= c.spec.lock * DEG);
  }
  return { enter, opposite, speed, cross, peakRate, returnSwing, peak, exit: (dir * c.beta) / DEG };
}

test('Steering release carries a sustained slide into one opposite arc under power', () => {
  const right = changeSide(),
    left = changeSide({ dir: -1 });
  for (const v of [right, left]) {
    assert.ok(v.speed * 3.6 > 48 && v.speed * 3.6 < 56);
    assert.ok(v.enter > 32 && v.enter < 42);
    assert.ok(v.opposite > 16 && v.opposite < 25);
    assert.ok(v.cross > 0.55 && v.cross < 1.15);
    assert.ok(v.returnSwing < 2 && Math.abs(v.exit) < 1);
    assert.ok(v.peakRate < 145);
  }
  assert.ok(Math.abs(left.opposite - right.opposite) < 0.3);
});

test('A short counter-tap deepens the transfer, a lift damps it, tiny corrections stay quiet', () => {
  const drift = changeSide();
  const flick = changeSide({ tap: 0.15 }),
    coast = changeSide({ gas: 0 });
  assert.ok(flick.opposite > drift.opposite + 5 && flick.opposite < 36);
  assert.ok(coast.opposite < drift.opposite * 0.6);
  assert.ok(changeSide({ hold: 0.42 }).opposite < 2);
  assert.ok(changeSide({ hold: 1 }).opposite > 12);
  assert.ok(Math.abs(changeSide({ tap: 3.5 }).exit + 37) < 4);
});

test('Stock and fully tuned cars catch the second arc at low and high speeds', () => {
  for (let model = 0; model < 3; model++)
    for (let level of [0, 3])
      for (let launch of [3.2, 6.3, 8.15])
        for (let assist of [1, 2]) {
          const result = changeSide({ model, level, launch, assist, tap: 0.15 });
          assert.ok(result.opposite > 12 && result.peak < 65);
          assert.ok(result.returnSwing < 4 && Math.abs(result.exit) < 1);
        }
});

test('Changing to manual or recovering clears the remembered slide', () => {
  const c = new Car();
  for (let i = 0; i < 820; i++) c.step({ gas: 1, steer: i > 575 ? 1 : 0 });
  assert.ok(c.swingLoad > 0.5);
  c.step({ gas: 1 }, STEP, 0);
  assert.equal(c.swingLoad, 0);
  for (let i = 0; i < 400; i++) c.step({ gas: 1, steer: 1 });
  assert.ok(c.swingLoad > 0.5);
  c.reset({ x: 0, z: 0, yaw: 0 }, 12);
  assert.equal(c.swingLoad, 0);
  assert.equal(c.paceBrake, 0);
  for (let i = 0; i < 270; i++) c.step({ gas: 1 });
  assert.equal(c.x, 0);
});

test('Practice waits for both inputs and measures the real lift-off arc on each build', () => {
  for (let model = 0; model < 3; model++)
    for (let level of [0, 3])
      for (let delay of [0, 32, 86]) {
        const r = new Lesson(TRACKS[1], { model, rack: level, tires: level, engine: level, springs: level });
        r.step({ gas: 1 });
        r.step({ steer: 1 });
        assert.equal(r.cue, 'ready');
        assert.equal(r.time, 0);
        let released = 0,
          minimum = 0,
          maximum = 0;
        for (let i = 0; i < 640 && !r.done; i++) {
          if (!released && r.cue === 'release') released = i + delay;
          r.step({ gas: 1, steer: released && i >= released ? 0 : 1 });
          minimum = Math.min(minimum, r.car.beta / DEG);
          maximum = Math.max(maximum, r.car.beta / DEG);
        }
        assert.ok(released && r.done && r.success && !r.countered && !r.onEdge);
        assert.ok(r.exit > 13 && r.entry > 26);
        assert.equal(r.exit, -minimum);
        assert.equal(r.entry, maximum);
      }
});

test('Сам measures real pedal control on the current build without applying steering or speed help', () => {
  for (let model = 0; model < 3; model++)
    for (const setup of buildsFor(model))
      for (const analog of [false, true]) {
        const run = new Lesson(TRACKS[1], { ...setup, model }, 0);
        assert.equal(run.modeLabel, 'Сам');
        assert.equal(run.car.spec.tune.finalDrive, setup.tune.finalDrive);
        assert.equal(run.car.gear, 2);
        run.step({ gas: 1 }, 0);
        run.step({ steer: 1 }, 0);
        assert.equal(run.cue, 'ready');
        let catchAt = Infinity,
          held = 0,
          longest = 0;
        for (let i = 0; i < 620 && !run.done; i++) {
          if (run.cue === 'release' && !Number.isFinite(catchAt)) catchAt = i + 22;
          const steer = i < catchAt ? 1 : i < catchAt + 30 ? -1 : 0;
          const gas = i < catchAt ? 1 : 0.6;
          run.step({ steer, gas, analog, manual: true }, 0);
          assert.equal(run.car.gear, 2);
          assert.equal(run.car.paceBrake, 0);
          assert.equal(run.car.hang, 0);
          assert.equal(run.car.swingLoad, 0);
          const angle = run.car.beta / DEG;
          if (i >= catchAt && angle >= 15 && angle <= 45 && run.car.u > 4 && !run.onEdge) held += STEP;
          else held = 0;
          longest = Math.max(longest, held);
        }
        assert.ok(run.done && run.success && run.longest >= 0.799, model + ' ' + setup.name + ' ' + analog);
        assert.equal(run.cue, 'caught');
        assert.ok(Math.abs(run.meanGas - 0.6) < 1e-5);
        assert.equal(run.longest, longest);
      }
});
test('Сам never credits a spin, or adds separated intervals into a hold', () => {
  const run = new Lesson(TRACKS[1], {}, 0);
  for (let i = 0; i < 620 && !run.done; i++) run.step({ gas: 1, steer: 1 }, 0);
  assert.ok(run.done && !run.success);
  assert.equal(run.longest, 0);
  const arc = new Lesson(TRACKS[1], {}, 0);
  arc.entry = 18;
  for (const angle of [18, 55, 33]) {
    for (let i = 0; i < 60; i++) {
      arc.time += STEP;
      arc.measureGas({ gas: angle === 18 ? 0.33 : 0.72, steer: 0 }, angle, STEP);
    }
  }
  assert.ok(!arc.success && Math.abs(arc.longest - 0.5) < 1e-6);
});
test('Sport keeps its own steering and completes the transfer with every preset', () => {
  for (let model = 0; model < 3; model++)
    for (const b of buildsFor(model)) {
      const r = new Lesson(TRACKS[1], { ...b, model }, 1);
      let caught = false;
      for (let i = 0; i < 620 && !r.done; i++) {
        if (r.cue === 'release') caught = true;
        r.step({ gas: 1, steer: caught ? 0 : 1 }, 1);
      }
      assert.ok(r.success && r.done && !r.gasLesson);
      assert.equal(r.modeLabel, 'Спорт');
      assert.ok(r.exit >= 10);
    }
});
