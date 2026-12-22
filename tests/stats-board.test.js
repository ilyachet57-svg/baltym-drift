import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogue, summary, weekFile, plural } from '../public/stats/metrics.js';
import { readFile } from 'node:fs/promises';

const days = Array.from({ length: 7 }, (_, i) => ({
  date: new Date(Date.UTC(2026, 11, 28 + i)).toISOString().slice(0, 10),
  riders: i,
  runs: i * 3,
}));
const data = {
  profiles: 15,
  registered: 14,
  joinedToday: 3,
  riders: 10,
  today: 8,
  week: 9,
  active: 0,
  at: 1,
  days,
  countries: [
    { country: 'AM', riders: 2 },
    { country: 'KZ', riders: 3 },
    { country: 'RU', riders: 4 },
  ],
};
test('Public summary keeps zero distinct from lost signals and hides small regions', () => {
  const s = summary(data);
  assert.equal(s.active, 0);
  assert.equal(s.profiles, 15);
  assert.equal(s.riders, 10);
  assert.equal(s.registered, 14);
  assert.deepEqual(
    s.countries.map((v) => v.country),
    ['RU', 'KZ']
  );
  for (const bad of [
    { active: undefined },
    { active: NaN },
    { active: -1 },
    { today: 1.5 },
    { week: null },
    { days: days.slice(1) },
    { days: [days[1], ...days.slice(1)] },
  ])
    assert.throws(() => summary({ ...data, ...bad }));
});
test('CSV has seven calendar days across a year boundary, no names or arbitrary cells', () => {
  const s = summary({ ...data, tag: 'private', days: days.map((d) => ({ ...d, host: 'private' })) });
  assert.equal(JSON.stringify(s).includes('private'), false);
  const csv = weekFile(s.days);
  assert.ok(csv.startsWith('\ufeffДата'));
  const rows = csv.trim().split('\r\n');
  assert.equal(rows.length, 8);
  assert.equal(rows[1], '2026-12-28;0;0');
  assert.equal(rows[7], '2027-01-03;6;18');
  assert.throws(() => summary({ ...data, days: [{ ...days[0], date: '=1+1' }, ...days.slice(1)] }));
});
test('Public directory combines pages without duplicate rooms or retaining occupants and codes', async () => {
  const room = { code: 'AAAAAA', track: 2, seats: 3, host: 'private' };
  const get = async (after) =>
    after === ''
      ? { rooms: [room], more: true }
      : { rooms: [room, { code: 'BBBBBB', track: 4, seats: 11 }], more: false };
  const all = await catalogue(get);
  assert.deepEqual(all, { total: 2, meets: 1, races: 1, occupied: 14, more: false });
  assert.deepEqual(await catalogue(async () => ({ rooms: [], more: false })), {
    total: 0,
    meets: 0,
    races: 0,
    occupied: 0,
    more: false,
  });
  for (const bad of [
    {},
    { rooms: [], more: true },
    { rooms: [room], more: true },
    { rooms: [{ ...room, code: '=/' }], more: false },
  ]) {
    await assert.rejects(catalogue(async () => bad));
  }
});
test('Player labels match Russian plural forms', () => {
  const words = [0, 1, 3, 7, 11, 12, 14, 21, 32, 101, 111].map((n) => plural(n, 'a', 'b', 'c'));
  assert.equal(words.join(''), 'cabccccabac');
});
test('Statistics home screen entry stays inside the independent report', async () => {
  const data = JSON.parse(
    await readFile(new URL('../public/stats/app.webmanifest', import.meta.url), 'utf8')
  );
  const address = new URL('https://ilyachet57-svg.github.io/baltym-drift/stats/app.webmanifest');
  for (const field of ['id', 'scope', 'start_url'])
    assert.equal(new URL(data[field], address).pathname, '/baltym-drift/stats/');
  assert.equal(data.display, 'standalone');
});
