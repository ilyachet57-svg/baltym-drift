import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera } from 'three';
import { Chase, framePair, lookSlip } from '../src/chase.js';
import { World } from '../src/world.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';
import { sprungPose, AXLES } from '../src/dimensions.js';
import { wrap } from '../src/math.js';

function drive(hz, high) {
  const tracker = new Chase();
  const sample = (t) => (t <= 0.5 ? 2.93 + 1.38 * t : 3.62 - (t - 0.5) * 2.25);
  tracker.turn(sample(0), 0, high, true);
  for (let i = 1; i <= hz; i++) tracker.turn(wrap(sample(i / hz)), 1 / hz, high, false);
  return tracker;
}

test('Chase camera crosses the ±π seam and follows a flick the same way at 30, 60, 90, 120 and 144 Hz', () => {
  for (const high of [true, false]) {
    const ref = drive(60, high);
    assert.ok(ref.velocity < -2 && ref.velocity > -2.26);
    for (const fps of [30, 90, 120, 144]) {
      const other = drive(fps, high);
      assert.ok(Math.abs(ref.yaw - other.yaw) < 1e-9);
      assert.ok(Math.abs(ref.velocity - other.velocity) < 1e-9);
    }
    const angle = ref.yaw;
    assert.equal(ref.turn(2.2, 0, high, false), angle);
    assert.equal(ref.turn(-2.7, 0, high, true), -2.7);
    assert.equal(ref.velocity, 0);
  }
});

test('Counter-look fades continuously through a sideways stop and reverse', () => {
  const car = { speed: 14, u: 9, beta: 1.12 };
  assert.equal(lookSlip(car), car.beta);
  const left = lookSlip({ ...car, u: -0.721 }),
    right = lookSlip({ ...car, u: -0.719 });
  assert.ok(Math.abs(left - right) < 0.001);
  assert.equal(lookSlip({ ...car, speed: 0 }), 0);
  assert.equal(lookSlip({ ...car, u: -10 }), 0);
});

test('fixed framing stays independent of seven opponents, even after changing modes', () => {
  const view = {}, driver = { x: 0, z: 0 };
  const rivals = Array.from({ length: 7 }, (_, i) => ({ x: i - 1, z: (i - 3) * 2.5 }));
  const frame = (first, enabled) => framePair(view, driver, rivals, 0, -1, 1, 1 / 60, first, enabled);
  frame(true, true);
  for (const k of ['behind', 'ahead', 'reach', 'pairPan', 'pairWidth']) assert.ok(view[k] > 0);
  frame(false, false);
  assert.ok(Object.values(view).every((n) => n === 0));
  frame(true, false);
  assert.ok(Object.values(view).every((n) => n === 0));
  for (const rival of rivals) rival.stale = true;
  frame(false, true);
  assert.ok(Object.values(view).every((n) => n === 0));
});

test('actual chase camera matrices stay fixed as seven cars approach on phones and desktops', () => {
  const car = { x: 0, z: 0, yaw: 0.8, roll: 0.01, speed: 14, u: 11, beta: 0.65, impact: 0 };
  const rivals = Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * 2.2, z: 6 }));
  const previous = [globalThis.innerWidth, globalThis.innerHeight];
  try {
    for (const [width, height] of [[390, 844], [844, 390], [1920, 1080]]) {
      globalThis.innerWidth = width;
      globalThis.innerHeight = height;
      for (const mode of [0, 1]) {
        const camera = new PerspectiveCamera(60, width / height);
        const world = {
          cam: camera, chase: new Chase(), opts: newProfile().settings,
          mobile: width < 1000, age: 0,
        };
        const frame = (others) => {
          World.prototype.follow.call(world, car, mode, 1 / 60, others);
          return [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements];
        };
        const solo = frame([]);
        assert.ok(solo.every(Number.isFinite));
        const drift = () => Math.max(...frame(rivals).map((n, i) => Math.abs(n - solo[i])));
        assert.ok(drift() < 1e-10);
        world.opts.pairZoom = true;
        assert.ok(drift() > 0.01);
        world.opts.pairZoom = false;
        assert.ok(drift() < 1e-10);
      }
    }
  } finally {
    [globalThis.innerWidth, globalThis.innerHeight] = previous;
  }
});

test('automatic framing eases in, ignores brief network gaps and returns equally at 30–144 Hz', () => {
  const car = { x: 0, z: 0 }, rivals = [{ x: 4, z: 7 }];
  let reference;
  for (const hz of [30, 60, 90, 120, 144]) {
    const view = {};
    const frame = (others, first = false) => framePair(view, car, others, 0, -1, 1, 1 / hz, first, true);
    frame([], true);
    frame(rivals);
    assert.ok(view.behind > 0 && view.behind < 0.09);
    for (let i = 1; i < hz; i++) frame(rivals);
    const { behind, pairPan } = view;
    for (let i = 1; i <= hz; i++) {
      frame([]);
      if (i / hz < 0.18) {
        assert.equal(view.behind, behind);
        assert.equal(view.pairPan, pairPan);
      }
    }
    assert.ok(view.behind < behind * 0.35 && view.pairPan < pairPan * 0.2);
    reference ??= view;
    for (const key in view) assert.ok(Math.abs(reference[key] - view[key]) < 1e-9);
  }
});

test('fixed framing is the default, opt-in and circuit records survive migration to the sprint', () => {
  let saved = '{}';
  const store = { getItem: () => saved, setItem: (_, value) => { saved = value; } };
  assert.equal(newProfile().settings.pairZoom, false);
  const p = readProfile(store);
  assert.equal(p.settings.pairZoom, false);
  p.settings.pairZoom = true;
  p.track = 7;
  p.records[7] = { time: 215.5, score: 5555, stars: 2 };
  p.records[0] = { time: 111, score: 1234, stars: 1 };
  assert.ok(saveProfile(p, store));
  const loaded = readProfile(store);
  assert.equal(loaded.settings.pairZoom, true);
  assert.equal(loaded.track, 8);
  assert.equal(loaded.records[8], undefined);
  assert.deepEqual(loaded.records, p.records);
  loaded.records[8] = { time: 188.3, score: 7632, stars: 2 };
  assert.ok(saveProfile(loaded, store));
  const sprint = readProfile(store);
  assert.equal(sprint.track, 8);
  assert.deepEqual(sprint.records, loaded.records);
});

test('Ridge travel is reproducible in replay and respects the bump stops on snow', () => {
  for (const level of [0, 1, 2, 3]) {
    for (let x = 0; x < 180; x++) {
      const state = Object.freeze({
        x,
        z: -x * 0.2,
        yaw: x * 0.013,
        off: 1,
        speed: 23,
        roll: 0.074,
        pitch: -0.06,
      });
      const pose = sprungPose(state, level);
      assert.deepEqual(sprungPose({ ...state }, level), pose);
      for (const side of [-0.831, 0.831])
        for (const z of AXLES) assert.ok(pose.y + side * pose.roll - z * pose.pitch >= -0.050001);
    }
  }
});
