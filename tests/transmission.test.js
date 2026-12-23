import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP, gearSpeed } from '../src/physics.js';

const origin = { x: 0, z: 0, yaw: 0 };
const fitted = { flywheel: 1, shifter: 1, hydro: 1 };
const models = [0, 1, 2];

function hold(c, seconds, controls, assist = 0) {
  for (let i = 0; i < Math.round(seconds / STEP); ++i) c.step(controls, STEP, assist);
}
function timeTo(c, controls, condition) {
  for (let i = 1; i <= 2 / STEP; ++i) {
    c.step(controls, STEP, 0);
    if (condition()) return i * STEP;
  }
  assert.fail('Timed out waiting for drivetrain response');
}

test('Gear preview in km/h inverts actual shaft speed for every forward gear and final drive', () => {
  for (const finalDrive of [350, 390, 410, 430, 444, 470]) {
    const c = new Car({ tune: { finalDrive } });
    for (let gear = 1; gear <= 5; gear++) {
      const kmh = gearSpeed(gear, 6000, finalDrive);
      const wheelRpm = (kmh / 3.6) * 60 / (2 * Math.PI * 0.298);
      assert.ok(Math.abs(wheelRpm * c.ratios[gear - 1] - 6000) < 1e-8);
    }
  }
  assert.equal(gearSpeed(2, 7200, 444).toFixed(2), '86.75');
  for (const gear of [0, -1, 6, 1.5, '2']) assert.equal(gearSpeed(gear, 6000, 410), 0);
  assert.equal(gearSpeed(2, NaN, 410), 0);
  assert.equal(gearSpeed(2, 6000, 0), 0);
});

test('Light flywheel revs and sheds revs faster with less angular momentum for a clutch kick', () => {
  for (const model of models) {
    const [regular, light] = [0, 1].map((flywheel) => {
      const c = new Car({ model, flywheel });
      const full = { gas: 1, clutch: 1, manual: true };
      const rise = timeTo(c, full, () => c.rpm >= 6000);
      hold(c, 1, full);
      const fall = timeTo(c, { clutch: 1, manual: true }, () => c.rpm <= 2500);
      assert.equal(c.speed, 0);
      c.reset(origin, 15);
      c.gear = 2;
      hold(c, 1, full);
      const revs = c.rpm;
      hold(c, 0.15, { manual: true });
      return { rise, fall, revs, kick: c.wheel - c.u };
    });
    assert.ok(regular.rise - light.rise > 0.045 && regular.fall - light.fall > 0.045);
    assert.ok(Math.abs(regular.revs - light.revs) < 20);
    assert.ok(light.kick > 0 && light.kick < regular.kick - 0.5);
  }
});

test('Short throw restores drive earlier, retaining manual clutch and overrev guards', () => {
  for (const model of models) {
    const [regular, short] = [0, 1].map((shifter) => {
      const c = new Car({ model, shifter });
      c.reset(origin, 13);
      c.rpm = 6200;
      c.throttle = 0.6;
      assert.equal(c.changeGear(1, true), 'clutch');
      assert.equal(c.changeGear(1), 'ok');
      const delay = c.shift;
      hold(c, 0.1, { manual: true, gas: 0.6 });
      const wheel = c.wheel;
      c.reset(origin, 24);
      c.gear = 2;
      assert.equal(c.changeGear(-1, true, 1), 'rpm');
      assert.equal(c.changeGear(1, true, 1), 'ok');
      const strict = c.shift;
      c.reset(origin, 15);
      c.step({ gas: 1 });
      assert.equal(c.gear, 2);
      const up = c.shift;
      c.reset(origin, 14);
      c.gear = 3;
      c.step({ gas: 0.5 });
      assert.equal(c.gear, 2);
      return { delay, wheel, strict, up, down: c.shift };
    });
    assert.ok(short.wheel > regular.wheel + 0.5);
    for (const key of ['delay', 'strict', 'up', 'down']) assert.equal(short[key], regular[key] * 0.7);
  }
});

test('Vertical lever follows pressure sooner without changing its limit, clutch choice or foot brake', () => {
  for (const model of models) {
    const [regular, quick] = [0, 1].map((hydro) => {
      const c = new Car({ model, hydro });
      c.reset(origin, 15);
      c.gear = 2;
      const pull = timeTo(c, { hand: 0.7 }, () => c.hand === 0.7);
      const lock = pull + timeTo(c, { hand: 0.7 }, () => !c.wheel);
      assert.equal(c.hand, 0.7);
      assert.equal(c.brake, 0);
      assert.equal(c.clutch, 1);
      const release = timeTo(c, {}, () => !c.hand);
      c.reset(origin, 15);
      c.gear = 2;
      hold(c, 0.3, { hand: 0.4, handClutch: false, manual: true, blip: true });
      assert.equal(c.hand, 0.4);
      assert.equal(c.clutch, 0);
      assert.equal(c.freeGas, 0);
      assert.ok(c.wheel > 0);
      return { pull, release, lock };
    });
    assert.ok(quick.pull < regular.pull && quick.release < regular.release && quick.lock < regular.lock);
  }
});

test('Combined hardware changes neither steady fifth-gear speed nor available tyre grip', () => {
  for (const model of models) {
    const stock = new Car({ model }), built = new Car({ model, ...fitted });
    assert.equal(built.spec.mu, stock.spec.mu);
    assert.equal(built.peakTorque, stock.peakTorque);
    for (const c of [stock, built]) {
      c.reset(origin, 43);
      c.gear = 5;
      hold(c, 35, { manual: true, gas: 1 });
    }
    assert.ok(stock.speed > 43);
    assert.equal(built.speed, stock.speed);
    assert.equal(built.rpm, stock.rpm);
  }
});
