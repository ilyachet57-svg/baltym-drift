import test from 'node:test';
import assert from 'node:assert/strict';
import { DirectInvite } from '../src/direct-invite.js';
import { CODE, validRoster } from '../src/netcode.js';

const sdp = 'v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=mid:0\r\n';
const host = 'candidate:1 1 udp 2122260223 192.0.2.1 5555 typ host';
const publicRoute = 'candidate:2 1 udp 1686052607 198.51.100.1 4201 typ srflx raddr 0.0.0.0 rport 0';
const invalid = { message: 'invalid' };
const settle = () => new Promise(resolve => setImmediate(resolve));
const decode = text => JSON.parse(Buffer.from(text.slice(5), 'base64url').toString());
const encode = data => 'ICE1-' + Buffer.from(JSON.stringify(data)).toString('base64url');

function fixture(t, { complete = true, routes = [host], embedded = '' } = {}) {
  const prior = Object.getOwnPropertyDescriptor(globalThis, 'RTCPeerConnection');
  const pcs = [];
  class Peer {
    constructor(opts) {
      this.config = opts;
      pcs.push(this);
    }
    createDataChannel(label, options) {
      return this.channel = {
        label, ...options, readyState: 'connecting', bufferedAmount: 0, sent: [],
        open() { this.readyState = 'open'; this.onopen?.(); },
        close() { this.readyState = 'closed'; this.onclose?.(); },
        send(text) { this.sent.push(text); },
      };
    }
    async createOffer() { return { type: 'offer', sdp }; }
    async createAnswer() { return { type: 'answer', sdp }; }
    async setLocalDescription(d) {
      this.localDescription = { type: d.type, sdp: d.sdp + embedded };
      for (const candidate of routes) this.onicecandidate?.({ candidate: { candidate } });
      if (complete) this.onicecandidate?.({ candidate: null });
    }
    async setRemoteDescription(d) {
      if (this.reject) throw new Error('browser included a private candidate in its diagnostic');
      this.remote = d;
    }
    close() { this.closed = true; }
  }
  globalThis.RTCPeerConnection = Peer;
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, 'RTCPeerConnection', prior);
    else delete globalThis.RTCPeerConnection;
  });
  const errors = [], connections = [];
  const invite = () => {
    const obj = new DirectInvite({ onError: reason => errors.push(reason), onOpen: c => connections.push(c) });
    t.after(() => obj.close());
    return obj;
  };
  return { pcs, errors, connections, invite };
}

test('text exchange opens a reliable room stream with opposite peer IDs, separate from motion id 42', async t => {
  const { pcs, connections, errors, invite } = fixture(t);
  const a = invite(), b = invite();
  assert.equal(pcs.length, 0);
  const offer = await a.offer();
  const answer = await b.answer(' ' + offer + '\n');
  await a.finish(answer);
  assert.match(a.code, CODE);
  assert.equal(b.code, a.code);
  assert.notEqual(a.id, b.id);
  for (const text of [offer, answer]) assert.match(text, /^ICE1-[\w-]{1,4091}$/);
  assert.equal(pcs[0].remote.type, 'answer');
  assert.equal(pcs[1].remote.type, 'offer');
  for (const pc of pcs) {
    assert.equal(pc.config.iceServers[0].urls, 'stun:stun.l.google.com:19302');
    assert.equal(pc.channel.ordered, true);
    assert.equal(pc.channel.negotiated, true);
    assert.notEqual(pc.channel.id, 42);
    pc.channel.open();
  }
  const [left, right] = connections;
  assert.equal(left.peer, b.id);
  assert.equal(right.peer, a.id);
  assert.equal(left.peerConnection, pcs[0]);
  assert.equal(left.dataChannel, pcs[0].channel);
  assert.equal(left.label, 'baltym-v1');
  const roster = validRoster(connections.map((c, slot) => ({ slot, voicePeer: c.peer })));
  assert.deepEqual(roster.map(row => row.voicePeer), [b.id, a.id]);
  const received = [];
  left.on('data', data => received.push(data));
  right.send({ op: 'hi' });
  for (const data of ['[]', 'not json', new Uint8Array(4), ' '.repeat(65536) + '{}', right.dataChannel.sent[0]])
    left.dataChannel.onmessage({ data });
  assert.deepEqual(received, [{ op: 'hi' }]);
  let closed = 0;
  left.on('close', () => closed++);
  left.close();
  a.close();
  assert.equal(closed, 1);
  assert.ok(pcs[0].closed && !left.open);
  assert.deepEqual(errors, []);
});

test('wrong direction, bad text and non-data SDP fail before network activity', async t => {
  const { invite, pcs, errors } = fixture(t);
  const a = invite(), b = invite(), offer = await a.offer();
  const data = decode(offer);
  const bad = [
    null, '', 'RACER3', 'ICE1-xxxx', 'ICE1-' + 'A'.repeat(4092), offer.slice(1), offer + '!',
    encode([...data, 'unexpected']), encode(['BAD!', ...data.slice(1)]),
    encode([data[0], b.id, '', data[3]]), encode([data[0], data[1], '', sdp]),
    encode([...data.slice(0, 3), data[3] + 'm=audio 9 UDP/TLS/RTP/SAVPF 0\r\n']),
    encode([...data.slice(0, 3), data[3].replace('application', 'video')]),
  ];
  for (const text of bad) await assert.rejects(b.answer(text), invalid);
  assert.equal(pcs.length, 1);
  await assert.rejects(a.finish(offer), invalid);
  const answer = await b.answer(offer);
  await assert.rejects(invite().answer(answer), invalid);
  assert.equal(pcs.length, 2);
  assert.deepEqual(errors, []);
});

test('unrelated or repeated answers cannot replace a live connection or leak browser errors', async t => {
  const { invite, pcs } = fixture(t);
  const a = invite(), other = invite();
  const answer = await invite().answer(await a.offer());
  await other.offer();
  await assert.rejects(other.finish(answer), invalid);
  const wrong = decode(answer);
  wrong[0] = wrong[0] === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA';
  await assert.rejects(a.finish(encode(wrong)), invalid);
  assert.equal(pcs[0].remote, undefined);
  pcs[0].reject = true;
  await assert.rejects(a.finish(answer), invalid);
  pcs[0].reject = false;
  await a.finish(answer);
  await assert.rejects(a.finish(answer), invalid);
  await assert.rejects(a.offer(), invalid);
});

test('packed text retains public ICE and deduplicates embedded candidates within 4096 characters', async t => {
  const routes = Array.from({ length: 42 }, (_, i) => host.replace('5555', String(5555 + i)));
  const { invite } = fixture(t, { embedded: 'a=' + host + '\r\n', routes: [...routes, publicRoute] });
  const text = await invite().offer();
  assert.ok(text.length <= 4096);
  const [, , , data] = decode(text);
  assert.equal(data.split(host).length, 2);
  assert.ok(data.includes(publicRoute));
  await invite().answer(text);
});

test('ICE timeout allows a LAN candidate, stops an empty offer and supports cancellation', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const routes = [host];
  const { invite, pcs, errors } = fixture(t, { complete: false, routes });
  const pending = invite().offer();
  await settle();
  t.mock.timers.tick(5000);
  assert.match(await pending, /^ICE1-/);
  routes.length = 0;
  const empty = invite().offer();
  await settle();
  t.mock.timers.tick(5000);
  await assert.rejects(empty, { message: 'timeout' });
  const cancel = invite();
  const before = cancel.offer();
  await settle();
  cancel.close();
  await assert.rejects(before, { message: 'cancelled' });
  assert.ok(pcs[1].closed && pcs[2].closed);
  assert.deepEqual(errors, []);
});

test('failure and timeout before opening each notify only once and close the peer', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { invite, pcs, errors, connections } = fixture(t);
  const a = invite();
  await a.finish(await invite().answer(await a.offer()));
  t.mock.timers.tick(23000);
  assert.ok(pcs[0].closed);
  pcs[0].channel.open();
  pcs[1].connectionState = 'failed';
  pcs[1].onconnectionstatechange();
  pcs[1].channel.close();
  assert.deepEqual(errors, ['timeout', 'failed']);
  assert.deepEqual(connections, []);
});
