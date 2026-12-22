// Numerical motion may be shared only among approved guests of one
// current room. Exercise the local worker without a public listing.
import assert from 'node:assert/strict';
import { roomCode } from '../src/netcode.js';
import { randomBytes } from 'node:crypto';
const local = 'http://127.0.0.1:8796/api/radio';
const url = process.argv.includes('--published')
  ? 'https://baltym-drift-results.ilyachet57.chatgpt.site/api/radio'
  : local;
const origin = url === local ? 'http://127.0.0.1:4175' : 'https://ilyachet57-svg.github.io';
const code = roomCode();
function client() {
  const secret = randomBytes(24).toString('hex');
  let rev = 0,
    session;
  return async (op, body = {}, status = 200) => {
    const reply = await fetch(url, {
      headers: { Origin: origin, 'Content-Type': 'text/plain;charset=UTF-8' },
      method: 'POST',
      body: JSON.stringify({ v: 1, op, secret, session, rev: ++rev, arena: true, code, ...body }),
      signal: AbortSignal.timeout(10500),
    });
    assert.equal(reply.status, status, op);
    const data = await reply.json();
    session ??= data.session;
    return data;
  };
}
const host = client(),
  a = client(),
  b = client(),
  c = client();
const state = Array(21).fill(0);
state[0] = 23;
state[4] = 1240;
const frames = [0, 1, [], []];
const pose = [0, 1, [{ op: 'ready' }], [[15, 1, 1200, state]]];
try {
  await host('open');
  const x = (await a('join', { frames })).guest;
  const y = (await b('join', { frames: pose })).guest;
  const z = (await c('join', { frames })).guest;
  const mail = { [x]: frames, [y]: frames, [z]: frames };
  const seats = { [x]: 1, [y]: 2 };
  const read = async (client) => (await client('guest', { frames, nearby: true })).nearby || [];
  await host('host', { frames: mail });
  assert.deepEqual(await read(a), []);
  if (url === local) {
    await host('host', { frames: mail, seats: { [x]: 1, [y]: 1 } }, 400);
    await host('host', { frames: mail, seats: { [z]: 0 } }, 400);
  }
  await b('guest', { frames: pose });
  await host('host', { frames: mail, seats });
  assert.deepEqual(await read(a), [[y, 2, 1, 1200, state]]);
  assert.deepEqual(await read(c), []);
  assert.deepEqual((await a('guest', { frames })).frame, frames);
  await host('host', { frames: mail, seats: { [x]: 1, [z]: 2 } });
  assert.deepEqual(await read(a), []);
  assert.deepEqual(await read(b), []);
  await c('guest', { frames: pose });
  assert.deepEqual(await read(a), [[z, 2, 1, 1200, state]]);
  await c('leave');
  assert.deepEqual(await read(a), []);
  console.log(
    'Room relay: admission, seat ownership, replacement, departure, legacy and numeric-only path OK'
  );
} finally {
  await host('close');
}
