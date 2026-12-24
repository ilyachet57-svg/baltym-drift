import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GuestWindow } from '../src/radio.js';

function setup(t, respond, available) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let expired = 0;
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, opts });
    return respond?.();
  });
  const room = new GuestWindow('https://game.invalid/api/radio', () => expired++, available);
  return { room, calls, tick: ms => t.mock.timers.tick(ms), expired: () => expired };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
const healthy = () => Response.json({ rooms: [] });

test('a guest joining by code keeps the normal fast fallback with a working relay', async t => {
  const { room, calls, tick, expired } = setup(t, healthy);
  room.arm(1300);
  await settle();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://game.invalid/api/radio?kind=all');
  assert.equal(calls[0].opts.credentials, 'omit');
  assert.equal(calls[0].opts.referrerPolicy, 'no-referrer');
  assert.equal(calls[0].opts.body, undefined);
  assert.equal(calls[0].opts.method ?? 'GET', 'GET');
  tick(1299);
  assert.equal(expired(), 0);
  tick(1);
  assert.equal(expired(), 1);
});

for (const [label, reply] of [
  ['blocked', () => { throw new TypeError('network'); }],
  ['unavailable', () => new Response('', { status: 503 })],
  ['HTML gateway', () => new Response('<html>')], ['invalid JSON shape', () => Response.json({})],
]) {
  test(label + ' gives signalling and the subsequent peer handshake their full time', async t => {
    const { room, tick, expired } = setup(t, reply);
    room.arm(1300);
    await settle();
    tick(1300);
    tick(2900);
    assert.equal(expired(), 0);
    room.arm(1700);
    tick(1700);
    tick(6799);
    assert.equal(expired(), 0);
    tick(1);
    tick(20000);
    assert.equal(expired(), 1);
  });
}

for (const available of [true, false]) {
  test('a recent ' + (available ? 'healthy' : 'failed') + ' list needs no additional probe', t => {
    const { room, calls, tick, expired } = setup(t, healthy, available);
    room.arm(3300);
    tick(3300);
    assert.equal(expired(), Number(available));
    room.close(); // seated or cancelled
    tick(15000);
    assert.equal(expired(), Number(available));
    assert.equal(calls.length, 0);
  });
}

for (const cancel of [true, false]) {
  test('late directory response ' + (cancel ? 'cannot reopen a cancelled join' : 'permits fallback once'), async t => {
    let release;
    const { room, calls, tick, expired } = setup(t, () => new Promise(resolve => { release = resolve; }));
    room.arm(2600);
    tick(2600);
    assert.equal(expired(), 0);
    if (cancel) room.close();
    release(healthy());
    await settle();
    assert.equal(expired(), Number(!cancel));
    assert.equal(calls[0].opts.signal.aborted, true);
    tick(12000);
    assert.equal(expired(), Number(!cancel));
  });
}
