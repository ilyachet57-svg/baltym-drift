import assert from 'node:assert/strict';
import test from 'node:test';
import { recordedPass } from '../scripts/cup-grid.mjs';
import { CUP_TRACKS } from '../src/cup-course.js';
import { BUTTON_DEMOS, CUP_PILOTS, DEMOS, STOCK } from '../src/cup-drivers.js';
import { CupRun } from '../src/cup-run.js';

function leadersFor(id) {
  return [DEMOS[id], BUTTON_DEMOS[id], ...CUP_PILOTS.flatMap((p) => p.runs[id])];
}

test('Cup pursuit works with motion only, without reading the leader’s controls', () => {
  const track = CUP_TRACKS[1];
  const run = new CupRun(track, STOCK, { type: 'battle', lead: true, rival: 2 });
  const observe = new Proxy(run.car, {
    get(car, key) {
      if (['turn', 'steer', 'throttle', 'brake', 'hand', 'clutch'].includes(key))
        assert.fail('Read leader input ' + key);
      return car[key];
    },
  });
  const foe = run.foe;
  const chase = foe.chase.bind(foe);
  foe.chase = (state, dt) => chase({ ...state, car: observe }, dt);
  for (let i = 0; i < 120 * 91 && !run.done; i++)
    run.step(DEMOS[track.id](run.distance - run.plan.spawn));
  assert.ok(run.done && foe.samples > foe.motion.length);
  assert.equal(foe.motion.length, 60);
  assert.ok(run.otherJudge.score > 0);
});

test('Cup chasers brake on a straight when the leader aborts the run-up', () => {
  for (const rival of CUP_PILOTS.keys()) {
    for (const hold of [1.5, 3, 5, 6]) {
      const run = new CupRun(CUP_TRACKS[0], STOCK, { type: 'battle', lead: true, rival });
      for (let i = 0; i < 120 * (hold + 5) && !run.done; i++)
        run.step(i < 120 * hold ? { gas: 1 } : { brake: run.car.speed > 0.5 ? 1 : 0 });
      assert.equal(run.touches, 0, 'Pilot ' + rival + ' after ' + hold + ' s');
      assert.ok(run.foe.car.speed < 0.5);
    }
  }
});

test('Cup chase control runs against every pilot, demo and button-only leader', (t) => {
  // Include each driver's own replays, even though the knockout bracket
  // normally excludes them. Keep all three chasers on the same fixtures.
  const rows = [];
  for (const track of CUP_TRACKS) {
    const id = track.id;
    const leaders = leadersFor(id);
    for (const [index, controls] of leaders.entries()) {
      for (const [skill, pilot] of CUP_PILOTS.entries()) {
        const run = recordedPass(track, controls, skill);
        const { self, other } = run.result();
        const tag = track.cup.label + ' / ' + index + ' / ' + pilot.name;
        assert.equal(self.zero, '', tag);
        assert.equal(other.zero, '', tag);
        assert.equal(run.touches, 0, tag);
        assert.equal(other.progress, 1, tag);
        if (index >= 2) assert.equal(other.hits, 0, tag);
        rows.push({ skill, score: other.score, close: other.close, hits: other.hits, line: other.parts[2] });
      }
    }
  }
  const mean = (list, key) => list.reduce((sum, r) => sum + r[key], 0) / list.length;
  let previous = 0;
  for (const [skill, pilot] of CUP_PILOTS.entries()) {
    const heats = rows.filter((r) => r.skill === skill);
    const score = mean(heats, 'score');
    assert.ok(score > previous && score > 60, pilot.name);
    assert.ok(mean(heats, 'line') > 14, pilot.name);
    t.diagnostic(pilot.name + ' · ' + heats.length + ' heats · ' + score.toFixed(2) +
      ' points · ' + mean(heats, 'close').toFixed(2) + ' s close');
    previous = score;
  }
  const hits = rows.reduce((sum, r) => sum + r.hits, 0);
  t.diagnostic(rows.length + ' heats · ' + mean(rows, 'score').toFixed(2) + ' points · ' + hits + ' bank taps');
  assert.ok(hits <= 8);
});

test('Rotor stays close in a matched slide without compromising the lead line', (t) => {
  let runs = 0, distance = 0, close = 0, sync = 0, zones = 0;
  for (const track of CUP_TRACKS) {
    for (const [index, controls] of leadersFor(track.id).entries()) {
      const run = new CupRun(track, STOCK, { type: 'battle', lead: true, rival: 1 });
      let gaps = 0, samples = 0;
      for (let step = 0; step < 120 * 91 && !run.done; step++) {
        run.step(controls(run.distance - track.cup.spawn));
        if (run.distance >= track.cup.start) {
          gaps += run.chaseJudge.gap;
          samples++;
        }
      }
      const tag = track.cup.label + ' / ' + index;
      const { self, other } = run.result();
      assert.ok(run.done && samples > 0 && !run.touches, tag);
      assert.equal(self.fills.length, track.cup.zones.length, tag);
      assert.ok(self.fills.every((fill) => fill > 0), tag);
      assert.deepEqual(self.fills, recordedPass(track, controls).result().self.fills, tag);
      assert.ok(other.close > 0, tag);
      // Equal weight per heat. A long track mustn't mask a weak short one.
      distance += gaps / samples;
      close += other.close;
      sync += other.parts[1];
      zones += self.fills.length;
      runs++;
    }
  }
  t.diagnostic('Ротор · ' + runs + ' heats · ' + zones + ' lead zones · ' +
    (distance / runs).toFixed(3) + ' m gap · ' + (close / runs).toFixed(2) + ' s close');
  assert.ok(distance / runs < 2);
  assert.ok(close / runs > 7);
  assert.ok(sync / runs > 21.5);
});
