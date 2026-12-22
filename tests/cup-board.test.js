import test from 'node:test';
import assert from 'node:assert/strict';
import { kit } from '../stats/cup-info.js';
import { HONORS, unlocked } from '../src/cup-honors.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { filters, mark, query, report } from '../public/stats/ranking.js';

const params = filters('?track=1&mode=all');
const row = {
  n: 1,
  tag: '029ae04bcb1c',
  nick: 'Вираж',
  avatar: 10,
  place: 1,
  mode: 'cup',
  model: 1,
  q1: 487,
  q2: 683,
  best: 683,
  series: 3,
  wins: 1,
  podiums: 2,
  tracks: 3,
  high: 683,
  coverage: 50,
  angle: 345,
  medals: 2,
  victories: 1,
  live: 0,
  gain: 196,
  stable: 0,
};
const result = (first = row) => ({
  cup: 1,
  size: 30,
  ...params,
  totals: { pilots: 1, series: 3, attempts: 6 },
  rows: [first],
});
test('External Cup links retain only approved public filters and valid pages', () => {
  assert.deepEqual(filters('?mode=live&track=3&skip=60&me=private'), { mode: 'live', track: 3, skip: 60 });
  assert.deepEqual(filters('?mode=all%26me%3D0&track=4&skip=-30'), { mode: 'all', track: 0, skip: 0 });
  assert.deepEqual(filters('?skip=29&track=1'), params);
  assert.equal(query({ ...params, key: 'a', me: 'hello' }), 'track=1&mode=all&skip=0');
  assert.equal(mark(833), '83,3');
  assert.equal(mark(0), '0');
  assert.equal(mark(null), '—');
});
test('Public standings use the same maps, scores, cars and unlocked awards as in the race', () => {
  assert.equal(kit.avatars.length, 16);
  assert.equal(kit.awards.length, 13);
  assert.deepEqual(
    kit.tracks.map((t) => t.metres),
    CUP_TRACKS.map((t) => t.cup.length)
  );
  assert.ok(kit.tracks.every((t) => t.map.includes('path') && !t.map.includes('NaN')));
  for (const item of HONORS)
    for (const value of [item.goal - 1, item.goal]) {
      const entry = { ...row, [item.key]: value };
      const got = report(result(entry), params, kit).rows[0];
      assert.deepEqual(
        got.honors.map((a) => a.name),
        unlocked(entry).map((a) => a.name)
      );
      assert.equal(got.avatar, kit.avatars[10]);
      assert.equal(got.car, 'ВАЗ-2106');
    }
});
test('Rows preserve a missing Q2 and alias, drop arbitrary art and never infer podiums', () => {
  const r = report(
    result({
      ...row,
      nick: 'Пилот A0B15',
      avatar: 'https://invalid/',
      q2: null,
      best: 487,
      podiums: 0,
      wins: 0,
    }),
    params,
    kit
  );
  assert.equal(r.rows[0].avatar, null);
  assert.equal(r.rows[0].q2, null);
  assert.equal(r.rows[0].wins, 0);
  assert.equal(r.rows[0].nick, 'Пилот A0B15');
  assert.equal(report(result({ ...row, nick: '', avatar: 5 }), params, kit).rows[0].avatar, null);
});
test('A malformed, delayed or mixed ranking reply cannot replace visible Cup results', () => {
  const d = result();
  for (const wrong of [
    null,
    {},
    { ...d, skip: 30 },
    { ...d, track: 3 },
    { ...d, mode: 'live' },
    { ...d, rows: [] },
    { ...d, totals: { pilots: 1, series: 0, attempts: 0 } },
    result({ ...row, place: 2 }),
    result({ ...row, mode: 'online' }),
    result({ ...row, q2: 1002 }),
    result({ ...row, best: 700 }),
    result({ ...row, wins: 3 }),
    result({ ...row, model: 9 }),
  ])
    assert.throws(() => report(wrong, params, kit));
  const empty = { ...d, totals: { pilots: 0, series: 0, attempts: 0 }, rows: [] };
  assert.deepEqual(report(empty, params, kit).rows, []);
});
