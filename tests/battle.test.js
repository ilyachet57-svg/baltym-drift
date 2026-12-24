import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BATTLE_TASKS, DEFAULT_TASK, battleTask, battleStep, battleResult, battleHint, battleBrief,
  compareBattle, validBattleResult, nextBattleSeries, validBattleSeries, packBattleSeries, battlePanel,
} from '../src/battle.js';
import { Coach, Run } from '../src/session.js';
import { BattleDesk } from '../src/battle-desk.js';
import { COURSES } from '../src/tracks.js';
import { STEP } from '../src/physics.js';
import { DEG } from '../src/math.js';
import { newProfile } from '../src/profile.js';

const byScore = { pairBattle: 'score' };
const task = taskId => ({ pairBattle: 'task', taskId });
const drivers = [{ id: 1, name: 'Ротор' }, { id: 2, name: 'Лис' }];
const finish = (score, value = score) => ({ done: true, score, value, time: 91001 });
const dnf = battleResult(null, byScore);

test('The four tasks use actual course and run data, with a clear objective before launch', () => {
  assert.equal(battleTask(DEFAULT_TASK).id, 'angle');
  assert.equal(battleTask('unknown'), null);
  assert.equal(battleHint({}, {}), '');
  assert.equal(battleBrief({}), '');
  assert.equal(battlePanel({}, drivers, []), '');
  assert.equal(BATTLE_TASKS.length, 4);
  for (const t of COURSES) {
    const run = new Run(t, {}, 0, 'online');
    assert.ok(t.clips.length >= battleTask('clips').goal);
    for (const { id, goal, title, description } of BATTLE_TASKS) {
      assert.ok(battleBrief(task(id)).includes(description));
      const hint = battleHint(run, task(id));
      assert.ok(hint.includes(title) && hint.includes(String(goal)));
      assert.doesNotMatch(hint, /NaN|undefined|✓/);
    }
  }
});

test('Only committed 30°+ drifts count, once per physics tick, with two different clips', () => {
  const run = new Run(COURSES[1], {}, 0, 'online');
  const angle = task('angle');
  run.started = true;
  function arc(clip, deg, seconds, forward = true) {
    const side = clip.side;
    run.angle = deg;
    run.drifting = true;
    run.car.u = run.car.speed = 14;
    run.car.yaw = run.car.beta = -side * deg * DEG;
    run.near = { s: clip.s, offset: side * (run.track.half - 3), yaw: 0 };
    for (let i = 0; i < Math.round(seconds / STEP); i++) {
      run.time += STEP;
      run.flow.step(run, forward ? 14 * STEP : 0, STEP);
      battleStep(run, angle, STEP);
      battleStep(run, angle, STEP);
    }
  }
  const [first, second] = run.track.clips;
  arc(first, 29.9, 2);
  arc(first, 45, 2, false);
  assert.match(battleHint(run, angle), /0,0/);
  arc(first, 33, 2);
  arc(first, 33, 1);
  assert.equal(run.clipCount, 1);
  assert.doesNotMatch(battleHint(run, angle), /✓/);
  arc(second, 33, 1);
  assert.match(battleHint(run, angle), /✓/);
  run.completeLap();
  const clips = battleResult(run, task('clips'));
  assert.equal(clips.value, 2);
  assert.deepEqual(validBattleResult(clips, task('clips')), clips);
  const total = battleResult(run, angle);
  assert.ok(total.value >= 30 && total.value <= 40);
  assert.deepEqual(validBattleResult(total, angle), total);
});

test('One real lap produces a validated final score, close tandem streak and best combo', () => {
  const track = COURSES[3], p = newProfile(), cfg = p.garage[0];
  const run = new Run(track, cfg, 0, 'online', true, 1);
  const driver = new Coach(track, 0);
  driver.car = run.car;
  const other = new Coach(track, 1.15, cfg, true, 2);
  other.reset(-17);
  const rivals = [other.car];
  const angle = task('angle');
  for (let i = 0; i < 160 / STEP && !run.done; i++) {
    if (i % 6 === 0) { driver.near = run.near; driver.plan(.94); }
    other.tandem(run);
    run.step(driver, 2, rivals);
    battleStep(run, angle, STEP);
  }
  assert.equal(run.completed, 1);
  assert.ok(run.closeBest > 0 && run.bestChain > 0);
  for (const options of [byScore, ...BATTLE_TASKS.map(t => task(t.id))]) {
    const result = battleResult(run, options);
    assert.equal(result.done, true);
    assert.deepEqual(result, validBattleResult(result, options));
    assert.ok(Buffer.byteLength(JSON.stringify(result)) < 128);
    assert.deepEqual(Object.keys(result).sort(), ['done', 'score', 'time', 'value']);
  }
  assert.equal(battleResult(run, byScore).value, run.total);
  assert.equal(battleResult(run, task('chain')).value, run.bestChain);
  assert.equal(battleResult(run, task('pair')).value, Math.floor(run.closeBest * 10 + 1e-7));
  assert.deepEqual(p, newProfile());
});

test('An incomplete result is pending, a disconnect is a DNF and identical performances tie', () => {
  const first = finish(210), second = finish(810);
  assert.equal(compareBattle(first, null, byScore), 'pending');
  assert.equal(compareBattle(dnf, null, byScore), 'pending');
  assert.equal(compareBattle(first, dnf, byScore), 'left');
  assert.equal(compareBattle(dnf, second, byScore), 'right');
  assert.equal(compareBattle(dnf, dnf, byScore), 'void');
  assert.equal(compareBattle(first, second, byScore), 'right');
  assert.equal(compareBattle(first, { ...first, time: 40000 }, byScore), 'draw');
  assert.equal(compareBattle(finish(210, 3), finish(810, 2), task('clips')), 'left');
  assert.equal(compareBattle(finish(210, 3), finish(810, 3), task('clips')), 'draw');
  const run = new Run(COURSES[0]);
  run.pending = 1000;
  run.finishSession();
  assert.deepEqual(battleResult(run, byScore), dnf);
  assert.match(battlePanel(byScore, drivers, [first]), /Ждём второго пилота/);
  assert.match(battlePanel(byScore, drivers, [first, first]), /Ничья/);
  assert.match(battlePanel(byScore, drivers, [dnf, dnf]), /Оба сошли/);
  assert.match(battlePanel(byScore, drivers, [first, dnf]), /Победа · Ротор/);
});

test('Untrusted network values cannot inject names, financial fields or impossible task totals', () => {
  const good = finish(100);
  for (const bad of [null, [], {}, { ...dnf, score: 1 }, { ...good, done: 1 },
    { ...good, time: 0 }, { ...good, time: Infinity }, { ...good, score: -1 },
    { ...good, value: 11 }, { ...good, value: NaN }, { ...good, time: 0.1 }])
    assert.equal(validBattleResult(bad, byScore), null);
  assert.equal(validBattleResult(good, task('invalid')), null);
  assert.equal(validBattleResult(finish(1, 5), task('chain')), null);
  assert.equal(validBattleResult(finish(2, 2000), task('angle')), null);
  assert.equal(validBattleResult(finish(200, 400), task('clips')), null);
  assert.equal(validBattleResult(finish(200, COURSES[0].clips.length + 1), { ...task('clips'), track: 0 }), null);
  assert.deepEqual(validBattleResult({ ...good, credits: 999, profile: {} }, byScore), good);
  const html = battlePanel(byScore, [{ id: 1, name: '<script>bad' }, drivers[1]], [good, dnf]);
  assert.doesNotMatch(html, /<script>/);
});

test('A technical battle needs a completed goal even if the other pilot leaves', () => {
  const clips = task('clips');
  const almost = finish(10000, 1), missed = finish(900, 0), complete = finish(500, 2);
  for (const rival of [missed, dnf]) {
    assert.equal(compareBattle(almost, rival, clips), 'draw');
    assert.match(battlePanel(clips, drivers, [almost, rival]), /Цель не взята/);
    assert.deepEqual(nextBattleSeries([], drivers, [almost, rival], clips).map(r => r.wins), [0, 0]);
    assert.equal(compareBattle(complete, rival, clips), 'left');
  }
  assert.equal(compareBattle(almost, complete, clips), 'right');
  assert.equal(compareBattle(finish(50, 29), finish(0, 26), task('angle')), 'draw');
  assert.equal(compareBattle(finish(50, 30), finish(0, 26), task('angle')), 'left');
});

test('A host publishes partial and final standings, then a viewer swaps into the next race', () => {
  const sent = [];
  const net = {
    ...task('clips'), isHost: true, live: true, raceNo: 1, track: 0,
    roster: drivers.map((d, slot) => ({ name: d.name, slot, roomMemberId: d.id })),
    viewers: [{ name: 'Снег', roomMemberId: 3, slot: 8 }],
    h: { isLobby: () => false },
    publishBattle: data => sent.push(structuredClone(data)),
  };
  const host = new BattleDesk(net);
  const guest = new BattleDesk({ ...net, isHost: false, spectator: true });
  host.start();
  assert.equal(host.input(0, finish(2400, 2)), true);
  assert.equal(host.input(0, finish(2200, 4)), false);
  assert.ok(guest.receive(sent[0]));
  assert.match(guest.lobby(), /Ждём второго пилота/);
  assert.equal(host.input(1, finish(1800, 3)), true);
  assert.ok(guest.receive(sent[1]));
  assert.equal(guest.receive(sent[0]), false);
  assert.match(guest.lobby(), /Победа · Лис/);
  assert.deepEqual(guest.series, host.series);
  assert.deepEqual(sent[1].drivers, drivers);
  net.roster = [net.roster[1], { ...net.viewers[0], slot: 2 }];
  net.raceNo = guest.net.raceNo = 2;
  host.start();
  assert.ok(host.dnf(1));
  assert.ok(host.input(2, finish(1900, 2)));
  assert.ok(guest.receive(sent.at(-1)));
  assert.match(guest.lobby(), /Победа · Снег/);
  assert.deepEqual(guest.series.map(r => [r.id, r.wins, r.starts]), [[2, 1, 2], [3, 1, 1], [1, 0, 1]]);
  assert.equal(guest.receive(sent[1]), false);
  assert.doesNotMatch(JSON.stringify(sent), /voicePeer|cfg|code|ticket|credits/);
  guest.clear();
  assert.deepEqual(guest.series, []);
});

test('Series counters follow members through seat rotations, keep draws, and have a bounded packet', () => {
  const a = finish(44), b = finish(5);
  const first = nextBattleSeries([], drivers, [a, b], byScore);
  assert.deepEqual(first.map(r => [r.id, r.wins, r.starts]), [[1, 1, 1], [2, 0, 1]]);
  assert.deepEqual(nextBattleSeries(first, drivers, [a], byScore), first);
  assert.deepEqual(nextBattleSeries(first, drivers, [dnf, dnf], byScore), first);
  const next = nextBattleSeries(first, [drivers[1], { id: 3, name: 'Ротор' }], [a, a], byScore);
  assert.deepEqual(next.map(r => [r.id, r.wins, r.starts]), [[2, 0, 2], [3, 0, 1], [1, 1, 1]]);
  assert.equal(first[1].starts, 1);
  assert.deepEqual(validBattleSeries(packBattleSeries(next)), next);
  assert.equal(validBattleSeries([...next, next[0]]), null);
  assert.equal(validBattleSeries([{ ...next[0], wins: 10 }]), null);
  const top = Array.from({ length: 18 }, (_, i) => ({
    id: Number.MAX_SAFE_INTEGER - i, name: 'Ё'.repeat(14), wins: 999999, starts: 1000000,
  }));
  assert.ok(Buffer.byteLength(JSON.stringify(packBattleSeries(top))) <= 1200);
  assert.equal(validBattleSeries([...top, next[0]]), null);
  const updated = nextBattleSeries(top, drivers, [a, b], byScore);
  assert.equal(updated.length, 18);
  const panel = battlePanel(byScore, drivers, [a, b], updated);
  assert.equal(panel.match(/<tr class=/g)?.length, 5);
  assert.match(panel, /Серия комнаты/);
});
