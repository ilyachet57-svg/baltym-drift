import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TiltSteering, screenRoll, tiltInput } from '../src/tilt.js';
import { readProfile } from '../src/profile.js';

function device(grant = 'granted') {
  const host = new EventTarget();
  const orientation = new EventTarget();
  let time = 0;
  let count = 0;
  host.performance = { now: () => time };
  host.DeviceOrientationEvent = {
    requestPermission: async () => {
      count++;
      return grant;
    },
  };
  host.isSecureContext = true;
  host.screen = { orientation };
  orientation.angle = 90;
  const tilt = new TiltSteering({ tiltSensitivity: 1 }, host);
  return {
    host,
    tilt,
    requests: () => count,
    rotate(angle) {
      orientation.angle = angle;
      orientation.dispatchEvent(new Event('change'));
    },
    event(beta, gamma = 0) {
      host.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }));
    },
    tick(ms = 17) {
      time += ms;
      return tilt.update(time);
    },
  };
}
test('Rotation follows the lowered screen edge, regardless of phone orientation or pitch', () => {
  for (const a of [-30, -5, 0, 8, 31]) {
    for (const pitch of [-60, -10, 0, 44, 87]) {
      assert.ok(Math.abs(screenRoll(a, pitch, 90) - a) < 1e-8);
      assert.ok(Math.abs(screenRoll(-a, pitch, -90) - a) < 1e-8);
      assert.ok(Math.abs(screenRoll(-a, pitch, 270) - a) < 1e-8);
    }
    assert.ok(Math.abs(screenRoll(0, a, 0) - a) < 1e-8);
    assert.ok(Math.abs(screenRoll(0, -a, 180) - a) < 1e-8);
  }
  for (const v of [null, NaN, Infinity, undefined]) assert.equal(screenRoll(v, 0, 90), null);
  assert.ok(Math.abs(screenRoll(90, 85, 0)) < 1e-8);
});
test('Tilt has a symmetric dead zone, optional reversal, sensitivity and bounded lock', () => {
  assert.equal(tiltInput(1.6), 0);
  assert.equal(tiltInput(-1.85), 0);
  assert.equal(tiltInput(60), 1);
  assert.equal(tiltInput(-30), -1);
  assert.ok(tiltInput(12, 2) > tiltInput(12, 1) && tiltInput(12, 1) > tiltInput(12, 0));
  for (const x of [3, 11, 26, 38, 92]) assert.equal(tiltInput(x), tiltInput(-x, 1, true));
});
test('Only a deliberate request prompts, first sample is neutral, reset and both orientations work', async () => {
  const d = device();
  const { tilt } = d;
  tilt.enable(true);
  d.event(80);
  assert.equal(d.tick(), 0);
  assert.equal(d.requests(), 0);
  await tilt.request();
  assert.equal(d.requests(), 1);
  d.event(8);
  assert.equal(d.tick(), 0);
  d.event(35);
  const v = d.tick();
  assert.ok(v > 0 && v < 0.6);
  for (let i = 0; i < 14; i++) d.tick();
  assert.ok(tilt.value > 0.99);
  tilt.center();
  assert.equal(d.tick(), 0);
  d.rotate(270);
  assert.equal(d.tick(), 0);
  d.event(-15, 46);
  assert.equal(d.tick(), 0);
  d.event(-35, 46);
  assert.ok(d.tick() > 0.2);
  tilt.enable(false);
  d.event(0);
  assert.equal(d.tick(), 0);
  tilt.enable(true);
  d.event(-15);
  assert.equal(d.tick(), 0);
  assert.equal(d.requests(), 1);
});
test('A missing sensor, permission denial or stale permission response cannot hold steering', async () => {
  const d = device('denied');
  d.tilt.enable(true);
  await d.tilt.request();
  d.event(40);
  assert.equal(d.tilt.status, 'denied');
  assert.equal(d.tick(), 0);
  const b = device();
  b.tilt.enable(true);
  const pending = b.tilt.request();
  b.tilt.enable(false);
  await pending;
  b.event(5);
  b.event(35);
  assert.equal(b.tick(), 0);
  assert.equal(b.tilt.status, 'idle');
  const s = device();
  delete s.host.DeviceOrientationEvent.requestPermission;
  s.tilt.enable(true);
  s.event(null, null);
  s.tick(2700);
  assert.equal(s.tilt.status, 'missing');
  s.event(3);
  s.event(-30);
  assert.ok(s.tick() < 0);
  assert.equal(s.tick(1400), 0);
  assert.equal(s.tilt.status, 'missing');
  s.event(31);
  assert.equal(s.tick(), 0);
  const missing = device();
  delete missing.host.DeviceOrientationEvent;
  missing.tilt.enable(true);
  await missing.tilt.request();
  assert.equal(missing.tilt.status, 'unsupported');
});
test('Old control choices and new settings survive profile load, no sensor readings are saved', () => {
  const profile = (settings) => readProfile({ getItem: () => JSON.stringify({ settings }) }).settings;
  for (const controls of ['keys', 'slider', 'tilt']) assert.equal(profile({ controls }).controls, controls);
  const s = profile({ controls: 'tilt', tiltSensitivity: 2, tiltReverse: true, tiltAngle: 11 });
  assert.equal(s.tiltSensitivity, 2);
  assert.equal(s.tiltReverse, true);
  assert.equal(s.tiltAngle, undefined);
  assert.equal(profile({ controls: 'fake' }).controls, 'keys');
  assert.equal(profile({}).tiltSensitivity, 1);
});
