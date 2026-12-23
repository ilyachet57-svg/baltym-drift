import test from 'node:test';
import assert from 'node:assert/strict';
import { Car, STEP } from '../src/physics.js';
import { DEG } from '../src/math.js';
import { validState, packet } from '../src/netcode.js';

const tuned = { engine: 3, rack: 3, springs: 3, tires: 3 };
function hold(c, seconds, input, mode) {
  for (let i = 0; i < Math.round(seconds / STEP); ++i) c.step(input, STEP, mode);
}

test('A small maintenance pedal in Sport carries the arc after steering is released', () => {
  for (const dir of [-1, 1]) {
    const arc = gas => {
      const c = new Car();
      hold(c, 5, { gas: 1 }, 1);
      hold(c, 2.1, { gas: 1, steer: dir }, 1);
      hold(c, 1, { gas }, 1);
      assert.ok(Math.abs(c.throttle - gas) < 0.001 && !c.brake);
      const angle = dir * c.beta / DEG;
      hold(c, 2.4, {}, 1);
      assert.ok(Math.abs(c.beta) < 2 * DEG);
      return angle;
    };
    const off = arc(0), holdArc = arc(0.31);
    assert.ok(off > 10 && holdArc > off + 2 && holdArc > 16);
  }
});

test('Coupled rear axle preserves manual momentum without ghost pedal or countersteer', () => {
  for (const dir of [-1, 1]) {
    const c = new Car();
    hold(c, 5, { gas: 1 }, 0);
    hold(c, 0.73, { gas: 1, steer: dir }, 0);
    hold(c, 0.29, { gas: 1, steer: -dir }, 0);
    hold(c, 1, {}, 0);
    assert.ok(c.throttle < 0.001 && !c.clutch && !c.brake && !c.hand && !c.hang && !c.swingLoad);
    assert.ok(c.beta * dir > 27 * DEG && c.u > 0);
    hold(c, 1.5, {}, 0);
    assert.ok(Math.abs(c.beta) < DEG);
  }
});

test('Countersteering can recover a backwards entry without changing v1 pose bounds', () => {
  for (const dir of [-1, 1]) {
    const c = new Car(tuned);
    hold(c, 5.5, { gas: 1 }, 0);
    hold(c, 0.92, { gas: 1, hand: 0.7, steer: dir }, 0);
    let peak = 0, behind = 0;
    for (let i = 0; i < 480; ++i) {
      const angle = c.bodySlip * dir;
      c.step({ gas: 0.5, steer: dir * (angle < 0.54 ? 0 : angle < 1.2 ? -0.68 : -1) }, STEP, 0);
      peak = Math.max(peak, c.bodySlip * dir);
      if (c.u < 0) behind++;
      assert.ok(c.speed > 1.5 && c.gear > 0);
      assert.ok(validState(packet({ car: c, fraction: 0, total: 0 }, i)));
    }
    assert.ok(peak > 95 * DEG && peak < 125 * DEG && behind > 20);
    assert.ok(c.u > 3 && Math.abs(c.bodySlip) < 26 * DEG);
    c.reset({x:0,z:0,yaw:0});
    assert.equal(c.bodySlip,0);
    assert.equal(c.shiftGuard,0);
  }
});

test('Automatic holds third under cornering wheelspin and kicks down on a loaded exit', () => {
  const c = new Car(tuned);
  hold(c, 8.8, {gas:1}, 1);
  assert.equal(c.gear, 3);
  hold(c, 2, {gas:1, steer:0.58}, 1);
  assert.ok(c.beta > 25 * DEG && c.rpm > 6800 && c.gear === 3);
  const loaded = (gas,manual=false) => {
    const x = new Car();
    x.reset({x:0,z:0,yaw:0},14);
    Object.assign(x,{gear:3, wheel:17.6, vx:-7, vz:-12.124, throttle:gas});
    x.step({gas,manual}, STEP, 0);
    return x.gear;
  };
  assert.equal(loaded(1),2);
  assert.equal(loaded(0.25),3);
  assert.equal(loaded(1,true),3);
});
