import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP } from '../src/physics.js';
import { clamp, DEG } from '../src/math.js';
import { Run, Coach } from '../src/session.js';
import { TRACKS } from '../src/tracks.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';

function drive(c, mode, seconds, input) {
  let peak = 0,
    rate = 0,
    low = 90,
    lock = 0;
  for (let i = 0; i < Math.round(seconds / STEP); i++) {
    const steer = c.steer;
    c.step(input, STEP, mode);
    assert.ok(Math.abs(c.steer - steer) <= c.spec.rackRate * DEG * STEP + 1e-8);
    assert.ok(Math.abs(c.steer) <= c.spec.lock * DEG && c.u >= 0);
    peak = Math.max(peak, Math.abs(c.beta / DEG));
    rate = Math.max(rate, Math.abs(c.r / DEG));
    low = Math.min(low, Math.abs(c.beta / DEG));
    lock = Math.max(lock, Math.abs(c.steer / DEG));
  }
  return { peak, rate, low, lock, angle: c.beta / DEG };
}
function launch(mode, level = 0, model = 0, s = 5) {
  const c = new Car({ model, rack: level, springs: level, tires: level, engine: level });
  drive(c, mode, s, { gas: 1 });
  return c;
}
test('A 620 ms turn followed by a 260 ms catch stays forward across all cars, racks and speeds', () => {
  for (const mode of [0, 1])
    for (let model = 0; model < 3; model++)
      for (const level of [0, 1, 2, 3])
        for (const s of [3.2, 4.1, 5, 6.2, 7.7])
          for (const steer of [-1, 1]) {
            const c = launch(mode, level, model, s);
            const into = drive(c, mode, 0.62, { steer, gas: 1 });
            const correction = drive(c, mode, 0.26, { steer: -steer, gas: 1 });
            const release = drive(c, mode, 1.3, { gas: 0.4 });
            assert.ok(steer * into.angle > 2 && Math.max(into.peak, correction.peak, release.peak) < 42);
            // On a free rack the continuing 40% pedal may sustain the arc.
            // A real lift should still let the tyres straighten the car.
            if (mode === 0) {
              assert.ok(Math.abs(release.angle) < 24);
              const coast = drive(c, mode, 1.3, { gas: 0 });
              assert.ok(Math.abs(coast.angle) < 2);
            } else assert.ok(Math.abs(release.angle) < 9);
          }
});
test('Manual steering gives opposite lock only on request, and momentum survives a short lift', () => {
  for (const steer of [-1, 1])
    for (const level of [0, 3]) {
      const c = launch(0, level);
      const hold = drive(c, 0, 0.73, { steer, gas: 1 });
      assert.ok(hold.angle * steer > 13 && hold.peak < 25);
      assert.ok(c.steer * steer > 12 * DEG);
      const counter = drive(c, 0, 0.29, { steer: -steer, gas: 1 });
      assert.ok(counter.lock > 0.81 * c.spec.lock);
      assert.ok(c.steer * steer < -35 * DEG);
      const lift = drive(c, 0, 0.16, { gas: 0 });
      assert.ok(c.throttle < 0.1 && lift.low > 29 && lift.peak < 45);
      const coast = drive(c, 0, 1.1, { gas: 0.4 });
      assert.ok(coast.angle * steer > 4 && coast.peak < 43);
      const exit = drive(c, 0, 2, { gas: 0 });
      assert.ok(Math.abs(exit.angle) < 1 && c.speed > 10);
      assert.equal(c.swingLoad, 0);
      assert.equal(c.hang, 0);
      c.reset({ x: 0, z: 0, yaw: 0 });
      assert.equal(c.rackVelocity, 0);
      assert.equal(c.spinDemand, 0);
    }
});
test('Holding full lock and power with no catch can still spin a manual car', () => {
  for (const steer of [-1, 1]) {
    const c = launch(0);
    let reversed = false;
    for (let i = 0; i < Math.round(2.2 / STEP); i++) {
      c.step({ steer, gas: 1 }, STEP, 0);
      assert.ok(steer * c.steer > 0);
      if (c.u < 0) reversed = true;
    }
    assert.ok(reversed);
  }
});
test('Manual driver can meter drift angle with just the pedal after the same catch', () => {
  for (const steer of [-1, 1]) {
    const [lift, steady, full] = [0.38, 0.6, 1].map((gas) => {
      const c = launch(0);
      drive(c, 0, 0.73, { steer, gas: 1 });
      drive(c, 0, 0.28, { steer: -steer, gas });
      const arc = drive(c, 0, 1.16, { gas });
      assert.ok(Math.abs(c.throttle - gas) < 0.001);
      assert.ok(!c.paceBrake && !c.hang && !c.swingLoad);
      return arc.angle * steer;
    });
    assert.ok(lift > 6 && lift < 20 && steady > lift + 10 && full > steady + 7 && full < 52);
  }
});
test('A brief Sport pedal correction preserves a slide, a long lift still unwinds it', () => {
  const m = 1;
  for (const l of [0, 3])
    for (let model = 0; model < 3; model++) {
      const c = launch(m, l, model);
      const entry = drive(c, m, 2.1, { gas: 1, steer: 1 });
      const lift = drive(c, m, 0.16, { gas: 0, steer: 1 });
      assert.ok(c.throttle < 0.21);
      const follow = drive(c, m, 1.1, { gas: 1, steer: 1 });
      assert.ok(entry.angle - Math.min(lift.low, follow.low) < 9);
      assert.ok(follow.angle > 23);
      const coast = drive(c, m, 2, { gas: 0, steer: 0 });
      assert.ok(Math.abs(coast.angle) < 3);
    }
});
test('Sport catches full-power direction changes without arresting the slide', () => {
  for (const l of [0, 3])
    for (let model = 0; model < 3; model++) {
      const c = launch(1, l, model);
      const entry = drive(c, 1, 1.7, { gas: 1, steer: 1 });
      const transfer = drive(c, 1, 1.8, { gas: 1, steer: -1 });
      assert.ok(entry.angle > 31 && transfer.angle < -28);
      assert.ok(transfer.rate > 55 && transfer.rate < 115);
      assert.ok(transfer.peak < 61);
    }
});
test('Analogue and digital response change how fast the driver reaches lock, preserving the rack and steering limits', () => {
  for (const mode of [0, 1, 2]) {
    const press = (response, analog) => {
      const c = launch(mode);
      drive(c, mode, 0.11, { steer: 1, gas: 1, response, analog });
      const turn = c.turn;
      // In manual mode use the first arc, before a catch is necessary.
      const arc = drive(c, mode, mode === 0 ? 0.6 : 2.5, { steer: 1, gas: 1, response, analog });
      return { turn, angle: arc.angle };
    };
    const [soft, normal, fast] = [0, 1, 2].map((i) => press(i, false));
    assert.ok(soft.turn < normal.turn && normal.turn < fast.turn);
    assert.ok(press(1, true).turn > normal.turn);
    assert.ok(Math.abs(soft.angle - fast.angle) < 3);
  }
  let raw;
  const store = {
    setItem: (_, v) => {
      raw = v;
    },
    getItem: () => raw,
  };
  assert.equal(readProfile(store).settings.response, 1);
  const p = newProfile();
  p.settings.response = 2;
  saveProfile(p, store);
  assert.equal(readProfile(store).settings.response, 2);
  p.settings.response = -5;
  saveProfile(p, store);
  assert.equal(readProfile(store).settings.response, 0);
});
test('Sport and a manual driver that actively countersteers can finish each ice circuit stock and tuned', () => {
  for (const track of TRACKS)
    for (const mode of [0, 1])
      for (const level of [0, 3]) {
        const cfg = { rack: level, engine: level, tires: level, springs: level };
        const run = new Run(track, cfg),
          driver = new Coach(track, 0, cfg);
        driver.car = run.car;
        let spun = false,
          player = driver,
          corrections = 0;
        for (let i = 0; i < 120 / STEP && !run.done; i++) {
          if (i % 6 === 0) {
            driver.near = run.near;
            driver.plan(1.02);
            // The coach suggests a path curvature, not a physical rack input.
            // A test driver samples once per 50 ms and explicitly counters
            // both the slide and its rate. Never feed this back into gameplay.
            if (mode === 0) {
              const c = run.car;
              const course = (c.ay * Math.cos(c.beta) + c.ax * Math.sin(c.beta)) / Math.max(4, c.speed);
              const steer = clamp(driver.steer * 0.55 - 1.15 * c.beta - 0.43 * (c.r - course), -1, 1);
              player = { steer, gas: driver.gas, brake: driver.brake, analog: true };
              if (steer * c.beta < -0.05) corrections++;
            }
          }
          run.step(player, mode);
          if (run.car.u < 0 || Math.abs(run.car.beta) > 78 * DEG) spun = true;
        }
        assert.ok(
          run.done && run.check === track.gates && !spun && run.driftTime > 6 && run.score > 0,
          track.name + ' ' + mode + ' ' + level
        );
        if (mode === 0) assert.ok(corrections >= 20);
        assert.equal(run.car.paceBrake, 0);
      }
});
