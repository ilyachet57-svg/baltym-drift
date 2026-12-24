// Real browser-compatible WebCrypto, local MQTT doubles, no external traffic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MqttLink } from '../src/mqtt-link.js';
import { PairRelay, pairBrokers } from '../src/pair-relay.js';

function setup(t) {
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout'] });
  t.mock.method(MqttLink.prototype, 'open', async function (url, listen, send) {
    Object.assign(this, { url, listen, output: send, frames: [] });
  });
  t.mock.method(MqttLink.prototype, 'send', function (frame) {
    this.frames.push(frame.slice());
    return true;
  });
  return () => {
    const data = [], errors = [];
    const p = new PairRelay({
      onOpen(conn) {
        p.conn = conn;
        conn.on('data', packet => data.push(packet));
      },
      onError: reason => errors.push(reason),
    });
    t.after(() => p.close());
    return Object.assign(p, { data, errors });
  };
}

async function deliver(sender, receiver) {
  await sender.outbox;
  for (const frame of sender.link.frames.splice(0)) receiver.link.onData(frame);
  await receiver.inbox;
}

async function pair(t) {
  const pilot = setup(t), a = pilot(), b = pilot();
  const invite = await a.offer();
  await b.answer(invite);
  assert.equal(a.link.url, pairBrokers[a.broker]);
  assert.equal(a.link.url, b.link.url);
  assert.equal(a.link.output, b.link.listen);
  assert.equal(b.link.output, a.link.listen);
  assert.ok(![a.link.url, a.link.output, b.link.output].some(s => s.includes(invite.slice(-43))));
  await deliver(b, a);
  await deliver(a, b);
  assert.ok(a.conn.open && b.conn.open);
  assert.equal(a.code, b.code);
  return [a, b];
}

test('relay filters unknown, account, voice and private payloads on both sides', async t => {
  const [a, b] = await pair(t);
  const blocked = [
    ...['unknown', 'save', 'restore', 'account', 'cloud', 'audio', 'mic', 'wire', 'signal'].map(op => ({ op })),
    { op: 'talk', text: 'ok', token: 'test' },
    { op: 'list', players: [{ wallet: { balance: 1 } }] },
    { op: 'car', cfg: { audio: [1, 2] } },
  ];
  for (const p of blocked) assert.equal(a.conn.send(p), false, JSON.stringify(p));
  await a.outbox;
  assert.equal(a.link.frames.length, 0);
  // A remote client is not required to enforce the local sender's filter.
  for (const packet of blocked) a.post({ from: a.id, to: b.id, packet });
  await deliver(a, b);
  assert.deepEqual(b.data, []);
  assert.ok(a.conn.send({ op: 'talk', text: 'Поехали' }));
  await deliver(a, b);
  assert.deepEqual(b.data, [{ op: 'talk', text: 'Поехали' }]);
});

test('damaged frame is ignored, the intact frame is delivered only once, and departure flushes', async t => {
  const [a, b] = await pair(t);
  const message = { op: 'talk', text: 'Тест пары' };
  assert.ok(b.conn.send(message));
  await b.outbox;
  const frame = b.link.frames[0], damaged = frame.slice();
  damaged[damaged.length - 1] ^= 1;
  a.link.onData(damaged);
  await a.inbox;
  assert.deepEqual(a.data, []);
  await deliver(b, a);
  a.link.onData(frame);
  await a.inbox;
  assert.deepEqual(a.data, [message]);
  assert.ok(a.conn.send({ op: 'stop' }));
  a.depart();
  assert.equal(a.conn.send(message), false);
  await deliver(a, b);
  assert.deepEqual(b.data, [{ op: 'stop' }]);
  assert.equal(a.phase, 'closed');
});

test('bad invitations are rejected before opening, another pair cannot join, timeout releases guest', async t => {
  const pilot = setup(t), a = pilot(), b = pilot(), other = pilot();
  for (const text of ['', 'ICE1-invalid', 'PAIR1-0-short', 'PAIR1-9-' + 'A'.repeat(43)])
    await assert.rejects(b.answer(text), /invalid/);
  assert.equal(b.link, undefined);
  await a.offer();
  await b.answer(await other.offer());
  await deliver(b, a);
  assert.equal(a.phase, 'waiting');
  assert.equal(a.conn, undefined);
  assert.equal(a.link.frames.length, 0);
  t.mock.timers.tick(13000);
  await b.outbox;
  assert.deepEqual(b.errors, ['timeout']);
  assert.equal(b.phase, 'closed');
  assert.equal(b.key, null);
  t.mock.timers.tick(13000);
  assert.equal(b.link.frames.length, 0);
  assert.deepEqual(b.errors, ['timeout']);
});
