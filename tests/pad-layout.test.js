import test from 'node:test';
import assert from 'node:assert/strict';
import {
  smoothPedal,
  pedalAt,
  padSide,
  pedalRects,
  collides,
  encodeRect,
  padLayouts,
  drivingSettings,
  freePosition,
} from '../src/pad-layout.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';

function usable(boxes, w, h) {
  const list = Object.entries(boxes);
  for (const [i, [key, r]] of list.entries()) {
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w + 1e-6 && r.y + r.h <= h + 1e-6, key + ' outside');
    assert.ok(r.w >= 42 && r.h >= 42, key + ' too small');
    for (const [name, box] of list.slice(i + 1)) {
      assert.ok(!collides(box, r, 2.95), key + ' touches ' + name + ' ' + w + 'x' + h);
    }
  }
}
test('Standard driving controls use unassisted steering and three buttons. Existing choices survive reload', () => {
  const saved = (settings) => readProfile({ getItem: () => JSON.stringify({ settings }) }).settings;
  for (const s of [newProfile().settings, saved({}), saved({ gasMode: null, handMode: 'broken', clutch: 'yes' })]) {
    assert.equal(s.assist, 0);
    assert.equal(s.gasMode, 'button');
    assert.equal(s.handMode, 'button');
    assert.equal(s.clutch, true);
    assert.equal(s.manual, false);
  }
  for (const assist of [0, 1, 2]) {
    const old = { assist, gasMode: 'smooth', handMode: 'smooth', clutch: false, manual: true };
    const restored = saved(old);
    for (const [k,v] of Object.entries(old)) assert.equal(restored[k], v);
  }
});
test('Pedal mode stays independent of steering assists', () => {
  const s = drivingSettings();
  for (const assist of [0, 1, 2]) {
    assert.equal(smoothPedal({ ...s, assist }), false);
    for (const gasMode of ['smooth', 'button'])
      assert.equal(smoothPedal({ assist, gasMode }), gasMode === 'smooth');
  }
  for (const h of [63, 90, 133, 145, 180]) {
    assert.equal(pedalAt(-100, 31, h), 1);
    assert.equal(pedalAt(31 + h + 250, 31, h), 0);
    for (const value of [0, 0.15, 0.41, 0.5, 0.75, 0.9, 1]) {
      assert.ok(Math.abs(value - pedalAt(31 + h * (0.92 - 0.84 * value), 31, h)) < 1e-8);
    }
  }
});
test('Every preset has independent, reachable targets at phone safe-area sizes with each combination of controls', () => {
  // width and height after reserving the toolbar and the display cutout
  for (const [w, h] of [
    [916, 252],
    [814, 226],
    [640, 269],
    [552, 225],
    [468, 182],
    [304, 415],
    [374, 691],
    [394, 705],
    [718, 826],
    [994, 653],
  ])
    for (const preset of [0, 1, 2])
      for (const gasMode of ['smooth', 'button'])
        for (const manual of [true, false])
          for (const clutch of [true, false])
            for (const analog of [true, false])
              for (const tilt of [true, false]) {
                const settings = { manual, clutch, gasMode };
                const boxes = pedalRects(settings, { preset, buttons: {} }, w, h, w > h, analog, tilt);
                usable(boxes, w, h);
                assert.equal(!!boxes.up && !!boxes.down, manual);
                assert.equal(!!boxes.clutch, clutch);
                assert.equal(!!boxes.zero, tilt);
                assert.equal(!!boxes.slider, analog);
                if (!analog) assert.ok(boxes.left.x < boxes.right.x);
                assert.equal(boxes.gas.x < w * 0.5, preset === 2);
                assert.ok(boxes.brake && boxes.hand);
              }
});
test('Saving a custom pad retains both orientations, size and fractional positioning, with safe migration', () => {
  const s = drivingSettings({ manual: true, clutch: true, gasMode: 'smooth', strictClutch: true });
  assert.equal(padSide(932, 347), 'wide');
  assert.equal(padSide(390, 844), 'tall');
  const layout = s.layouts.wide;
  const boxes = pedalRects(s, layout, 916, 252, true, false, false);
  const custom = { ...boxes.gas, x: 396, y: 17 };
  layout.buttons.gas = encodeRect(custom, 916, 252);
  const moved = pedalRects(s, layout, 916, 252, true, false, false).gas;
  assert.ok(Math.abs(moved.x - custom.x) < 0.001 && Math.abs(moved.y - 17) < 0.001);
  layout.buttons.up = [0.33, 0.18, 1.3];
  layout.buttons.down = [0.33, 0.68, 0.85];
  s.layouts.tall.preset = 2;
  const p = newProfile();
  Object.assign(p.settings, s);
  const store = {
    setItem(k, v) {
      this.value = v;
    },
    getItem() {
      return this.value;
    },
  };
  saveProfile(p, store);
  const restored = readProfile(store);
  assert.deepEqual(drivingSettings(restored.settings), s);
  for (const [w, h] of [
    [932, 310],
    [622, 230],
    [480, 187],
  ]) {
    const fit = pedalRects(s, layout, w, h, true, true, true);
    usable(fit, w, h);
    const target = { w: 95, h: 65, x: w * 0.5 - 48, y: h - 70 };
    const meter = freePosition(target, Object.values(fit), w, h);
    usable({ ...fit, meter }, w, h);
  }
  assert.deepEqual(s.layouts, restored.settings.layouts);
  assert.deepEqual(
    padLayouts({
      wide: { preset: 3, buttons: { gas: [-2, 2, 7], hand: [0, 0], up: [NaN, 0, 1], secret: [1, 1, 1] } },
    }),
    { wide: { preset: 0, buttons: { gas: [0, 1, 1.35] } }, tall: { preset: 0, buttons: {} } }
  );
  assert.deepEqual(
    drivingSettings({ manual: 1, clutch: 'yes', strictClutch: 'false', gasMode: 'other' }),
    drivingSettings()
  );
});
test('Moving one button and switching inputs does not overwrite the saved positions of the others', () => {
  const s = drivingSettings({ manual: true, clutch: true });
  for (const wide of [true, false]) {
    const [w, h] = wide ? [916, 252] : [374, 691];
    for (const preset of [0, 1, 2]) {
      const layout = { preset, buttons: {} };
      const slots = pedalRects(s, layout, w, h, wide, false, false);
      for (const [key, r] of Object.entries(slots)) layout.buttons[key] = encodeRect(r, w, h, 1.25);
      const snap = JSON.stringify(layout);
      const next = pedalRects(s, layout, w, h, wide, true, true);
      usable(next, w, h);
      assert.equal(JSON.stringify(layout), snap);
    }
  }
});
