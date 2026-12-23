import assert from 'node:assert/strict';
import test from 'node:test';
import { RadioClock, RadioLink, RadioRoom, viaRadio } from '../src/radio.js';
import { RemoteDriver } from '../src/netcode.js';

function link(host = true, arena = false) {
  const events = [];
  const p = new RadioLink({ host, arena, wake() {}, moving() {} }, 'pilot');
  p.on('data', (m) => events.push(m));
  p.events = events;
  return p;
}
function pose(seq, position = 0) {
  const a = Array(21).fill(0);
  a[0] = seq;
  a[1] = position;
  a[4] = 1050;
  a[15] = 1;
  return a;
}
const send = (a, b) => b.take(a.frame(performance.now()));

test('shared race deadline removes server work and survives different device clocks', () => {
  const host = new RadioClock(),
    guest = new RadioClock();
  const base = 1_798_000_000_000;
  // Host time 110 = guest time 5010 = same instant on the server.
  host.sample([base, base + 75], 100, 195);
  guest.sample([base + 100, base + 100], 5100, 5120);
  const target = host.stamp(110 + 4250);
  assert.equal(target, base + 4250);
  assert.equal(guest.remaining(target, 5010 + 375), 4250 - 375);
  // A queued HTTP reply is slower and must not shift the invitation.
  guest.sample([base + 555, base + 570], 5200, 6210);
  assert.equal(guest.remaining(target, 6510), 2750);
  assert.equal(guest.remaining(null, 6510), undefined);
  assert.equal(guest.remaining(target + 10000, 6510), undefined);
  assert.equal(guest.stamp(80000), undefined);
  guest.sample([base + 74010, base + 74030], 79010, 79050);
  assert.equal(guest.stamp(79020), base + 74010);
});

test('missing, corrupt or very late relay time leaves old hosts on the ping fallback', () => {
  const c = new RadioClock();
  for (const pair of [null, [], [5, 2], [Infinity, 4], ['0', '1'], [1, 1500]]) c.sample(pair, 400, 440);
  c.sample([1000, 1002], 0, 3005);
  assert.equal(c.stamp(5100), undefined);
  assert.equal(c.remaining(7100, 5100), undefined);
});

test('relay peer addresses cannot be confused with direct PeerJS names', () => {
  assert.equal(viaRadio('via-' + 'e8'.repeat(12)), true);
  for (const id of ['pilot-ARCTIC', 'baltym-ice-v4-BALTYM', null, '', 'via-X', 'via-' + '0'.repeat(45)])
    assert.equal(viaRadio(id), false);
});

test('HTTP replay, missed replies and out-of-order acknowledgements deliver each control once', () => {
  const a = link(false),
    b = link();
  a.send({ op: 'hi', name: 'Озеро' });
  const first = a.frame(0);
  b.take(first);
  b.take(first);
  b.send({ op: 'seat', slot: 2 });
  const ack = b.frame(0);
  a.send({ op: 'ready', race: 1 });
  a.take(ack);
  a.take(ack);
  a.take([50, 2, [], []]); // invalid cumulative ACK
  assert.equal(a.pending.length, 1);
  send(a, b);
  b.take(first);
  send(b, a);
  send(a, b);
  assert.deepEqual(
    a.events.map((m) => m.op),
    ['seat']
  );
  assert.deepEqual(
    b.events.map((m) => m.op),
    ['hi', 'ready']
  );
  assert.equal(a.pending.length + b.pending.length, 0);
});

test('controls remain ordered when a burst spans multiple polls, no SDP or microphone payloads', () => {
  const a = link(),
    b = link(false);
  a.send({ op: 'audio', signal: { type: 'offer', sdp: 'ignored' } });
  for (let i = 0; i < 37; i++) a.send({ op: 'talk', slot: 1, text: String(i) });
  const first = a.frame(0);
  assert.equal(first[2].length, 16);
  assert.equal(JSON.stringify(first).includes('offer'), false);
  b.take([0, 5, [{ op: 'talk', text: 'out of order' }], []]);
  assert.equal(b.events.length, 0);
  for (let i = 0; i < 4; i++) {
    send(a, b);
    send(b, a);
  }
  assert.equal(a.pending.length, 0);
  assert.deepEqual(
    b.events.map((m) => m.text),
    Array.from({ length: 37 }, (_, i) => String(i))
  );
});

test('countdown frames are legal on the wire, latest pose wins and repeated frames do not act as heartbeats', () => {
  const a = link(),
    b = link(false);
  for (let i = 0; i < 80; i++)
    a.send({ op: 'motion', race: 1, slot: 0, tick: -3200 + i * 10, state: pose(i) });
  const first = a.frame(performance.now());
  assert.equal(first[3].length, 1);
  assert.equal(first[3][0][2], 0);
  assert.equal(first[3][0][3][0], 79);
  b.take(first);
  b.take(first);
  assert.equal(b.events.length, 1);
  a.send({ op: 'run', race: 2 });
  a.send({ op: 'motion', slot: 0, race: 2, tick: 100, state: pose(0) });
  send(a, b);
  b.take(first);
  assert.deepEqual(
    b.events.map((m) => [m.op, m.race]),
    [
      ['motion', 1],
      ['run', 2],
      ['motion', 2],
    ]
  );
  assert.deepEqual(a.frame(performance.now() + 2000)[3], []);
});

test('a new guest taking the same bay starts at sequence zero without inheriting the old pose', () => {
  const a = link(true, true),
    b = link(false, true);
  const roster = [{ slot: 4, voicePeer: 'old' }];
  a.send({ op: 'list', roster });
  a.send({
    op: 'fleet',
    rows: [
      [4, pose(47)],
      [2, [0, 1]],
    ],
  });
  send(a, b);
  send(b, a);
  roster[0].voicePeer = 'next';
  a.send({ op: 'list', roster });
  assert.deepEqual(a.frame(performance.now())[3], []);
  a.send({ op: 'fleet', rows: [[4, pose(0)]] });
  send(a, b);
  assert.equal(b.events[0].roster[0].voicePeer, 'old');
  assert.deepEqual(
    b.events.filter((m) => m.op === 'fleet').map((m) => m.rows[0][1][0]),
    [47, 0]
  );
});

test('a guest opening a fresh private invitation waits for a late host registration', async (t) => {
  const waits = [];
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    waits.push(delay);
    queueMicrotask(callback);
  });
  const guest = new RadioRoom({ code: 'ABCDEF', host: false, arena: false });
  const session = 'c'.repeat(24);
  const data = { session, guest: 'via-' + 'f'.repeat(24) };
  let joins = 0;
  guest.post = async (op, frame) => {
    if (op === 'leave') return {};
    assert.equal(op, 'join');
    assert.deepEqual(frame[2], [{ op: 'hi', name: 'Гость' }]);
    return ++joins < 5 ? { status: 404 } : { status: 200, data };
  };
  assert.equal(await guest.begin({ op: 'hi', name: 'Гость' }), '');
  assert.equal(joins, 5);
  assert.equal(waits.length, joins - 1);
  assert.ok(waits.reduce((total, delay) => total + delay, 0) < 5000);
  assert.equal(guest.session, session);
  guest.close();
});

test('private backup reuses its first identity, with no extra requests for a normal refusal', async (t) => {
  const waits = [];
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    waits.push(delay);
    queueMicrotask(callback);
  });
  const setup = (common) =>
    new RadioRoom({ code: common ? 'BALTYM' : 'ABCDEF', host: true, common, arena: common });
  const host = setup(false);
  const identities = [];
  host.post = async () => {
    identities.push(host.secret);
    return identities.length === 1 ? { status: 0 } : { status: 200, data: { session: 'f'.repeat(24) } };
  };
  assert.equal(await host.begin(null, true), '');
  assert.deepEqual(identities, [host.secret, host.secret]);
  host.close();
  const shared = setup(true);
  shared.post = async () => ({ status: 0 });
  assert.equal(await shared.begin(null, true), 'network');
  const other = setup(false);
  other.post = async () => ({ status: 409 });
  assert.equal(await other.begin(null, true), 'unavailable-id');
  assert.equal(waits.length, 1);
});

test('one guest retries gateway failures and incomplete replies without reserving two seats', async (t) => {
  const guest = new RadioRoom({ url: 'https://example.invalid/', code: 'ABCDEF', host: false, arena: false });
  const session = 'b'.repeat(24);
  const calls = [];
  const replies = [
    new Response('', { status: 503 }),
    new Response('', { status: 503 }),
    new Response('<html>Try again</html>'),
    Response.json({ session }),
    Response.json({ session, guest: 'via-' + 'd'.repeat(24), arena: true }),
  ];
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    if (delay < 3000) queueMicrotask(callback);
  });
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    calls.push(JSON.parse(options.body));
    return replies.shift() || Response.json({ ok: true });
  });
  const hi = { op: 'hi', name: 'Пилот' };
  const first = guest.begin(hi);
  assert.equal(first, guest.begin(hi));
  assert.equal(await first, '');
  assert.equal(guest.lastStatus, 200);
  assert.equal(guest.arena, true);
  assert.deepEqual(calls.map((x) => x.rev), [1, 2, 3, 4, 5]);
  for (const packet of calls) {
    assert.equal(packet.secret, guest.secret);
    assert.equal(packet.op, 'join');
    assert.equal(packet.session, undefined);
    assert.deepEqual(packet.frames, [0, 1, [hi], []]);
  }
  guest.close();
  assert.equal(calls.at(-1).op, 'leave');
});

test('only an explicit room capacity response means full, a gateway limit does not', async (t) => {
  const replies = [
    Response.json({ arena: true }, { status: 429 }),
    Response.json({ arena: false }, { status: 429 }),
    new Response('Busy', { status: 429, headers: { 'Retry-After': '60' } }),
    new Response('Blocked', { status: 403 }),
  ];
  t.mock.method(globalThis, 'fetch', async () => replies.shift());
  for (const [result, status] of [['meetFull', 429], ['full', 429], ['network', 429], ['network', 403]]) {
    const guest = new RadioRoom({ url: 'https://example.invalid/', code: 'ABCDEF', host: false, arena: result === 'full' });
    assert.equal(await guest.begin({ op: 'hi' }), result);
    assert.equal(guest.lastStatus, status);
    assert.equal(guest.session, undefined);
    guest.close();
  }
});

test('a late handshake uses only the remaining budget and preserves the last transport status', async (t) => {
  let time = 0;
  t.mock.method(performance, 'now', () => time);
  t.mock.method(globalThis, 'setTimeout', (callback, delay) => {
    time += delay;
    queueMicrotask(callback);
  });
  const host = new RadioRoom({ code: 'ABCDEF', host: true });
  const budgets = [];
  host.post = async (_op, _frame, _keep, budget) => {
    budgets.push(budget);
    time += Math.min(4800, budget);
    return { status: budgets.length === 1 ? 0 : 503 };
  };
  assert.equal(await host.begin(), 'network');
  assert.deepEqual(budgets, [5300, 5300, 1030]);
  assert.equal(time, 11900);
  assert.equal(host.lastStatus, 503);
  host.close();
});

test('cancel interrupts a guest retry immediately and prevents another server call', async () => {
  const guest = new RadioRoom({ code: 'ABCDEF', host: false });
  let count = 0;
  guest.post = async () => {
    count++;
    return { status: 503 };
  };
  const start = guest.begin({ op: 'hi' });
  await Promise.resolve();
  assert.equal(typeof guest.cancelWait, 'function');
  guest.close();
  assert.equal(await start, 'cancelled');
  assert.equal(await guest.begin({ op: 'hi' }), 'cancelled');
  assert.equal(count, 1);
  assert.equal(guest.cancelWait, null);
});

test('cancel returns before the pending join and releases its late seat', async () => {
  const guest = new RadioRoom({ code: 'ABCDEF', host: false });
  const calls = [];
  let reply;
  guest.post = async (op) => {
    calls.push(op);
    if (op === 'join') return new Promise((resolve) => { reply = resolve; });
  };
  const wait = guest.begin({ op: 'hi' });
  guest.close();
  assert.equal(await wait, 'cancelled');
  assert.deepEqual(calls, ['join']);
  reply({ status: 200, data: { session: 'f'.repeat(24), guest: 'via-' + 'd'.repeat(24) } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(calls, ['join', 'leave']);
  assert.equal(guest.running, false);
});

test('an unanswered lobby poll cannot block heartbeats, late packets stay bounded', async () => {
  const room = new RadioRoom({ code: 'ABCDEF', host: true, lost: assert.fail });
  const gaps = [];
  const pending = [];
  room.running = true;
  room.last = performance.now() - 14400;
  room.post = () => new Promise((resolve) => pending.push(resolve));
  room.schedule = (time) => gaps.push(time);
  const slow = room.poll();
  assert.ok(gaps[0] < 2000);
  const recovery = room.poll();
  await room.poll();
  assert.equal(room.inflight, 2);
  pending[0]({ status: 0 });
  await slow;
  pending[1]({ status: 200, data: { peers: [] } });
  await recovery;
  assert.equal(room.applied, 2);
  assert.equal(room.inflight, 0);
  room.close();
});

test('a late poll may advance an existing car, never a command, new race or reused seat', () => {
  const receiver = link(false);
  receiver.take([0, 1, [{ op: 'list', roster: [{ slot: 1, voicePeer: 'A' }] }], [[1, 2, 70, pose(3)]]]);
  receiver.send({ op: 'ping', stamp: 3 });
  const apply = (seq, first = 2, race = 2, tick = 130, list = [], slot = 1) =>
    receiver.take([1, first, list, [[slot, race, tick, pose(seq)]]], true);
  apply(4);
  apply(3);
  apply(7, 2, 2, 100);
  apply(5, 2, 2, 177, [{ op: 'stop' }]);
  apply(8, 2, 3);
  apply(7, 1);
  apply(8, 2, 2, 190, [], 3);
  assert.equal(receiver.pending.length, 1);
  assert.equal(receiver.received, 1);
  assert.deepEqual(
    receiver.events.map((x) => x.op),
    ['list', 'motion', 'motion']
  );
  assert.equal(receiver.events.at(-1).state[0], 4);
  receiver.take([0, 2, [{ op: 'list', roster: [{ slot: 1, voicePeer: 'B' }] }], [[1, 2, 170, pose(0)]]]);
  apply(10, 2, 2, 195);
  assert.equal(receiver.events.at(-1).state[0], 0);
});

for (const meet of [false, true])
  test(
    (meet ? 'Plaza' : 'Race') + ': long server gaps keep rolling but cannot create contacts or rewards',
    () => {
      const d = new RemoteDriver({ slot: 2 });
      d.viaServer = true;
      d.meet = meet;
      const times = [0, 125, 350, 460, 1000, 1225, 1380, 1730, 2020, 2540, 3025, 3380];
      const gaps = [440, 455, 516, 561, 719, 577, 555, 564, 650, 800, 467, 529];
      let next = 0,
        stale = 0,
        previous;
      for (let i = 0; i < 248; i++) {
        const now = (i * 1000) / 60;
        while (next < times.length && times[next] + gaps[next] <= now) {
          const t = times[next];
          d.receive(pose(next + 1, Math.round(t * 1.05)), t + gaps[next], t);
          next++;
        }
        const p = d.sample(now, true);
        if (!p) continue;
        if (p.stale) {
          stale++;
          assert.ok(p.holdVisible);
        }
        if (previous != null) assert.ok(Math.abs(p.x - previous - 0.175) < 0.04);
        assert.ok(p.speed > 9 && p.speed < 12);
        previous = p.x;
      }
      assert.ok(stale > 20);
      assert.ok(d.sample(5500, true)?.stale);
      assert.ok(!d.pose.holdVisible);
      assert.equal(d.sample(6300, true), null);
    }
  );
test('a long transit cannot project a remote car through a snow wall', () => {
  const track = { half: 10, nearest: (x, z) => ({ offset: x, rx: 1, rz: 0, index: 0 }) };
  const d = new RemoteDriver({ slot: 2 }, track);
  d.viaServer = true;
  for (let f = 0; f < 3; f++) d.receive(pose(f + 1, 210 + 105 * f), 410 + f * 100, 100 * f);
  let far = 0;
  for (let f = 0; f < 65; f++) {
    const p = d.sample(620 + (f * 1000) / 60, true);
    if (p) far = Math.max(far, p.x);
  }
  assert.ok(far < 11.95 && far > 9);
});

test('cancelling a slow open releases its late claim exactly once', async () => {
  const r = new RadioRoom({ url: 'https://example.invalid/', code: 'ABCDEF', host: true, arena: false });
  let complete;
  const calls = [];
  r.post = (op) => {
    calls.push(op);
    return op === 'open'
      ? new Promise((res) => {
          complete = res;
        })
      : Promise.resolve({ status: 200 });
  };
  const start = r.begin();
  r.close();
  complete({ status: 200, data: { session: 'a'.repeat(24) } });
  assert.equal(await start, 'cancelled');
  r.close();
  assert.deepEqual(calls, ['open', 'close']);
  assert.ok(!r.running && !r.timer);
});

test('relay accepts a temporary network failure without emptying the room, but closes when owner leaves', async () => {
  const dropped = [];
  const r = new RadioRoom({
    url: 'https://example.invalid/',
    code: 'ABCDEF',
    host: false,
    arena: false,
    lost: (why) => dropped.push(why),
  });
  r.link = link(false);
  r.last = performance.now();
  const responses = [
    { status: 0 },
    { status: 200, data: { frame: [0, 1, [{ op: 'seat', slot: 1 }], []] } },
    { status: 410 },
  ];
  r.post = async () => responses.shift();
  await r.poll();
  assert.deepEqual(dropped, []);
  await r.poll();
  assert.equal(r.link.events[0].slot, 1);
  await r.poll();
  assert.deepEqual(dropped, ['closed']);
  r.close();
});

test('a burst of long multilingual chat messages respects the byte limit and eventually drains', () => {
  const a = link(),
    b = link(false);
  for (let i = 0; i < 25; i++) a.send({ op: 'talk', slot: 1, text: 'Привет🚗'.repeat(20) });
  let polls = 0;
  while (a.pending.length && polls++ < 6) {
    assert.ok(Buffer.byteLength(JSON.stringify(a.frame(0))) < 5000);
    send(a, b);
    send(b, a);
  }
  assert.equal(a.pending.length, 0);
  assert.equal(a.sizes.length, 0);
  assert.equal(b.events.length, 25);
});

test('two concurrent polls cannot rewind the roster when the slower request returns last', async () => {
  let created = 0;
  const r = new RadioRoom({
    url: 'https://example.invalid/',
    code: 'ABCDEF',
    host: true,
    arena: true,
    accept: () => created++,
  });
  const complete = [];
  r.post = () => new Promise((resolve) => complete.push(resolve));
  const first = r.poll(),
    second = r.poll();
  await r.poll();
  assert.equal(complete.length, 2);
  const guest = 'via-' + '8'.repeat(24);
  complete[1]({ status: 200, data: { peers: [[guest, [0, 1, [{ op: 'hi' }], []]]] } });
  await second;
  complete[0]({ status: 200, data: { peers: [] } });
  await first;
  assert.equal(r.inflight, 0);
  assert.equal(created, 1);
  assert.ok(r.links.get(guest).open);
  r.close();
});

test('one late relay frame can keep the car visible without ghost contacts or unlimited prediction', () => {
  const d = new RemoteDriver({ slot: 1 });
  d.viaServer = true;
  d.push(pose(1), 100, 265);
  const fresh = d.sample(532, true);
  assert.equal(fresh.stale, false);
  const stopped = d.sample(820, true);
  assert.equal(stopped.stale, true);
  assert.equal(stopped.holdVisible, true);
  assert.equal(stopped.speed, 0);
  assert.ok(stopped.x <= 4.1);
  assert.equal(d.sample(1420, true).holdVisible, false);
  d.push(pose(2, 1600), 1540, 1680);
  assert.equal(d.sample(1690, true).stale, false);
  assert.ok(Math.abs(d.pose.x - 17.575) < 0.01);
  assert.equal(d.sample(4000, true), null);
});

test('relay handles a full fleet and bounded retries without a growing position queue', () => {
  const from = link(true, true),
    to = link(false, true);
  const crew = Array.from({ length: 19 }, (_, slot) => [slot, pose(slot)]);
  for (let i = 0; i < 140; i++) from.send({ op: 'fleet', rows: crew });
  for (let i = 0; i < 4; i++) send(from, to);
  assert.equal(from.motion.size, 19);
  assert.equal(from.pending.length, 0);
  assert.equal(to.events.length, 1);
  assert.deepEqual(to.events[0].rows, crew);
  let closed = 0;
  from.on('close', () => closed++);
  for (let i = 0; i < 130; i++) from.send({ op: 'ping', stamp: i });
  assert.equal(closed, 1);
  assert.ok(from.pending.length <= 96);
});

test('motion pipeline follows measured RTT, while parking and a lost route restore the small window', async () => {
  const room = new RadioRoom({ host: true, code: 'ABCDEF', arena: false });
  const now = performance.now();
  room.roundTrip = 325;
  assert.equal(room.windowSize(now), 2);
  room.moving(now);
  assert.equal(room.motionInterval(), 82);
  assert.equal(room.windowSize(now), 5);
  room.roundTrip = 110;
  assert.equal(room.windowSize(now), 2);
  room.roundTrip = 240;
  assert.equal(room.windowSize(now), 4);
  room.roundTrip = 705;
  assert.equal(room.windowSize(now), 5);
  assert.ok(room.motionInterval() >= 145);
  assert.equal(room.windowSize(now + 900), 2);
  room.moving(now);
  room.post = async () => ({ status: 429 });
  room.last = now;
  room.running = true;
  await room.poll();
  assert.ok(room.cooldown >= now + 1400);
  assert.equal(room.windowSize(now), 2);
  const retry = room.due;
  room.wake();
  assert.ok(retry >= room.cooldown && room.due === retry);
  room.close();
});
test('out-of-order movement polls cannot revive an old seat or stop polling after parking', async () => {
  const ready = [],
    accepted = [];
  const room = new RadioRoom({ code: 'ABCDEF', host: true, accept: (link) => accepted.push(link.id) });
  room.running = true;
  room.roundTrip = 530;
  room.moving(performance.now());
  room.post = () => new Promise((resolve) => ready.push(resolve));
  const flights = Array.from({ length: 7 }, () => room.poll());
  assert.equal(ready.length, 5);
  assert.equal(room.inflight, 5);
  const peer = 'via-' + 'f'.repeat(24);
  room.until = 0;
  ready[4]({ status: 200, data: { peers: [[peer, [0, 1, [{ op: 'hi' }], []]]] } });
  await flights[4];
  for (let i = 3; i >= 0; i--) {
    ready[i]({ status: 200, data: { peers: [] } });
    await flights[i];
  }
  assert.equal(room.inflight, 0);
  assert.equal(room.applied, 5);
  assert.equal(accepted.length, 1);
  assert.ok(room.links.get(peer).open);
  assert.ok(room.due > 0);
  room.close();
});
