import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP } from '../src/physics.js';
import { DEG } from '../src/math.js';
import { buildsFor } from '../src/tuning.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';
import { autoBlip, drivingSettings, handLimit, leverAt, leverGas, leverPull } from '../src/pad-layout.js';
import { moderate } from '../src/tandem.js';

function hold(car, mode, time, controls) {
  let rate = 0;
  for (let i = 0; i < Math.round(time / STEP); ++i) {
    const before = car.beta;
    car.step(controls, STEP, mode);
    rate = Math.max(rate, Math.abs(car.beta - before) / STEP / DEG);
  }
  return rate;
}

function turn(mode, direction, model = 0, build = 1) {
  const car = new Car({ model, ...buildsFor(model)[build] });
  for (let i = 0; i < 10 / STEP && car.speed * 3.6 < 50; i++) car.step({ gas: 1 }, STEP, mode);
  if (!mode) {
    hold(car, mode, 0.73, { gas: 1, steer: direction });
    hold(car, mode, 0.28, { gas: 0.66, steer: -direction });
    hold(car, mode, 0.48, { gas: 0.66 });
  } else hold(car, mode, 1.9, { gas: 0.66, steer: direction * 0.88 });
  return car;
}

test('Older profiles get a linked 70% lever. Manual rev control follows the driver until explicitly changed', () => {
  const defaults = drivingSettings({});
  assert.equal(handLimit(defaults), 0.7);
  assert.equal(defaults.handClutch, true);
  assert.equal(autoBlip({ ...defaults, assist: 0 }), false);
  assert.equal(autoBlip({ ...defaults, assist: 1 }), false);
  assert.equal(autoBlip({ ...defaults, assist: 2 }), true);
  assert.equal(handLimit(drivingSettings({ handStrength: -1 })), 0);
  assert.equal(handLimit(drivingSettings({ handStrength: 108 })), 1);
  assert.equal(handLimit(drivingSettings({ handStrength: 'oops' })), 0.7);
  const p = newProfile();
  const storage = {
    setItem(_, v) {
      this.v = v;
    },
    getItem() {
      return this.v;
    },
  };
  for (const pressure of [0, 1, 41, 100]) {
    Object.assign(p.settings, { handStrength: pressure, handClutch: false, handBlip: true, assist: 0 });
    assert.ok(saveProfile(p, storage));
    const s = readProfile(storage).settings;
    assert.equal(s.handStrength, pressure);
    assert.equal(s.handClutch, false);
    assert.ok(autoBlip(s));
  }
});

test('Button holds the selected pressure until release. Progressive mode uses the vertical axis', () => {
  for (const handStrength of [0, 33, 70, 100]) {
    const buttons = drivingSettings({ handStrength });
    const smooth = drivingSettings({ handMode: 'smooth', handStrength });
    for (const dy of [-3, 0, 17, 41, 90, 180]) {
      assert.equal(leverPull(buttons, dy, 71) * handLimit(buttons), handStrength / 100);
      assert.equal(leverPull(smooth, dy, 71), leverAt(dy, 71));
    }
  }
});
test('Two thumb axes have separate dead zones and allow a powered exit without lifting the finger', () => {
  for (const w of [42, 72, 131]) {
    assert.equal(leverAt(-5, w), 1);
    assert.equal(leverAt(6, w), 1);
    assert.equal(leverGas(10, w), 0);
    assert.equal(leverGas(-10, w), 0);
    assert.ok(Math.abs(leverAt(7 + w * 0.47, w) - 0.5) < 0.0001);
    assert.equal(leverAt(2 * w, w), 0);
    assert.equal(leverGas(-2 * w, w), 1);
    assert.equal(leverGas(2 * w, w), 1);
  }
});

test('Hydraulic response scales continuously and a stronger pull locks the rear sooner', () => {
  const wheels = [0, 0.2, 0.45, 0.7, 1].map((hand) => {
    const c = new Car();
    c.reset({ x: 0, z: 0, yaw: 0 }, 15);
    c.gear = 2;
    hold(c, 0, 0.2, { hand, manual: true });
    assert.equal(c.hand, hand);
    assert.equal(c.clutch, hand ? 1 : 0);
    return c.wheel;
  });
  for (let i = 1; i < wheels.length; i++) assert.ok(wheels[i] < wheels[i - 1]);
  assert.ok(wheels[0] > 14 && wheels.at(-1) === 0);
});

test('Rear lock preserves front rolling, steerability, gear and speed across all body styles', () => {
  for (const m of [0, 1, 2])
    for (const direction of [-1, 1])
      for (const model of [0, 1, 2]) {
        const c = turn(m, direction, model);
        const entry = c.speed,
          gear = c.gear;
        assert.ok(c.beta * direction > 24 * DEG);
        hold(c, m, 0.8, { hand: 0.7, gas: 0.82 });
        const spin = c.frontSpin;
        hold(c, m, 0.2, { hand: 0.7, gas: 0.82 });
        assert.equal(c.wheel, 0);
        assert.ok(Math.abs(c.frontSpin - spin) > 0.05);
        assert.equal(c.brake, 0);
        assert.ok(c.gear === gear && c.clutch === 1 && c.rpm > 6000);
        assert.ok((entry - c.speed) * 3.6 < 9 && c.speed < entry && c.u > 0);
        const catchCar = turn(m, direction, model);
        hold(catchCar, m, 1, { hand: 0.7, gas: 0.82, steer: -direction * 0.42 });
        assert.ok((c.beta - catchCar.beta) * direction > 12 * DEG);
        hold(c, m, 0.25, { gas: 0.82 });
        assert.equal(c.gear, gear);
        assert.equal(c.clutch, 0);
        assert.ok(c.wheel > c.u && c.u > 0);
      }
});

test('A lift eases both directions without snapping, applying throttle or taking away the next transfer', () => {
  for (const m of [0, 1, 2])
    for (const direction of [-1, 1])
      for (const model of [0, 1, 2]) {
        const c = turn(m, direction, model);
        const first = c.beta * direction;
        const rate = hold(c, m, 0.5, {});
        assert.ok(first > 24 * DEG && c.beta * direction > first - 14 * DEG && rate < 50);
        assert.ok(c.throttle < 0.01 && c.brake === 0 && c.clutch === 0);
        if (!m) assert.ok(!c.swingLoad && !c.hang);
        const next = hold(c, m, 1.9, {});
        assert.ok(Math.abs(c.beta) < 3 * DEG && next < 56);
      }
});

test('Free revs alone do not push the chassis. The higher flywheel speed does spin the axle up on release', () => {
  const results = [{}, { blip: true }, { gas: 0.9 }].map((pedals) => {
    const c = turn(0, 1);
    hold(c, 0, 1, { hand: 0.75, ...pedals });
    const result = { rpm: c.rpm, speed: c.speed, gas: c.throttle, wheel: c.wheel };
    hold(c, 0, 0.2, {});
    return { ...result, after: c.wheel };
  });
  const [idle, blip, gas] = results;
  assert.ok(idle.rpm < 1000 && blip.rpm > 4900 && gas.rpm > blip.rpm + 1000);
  assert.ok(blip.gas < 0.01 && gas.gas > 0.85);
  assert.ok(results.every((item) => item.wheel === 0 && Math.abs(item.speed - idle.speed) < 0.03));
  assert.ok(blip.after > idle.after + 2 && gas.after > idle.after + 2);
});

test('Lever respects separate clutch, parking, manual shift rules and a clutch pedal held past release', () => {
  const c = turn(0, 1);
  hold(c, 0, 0.7, { hand: 1, handClutch: false, gas: 0.6, blip: true, manual: true });
  assert.equal(c.clutch, 0);
  assert.ok(c.rpm < 3000 && !c.autoClutch);
  hold(c, 0, 0.3, { hand: 1, gas: 0.9, manual: true });
  assert.equal(c.changeGear(1, true), 'clutch');
  hold(c, 0, 0.3, { clutch: 1, manual: true, gas: 1 });
  assert.equal(c.clutch, 1);
  assert.equal(c.changeGear(1, true), 'ok');
  assert.equal(c.gear, 3);
  assert.equal(c.autoClutch, false);
  c.reset({ x: 0, z: 0, yaw: 0 });
  hold(c, 2, 2, { hand: 1, blip: true });
  assert.ok(c.rpm < 1000 && c.wheel === 0 && c.speed === 0);
  hold(c, 2, 0.5, {});
  assert.ok(c.speed < 0.01 && !c.handRecovery && !c.lift && !c.autoClutch);
});

test('Corner and tandem brake assist cannot clamp the front axle during a lever pull and reengagement', () => {
  const c = turn(2, 1);
  for (const hand of [0.01, 0.7, 1]) {
    const input = { hand, gas: 0.78, handClutch: true, blip: true };
    assert.equal(moderate(c, input, [], STEP, true, 0.9), input);
    hold(c, 2, 0.55, input);
    const reset = { gas: 0.78 };
    assert.equal(moderate(c, reset, [], STEP, true, 0.9), reset);
  }
});
