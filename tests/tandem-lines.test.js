import test from 'node:test';
import assert from 'node:assert/strict';
import { driveLine } from '../scripts/tandem-lines.mjs';
import { Run } from '../src/session.js';
import { COURSES } from '../src/tracks.js';
import { DEG } from '../src/math.js';
import { STEP } from '../src/physics.js';

test('A short projection plateau on a bend preserves existing slip, without paying for the pause', () => {
  const track = COURSES[0];
  const clip = track.clips[0];
  const run = new Run(track, {});
  const point = track.at(clip.s);
  run.distance = run.bestProgress = clip.s;
  run.near = { ...point, s: clip.s, rx: Math.cos(point.yaw), rz: Math.sin(point.yaw), offset: 0 };
  const car = run.car;
  car.reset(point, 13);
  car.beta = -clip.side * 30 * DEG;
  car.yaw += car.beta;
  run.angle = 30;
  run.drifting = true;
  for (let i = 0; i < 40; i++) {
    run.time += STEP;
    run.flow.step(run, 0.1, STEP);
  }
  assert.ok(run.flow.deep > 0.26);
  const earned = run.pending;
  const held = run.flow.held;
  run.near.offset = clip.side * (track.half - 3);
  run.drifting = false;
  for (let i = 0; i < 6; i++) {
    run.time += STEP;
    run.flow.step(run, i % 2 ? 5.684341886080802e-14 : 0, STEP);
  }
  assert.equal(run.pending, earned);
  assert.equal(run.flow.held, held);
  assert.equal(run.clips.size, 0);
  run.time += STEP;
  run.drifting = true;
  run.flow.step(run, 0.1, STEP);
  assert.equal(run.clips.size, 1);
  run.drifting = false;
  for (const reason of ['edge', 'reverse', 'time', 'backtrack', 'notVertex']) {
    run.time = 5;
    run.flow.lastAdvance = run.time - (reason === 'time' ? 0.12 : STEP);
    run.flow.held = run.flow.deep = 0.32;
    run.onEdge = reason === 'edge';
    car.u = reason === 'reverse' ? -5 : 13;
    run.distance = run.bestProgress - (reason === 'backtrack' ? 0.1 : 0);
    run.near.s = clip.s + (reason === 'notVertex' ? 0.3 : 0);
    run.flow.step(run, 0, STEP);
    assert.equal(run.flow.deep, 0, reason);
  }
});

test('Pace setters drive their outside clips with a moving button-controlled follower', () => {
  for (const level of [2, 3]) {
    let hits = 0, count = 0, contacts = 0;
    for (const track of COURSES) {
      const row = driveLine(track, level);
      const label = JSON.stringify(row);
      assert.ok(row.finished && row.spinTicks === 0 && row.pairSec > 5, label);
      assert.ok(row.clips > 0 && row.angle >= 22 && row.snowSec < row.time * 0.025, label);
      hits += row.clips;
      count += row.zones;
      contacts += row.contacts;
    }
    assert.ok(hits / count >= (level === 3 ? 0.75 : 0.55), hits + ' / ' + count);
    assert.ok(contacts <= 2);
  }
});
