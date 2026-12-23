import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/physics.js';
import { PLACES, TRACKS } from '../src/tracks.js';
import { SchoolRun } from '../src/school.js';
import { Coach } from '../src/session.js';
import { Tape } from '../src/motion.js';
import { schoolDriver } from '../scripts/school-driver.js';
import { schoolTrack, LESSONS, STOP, schoolStars, saveLesson, schoolLink } from '../src/school-track.js';
import { newProfile, readProfile, saveProfile, reward } from '../src/profile.js';

function drive(i, assist = 2, model = 0, constant = null) {
  const cfg = { model };
  const t = schoolTrack(i);
  const r = new SchoolRun(t, cfg, assist);
  const bot = r.school.partner != null ? new Coach(t, 1.15, cfg, false, r.school.partner) : null;
  const controls = schoolDriver(r);
  for (let k = 0; k < Math.ceil((r.school.limit + 0.25) / STEP) && !r.done; k++) {
    const input = constant || controls();
    bot?.tandem(r);
    r.step(input, assist, bot ? [bot.car] : []);
    if (k % 12 === 0) {
      assert.ok(r.fraction >= 0 && r.fraction <= 1);
      assert.ok(r.guide[0] && r.guide[1]);
    }
  }
  assert.ok(r.done);
  assert.ok(r.reason);
  assert.equal(r.measures.length, 4);
  return r;
}
for (const [i, lesson] of LESSONS.entries()) {
  test('School with digital input on every stock car and steering mode / ' + lesson.name, () => {
    for (let model = 0; model < newProfile().garage.length; model++)
      for (const assist of [0, 1, 2]) {
        const r = drive(i, assist, model);
        assert.equal(r.success, true, [model, assist, r.reason].join(' '));
        assert.ok(r.stars >= 1 && r.stars <= 3);
        assert.ok(Math.abs(r.fraction - 1) < 1e-6);
        assert.equal(r.car.noDamage, true);
        assert.equal(r.mode, 'practice');
        assert.equal(r.earned, 0);
        if (i === 1) {
          assert.ok(r.distance >= STOP.from && r.distance <= STOP.to);
          assert.ok(r.car.speed < 0.67 && r.peak >= 40);
        }
        if (i === 3) assert.equal(r.stars, 3, 'A clean arc is reachable in each steering mode');
        if (i === 4) assert.ok(r.entry >= 18 && r.exit >= 12);
        if (i === 5) assert.ok(r.closest <= 4 && r.best >= 1.49);
      }
  });
  test('School rejects flat-out driving without steering / ' + lesson.name, () => {
    const r = drive(i, 2, 0, { gas: 1 });
    assert.equal(r.success, false);
    assert.equal(r.stars, 0);
    assert.equal(saveLesson(newProfile(), r), false);
  });
}
test('Lesson progress only keeps best stars, awards no money and survives reload', () => {
  const p = newProfile(),
    original = structuredClone(p);
  let value;
  const store = {
    getItem: () => value,
    setItem: (_, s) => {
      value = s;
    },
  };
  const best = drive(0),
    later = drive(0, 0, 1);
  assert.equal(reward(p, best), 0);
  assert.deepEqual(p, original);
  assert.equal(saveLesson(p, best), true);
  assert.equal(saveLesson(p, later), false);
  assert.deepEqual(p.school, [3, 0, 0, 0, 0, 0]);
  saveProfile(p, store);
  assert.deepEqual(readProfile(store).school, p.school);
  assert.deepEqual(schoolStars([-1, Infinity, 8, true, '3', 2, 3]), [0, 0, 0, 0, 0, 2]);
  assert.deepEqual(schoolStars(null), Array(6).fill(0));
});
test('School links and practice tracks leave existing race data untouched', () => {
  assert.ok(schoolLink('#school'));
  assert.equal(schoolLink('#school=4').index, 4);
  for (const bad of ['#school=-1', '#school=8', '#school=', '#school=4.hi', '#training'])
    assert.equal(schoolLink(bad), null);
  assert.equal(schoolTrack(99), null);
  assert.equal(TRACKS.length, 4);
  assert.ok(PLACES.every((t) => !t.school));
  for (let i = 0; i < 6; i++) assert.equal(schoolTrack(i), schoolTrack(i));
  const t = schoolTrack(2);
  for (let i = 0; i < 110; i++) assert.ok(Math.abs(t.at(i).x) < 0.05);
});
test('Waiting for the driver cannot move the rolling start, run down the clock or skip an exercise', () => {
  for (let i = 0; i < 6; i++) {
    const r = new SchoolRun(schoolTrack(i), {});
    const { x, z } = r.car;
    for (let n = 0; n < 200; n++) r.step({ steer: 1, brake: 1 });
    assert.deepEqual([r.started, r.time, r.done, r.car.x, r.car.z], [false, 0, false, x, z]);
    assert.equal(r.fraction, 0);
    assert.equal(saveLesson(newProfile(), r), false);
  }
});
test('Practice replays remember their layout, reject wrong routes and support old tapes', () => {
  const r = new SchoolRun(schoolTrack(2), {}),
    t = new Tape(0, 0, r.mode, newProfile().garage[0]);
  for (let tick = 0; tick < 450; tick++) {
    r.step({ gas: 1 });
    t.record(r.car, [], r.metres);
  }
  assert.equal(Tape.restore(t.pack(), PLACES).exercise, undefined);
  t.exercise = 2;
  assert.equal(Tape.restore(t.pack(), PLACES).exercise, 2);
  for (const exercise of [-1, 4, 50]) assert.equal(Tape.restore({ ...t.pack(), exercise }, PLACES), null);
});
