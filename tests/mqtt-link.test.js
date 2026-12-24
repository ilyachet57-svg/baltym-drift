// No broker, network or real player data. Run with node --test tests/mqtt-link.test.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MqttLink } from '../src/mqtt-link.js';

const url = 'wss://example.test/mqtt', input = 'baltym/A/in', output = 'baltym/A/out';
const connack = [0x20, 2, 0, 0], suback = [0x90, 3, 0, 1, 0];
const bytes = s => [...new TextEncoder().encode(s)];
const field = s => [0, s.length, ...bytes(s)];
function publish(topic, data, header = 0x30) {
  const size = 2 + topic.length + data.length;
  const length = size < 128 ? [size] : size < 16384
    ? [128 + size % 128, Math.floor(size / 128)]
    : [128 + size % 128, 128 + Math.floor(size / 128) % 128, 1];
  return Uint8Array.from([header, ...length, ...field(topic), ...data]);
}

function fixture(t) {
  const previous = globalThis.WebSocket;
  const sockets = [], received = [];
  let closed = 0;
  t.mock.timers.enable({ apis: ['setInterval'] });
  globalThis.WebSocket = class {
    constructor(endpoint, protocol) {
      this.endpoint = endpoint;
      this.protocol = protocol;
      this.readyState = 0;
      this.bufferedAmount = 0;
      this.sent = [];
      sockets.push(this);
    }
    start() { this.readyState = 1; this.onopen(); }
    send(data) { this.sent.push(Uint8Array.from(data)); }
    feed(data) { this.onmessage({ data: Uint8Array.from(data).buffer }); }
    close() { this.readyState = 3; this.onclose?.(); }
  };
  const link = new MqttLink({ onData: b => received.push(b), onClose: () => closed++ });
  t.after(() => { link.close(); globalThis.WebSocket = previous; });
  const start = () => {
    const ready = link.open(url, input, output);
    const ws = sockets.at(-1);
    ws.start();
    return { ready, ws };
  };
  const open = async () => {
    const { ready, ws } = start();
    ws.feed([...connack, ...suback]);
    await ready;
    return ws;
  };
  return { link, start, open, sockets, received, closed: () => closed };
}

test('clean MQTT 3.1.1 connection and exact QoS 0 subscription, ready only after matching SUBACK', async t => {
  const { link, start, open, closed } = fixture(t);
  const { ws, ready } = start();
  assert.equal(ws.endpoint, url);
  assert.equal(ws.protocol, 'mqtt');
  assert.equal(ws.binaryType, 'arraybuffer');
  const first = ws.sent[0];
  const id = new TextDecoder().decode(first.subarray(14));
  assert.match(id, /^[A-Za-z0-9]{1,23}$/);
  assert.deepEqual([...first], [0x10, 12 + id.length, ...field('MQTT'), 4, 2, 0, 30, ...field(id)]);
  let connected = false;
  ready.then(() => connected = true);
  assert.equal(link.send(Uint8Array.of(1)), false);
  ws.feed(connack);
  assert.deepEqual([...ws.sent[1]], [0x82, 5 + input.length, 0, 1, ...field(input), 0]);
  ws.feed([0x90, 3, 0, 1]);
  await Promise.resolve();
  assert.equal(connected, false);
  ws.feed([0]);
  await ready;
  assert.equal(connected, true);
  await assert.rejects(link.open(url, input, output));
  const stale = ws.onclose;
  link.close();
  link.close();
  assert.deepEqual([...ws.sent.at(-1)], [0xe0, 0]);
  assert.equal(link.send(Uint8Array.of(2)), false);
  const next = await open();
  assert.notDeepEqual(next.sent[0], first);
  stale();
  assert.equal(closed(), 0);
  assert.equal(link.send(Uint8Array.of(3)), true);
});

test('reject cleartext, credentials, wildcards, non-ASCII, duplicate or unbounded topics before opening', async t => {
  const { link, sockets } = fixture(t);
  for (const bad of ['ws://example.test/', 'https://example.test/', 'wss://x:y@example.test/', 'wss://example.test/?token=0'])
    await assert.rejects(link.open(bad, input, output));
  for (const topic of ['', 'a/+', '#', 'ё', 'a b', 'a'.repeat(81), 'x\0y', null]) {
    await assert.rejects(link.open(url, topic, output));
    await assert.rejects(link.open(url, input, topic));
  }
  await assert.rejects(link.open(url, input, input));
  assert.equal(sockets.length, 0);
});

test('only current non-retained messages for the exact topic survive fragmented or combined frames', async t => {
  const { link, open, received } = fixture(t);
  const ws = await open();
  ws.feed([...publish(input, [11], 0x31), ...publish('baltym/B/in', [12]), ...publish(output, [13])]);
  assert.equal(received.length, 0);
  for (const size of [0, 1, 114, 115, 128, 16370, 16371, 16384]) {
    const payload = Uint8Array.from({ length:size }, (_, i) => (i * 3) & 255);
    assert.ok(link.send(payload));
    assert.deepEqual(ws.sent.at(-1), publish(output, payload));
    const message = publish(input, payload);
    for (const b of message.subarray(0, 6)) ws.feed([b]);
    ws.feed([...message.subarray(6), ...publish(input, [9])]);
    assert.deepEqual(received.shift(), payload);
    assert.deepEqual(received.shift(), Uint8Array.of(9));
  }
  ws.feed(publish(input, new Uint8Array(16385)));
  assert.equal(received.length, 0);
  assert.equal(link.send(new Uint8Array(16385)), false);
  assert.equal(link.send('text'), false);
  ws.bufferedAmount = 32768;
  const n = ws.sent.length;
  assert.equal(link.send(Uint8Array.of(1)), false);
  assert.equal(ws.sent.length, n);
  ws.bufferedAmount = 0;
  assert.ok(link.send(Uint8Array.of(2)));
});

test('connection and subscription failures reject once, including explicit cancellation', async t => {
  const { link, start, closed } = fixture(t);
  for (const data of [[32, 2, 0, 5], [32, 2, 1, 0], suback, [...connack, 144, 3, 0, 1, 128],
    [...connack, 144, 3, 0, 2, 0], [...connack, 144, 3, 0, 1, 1]]) {
    const { ws, ready } = start();
    ws.feed(data);
    await assert.rejects(ready);
    assert.equal(ws.readyState, 3);
  }
  const attempt = start();
  link.close();
  await assert.rejects(attempt.ready);
  const error = start();
  error.ws.onerror();
  await assert.rejects(error.ready);
  assert.equal(closed(), 0);
});

test('heartbeat accepts PINGRESP, detects loss, and stops after shutdown', async t => {
  const { link, open, closed } = fixture(t);
  const ws = await open();
  t.mock.timers.tick(15000);
  assert.deepEqual([...ws.sent.at(-1)], [0xc0, 0]);
  ws.feed([0xd0, 0]);
  t.mock.timers.tick(15000);
  assert.equal(closed(), 0);
  assert.deepEqual([...ws.sent.at(-1)], [0xc0, 0]);
  const stale = ws.onerror;
  t.mock.timers.tick(15000);
  stale();
  assert.equal(ws.readyState, 3);
  assert.equal(closed(), 1);
  const next = await open();
  link.close();
  t.mock.timers.tick(60000);
  assert.equal(next.sent.length, 3);
  assert.equal(closed(), 1);
});

test('malformed binary input, invalid remaining lengths and transport failures release resources once', async t => {
  const { link, open, closed, received } = fixture(t);
  let count = 0;
  for (const data of [[48, 128, 128, 128], [48, 255, 255, 127], [48, 131, 0], [48, 3, 0, 50, 1], [208, 1, 0]]) {
    const ws = await open();
    ws.feed(data);
    assert.equal(ws.readyState, 3);
    assert.equal(closed(), ++count);
  }
  (await open()).onmessage({ data:'not binary' });
  assert.equal(closed(), ++count);
  (await open()).close();
  assert.equal(closed(), ++count);
  const ws = await open();
  ws.send = () => { throw Error('closed'); };
  assert.equal(link.send(Uint8Array.of(1)), false);
  assert.equal(closed(), ++count);
  assert.deepEqual(received, []);
});
