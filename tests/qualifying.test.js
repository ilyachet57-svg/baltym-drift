import test from 'node:test';
import assert from 'node:assert/strict';
import {
  qualCode,
  qualLink,
  cleanAddress,
  pastedQual,
  externalLink,
  inviteMode,
  cupView,
  readInvite,
} from '../src/invites.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { CupRun } from '../src/cup-run.js';
import { STOCK } from '../src/cup-drivers.js';
import {
  newGrid,
  admit,
  leaveGrid,
  ready,
  launch,
  record,
  rematch,
  readGrid,
  inRun,
  finished,
  canLaunch,
  order,
  points,
  sheet,
} from '../src/qualifying.js';
import { QualRoom } from '../src/qual-room.js';

const zero = 0;
function table(n = 2) {
  const t = newGrid(0, 1, 'Организатор');
  for (let i = 1; i < n; i++) assert.equal(admit(t, 'Пилот ' + i), i);
  return t;
}
const row = (angle) => [400, angle, 200, 0, 100, 100, 100, 100];
function open(t) {
  for (const d of t.drivers) if (d.slot && d.here) ready(t, d.slot, t.series, t.attempt + 1, true);
  assert.ok(launch(t));
}
function pass(t, values) {
  open(t);
  for (const [i, n] of values.entries()) assert.ok(record(t, i, t.series, t.attempt, n ? row(n) : zero));
}

test('live qualifying links retain just their room in Telegram, including a manual code', () => {
  const url = new URL('https://example.test/drive/?qual=racer3&via=browser#private');
  assert.equal(qualCode(url), 'RACER3');
  assert.equal(readInvite(url).code, '');
  assert.equal(qualLink(url, 'racer3'), 'https://example.test/drive/?qual=RACER3');
  assert.equal(pastedQual('Залетай ' + url.href), 'RACER3');
  assert.equal(pastedQual('RАC-ER3'), 'RACER3');
  assert.equal(pastedQual('https://example.test/?room=RACER3'), '');
  assert.equal(qualCode(new URL('https://example.test/?room=ABC234&qual=RACER3')), '');
  assert.equal(qualCode(new URL('https://example.test/?qual=%3Cimg%3E')), '');
  assert.equal(cleanAddress(url), '/drive/');
  const original = new URL('https://example.test/drive/?qual=racer3&lite=1&unrelated=secret#other');
  for (const platform of [
    { inside: true, ios: true },
    { inside: true, android: true },
  ]) {
    const next = externalLink(original.href, platform);
    const target = new URL(
      platform.ios ? next.slice('x-safari-'.length) : next.split('#')[0].replace('intent:', 'https:')
    );
    assert.equal(target.href, 'https://example.test/drive/?qual=RACER3&via=browser');
    assert.equal(inviteMode(target, platform), 'choice');
    assert.equal(inviteMode(target, { ...platform, inside: false }), 'join');
    assert.equal(inviteMode(target, platform, { preview: true }), 'manual');
    assert.equal(inviteMode(new URL('https://example.test/?qual=ABC234'), platform), 'handoff');
  }
});
test('a system browser handoff preserves online entry or an asynchronous challenge without unrelated fields', () => {
  for (const dest of ['#cup', '#cup=3.913.880', '#qual', '#qual=2']) {
    const next = externalLink('https://example.test/play/?secret=a' + dest, { ios: true });
    const target = new URL(next.slice('x-safari-'.length));
    assert.equal(cupView(target), dest);
    assert.equal(target.searchParams.has('secret'), false);
  }
  assert.equal(cupView(new URL('https://example.test/?view=qual%3D0%3Cx%3E')), '');
});
test('live grid is closed at four pilots and launch requires readiness', () => {
  const t = table(1);
  assert.equal(launch(t), false);
  assert.equal(admit(t, 'Второй'), 1);
  assert.equal(launch(t), false);
  assert.equal(admit(t, 'Третий'), 2);
  assert.equal(leaveGrid(t, 1), true);
  assert.equal(admit(t, '<b>Оля!'), 1);
  assert.equal(admit(t, 'Четвертый'), 3);
  assert.equal(admit(t, 'Пятый'), undefined);
  assert.ok(!t.drivers.some((p) => p.name.includes('<')));
  assert.equal(ready(t, 0, 1, 1, true), false);
  assert.equal(ready(t, 1, 1, 1, true), true);
  assert.equal(ready(t, 1, 1, 1, true), false);
  assert.equal(ready(t, 1, 1, 1, false), true);
  assert.equal(canLaunch(t), false);
  open(t);
  assert.ok(inRun(t));
  assert.equal(launch(t), false);
  assert.equal(ready(t, 2, 1, 2, true), false);
  assert.equal(admit(t, 'Опоздал'), undefined);
  assert.equal(rematch(t, 0), false);
  assert.deepEqual(readGrid(t, 1), t);
});
test('host only takes a score once per slot, round and attempt, including a zero', () => {
  const t = table();
  assert.equal(record(t, 0, 1, 0, row(370)), false);
  open(t);
  assert.equal(record(t, 0, 1, 2, row(385)), false);
  assert.equal(record(t, 0, 1, 1, zero), true);
  assert.equal(record(t, 0, 1, 1, row(400)), false);
  assert.equal(record(t, 3, 1, 1, row(400)), false);
  assert.equal(record(t, 1, 1, 1, row(370)), true);
  assert.equal(record(t, 1, 1, 1, row(400)), false);
  assert.equal(order(t)[0].best, 97);
  assert.equal(order(t)[1].place, 0);
  assert.equal(inRun(t), false);
  assert.equal(finished(t), false);
  open(t);
  assert.equal(record(t, 0, 1, 1, row(400)), false);
  assert.ok(record(t, 1, 1, 2, row(310)));
  assert.ok(record(t, 0, 1, 2, row(370)));
  assert.equal(finished(t), true);
  assert.equal(launch(t), false);
  assert.deepEqual(
    order(t).map((p) => p.slot),
    [1, 0]
  );
  assert.ok(rematch(t, 1));
  assert.equal(t.id, 1);
  open(t);
  assert.equal(record(t, 0, 1, 1, 0), false);
  assert.equal(record(t, 0, 2, 1, 0), true);
  assert.equal(t.drivers[1].scores[0], null);
});
test('equal best is resolved on the other pass, true ties share a place, all zeros never win', () => {
  const t = table(4);
  pass(t, [399, 330, 399, 0]);
  pass(t, [325, 399, 330, 0]);
  assert.deepEqual(
    order(t).map((p) => [p.slot, p.place, p.best]),
    [
      [1, 1, 99.9],
      [2, 1, 99.9],
      [0, 3, 99.9],
      [3, 0, 0],
    ]
  );
  assert.ok(rematch(t, 2));
  pass(t, [0, 0, 0, 0]);
  pass(t, [0, 0, 0, 0]);
  assert.ok(order(t).every((p) => !p.place));
});
test('disconnection retains completed marks, scores a missing run as zero and frees the seat for a rematch', () => {
  const t = table(3);
  open(t);
  record(t, 0, 1, 1, row(175));
  record(t, 1, 1, 1, row(290));
  assert.equal(leaveGrid(t, 0), false);
  assert.equal(leaveGrid(t, 2), true);
  assert.equal(leaveGrid(t, 1), true);
  assert.equal(leaveGrid(t, 1), false);
  assert.deepEqual(
    t.drivers.map((p) => points(p.scores[0])),
    [77.5, 89, 0]
  );
  assert.equal(inRun(t), false);
  assert.equal(canLaunch(t), true);
  open(t);
  assert.equal(record(t, 2, 1, 2, row(399)), false);
  assert.ok(record(t, 0, 1, 2, row(280)));
  assert.ok(finished(t));
  assert.equal(order(t)[0].slot, 1);
  assert.equal(rematch(t, 4), false);
  assert.equal(rematch(t, 3), true);
  assert.equal(t.drivers.length, 1);
  assert.equal(admit(t, 'Новый'), 1);
});
test('invalid grids, duplicated seats, impossible sections and out-of-range scores are not displayed', () => {
  const corrupt = (f) => {
    const t = table(3);
    f(t);
    assert.equal(readGrid(t, 1), null);
  };
  corrupt((t) => (t.id = 7));
  corrupt((t) => (t.series = 0));
  corrupt((t) => (t.light = '1'));
  corrupt((t) => (t.drivers[0].slot = 1));
  corrupt((t) => (t.drivers[1].name = {}));
  corrupt((t) => (t.drivers[1].scores[1] = row(1)));
  corrupt((t) => (t.drivers[2].scores = []));
  corrupt((t) => (t.attempt = 2));
  const t = table();
  open(t);
  for (const bad of [
    false,
    null,
    {},
    [],
    [401, 1, 1, 0, 100, 100, 100, 100],
    row(401),
    row(27.5),
    row(-1),
    row(NaN),
    [200, 400, 200, 0, 100, 100, 100, 100],
    [400, 400, 200, 0, 100, 100, 101, 100],
    [400, 100, 200, 1, 100, 100, 100, 100],
  ]) {
    assert.equal(record(t, 1, 1, 1, bad), false);
  }
  assert.ok(record(t, 1, 1, 1, row(400)));
});
test('real qualifying scores and independent per-zone rounding survive all four configurations', () => {
  for (const track of CUP_TRACKS) {
    const t = newGrid(track.id, 1, 'Пилот');
    admit(t, 'Рядом');
    for (const buttons of [false, true]) {
      open(t);
      const r = new CupRun(track, STOCK, { type: 'demo', buttons });
      for (let i = 0; i < 10000 && !r.done; i++) r.step();
      const res = r.result().self;
      assert.ok(!res.zero && res.score > 70);
      const packet = sheet(res);
      assert.equal(points(packet), res.score);
      for (const p of t.drivers) assert.ok(record(t, p.slot, 1, t.attempt, packet));
      assert.deepEqual(readGrid(t, 1), t);
    }
  }
});
test('holding the throttle and one lock may finish the arc, but cannot beat a driver who clipped a zone', () => {
  const t = table();
  const r = new CupRun(CUP_TRACKS[0], STOCK, { type: 'live', attempt: 1 });
  for (let i = 0; i < 8000 && !r.done; i++) {
    r.step({ gas: 1, steer: r.distance - r.plan.spawn >= 40 ? 1 : 0 }, 2);
  }
  const result = r.result().self;
  assert.ok(result.score > 40);
  assert.deepEqual(result.fills, [0, 0, 0, 0]);
  open(t);
  assert.ok(record(t, 0, 1, 1, sheet(result)));
  assert.ok(record(t, 1, 1, 1, [100, 210, 90, 0, 25, 25, 25, 25]));
  const rank = order(t);
  assert.deepEqual(
    rank.map((p) => [p.slot, p.place, p.best]),
    [
      [1, 1, 40],
      [0, 0, 0],
    ]
  );
  assert.ok(points(rank[1].scores[0]) > rank[0].best);
  open(t);
  assert.ok(record(t, 0, 1, 2, [100, 211, 89, 0, 25, 25, 25, 25]));
  assert.ok(record(t, 1, 1, 2, 0));
  assert.deepEqual(
    order(t).map((p) => p.place),
    [1, 1]
  );
  assert.equal(order(t).find((p) => !p.slot).bestIndex, 1);
});

test('a stalled client cannot block the second attempt or modify a timed out mark', () => {
  let timeouts = 0;
  const r = new QualRoom({
    name: 'Лидер',
    id: 0,
    light: 1,
    start: () => {},
    timeout: () => timeouts++,
    update: () => {},
    lost: () => {},
  });
  r.online = true;
  const t = r.grid;
  admit(t, 'Не ответил');
  open(t);
  r.end = Infinity;
  record(t, 0, 1, 1, row(250));
  r.expire();
  r.expire();
  assert.equal(timeouts, 1);
  assert.equal(inRun(t), false);
  assert.equal(record(t, 1, 1, 1, row(400)), false);
  assert.equal(t.drivers[1].scores[0], 0);
  r.close();
});
