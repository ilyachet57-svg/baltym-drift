import assert from 'node:assert/strict';
import test from 'node:test';
import { CupRun } from '../src/cup-run.js';
import {
  CupRecords,
  CupSeries,
  decision,
  compareMarks,
  cupHash,
  cupLink,
  otherBattle,
} from '../src/cup-series.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { QUALIFYING, OTHER_HEATS } from '../src/cup-grid.js';
import { BUTTON_DEMOS, CUP_PILOTS, STOCK } from '../src/cup-drivers.js';
import { otherGrid } from '../scripts/cup-grid.mjs';

function marks(score, fill = 50) {
  return { score, fills: [fill], zero: score ? '' : 'Сход' };
}
const storage = () => ({
  value: null,
  getItem() {
    return this.value;
  },
  setItem(_, v) {
    this.value = v;
  },
});
function seed(a, b, target = null, id = 0) {
  const series = new CupSeries(id, target);
  series.qualify(marks(a));
  series.qualify(marks(b));
  return series;
}
function heat(s, x, y) {
  s.battle({ cup: s.next, points: [x, y] });
}
const play = (s, x, y) => {
  heat(s, x, y);
  heat(s, x, y);
};
test('two qualifying attempts, not their sum; tiebreaker is the other attempt', () => {
  assert.ok(compareMarks([80, 4], [79, 79]) < 0);
  assert.ok(compareMarks([65, 80], [80, 60]) < 0);
  assert.equal(compareMarks([30, 80], [80, 30]), 0);
  // Tie the second seed's best and edge him by 0.1 on the backup pass.
  const [best, backup] = [...QUALIFYING[0][1]].sort((a, b) => b - a);
  const a = seed(best, backup + 0.1, [best, backup]);
  assert.equal(a.duel, 1);
  assert.equal(a.best, best);
  assert.equal(a.seed, 1);
  assert.equal(a.next.rival, 1);
  assert.equal(a.next.lead, true);
  const b = seed(45, 50, [80, 45]);
  assert.equal(b.duel, -1);
  assert.equal(b.seed, 3);
  assert.equal(b.next.lead, false);
  assert.equal(b.next.rival, 2);
  assert.equal(seed(70, 80, [80, 70]).duel, 0);
});
test('advancement needs a clean run with a zone; two incomplete runs cannot be combined', () => {
  const series = new CupSeries();
  series.qualify(marks(52, 0));
  assert.equal(series.next.attempt, 2);
  series.qualify(marks(31.9, 100));
  assert.equal(series.next, null);
  assert.equal(series.place, 0);
  assert.equal(series.ranking.length, 0);
  assert.equal(seed(0, 0).next, null);
  const exact = seed(32, 0);
  assert.equal(exact.next.type, 'battle');
});
test('a higher mark without a zone cannot piggyback on a lower qualifying pass, a link or the PB', () => {
  const s = new CupSeries(0, [48, 0]);
  const records = new CupRecords(storage());
  for (const self of [marks(54, 0), marks(47.8, 25)]) {
    s.finish({ done: true, track: s.track, cup: s.next, result: () => ({ self }) }, records);
  }
  assert.equal(s.best, 47.8);
  assert.equal(s.duel, -1);
  assert.deepEqual(s.ranking[s.seed].scores, [0, 47.8]);
  assert.equal(records.rows[0].best, 47.8);
  assert.equal(cupHash(0, s.attempts), '#cup=0.0.478');
});

test('top four pairs first vs fourth and second vs third, then a different rival in either medal battle', () => {
  for (let id = 0; id < 4; id++)
    for (const best of [99, 75, 60, 35]) {
      const s = seed(best, best, null, id);
      const { rival, lead } = s.next;
      assert.equal(s.ranking[3 - s.seed].driver, rival);
      assert.deepEqual(new Set([rival, s.parallel.winner, s.parallel.loser]), new Set([0, 1, 2]));
      assert.equal(s.next.heat, 1);
      heat(s, 60, 55);
      assert.equal(s.next.lead, !lead);
      assert.equal(s.next.heat, 2);
      heat(s, 70, 55);
      assert.equal(s.next.round, 2);
      assert.equal(s.next.rival, s.parallel.winner);
      assert.equal(s.matches[0].verdict, 'win');
      play(s, 65, 41);
      assert.equal(s.place, 1);
      assert.equal(s.next, null);
    }
  for (const win of [true, false]) {
    const s = seed(80, 0);
    play(s, 20, 90);
    assert.equal(s.next.round, 1);
    assert.equal(s.next.rival, s.parallel.loser);
    play(s, win ? 85 : 35, 50);
    assert.equal(s.place, win ? 3 : 4);
  }
});
test('OMT is a fresh pair, includes an exact two point margin, never repeats forever', () => {
  assert.equal(decision([111.4, 109.4], false, false), 'omt');
  assert.equal(decision([111.5, 109.4], false, false), 'win');
  assert.equal(decision([110, 110], true, false), 'loss');
  const s = seed(90, 81);
  const start = s.next;
  play(s, 54, 55);
  assert.equal(s.next.repeat, true);
  assert.equal(s.next.rival, start.rival);
  assert.equal(s.next.lead, start.lead);
  assert.deepEqual(s.match.points, [0, 0]);
  play(s, 68, 68);
  assert.equal(s.next.round, 2);
  assert.equal(s.next.repeat, false);
  play(s, 64, 64);
  assert.ok(s.next.repeat);
  play(s, 78, 78.1);
  assert.equal(s.place, 2);
  assert.equal(s.next, null);
  assert.equal(s.matches.length, 4);
});
test('a link only transports the config and two bounded tenth-point results', () => {
  assert.deepEqual(cupLink('#cup'), { id: 0, target: null });
  assert.deepEqual(cupLink('#cup=3'), { id: 3, target: null });
  const hash = cupHash(2, [marks(83.1), marks(99.9)]);
  assert.equal(hash, '#cup=2.831.999');
  assert.deepEqual(cupLink(hash), { id: 2, target: [83.1, 99.9] });
  assert.equal(cupHash(0, [marks(66)]), null);
  for (const bad of [
    '#room=ASDF12',
    '#cup=7',
    '#cup=1.1.1001',
    '#cup=0.15.NaN',
    '#cup=0.3.8&room=AABBCC',
    '#cup=0.%30.2',
    '#cup=1.-1.0',
    '#cup=0.<a>.8',
  ])
    assert.equal(cupLink(bad), null);
});
test('rendering results twice is idempotent and only qualifying can beat a personal record', () => {
  const store = storage(),
    rec = new CupRecords(store);
  const s = new CupSeries(0);
  const pass = (score, opponent = 0) => {
    const run = {
      track: s.track,
      cup: s.next,
      done: true,
      result: () => ({ self: marks(score), points: [score, opponent] }),
    };
    assert.ok(s.finish(run, rec));
    const next = s.next;
    assert.equal(s.finish(run, rec), undefined);
    assert.equal(s.next, next);
  };
  pass(78);
  pass(62);
  for (let i = 0; i < 4; i++) pass(95, 55);
  assert.deepEqual(new CupRecords(store).rows[0], { best: 78, place: 1, wins: 1 });
  assert.equal(rec.rows[1].best, 0);
  store.value = '[{"best":999,"wins":-1,"place":-1}]';
  assert.deepEqual(new CupRecords(store).rows[0], { best: 0, place: 0, wins: 0 });
  const memory = new CupRecords({
    getItem() {
      throw Error('disabled');
    },
    setItem() {
      throw Error('disabled');
    },
  });
  assert.equal(memory.save(2, 70), true);
  assert.equal(memory.rows[2].best, 70);
});
test('two thumbs suffice on every stage; no simultaneous pedals, steering overrides or points injected by the demo', () => {
  for (const t of CUP_TRACKS) {
    const r = new CupRun(t, STOCK, { type: 'demo', buttons: true });
    const real = new CupRun(t, STOCK, { type: 'qual', attempt: 1 });
    let ticks = 0;
    while (!r.done && ++ticks < 120 * 56) {
      const u = BUTTON_DEMOS[t.id](real.distance - t.cup.spawn);
      assert.ok([0, 1, -1].includes(u.steer) && [0, 1].includes(u.brake) && [0, 1].includes(u.gas));
      assert.ok(!u.gas || !u.brake);
      real.step(u, 2);
      r.step();
    }
    assert.ok(r.done && real.done && r.total >= 75);
    assert.deepEqual(real.result(), r.result());
  }
});
test('offline seeds and all 48 heats of the other half of the grid come from real runs', () => {
  const grid = otherGrid();
  assert.deepEqual(grid.marks, QUALIFYING);
  assert.deepEqual(grid.heats, OTHER_HEATS);
  for (const t of CUP_TRACKS) {
    for (let i = 0; i < 3; i++) {
      const rows = grid.heats[t.id][i];
      for (let j = 0; j < 3; j++) {
        if (j === i) continue;
        assert.ok(rows[j].flat().every((score) => score > 0 && score <= 100));
        assert.ok([i, j].includes(otherBattle(t.id, i, j).winner));
      }
    }
  }
});
test('switching roles keeps the same rival car even when the player brings a different model', () => {
  for (const p of CUP_PILOTS.keys()) {
    const make = (lead) =>
      new CupRun(CUP_TRACKS[1], { model: 2, tires: 3, engine: 2 }, { type: 'battle', rival: p, lead });
    const a = make(true),
      b = make(false);
    assert.equal(a.foe.car.spec.id, b.foe.car.spec.id);
    assert.deepEqual(a.foe.config, b.foe.config);
    assert.ok(a.foe.dist < a.distance);
    assert.ok(b.foe.dist > b.distance);
    assert.equal(a.judge, a.lineJudge);
    assert.equal(b.judge, b.chaseJudge);
  }
});
