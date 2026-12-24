import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RadioRoom, RadioLink, compactFleet } from '../src/radio.js';

function fleet() {
  const room = new RadioRoom({ host: true, code: 'ABCDEF', arena: true });
  const cars = Array.from({ length: 20 }, (_, slot) => {
    const state = Array(21).fill(0);
    state[0] = 9000 + slot;
    state[1] = 3150 + slot;
    state[4] = 1370;
    state[15] = 1;
    return [slot, state, 301000];
  });
  for (let n = 1; n <= 19; n++) {
    const id = 'via-' + String(n).padStart(24, '0');
    const link = new RadioLink(room, id);
    room.links.set(id, link);
    link.send({ op: 'fleet', rows: cars.filter(([slot]) => slot !== n) });
    link.send({ op: 'talk', text: 'Привет, пилот ' + n });
  }
  return room;
}

test('a 20-car plaza shares identical poses without mixing guests or chat', () => {
  const room = fleet();
  const frames = room.hostFrames(performance.now());
  const wire = JSON.parse(JSON.stringify(compactFleet(frames)));
  assert.equal(wire.poses.length, 20);
  const bytes = p => Buffer.byteLength(JSON.stringify(p));
  const before = bytes({ frames }), after = bytes(wire);
  console.log({ before, after });
  assert.ok(after < before / 4);
  for (const [peer, frame] of Object.entries(wire.frames)) {
    frame[3] = frame[3].map(i => wire.poses[i]);
    assert.deepEqual(frame, frames[peer]);
  }
  assert.equal(compactFleet(Object.fromEntries(Object.entries(frames).slice(0, 2))), undefined);
  room.close();
});

test('a mixed-version relay falls back once, keeping the original per-guest queues', async t => {
  const room = fleet();
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    const req = JSON.parse(init.body);
    requests.push(req);
    return Response.json(req.op === 'open' ? { session: 'a'.repeat(24), compact: 1 } : { peers: [] },
      { status: req.poses ? 400 : 200 });
  });
  assert.equal(await room.begin(), '');
  const frames = room.hostFrames(performance.now());
  assert.equal((await room.post('host', frames)).status, 200);
  assert.equal((await room.post('host', frames)).status, 200);
  assert.deepEqual(requests.map(r => [r.rev, !!r.poses]), [[1,false],[2,true],[3,false],[4,false]]);
  for (const r of requests.slice(2)) assert.deepEqual(r.frames, frames);
  room.close();
});

test('a timeout cannot shorten a parallel rate limit, and unsent chat cannot be acknowledged', async () => {
  const room = fleet();
  const link = room.links.values().next().value;
  link.take([1, 1, [], []]);
  assert.equal(link.pending.length, 1);
  room.running = true;
  room.last = performance.now();
  room.post = async () => ({ status: 429, retry: 5000 });
  await room.poll();
  const until = room.cooldown;
  assert.ok(until - room.last >= 5000);
  room.post = async () => ({ status: 0 });
  await room.poll();
  assert.equal(room.cooldown, until);
  room.close();
});
