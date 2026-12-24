import assert from 'node:assert/strict';
import test from 'node:test';
import { auditLead } from '../scripts/cup-lines.mjs';
import { CUP_TRACKS } from '../src/cup-course.js';
import { CUP_PILOTS } from '../src/cup-drivers.js';

test('every Cup leader and rematch hits the whole assignment under real steering and tyre physics', () => {
  let passes = 0;
  for (const track of CUP_TRACKS) {
    let previousBest = 0;
    for (const [level, pilot] of CUP_PILOTS.entries()) {
      const [first, second] = pilot.runs[track.id];
      const label = track.cup.label + ' · ' + pilot.name;
      // Separate approaches before the final sector, not just a different
      // pedal command after the last clipping point.
      let differences = 0;
      const length = track.cup.finish - track.cup.spawn;
      for (let m = 0; m < 0.73 * length; m++) {
        if (first(m) !== second(m)) differences++;
      }
      assert.ok(differences >= 8, label);
      const scores = [false, true].map((repeat) => {
        const pass = auditLead(track, level, repeat);
        passes++;
        assert.equal(pass.zero, '', label);
        assert.equal(pass.progress, 1, label);
        assert.equal(pass.hits, 0, label);
        assert.equal(pass.late, false, label);
        assert.equal(pass.transitions, track.cup.switches.length, label);
        assert.equal(pass.fills.length, track.cup.zones.length, label);
        for (const [index, fill] of pass.fills.entries()) {
          assert.ok(fill >= [40, 65, 90][level], label + ' · ' + track.cup.zones[index].label + ' ' + fill);
        }
        assert.ok(pass.drift >= 75 && pass.angle >= 21 && pass.speed >= 44, label);
        assert.ok(pass.parts[1] >= 28 && pass.parts[2] >= 14, label);
        return pass.score;
      });
      assert.ok(Math.min(...scores) > previousBest, label);
      previousBest = Math.max(...scores);
    }
  }
  assert.equal(passes, 24);
});
