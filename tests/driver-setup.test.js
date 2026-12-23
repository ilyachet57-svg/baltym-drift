import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP } from '../src/physics.js';
import { newProfile, readProfile, saveProfile, upgrade, current } from '../src/profile.js';
import { vehicleSpec, PARTS, cleanConfig } from '../src/specs.js';
import {
  ADJUSTMENTS,
  BUILDS,
  tuneValues,
  applySetup,
  personalSetup,
  rememberSetup,
  matchesSetup,
  pedalPower,
} from '../src/tuning.js';
import { padConfig, readGamepad, assignBinding } from '../src/pad-input.js';
import { moderate } from '../src/tandem.js';
import { mountBuild } from '../src/winter-build.js';

const start = { x: 0, z: 0, yaw: 0 };
function drive(car, seconds, input, assist = 0) {
  for (let i = 0; i < Math.round(seconds / STEP); i++) car.step({ manual: true, ...input }, STEP, assist);
  return car;
}
function persist(p) {
  let raw;
  const store = {
    getItem: () => raw,
    setItem: (_, v) => {
      raw = v;
    },
  };
  assert.ok(saveProfile(p, store));
  return readProfile(store);
}

test('Throttle map keeps both stops and halfway calibration at its default', () => {
  for (const { tune } of BUILDS) {
    assert.equal(pedalPower(0, tune.pedal), 0);
    assert.equal(pedalPower(1, tune.pedal), 1);
    let last = 0;
    for (let i = 1; i <= 100; i++) {
      const part = pedalPower(i / 100, tune.pedal);
      assert.ok(part > last && part <= 1);
      last = part;
    }
  }
  assert.equal(pedalPower(0.5, 50), 0.5);
  assert.ok(pedalPower(0.5, 0) < 0.35 && pedalPower(0.5, 100) > 0.65);
});
test('Manual 1-5, rev limiter and downshift guards work independently of steering assistance', () => {
  for (const mode of [0, 1, 2]) {
    const c = drive(new Car(), 6, { gas: 1 }, mode);
    assert.equal(c.gear, 1);
    assert.ok(c.rpm > 6900 && c.rpm <= 7440);
    const one = c.speed;
    assert.equal(c.changeGear(1), 'ok');
    drive(c, 4, { gas: 1 }, mode);
    assert.equal(c.gear, 2);
    assert.ok(c.speed > one * 1.35);
    assert.equal(c.changeGear(-1), 'rpm');
    assert.equal(c.gear, 2);
    for (const g of [3, 4, 5]) {
      assert.equal(c.changeGear(1), 'ok');
      assert.equal(c.gear, g);
    }
    assert.equal(c.changeGear(1), 'limit');
    assert.equal(c.changeGear(4), 'limit');
    c.reset(start);
    drive(c, 6, { gas: 1, manual: false }, mode);
    assert.ok(c.gear >= 2);
  }
});
test('Manual neutral and reverse never swap pedals, with a guard in both directions', () => {
  for (const mode of [0, 1, 2]) {
    const c = new Car();
    drive(c, 0.65, { brake: 1 }, mode);
    assert.equal(c.gear, 1);
    assert.equal(c.changeGear(-1), 'ok');
    drive(c, 1, { gas: 1 }, mode);
    assert.equal(c.gear, 0);
    assert.ok(c.speed < 0.01 && c.rpm > 7200);
    assert.equal(c.changeGear(-1), 'ok');
    drive(c, 2, { gas: 1 }, mode);
    assert.ok(c.u < -3 && c.gear === -1);
    assert.equal(c.changeGear(-1), 'limit');
    assert.equal(c.changeGear(1), 'ok');
    assert.equal(c.changeGear(1), 'stop');
    drive(c, 2, { brake: 1 }, mode);
    assert.ok(c.speed < 0.3);
    assert.equal(c.changeGear(1), 'ok');
    drive(c, 2, { gas: 1 }, mode);
    assert.ok(c.u > 3);
    assert.equal(c.changeGear(-1), 'ok');
    assert.equal(c.changeGear(-1), 'stop');
    assert.equal(c.gear, 0);
    drive(c, 0.2, { manual: false }, mode);
    assert.equal(c.gear, 1);
  }
});
test('Clutch isolates the wheels and opening it has a stronger effect with stored flywheel energy', () => {
  for (const manual of [true, false]) {
    const c = drive(new Car(), 1, { gas: 1, clutch: 1, manual });
    assert.ok(c.rpm > 7300 && c.speed < 0.04 && c.wheel < 0.04);
    drive(c, 0.15, { gas: 1, manual });
    assert.ok(c.wheel > 8 && c.speed < 1);
  }
  const wheels = [0, 1].map((gas) => {
    const c = new Car();
    c.reset(start, 7);
    c.gear = 2;
    drive(c, 0.8, { gas, clutch: 1 });
    drive(c, 0.14, { gas: 0.4 });
    return c.wheel;
  });
  assert.ok(wheels[1] - wheels[0] > 4);
  const c = new Car();
  assert.equal(c.changeGear(1, true), 'clutch');
  assert.equal(c.gear, 1);
  // A second finger can request the gear during the same physics tick.
  assert.equal(c.changeGear(1, true, 1), 'ok');
  assert.equal(c.changeGear(-1, false), 'ok');
  drive(c, 0.09, { clutch: 1 });
  assert.equal(c.changeGear(1, true), 'ok');
  c.reset(start);
  assert.equal(c.clutch, 0);
  assert.equal(c.couplingTime, 0);
  assert.equal(c.gear, 1);
});
test('All original setup dials affect the driving model, including wheel speed difference on an open diff', () => {
  function sample(key, value) {
    const c = new Car({ tune: { [key]: value } });
    c.reset(start, 12);
    c.gear = 2;
    drive(c, 0.6, { gas: 0.62, steer: 1 });
    drive(c, 0.3, { gas: 0.5, steer: -1 });
    drive(c, 0.16, { gas: 0.4 });
    const data = {
      trail: Math.abs(c.steer),
      pedal: c.throttle,
      finalDrive: c.rpm,
      diff: Math.abs(c.split),
      rearGrip: Math.abs(c.beta),
    };
    drive(c, 0.35, { brake: 0.5 });
    data.brakes = c.wheel;
    return data[key];
  }
  const deltas = { trail: 0.08, pedal: 0.23, finalDrive: 1000, diff: -0.2, rearGrip: -0.07, brakes: 0.65 };
  for (const { key, low, high } of ADJUSTMENTS.filter(({key})=>Object.hasOwn(deltas,key))) {
    const delta = sample(key, high) - sample(key, low);
    assert.ok(delta / deltas[key] > 1, key + ' ' + delta);
  }
});
test('Each car stores a separate unlocked mechanical build without changing paint, damage or points', () => {
  let p = newProfile();
  const store = { setItem() {} };
  p.credits = 100000;
  for (const n of [1, 2, 3]) {
    const levels = Object.fromEntries(PARTS.map(({ key }) => [key, n]));
    assert.ok(mountBuild(p, { ...levels, tune: BUILDS[1].tune }, false, store));
  }
  assert.ok(applySetup(p, BUILDS[0]));
  p.credits = 0;
  p.dents[0] = 1;
  current(p).paint = 3;
  current(p).number = 81;
  for (const { key } of PARTS) {
    for (const level of [1, 2, 3, 0]) {
      assert.ok(upgrade(p, key));
      assert.equal(current(p)[key], level);
    }
    assert.ok(upgrade(p, key, -1));
    assert.equal(current(p)[key], 3);
  }
  assert.equal(upgrade(p, 'paint'), false);
  assert.equal(upgrade(p, 'rack', 6), false);
  assert.ok(applySetup(p, BUILDS[1]));
  p.tuning[0].diff = 25;
  rememberSetup(p);
  const favorite = personalSetup(p);
  assert.ok(applySetup(p, BUILDS[3]));
  p.tuning[0].diff = 65;
  assert.ok(!matchesSetup(favorite, personalSetup(p)));
  p.model = 1;
  assert.ok(applySetup(p, BUILDS[2]));
  rememberSetup(p);
  p = persist(p);
  assert.ok(matchesSetup(personalSetup(p), BUILDS[2]));
  p.model = 0;
  assert.equal(p.tuning[0].diff, 65);
  assert.deepEqual(p.savedSetups[0], favorite);
  assert.ok(applySetup(p, p.savedSetups[0]));
  assert.ok(matchesSetup(personalSetup(p), favorite));
  assert.equal(p.tuning[0].diff, 25);
  assert.equal(current(p).number, 81);
  assert.equal(current(p).paint, 3);
  assert.equal(p.dents[0], 1);
  assert.equal(p.credits, 0);
  assert.ok(!('tune' in cleanConfig({ ...current(p), tune: p.tuning[0] })));
});
test('Legacy profiles retain existing parts. Setup import clamps invalid sliders to safe steps', () => {
  const old = { garage: [{ engine: 2, rack: 1 }], settings: { assist: 0 } };
  const p = persist(old);
  assert.equal(p.garage[0].engine, 2);
  assert.equal(p.garage[0].rack, 1);
  assert.deepEqual(p.tech, ['rack:1', 'engine:2']);
  assert.equal(p.settings.manual, false);
  assert.equal(p.settings.clutch, true);
  assert.equal(p.settings.assist, 0);
  assert.deepEqual(p.tuning[0], tuneValues());
  const cfg = {
    tune: { trail: 4, pedal: 'max', rearGrip: -60, brakes: 777, finalDrive: 387, diff: -1, unknown: 1 },
  };
  assert.deepEqual(vehicleSpec(cfg).tune, {
    ...tuneValues(),
    trail: 5,
    pedal: 50,
    rearGrip: -10,
    brakes: 75,
    finalDrive: 385,
    diff: 0,
  });
  assert.deepEqual(tuneValues({ diff: NaN, trail: Infinity }), tuneValues());
});
test('Manual gears and clutch survive corner assistance and remapping on a gamepad', () => {
  const pad = { buttons: Array(17).fill(0), axes: [0.5] };
  pad.buttons[7] = 0.42;
  pad.buttons[12] = 1;
  pad.buttons[4] = 0.85;
  const defaults = padConfig();
  const auto = readGamepad(pad, defaults);
  assert.equal(auto.up, false);
  assert.equal(auto.gas, 1);
  const manual = readGamepad(pad, defaults, {}, true);
  assert.equal(manual.up, true);
  assert.equal(manual.gas, 0.42);
  assert.equal(manual.clutch, 0.85);
  assert.equal(manual.down, false);
  pad.buttons[12] = 0;
  pad.buttons[13] = 1;
  let v = readGamepad(pad, defaults, {}, true);
  assert.ok(v.down && !v.up && !v.brake);
  assert.ok(assignBinding(defaults, 'clutch', { type: 'button', i: 13 }));
  v = readGamepad(pad, padConfig(defaults), {}, true);
  assert.equal(v.clutch, 1);
  assert.equal(v.down, true);
  const migrated = padConfig({ map: { hand: { type: 'button', i: 4 }, camera: { type: 'button', i: 12 } } });
  v = readGamepad(pad, migrated, {}, true);
  assert.equal(v.hand, 0.85);
  assert.equal(v.clutch, 0);
  assert.equal(v.up, false);
  const c = drive(new Car(), 3, { gas: 1 });
  const assisted = moderate(c, { gas: 0.9, clutch: 1, manual: true }, [], 0.1, false, 1);
  assert.ok(assisted.brake > 0);
  assert.equal(assisted.clutch, 1);
  assert.equal(assisted.manual, true);
});
