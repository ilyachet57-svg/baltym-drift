import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAppleTouch, PhoneBudget } from '../src/phone-budget.js';
import { frameSummary, tandemTest } from '../src/frame-test.js';
import { World } from '../src/world.js';
import { bodyGap } from '../src/contact.js';

function feed(budget, hz, time, ceiling = 60) {
  for (let i = 0; i < Math.round(hz * time); i++) budget.sample(1 / hz, ceiling);
}
test('High graphics uses adaptive pixel count only on confirmed fast displays with automatic resolution', () => {
  for (const [resolution, ceiling, reduce] of [[0, 120, true], [0, 90, true], [0, 60, false], [1080, 120, false]]) {
    const w = { quality: 'high', age: 8, budget: new PhoneBudget(), resScale: 1,
      opts: { video: { resolution } }, frameCeiling: ceiling };
    for (let i = 0; i < 60; i++) World.prototype.adapt.call(w, 1 / 60);
    assert.equal(w.resScale < 1, reduce);
    assert.equal(w.quality, 'high');
    assert.equal(w.budget.liveMirror, false);
  }
});
test('A 90 FPS limit on a 120 Hz screen does not cause resolution loss', () => {
  const budget = new PhoneBudget();
  for (let i = 0; i < 900; i++) {
    budget.sample(i % 3 ? 1 / 120 : 2 / 120, 90);
    assert.equal(budget.level, 0);
  }
});
test('Phones and touch iPads keep the protected profile separate from Macs and manual options', () => {
  assert.equal(isAppleTouch('iPhone; CPU iPhone OS 18_0', 0), true);
  assert.equal(isAppleTouch('iPad; CPU OS', 0), true);
  assert.equal(isAppleTouch('Macintosh', 5), true);
  assert.equal(isAppleTouch('Macintosh', 0), false);
  assert.equal(isAppleTouch('Windows NT 10.0', 10), false);
  const w = {
    tuned: true,
    quality: 'high',
    mobile: true,
    age: 10,
    auto: 1,
    resScale: 1,
    budget: new PhoneBudget(),
  };
  for (let i = 0; i < 80; i++) World.prototype.adapt.call(w, 0.12);
  assert.equal(w.resScale, 1);
  w.quality = 'auto';
  for (let i = 0; i < 80; i++) World.prototype.adapt.call(w, 0.12);
  assert.equal(w.auto, 1);
  assert.equal(w.sizeDirty, true);
  assert.ok(w.resScale <= 2 / 3);
});
test('A 60 Hz device recovers detail slowly and tries full-rate reflections without oscillation', () => {
  const b = new PhoneBudget();
  feed(b, 60, 7);
  assert.equal(b.liveMirror, true);
  // Evaluate the first reaction, before a second low window can arrive.
  for (let i = 0; i < 80 && b.liveMirror; i++) b.sample(1 / 42);
  assert.equal(b.liveMirror, false);
  assert.equal(b.level, 0);
  feed(b, 60, 8);
  assert.equal(b.liveMirror, false);
  feed(b, 52, 2.4);
  assert.equal(b.level, 1);
  feed(b, 60, 4);
  assert.equal(b.level, 1);
  feed(b, 60, 12);
  assert.equal(b.level, 0);
});
test('Do not lower quality for tab switches, isolated stalls or flat presentation ceilings', () => {
  const b = new PhoneBudget();
  for (const sample of [NaN, 0.16, 0, -1, Infinity, 6]) b.sample(sample);
  feed(b, 60, 3);
  assert.equal(b.level, 0);
  feed(b, 30, 10, 30);
  assert.equal(b.level, 0);
  assert.equal(b.liveMirror, false);
  feed(b, 30, 7);
  assert.equal(b.level, 0);
  assert.ok(b.cooldown > 0);
  feed(b, 14, 2);
  assert.ok(b.level > 0);
});
test('A drop that actually helps the GPU is retained at the sharper step', () => {
  const b = new PhoneBudget();
  feed(b, 35, 1);
  assert.equal(b.level, 2);
  feed(b, 47, 1);
  assert.equal(b.level, 4);
  feed(b, 46, 1);
  assert.equal(b.level, 2);
  feed(b, 50, 5);
  assert.equal(b.level, 2);
});
test('Real frame measurements count missed vsync intervals, even when p95 looks good', () => {
  const summary = frameSummary([...Array(118).fill(1000 / 60), 1000 / 30, 100]);
  assert.equal(summary.frames, 120);
  assert.equal(summary.ms, 2100);
  assert.equal(summary.fps, 57.1);
  assert.equal(summary.p95, 16.7);
  assert.equal(summary.p99, 33.3);
  assert.deepEqual([summary.late, summary.long, summary.miss, summary.worst], [2, 1, 6, 100]);
  assert.ok(summary.slowest < summary.fps);
});
test('Both benchmark runs cover the same close tandem regardless of the delivered frame rate', () => {
  const a = tandemTest(),
    b = tandemTest();
  let close = 0,
    left = false,
    right = false;
  for (let t = 0; t <= 13800; t += 100) {
    for (let i = 0; i < 6; i++) a.advance(t + (i * 100) / 6);
    b.advance(t + 500 / 6);
    assert.equal(a.run.car.x, b.run.car.x);
    assert.equal(a.rivals[0].z, b.rivals[0].z);
    assert.ok(bodyGap(a.run.car, a.rivals[0]) < 4);
    if (bodyGap(a.run.car, a.rivals[0]) < 1) close++;
    if (a.run.car.beta > 0.4) left = true;
    if (a.run.car.beta < -0.35) right = true;
  }
  assert.ok(close > 65 && left && right);
});
