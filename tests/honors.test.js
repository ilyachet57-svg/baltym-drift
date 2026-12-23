import assert from 'node:assert/strict';
import test from 'node:test';
import { avatarId, avatar, avatarLabels } from '../src/avatars.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';
import { PAINT, cleanConfig } from '../src/specs.js';
import { newGrid, admit, readGrid, rematch } from '../src/qualifying.js';
import { Statistics } from '../src/stats.js';
import { CupJournal, unlocked, HONORS } from '../src/cup-honors.js';
import { shopLink, shopForm } from '../src/shop.js';

const memory = () => {
  const items = new Map();
  return { getItem: (k) => items.get(k), setItem: (k, x) => items.set(k, x) };
};
const heat = (race = 'a', track = 0, mode = 'cup', passes = [good], place = 0) => ({
  race,
  track,
  mode,
  passes,
  place,
});
const good = [300, 350, 150, 0, 75, 75, 75, 75],
  first = [200, 220, 110, 0, 50, 50, 50, 50];
test('all paints and avatar tiles survive a profile reload and unknown artwork is ignored', () => {
  const storage = memory(),
    p = newProfile();
  assert.equal(avatarLabels.length, 16);
  assert.equal(new Set(avatarLabels.map((_, i) => avatar(i))).size, 16);
  assert.equal(new Set(PAINT.map(([_, v]) => v)).size, 24);
  for (const [i] of PAINT.entries()) {
    assert.equal(cleanConfig({ paint: i }).paint, i);
    p.garage[0].paint = i;
    p.avatar = i % 16;
    saveProfile(p, storage);
    const next = readProfile(storage);
    assert.equal(next.avatar, i % 16);
    assert.equal(next.garage[0].paint, i);
  }
  for (const v of ['<script>', null, 1.3, -1, 16, {}, '1']) {
    assert.equal(avatarId(v), 0);
    assert.equal(avatar(v), avatar(0));
  }
});
test('qualifying seats sanitize the optional tile and retain it across rematches', () => {
  const grid = newGrid(2, 1, 'Лёд', 14);
  admit(grid, 'Фара', 9);
  admit(grid, 'Гость', '<svg>');
  const received = readGrid(grid, 1);
  assert.deepEqual(
    received.drivers.map((p) => p.avatar),
    [14, 9, 0]
  );
  received.attempt = 2;
  for (const p of received.drivers) p.scores = [0, 0];
  assert.ok(rematch(received, 1));
  assert.equal(received.drivers[1].avatar, 9);
});
test('zones and angle only count on the same eligible pass, repeated finishes are idempotent', () => {
  const storage = memory();
  const log = new CupJournal(storage);
  assert.equal(log.record(heat('a', 0, 'cup', [[80, 400, 200, 0, 20, 20, 20, 20], 0])), null);
  assert.equal(unlocked(log.career).length, 0);
  const bumped = [280, 260, 150, 1, 75, 75, 75, 75];
  log.record(heat('b', 0, 'cup', [bumped]));
  assert.equal(log.career.coverage, 0);
  assert.equal(log.career.angle, 260);
  const result = heat('b', 0, 'cup', [bumped, good], 1);
  const fresh = log.record(result);
  assert.equal(log.career.gain, 110);
  assert.equal(log.career.stable, 0);
  assert.equal(log.career.high, 800);
  assert.equal(log.career.series, 1);
  assert.equal(log.career.coverage, 75);
  assert.equal(log.record(result), null);
  assert.equal(log.career.victories, 1);
  assert.ok(fresh.some((a) => a.key === 'victories'));
  assert.deepEqual(new CupJournal(storage).career, log.career);
});
test('all milestones are attainable and old PBs do not invent maximum zone fills', () => {
  const migrated = new CupJournal(memory(), [{ best: 82.2, wins: 2, place: 1 }]);
  assert.equal(migrated.career.high, 822);
  assert.equal(migrated.career.coverage, 0);
  assert.equal(migrated.career.victories, 2);
  const log = new CupJournal(memory());
  log.record(heat('a', 0, 'live', [first, good]));
  for (let i = 1; i <= 3; i++)
    log.record(heat('r' + i, i, 'cup', [good, [300, 320, 150, 0, 75, 75, 75, 75]], 1));
  assert.equal(log.career.stable, 770);
  assert.equal(log.career.tracks, 4);
  assert.equal(log.career.medals, 3);
  assert.deepEqual(unlocked(log.career), HONORS);
});
test('Cup uses a dedicated queue, keeps Q2 and placement if an earlier acknowledgement is late', async () => {
  const p = newProfile(),
    storage = memory(),
    packets = [];
  let resolve;
  const hold = new Promise((ok) => (resolve = ok));
  const send = async (_, packet) => {
    packets.push(packet);
    if (packets.length === 1) await hold;
    return { ok: true, tag: 'aaaabbbbcccc' };
  };
  const stats = new Statistics(p, { storage, url: 'test', send });
  const s = stats.newCup(0, 'cup');
  stats.begin({ mode: 'cup', cup: {} });
  assert.ok(!stats.current);
  stats.cupResult(s, [first]);
  stats.cupResult(s, [first, good]);
  stats.cupResult(s, [first, good], 2);
  resolve();
  await stats.flush();
  assert.equal(stats.local().runs, 0);
  assert.equal(stats.state.cups.length, 0);
  assert.equal(packets.length, 2);
  assert.ok(packets.every((x) => x.action === 'cup' && !x.nick && x.avatar === undefined && !x.run));
  assert.equal(packets[0].cup.passes.length, 1);
  assert.equal(packets[1].cup.passes.length, 2);
  assert.equal(packets[1].cup.place, 2);
  assert.equal(packets[1].cup.race, packets[0].cup.race);
  p.avatar = 15;
  await stats.policy('name');
  assert.equal(packets.at(-1).avatar, 15);
  p.avatar = 5;
  await stats.flush();
  assert.equal(packets.at(-1).avatar, 5);
  await stats.policy('off');
  assert.equal(packets.at(-1).withdraw, true);
  const sent = packets.length;
  stats.cupResult(stats.newCup(1, 'live'), [first]);
  assert.equal(stats.journal.career.tracks, 2);
  await stats.flush();
  assert.equal(packets.length, sent);
  await stats.erase();
  assert.equal(stats.journal.career.medals, 1);
  assert.equal(new Statistics(p, { storage, url: 'test', send }).journal.career.tracks, 2);
});
test('offline Cup progress replaces snapshots and survives switching the app off', async () => {
  const p = newProfile(),
    storage = memory();
  const stats = new Statistics(p, {
    storage,
    url: 'test',
    send: async () => {
      throw Error('offline');
    },
  });
  const key = stats.newCup(0, 'live');
  stats.cupResult(key, [0]);
  assert.equal(stats.state.cups.length, 0);
  stats.cupResult(key, [0, first]);
  await stats.flush();
  const next = new Statistics(p, {
    storage,
    url: 'test',
    send: async (_, x) => {
      assert.equal(x.cup.mode, 'live');
      assert.deepEqual(x.cup.passes, [0, first]);
      return { ok: true };
    },
  });
  assert.equal(next.state.cups.length, 1);
  assert.equal(next.journal.career.live, 1);
  await next.flush();
  assert.equal(next.state.cups.length, 0);
});
test('shop prepares an editable draft for one developer without pilot details or checkout', () => {
  const link = new URL(shopLink('2106'));
  assert.equal(link.origin + link.pathname, 'https://t.me/aicreator014');
  assert.deepEqual([...link.searchParams.keys()], ['text']);
  assert.match(link.searchParams.get('text'), /ВАЗ-2106.*только для моего аккаунта за 5 000 ₽/);
  const shared = new URL(shopLink('2106', 'public'));
  assert.equal(shared.origin + shared.pathname, 'https://t.me/aicreator014');
  assert.deepEqual([...shared.searchParams.keys()], ['text']);
  assert.match(shared.searchParams.get('text'), /ВАЗ-2106.*для всех игроков за 15 000 ₽/);
  assert.doesNotMatch(shared.searchParams.get('text'), /только для моего/);
  assert.equal(shopLink('2106', 'private'), link.href);
  const ref = 'ABCDEF0123456789';
  assert.ok(new URL(shopLink('2106', 'private', ref)).searchParams.get('text').includes(ref));
  assert.equal(shopLink('2106', 'public', ref), shared.href);
  assert.equal(shopLink('2106', 'private', 'A'.repeat(26)), link.href);
  assert.equal(shopLink('2106', 'private', 'S'.repeat(48)), link.href);
  assert.equal(shopLink('2106', 'unknown'), link.href);
  assert.equal(shopLink('random', 'public'), shopLink('', 'public'));
  const markup = shopForm();
  assert.match(markup, /value="private" checked/);
  assert.match(markup, /Только мне<b>5 000 ₽<\/b>/);
  assert.match(markup, /Всем игрокам<b>15 000 ₽<\/b>/);
  assert.ok(markup.includes(shopLink()));
  assert.equal(shopLink('other'), shopLink());
  assert.equal(shopLink('<private name>'), shopLink());
});
