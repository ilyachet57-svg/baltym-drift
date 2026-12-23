import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP } from '../src/physics.js';
import { DEG } from '../src/math.js';
import { buildsFor, applySetup, personalSetup, matchesSetup, rememberSetup } from '../src/tuning.js';
import { newProfile } from '../src/profile.js';
import { mountBuild } from '../src/winter-build.js';

function accelerate(config, kmh) {
  const car = new Car(config);
  for (let i = 0; car.speed * 3.6 < kmh && i < 12 / STEP; i++) car.step({ gas: 1 }, STEP, 0);
  assert.ok(car.speed * 3.6 >= kmh);
  return car;
}

function drive(car, seconds, steer, gas, analog, manual) {
  const pedal = { steer, gas, analog, manual };
  for (let i = 0; i < Math.round(seconds / STEP); i++) car.step(pedal, STEP, 0);
  assert.ok(car.u > 0);
  return car.beta / DEG;
}

test('Automatic in Сам holds second when third lacks tractive force. Strong engines still shift up', () => {
  const stock = accelerate({}, 60);
  assert.equal(stock.gear, 2);
  assert.equal(stock.shift, 0);
  assert.equal(accelerate({}, 75).gear, 3);
  assert.equal(accelerate({ engine: 3, tires: 3, rack: 3, springs: 3 }, 65).gear, 3);
  drive(stock, 0.73, 1, 1);
  drive(stock, 0.28, -1, 0.6);
  assert.ok(drive(stock, 1.16, 0, 0.6) > 10);
  assert.equal(stock.gear, 2);
  const fixed = accelerate({}, 50);
  drive(fixed, 4, 0, 1, false, true);
  assert.equal(fixed.gear, 2);
  assert.ok(fixed.speed * 3.6 > 70);
});

test('Model-specific presets reuse unlocked parts and leave the saved custom configuration intact', () => {
  const p = newProfile();
  const store = { setItem() {} };
  p.credits = 100000;
  assert.equal(applySetup(p, buildsFor(0)[1]), false);
  for (const preset of buildsFor(0).slice(1)) assert.ok(mountBuild(p, preset, false, store));
  p.credits = 0;
  const sets = [];
  for (let model = 0; model < 3; model++) {
    p.model = model;
    const available = buildsFor(model);
    assert.deepEqual(
      available.map((b) => b.name),
      ['Завод', 'Парный', 'Угол', 'Перекладки']
    );
    assert.ok(applySetup(p, available[1]));
    const preset = personalSetup(p);
    sets.push(preset);
    p.tuning[model].pedal = 20 + model * 5;
    rememberSetup(p);
    assert.ok(applySetup(p, available[3]));
    assert.ok(matchesSetup(personalSetup(p), available[3]));
    assert.ok(matchesSetup(preset, buildsFor(model)[1]));
    assert.equal(p.savedSetups[model].tune.pedal, 20 + model * 5);
    assert.equal(p.credits, 0);
  }
  assert.equal(new Set(sets.map((b) => JSON.stringify(b.tune))).size, 3);
});

for (const analog of [false, true]) {
  const method = analog ? 'Analogue steering' : 'Touch arrows';
  test(method + ': a driver in Сам can change the angle with gas alone on every drift preset', () => {
    for (let model = 0; model < 3; model++)
      for (const setup of buildsFor(model).slice(1))
        for (const speed of [45, 50, 60, 65])
          for (const direction of [-1, 1]) {
            const config = { ...setup, model };
            const name = [model, setup.name, speed, direction].join(' ');
            // All three drivers make the same turn and apply the same opposite
            // lock. Only the pedal varies from the start of the correction.
            const [low, mid, high] = [0.38, 0.6, 1].map((gas) => {
              const car = accelerate(config, speed);
              drive(car, 0.73, direction, 1, analog);
              drive(car, 0.28, -direction, gas, analog);
              const slide = direction * drive(car, 1.16, 0, gas, analog);
              assert.equal(car.gear, 2, name);
              assert.ok(!car.paceBrake && !car.hang && !car.swingLoad, name);
              return slide;
            });
            assert.ok(mid > low + 9 && high > mid + 7 && high < 66, name);
            // Keep the entire entry and catch identical. Vary only the throttle
            // once a slide has already developed, this time in manual second.
            const [lift, hold, add] = [0.5, 0.66, 0.8].map((gas) => {
              const car = accelerate(config, speed);
              drive(car, 0.73, direction, 1, analog, true);
              drive(car, 0.28, -direction, 0.66, analog, true);
              drive(car, 0.4, 0, 0.66, analog, true);
              return direction * drive(car, 1, 0, gas, analog, true);
            });
            assert.ok(lift > 4 && hold > lift + 3 && add > hold + 2 && add - lift > 7, name);
          }
  });
}
