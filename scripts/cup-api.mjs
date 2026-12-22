// Run against the local development database only. No live leaderboard writes.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { CUP_TRACKS } from '../src/cup-course.js';

const url = 'http://127.0.0.1:8796/api/v1';
const headers = { Origin: 'http://127.0.0.1:5175', 'Content-Type': 'text/plain' };
async function get(q = '', status = 200) {
  const res = await fetch(url + '?' + q, { headers, redirect: 'error' });
  const data = await res.json();
  assert.equal(res.status, status, JSON.stringify(data).slice(0, 120));
  return data;
}
const post = async (key, body, status = 200) => {
  const res = await fetch(url, {
    headers,
    method: 'POST',
    redirect: 'error',
    body: JSON.stringify({ key, ...body }),
  });
  const data = await res.json();
  assert.equal(res.status, status, JSON.stringify({ data, body }).slice(0, 300));
  return data;
};
const nonce = (len = 12) => randomBytes(len).toString('hex');
const keys = Array.from({ length: 34 }, () => nonce(32));
const [a, b] = keys;
const q = (track, fill = 50, angle = 305, style = 145, hits = 0) => [
  Math.max(0, 4 * fill - hits * 20),
  angle,
  style,
  hits,
  ...CUP_TRACKS[track].cup.zones.map(() => fill),
];
const heat = (track = 0, mode = 'cup') => ({
  race: nonce(),
  track,
  mode,
  model: 1,
  passes: [q(track)],
  place: 0,
});
const submit = (key, cup, status = 200, owner = { nick: 'Туман', avatar: 14, country: 'RU' }) =>
  post(key, { action: 'cup', cup, ...owner }, status);
const table = (opts = '') => get('view=cup&track=0&' + opts);
try {
  const before = await get();
  const base = (await table()).totals;
  const cup = heat();
  const { tag } = await submit(a, cup);
  assert.match(tag, /^[0-9a-f]{12}$/);
  await submit(a, cup);
  const mine = async () => (await table('me=' + tag)).rows.find((v) => v.tag === tag);
  let row = await mine();
  assert.equal(row.avatar, 14);
  assert.equal(row.nick, 'Туман');
  assert.equal(row.mode, 'cup');
  assert.equal(row.q2, null);
  assert.equal(row.best, 650);
  assert.equal(row.series, 1);
  assert.equal(row.pilot, undefined);
  assert.equal(JSON.stringify(row).includes(a), false);
  const q2 = { ...cup, passes: [q(0), q(0, 82, 320, 135)] };
  await submit(a, q2);
  await submit(a, { ...q2, place: 1 });
  await submit(a, cup);
  await submit(a, { ...q2, place: 1 });
  await submit(a, { ...q2, place: 4 });
  await submit(a, { ...q2, passes: [q(0, 100), q(0)], place: 4 });
  await submit(a, { ...q2, track: 3, passes: [q(3), q(3)] });
  row = await mine();
  assert.deepEqual(
    [row.q1, row.q2, row.best, row.wins, row.podiums, row.series, row.gain, row.angle, row.coverage],
    [650, 783, 783, 1, 1, 1, 133, 320, 82]
  );
  const live = { ...heat(0, 'live'), passes: [q(0, 75), q(0, 74)] };
  await submit(a, live);
  await submit(b, { ...live, race: nonce() }, 200, { nick: '' });
  const solo = await table('mode=cup');
  const duel = (await table('mode=live')).rows.filter((v) => v.best === 750);
  assert.equal(solo.rows.find((r) => r.tag === tag).wins, 1);
  assert.equal(duel[0].place, duel[1].place);
  assert.equal(duel.find((r) => r.tag === tag).stable, 746);
  assert.equal(duel.find((r) => r.tag !== tag).avatar, null);
  assert.match(duel.find((r) => r.tag !== tag).nick, /^Пилот /);
  row = await mine();
  assert.equal(row.other, 650); // cannot combine marks from different series
  assert.equal(row.live, 1);
  assert.equal(row.victories, 1);
  for (let track = 1; track < 4; track++) {
    const t = CUP_TRACKS[track],
      fills = t.cup.zones.map((_, i) => 45 + i * 6);
    const line = Math.round((4 * fills.reduce((n, f, i) => n + t.cup.zones[i].weight * f, 0)) / t.cup.weight);
    await submit(a, { ...heat(track), passes: [0, [line, 222, 100, 0, ...fills]] });
  }
  assert.equal((await mine()).tracks, 4);
  for (const item of [
    { track: 4 },
    { model: 3 },
    { place: 1 },
    { place: -1 },
    { passes: [] },
    { passes: [0, 0] },
    { passes: [q(0, 23, 400, 200)] },
    { passes: [q(0, 25, 103, 112)] },
    { passes: [q(0, 100, 401, 0)] },
    { passes: [q(0, 75, 305, 200, 1)] },
    { passes: [[12, 222, 134, 0, 90, 90, 90, 90]] },
    { mode: 'live', place: 1, passes: [q(0), q(0)] },
    { race: 'room name' },
    { passes: [q(2)] },
  ]) {
    await submit(a, { ...heat(), ...item }, 400);
  }
  await submit(a, heat(), 400, { nick: 'A', avatar: 16 });
  await get('view=cup&mode=pair', 400);
  await get('view=cup&track=4', 400);
  assert.deepEqual((await get()).totals, before.totals);
  assert.ok((await get('view=players')).riders >= 2);
  await post(a, { action: 'profile', withdraw: true });
  assert.equal((await mine()).avatar, null);
  assert.match((await mine()).nick, /^Пилот /);
  for (const key of keys.slice(2)) await submit(key, { ...heat(), passes: [q(0, 95)] }, 200, { nick: '' });
  const page = await table('me=' + tag);
  const next = await table('skip=30');
  assert.equal(page.rows.length, 31);
  assert.ok(page.rows.some((v) => v.tag === tag && v.n > 30));
  assert.ok(next.rows.every((v) => v.n > 30));
  await post(a, { action: 'erase' });
  assert.equal(await mine(), undefined);
  assert.equal((await table()).totals.pilots, base.pilots + 33);
  console.log('OK · local Cup API, zone weights, 34 pilots, ties, achievements, privacy, retries, erase');
} finally {
  for (const key of keys) await post(key, { action: 'erase' });
}
