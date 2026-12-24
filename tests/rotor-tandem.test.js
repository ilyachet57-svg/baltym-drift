import test from 'node:test';
import assert from 'node:assert/strict';
import { Coach, Run } from '../src/session.js';
import { COURSES } from '../src/tracks.js';
import { PAIR_ROUTES } from '../src/pair-routes.js';
import { STEP } from '../src/physics.js';
import { clamp, wrap, DEG } from '../src/math.js';
import { driveLine } from '../scripts/tandem-lines.mjs';
import { rotorLines } from '../src/rotor-lines.js';

const rotor = 2;
test('Rotor leads through every ordinary OZ and stays within reach of a button driver', (t) => {
  for (let level = 0; level <= 3; level++) {
    const setup = { tires: level, springs: level, rack: level, engine: level };
    let close = 0, paired = 0;
    for (const circuit of [...COURSES, ...PAIR_ROUTES]) {
      assert.equal(rotorLines[level][circuit.id].length, circuit.clips.length);
      const row = driveLine(circuit, rotor, setup);
      const label = JSON.stringify(row);
      assert.ok(row.finished && !row.spinTicks && !row.contacts, label);
      assert.equal(row.clips, row.zones, label);
      assert.ok(row.closeSec > 0, label);
      if (!circuit.localPair) {
        close += row.closeSec;
        paired += row.pairSec;
      }
    }
    t.diagnostic('Rotor lead · level ' + level + ' · ' + close.toFixed(1) + ' s close · ' + paired.toFixed(1) + ' s paired');
    assert.ok(close > (level ? 18 : 25) && paired > (level ? 125 : 155));
  }
});

test('Rotor in pursuit anticipates the tail on transitions with stock and upgraded setups', (t) => {
  for (let level = 0; level <= 3; level++) {
    const setup = { model: 0, tires: level, springs: level, rack: level, engine: level };
    let drift = 0, sync = 0, close = 0;
    for (const track of COURSES) {
      const run = new Run(track, setup, 0, 'pair', true);
      const bot = new Coach(track, 1.15, setup, true, rotor);
      bot.reset(-17);
      const car = run.car, input = { gas: 1, steer: 0 };
      let maxSlip = 0;
      for (let i = 0; i < (track.sprint ? 320 : 137) / STEP && !run.done; i++) {
        if (i % 30 === 0) {
          const aim = track.at(run.distance + clamp(car.speed * 1.5, 10, 29));
          const e = wrap(Math.atan2(aim.x - car.x, car.z - aim.z) - car.yaw + car.beta);
          input.steer = Math.abs(e) > 0.105 ? Math.sign(e) : 0;
        }
        bot.tandem(run);
        run.step(input, 2, [bot.car]);
        maxSlip = Math.max(maxSlip, Math.abs(bot.car.bodySlip));
        if (i < 400 || !run.drifting) continue;
        drift++;
        if (run.pair > 0) sync++;
        if (run.pairGap <= 1.75) close++;
      }
      const label = track.name + ' setup ' + level;
      assert.ok(run.done && maxSlip < 65 * DEG, label);
      assert.equal(run.touches, 0, label);
    }
    t.diagnostic('Rotor chase · level ' + level + ' · ' + (100 * close / drift).toFixed(1) +
      '% close · ' + (100 * sync / drift).toFixed(1) + '% synchronised');
    if (!level) assert.ok(close / drift > 0.4 && sync / drift > 0.75);
  }
});
