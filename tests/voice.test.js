import assert from 'node:assert/strict';
import test from 'node:test';
import { RoomVoice } from '../src/voice.js';
import { VoiceBridge } from '../src/voice-bridge.js';

// Real RoomVoice and MeetingCall, fake devices, signals and clock. No browser
// permission, STUN, media, relay or game session is used by these tests.
function room(t, seats = 2, radioOnly = false) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 100000 });
  const calls = [], notices = [], frames = [], mic = [];
  const doc = Object.assign(new EventTarget(), { hidden: false, querySelectorAll: () => [] });
  const replace = (key, value) => {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
  };
  replace('document', doc);
  replace('navigator', { mediaDevices: { getUserMedia: () => mic.push('requested') } });
  replace('RTCPeerConnection', class extends EventTarget {
    constructor() {
      super();
      this.at = Date.now();
      this.connectionState = 'new';
      calls.push(this);
    }
    state(next) {
      this.connectionState = next;
      this.onconnectionstatechange?.();
      this.dispatchEvent(new Event('connectionstatechange'));
    }
    close() { this.closed = true; }
    addTransceiver(track, options) { this.direction = options.direction; }
    async createOffer() { return { type: 'offer', sdp: 'v=0\r\nm=audio 9\r\na=sendonly\r\n' }; }
    async setLocalDescription() {}
    getSenders() {
      return [{
        getParameters: () => ({ encodings: [{}] }),
        setParameters: async (params) => { this.bitrate = params.encodings[0].maxBitrate; },
      }];
    }
  });
  const roster = Array.from({ length: seats }, (_, slot) => ({
    slot, voicePeer: 'peer-' + slot, voiceWire: true, talk: slot === 0,
  }));
  const net = {
    roster, ready: true, meet: true, radioOnly, slot: 0, peerID: roster[0].voicePeer,
    h: { toast: (message) => notices.push(message) },
    sendAudio() {},
    sendWire: (member, kind, data) => frames.push({ from: 0, to: member.slot, source: roster[0].voicePeer, kind, data }),
    announceMic: (value) => mic.push(value),
  };
  const voice = new RoomVoice(net);
  voice.peer = { destroyed: false };
  const track = { stop: () => mic.push('stopped') };
  voice.stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  return { voice, net, calls, notices, mic, frames, doc, tick: (ms) => t.mock.timers.tick(ms) };
}

test('20-person meeting spreads 19 send-only calls, without duplicates on roster refresh', async (t) => {
  const { voice, calls, tick, mic } = room(t, 20);
  voice.sync();
  assert.equal(calls.length, 1);
  for (let i = 1; i < 19; i++) {
    voice.sync();
    tick(65);
    assert.equal(calls.length, i + 1);
  }
  await new Promise(setImmediate);
  assert.equal(voice.outgoing.size, 19);
  assert.equal(calls.at(-1).at - calls[0].at, 1170);
  assert.ok(calls.every((pc) => pc.direction === 'sendonly' && pc.bitrate === 26000));
  voice.close();
  tick(60000);
  assert.equal(calls.length, 19);
  assert.ok(calls.every((pc) => pc.closed));
  assert.deepEqual(mic, ['stopped']);
});

test('short disconnect recovers in place, each successful call resets the retry delay', (t) => {
  const { voice, calls, notices, tick, mic } = room(t);
  voice.sync();
  calls[0].state('connected');
  calls[0].state('disconnected');
  tick(3900);
  calls[0].state('connected');
  tick(1000);
  assert.equal(calls.length, 1);
  for (let i = 0; i < 6; i++) {
    const last = calls.at(-1);
    last.state('disconnected');
    tick(4200);
    assert.equal(last.closed, true);
    voice.sync();
    tick(649);
    assert.equal(calls.length, i + 1);
    tick(1);
    assert.equal(calls.length, i + 2);
    calls.at(-1).state('connected');
    last.state('failed'); // Late events from an old call cannot replace the new one.
  }
  assert.equal(voice.outgoing.size, 1);
  assert.deepEqual(notices, []);
  assert.deepEqual(mic, []);
});

test('a simultaneous loss of 19 links retries one at a time and cancels on leave', (t) => {
  const { voice, calls, tick, mic } = room(t, 20);
  voice.sync();
  for (let i = 1; i < 19; i++) tick(65);
  for (const pc of calls) pc.state('failed');
  tick(650);
  assert.equal(calls.length, 20);
  for (let i = 1; i < 19; i++) {
    tick(65);
    assert.equal(calls.length, 20 + i);
  }
  assert.equal(voice.outgoing.size, 19);
  for (const pc of calls.slice(19)) pc.state('failed');
  tick(1300); // No connected event yet, so the second retry takes twice as long.
  assert.equal(calls.length, 39);
  voice.close();
  tick(60000);
  assert.equal(calls.length, 39);
  assert.deepEqual(mic, ['stopped']);
});

test('a scheduled retry rechecks readiness and speaking rights even before the next sync', (t) => {
  const { voice, calls, tick, net, mic } = room(t);
  voice.sync();
  calls[0].state('failed');
  net.ready = false;
  tick(1000);
  assert.equal(calls.length, 1);
  net.ready = true;
  voice.sync();
  calls[1].state('failed');
  net.roster[0].talk = false;
  tick(1000);
  assert.equal(calls.length, 2);
  assert.deepEqual(mic, []);
});

test('persistent failure backs off, warns only once, then recovers without a new mic request', (t) => {
  const { voice, calls, tick, notices, mic } = room(t, 4);
  voice.sync();
  for (const delay of [650, 1300, 2600, 30000]) {
    const last = calls.length;
    for (const pc of calls.slice(-3)) pc.state('failed');
    voice.sync();
    tick(delay - 1);
    assert.equal(calls.length, last);
    tick(1);
    assert.equal(calls.length, last + 3);
  }
  assert.equal(notices.length, 1);
  for (const pc of calls.slice(-3)) pc.state('connected');
  tick(60000);
  assert.equal(voice.outgoing.size, 3);
  assert.deepEqual(mic, []);
});

test('lost relay hello retries without roster traffic, a slow answer gets time to connect', async (t) => {
  const { voice, net, calls, frames, tick, mic } = room(t, 2, true);
  const [host, guest] = net.roster;
  const remote = new VoiceBridge({
    member: (id) => id === host.voicePeer && host,
    net: {
      ready: true, slot: guest.slot,
      sendWire: (_, kind, data) => frames.push({ from: 1, to: 0, source: guest.voicePeer, kind, data }),
    },
    sync() {},
  });
  voice.sync();
  const channel = voice.bridge.peers.get(guest.voicePeer);
  await channel.pair;
  assert.equal(frames.shift().kind, 'hello'); // Lost.
  tick(6999);
  assert.equal(frames.length, 0);
  tick(1);
  await channel.pair;
  assert.equal(frames.length, 1);
  remote.receive(frames.shift());
  await remote.peers.get(host.voicePeer).read;
  voice.bridge.receive(frames.shift());
  await channel.read;
  assert.equal(calls.length, 1);
  tick(13000);
  assert.ok(!calls[0].closed);
  calls[0].state('connected');
  tick(30000);
  assert.equal(calls.length, 1);
  assert.equal(frames.length, 0);
  assert.deepEqual(mic, []);
});

test('queued calls and retries cannot outlive a seat, speaking permission, or visibility', (t) => {
  const { voice, net, calls, tick, mic, doc } = room(t, 20);
  voice.sync();
  calls[0].state('failed');
  net.roster.splice(1, 2);
  voice.sync();
  tick(65);
  assert.deepEqual([...voice.outgoing.keys()], ['peer-3']);
  net.roster[0].talk = false;
  voice.sync();
  tick(60000);
  assert.equal(voice.outgoing.size, 0);
  assert.equal(calls.length, 2);
  net.roster[0].talk = true;
  voice.sync();
  assert.equal(calls.length, 3);
  calls[2].state('failed');
  doc.hidden = true;
  doc.dispatchEvent(new Event('visibilitychange'));
  doc.hidden = false;
  doc.dispatchEvent(new Event('visibilitychange'));
  voice.sync();
  tick(60000);
  assert.deepEqual(mic, ['stopped', false]);
  assert.equal(calls.length, 3);
});

test('switching off during a lost handshake cancels retransmission and never requests a mic', async (t) => {
  const { voice, frames, tick, calls, mic } = room(t, 2, true);
  voice.sync();
  await voice.bridge.peers.get('peer-1').pair;
  assert.equal(frames.length, 1);
  voice.off();
  tick(60000);
  await new Promise(setImmediate);
  assert.equal(frames.length, 1);
  assert.equal(calls.length, 0);
  assert.deepEqual(mic, ['stopped', false]);
});
