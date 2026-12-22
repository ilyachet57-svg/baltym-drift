import test from 'node:test';
import assert from 'node:assert/strict';
import { DriveLink } from '../src/drive-link.js';
import { motionStatus } from '../src/connection-status.js';

const sdp = 'v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n';
function peers(t) {
  const list = [];
  const saved = globalThis.RTCPeerConnection;
  globalThis.RTCPeerConnection = class {
    constructor() {
      list.push(this);
    }
    createDataChannel() {
      this.channel = {
        readyState: 'connecting',
        bufferedAmount: 0,
        send() {},
        close() {
          this.readyState = 'closed';
        },
      };
      return this.channel;
    }
    createOffer() {
      return { sdp, type: 'offer' };
    }
    createAnswer() {
      return { sdp, type: 'answer' };
    }
    async setLocalDescription(v) {
      this.localDescription = v;
      this.signalingState = v.type === 'offer' ? 'have-local-offer' : 'stable';
    }
    async setRemoteDescription(v) {
      this.remoteDescription = v;
      this.signalingState = v.type === 'answer' ? 'stable' : 'have-remote-offer';
    }
    async addIceCandidate() {
      this.candidateCount = (this.candidateCount || 0) + 1;
    }
    close() {
      this.closed = true;
    }
  };
  t.after(() => {
    if (saved === undefined) delete globalThis.RTCPeerConnection;
    else globalThis.RTCPeerConnection = saved;
  });
  return list;
}
function link(t, host) {
  const sent = [];
  const c = new DriveLink({ host, signal: (v) => sent.push(v), receive: () => {} });
  t.after(() => c.close());
  return { c, sent };
}
test('A stalled auxiliary channel falls back immediately and can rejoin without moving the race clock', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const list = peers(t);
  const { c, sent } = link(t, true);
  c.start();
  await c.pending;
  assert.equal(sent[0].generation, 1);
  const first = list[0];
  first.channel.readyState = 'open';
  first.channel.onopen();
  c.active = true;
  c.offset = 417;
  c.openTime = c.lastPong = performance.now() - 3600;
  const lateClose = first.channel.onclose;
  c.pulse();
  assert.equal(c.active, false);
  assert.equal(c.offset, 417);
  assert.ok(first.closed);
  assert.equal(c.send({ op: 'motion', state: [] }), false);
  t.mock.timers.tick(840);
  assert.equal(list.length, 1);
  t.mock.timers.tick(20);
  await c.pending;
  assert.equal(sent.at(-1).generation, 2);
  assert.equal(list.length, 2);
  lateClose();
  assert.equal(c.pc, list[1]);
  c.accept({ type: 'drive', step: 'answer', generation: 1, value: sdp });
  await c.pending;
  assert.equal(c.pc.remoteDescription, undefined);
  c.accept({ type: 'drive', step: 'answer', generation: 2, value: sdp });
  await c.pending;
  assert.equal(c.pc.remoteDescription.type, 'answer');
  c.accept({ type: 'drive', step: 'retry', generation: 2 });
  await c.pending;
  assert.equal(list.length, 2, 'a retry cannot replace a healthy channel');
  list[1].channel.onclose();
  c.close();
  t.mock.timers.tick(31000);
  assert.equal(list.length, 2, 'leaving clears the pending retry');
});
test('Retries are bounded. A fresh driver action can restart after an unreachable network', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const list = peers(t);
  const { c } = link(t, true);
  c.start();
  await c.pending;
  for (const wait of [900, 6100, 31000]) {
    c.pc.channel.onerror();
    t.mock.timers.tick(wait);
    await c.pending;
  }
  assert.equal(list.length, 3);
  assert.equal(c.active, false);
  assert.equal(c.retry(), false, 'manual retry cooldown');
  c.lastAttempt -= 5000;
  assert.ok(c.canRetry && c.retry());
  await c.pending;
  assert.equal(list.length, 4);
  assert.equal(c.retry(), false);
  assert.equal(c.generation, 4);
});
test('The guest only replaces its own data peer after a newer, valid offer', async (t) => {
  const list = peers(t);
  const { c, sent } = link(t, false);
  const offer = { type: 'drive', step: 'offer', value: sdp };
  c.accept(offer);
  await c.pending;
  assert.equal(sent[0].step, 'answer');
  assert.equal(sent[0].generation, 1);
  c.lastAttempt -= 5000;
  c.accept({ ...offer, generation: 1 });
  c.accept({ ...offer, generation: 2, value: sdp + 'm=audio 9 RTP 0\r\n' });
  c.accept({ ...offer, generation: Infinity });
  await c.pending;
  assert.equal(list.length, 1);
  const late = list[0].channel.onerror;
  c.accept({ ...offer, generation: 2 });
  await c.pending;
  assert.equal(list.length, 2);
  assert.ok(list[0].closed);
  late();
  assert.equal(c.pc, list[1]);
  const candidate = {
    type: 'drive',
    step: 'ice',
    value: { candidate: 'candidate:demo', sdpMLineIndex: 0, sdpMid: '0' },
  };
  c.accept({ ...candidate, generation: 1 });
  c.accept({ ...candidate, generation: 2 });
  await c.pending;
  assert.equal(c.pc.candidateCount, 1);
  c.pc.channel.onclose();
  c.lastAttempt -= 5000;
  assert.equal(c.retry(), true);
  assert.equal(sent.at(-1).step, 'retry');
  assert.equal(sent.at(-1).generation, 2);
  assert.equal(list.length, 2);
  c.close();
  c.accept({ ...offer, generation: 3 });
  await c.pending;
  assert.equal(list.length, 2);
});
test('The network menu distinguishes lobby transport, motion and stale measurements', () => {
  const now = 11000;
  const driver = (ms) => ({ transit: ms, pose: {}, list: [{ received: now - 16 }] });
  const network = {
    isHost: true,
    connections: new Map(),
    drivers: new Map([
      [1, driver(34)],
      [2, driver(315)],
    ]),
  };
  assert.equal(motionStatus(network, now), null);
  const c1 = { open: true, radio: true, drive: { active: true, lastPong: now - 22 } };
  const c2 = { open: true, radio: true, drive: { canRetry: true } };
  network.connections.set(1, c1);
  network.connections.set(2, c2);
  let info = motionStatus(network, now);
  assert.equal(info.direct, 1);
  assert.equal(info.count, 2);
  assert.equal(info.age, 'До 315 мс');
  assert.deepEqual(info.retries, [c2.drive]);
  network.isHost = false;
  network.hostConn = c1;
  network.drivers.set(0, driver(51));
  info = motionStatus(network, now);
  assert.ok(info.caption.includes('Напрямую'));
  assert.equal(info.age, '≈ 51 мс');
  info = motionStatus(network, now + 1450);
  assert.ok(info.caption.includes('Через сервер'));
  assert.equal(info.age, 'Ждём данные');
});

test('Fast mobile links fall back early, slower ones keep a round-trip margin and tab resumes send one probe', async (t) => {
  const list = peers(t);
  const { c } = link(t, true);
  c.start();
  await c.pending;
  const peer = list[0];
  const sent = [];
  peer.channel.send = (value) => sent.push(JSON.parse(value));
  peer.channel.readyState = 'open';
  peer.channel.onopen();
  const now = performance.now();
  c.lastPong = now - 190;
  c.active = true;
  c.rtt = 12;
  assert.equal(c.fresh(now), false);
  c.rtt = 105;
  assert.ok(c.fresh(now));
  c.lastPong = c.probedAt = c.openTime = now - 3200;
  c.pulse();
  assert.ok(c.pc === peer && !peer.closed);
  assert.equal(c.active, false);
  assert.equal(sent.at(-1)[0], 0);
  c.read(JSON.stringify([1, sent.at(-1)[1], performance.now() + 700]));
  assert.ok(c.active && c.fresh(performance.now()));
});
