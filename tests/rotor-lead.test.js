import assert from 'node:assert/strict';
import test from 'node:test';
import { CUP_TRACKS } from '../src/cup-course.js';
import { CUP_PILOTS, STOCK } from '../src/cup-drivers.js';
import { CupRun } from '../src/cup-run.js';
import { STEP } from '../src/physics.js';

test('Rotor clips every zone with Berkut in close pursuit on the main run and rematch', () => {
  const fills = [];
  let close = 0;
  let judged = 0;
  let gap = 0;
  for (const track of CUP_TRACKS) {
    for (const [attempt, controls] of CUP_PILOTS[1].runs[track.id].entries()) {
      const label = track.cup.label + ' · ' + (attempt ? 'OMT' : 'first');
      const run = new CupRun(track, STOCK, { type: 'battle', rival: 2, lead: true });
      let contact = false;
      for (let tick = 0; !run.done && tick < 60 / STEP; tick++) {
        run.step(controls(run.distance - run.plan.spawn));
        if (run.contact) contact = true;
        if (run.distance < run.plan.start) continue;
        gap += run.chaseJudge.gap * STEP;
        judged += STEP;
      }
      const { self, other } = run.result();
      assert.ok(run.done, label);
      assert.equal(self.zero || other.zero, '', label);
      assert.equal(self.hits + other.hits, 0, label);
      assert.equal(contact, false, label);
      assert.equal(self.progress, 1, label);
      assert.equal(other.progress, 1, label);
      assert.equal(self.transitions, track.cup.switches.length, label);
      assert.equal(self.fills.length, track.cup.zones.length, label);
      for (const [index, fill] of self.fills.entries()) {
        assert.ok(fill >= 67, label + ' · ' + track.cup.zones[index].label + ' ' + fill);
        fills.push(fill);
      }
      // ChaseJudge counts only synchronised drift, hull clearance under
      // 1.8 m and a clean car. Running nose-to-tail on straights cannot pass.
      assert.ok(other.close >= 6 && other.best >= 2.5, label);
      close += other.close;
    }
  }
  assert.equal(fills.length, 46);
  assert.ok(fills.reduce((sum, x) => sum + x, 0) / fills.length >= 82);
  assert.ok(gap / judged <= 1.85);
  assert.ok(close / judged >= 0.40);
});
