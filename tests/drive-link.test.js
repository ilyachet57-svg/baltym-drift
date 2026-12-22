import test from 'node:test';
import assert from 'node:assert/strict';
import { DriveLink, driveDescription } from '../src/drive-link.js';
import { RemoteDriver, packet, advancePose } from '../src/netcode.js';
import { RadioLink } from '../src/radio.js';
import { MeetRelay } from '../src/meetnet.js';
import { addressed } from '../src/voice-bridge.js';
import { STEP } from '../src/physics.js';
import { random, wrap, DEG } from '../src/math.js';
import { Coach } from '../src/session.js';
import { TRACKS } from '../src/tracks.js';

test('Direct motion is expendable. Keep lobby controls, final scores and congested traffic on the normal link', () => {
  const sent = [],
    received = [];
  const channel = {
    readyState: 'open',
    bufferedAmount: 0,
    send: (s) => sent.push(JSON.parse(s)),
    close() {
      this.closed = true;
    },
  };
  const connection = {
    createDataChannel(label, opts) {
      assert.equal(label, 'baltym-motion-1');
      assert.equal(opts.maxRetransmits, 0);
      assert.equal(opts.ordered, false);
      return channel;
    },
    close() {
      assert.fail('Must not close the room');
    },
  };
  const link = new DriveLink({ host: true, connection, receive: (m) => received.push(m) });
  try {
    const state = { op: 'motion', state: Array(21).fill(0) };
    assert.equal(link.send(state), false);
    const ping = sent.shift();
    link.read(JSON.stringify([1, ping[1], performance.now() + 800]));
    assert.equal(link.active, true);
    assert.ok(Math.abs(link.offset - 800) < 100);
    for (const op of ['leave', 'list', 'run', 'ready', 'talk', 'wire', 'mic', 'stop', 'fleet']) {
      link.read(JSON.stringify({ op }));
      if (op !== 'fleet') assert.equal(link.send({ op }), false);
    }
    assert.deepEqual(received, []);
    assert.ok(link.send(state));
    link.read(JSON.stringify(state));
    assert.deepEqual(received, [state]);
    state.state[18] = 1;
    assert.equal(link.send(state), false);
    state.state[18] = 0;
    channel.bufferedAmount = 9000;
    assert.equal(link.send(state), false);
    channel.bufferedAmount = 0;
    link.lastPong -= 600;
    assert.equal(link.send(state), false);
  } finally {
    link.close();
    link.close();
  }
  assert.ok(channel.closed && !link.active);
});
test('A silent drive may only negotiate data between the owner and an opted-in guest', () => {
  const sdp = 'v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n';
  assert.deepEqual(driveDescription('offer', sdp), { type: 'offer', sdp });
  for (const bad of [sdp + 'm=audio 9 RTP 0', sdp + 'm=video 9 RTP 0', sdp.repeat(2), 'v=0', null])
    assert.equal(driveDescription('offer', bad), undefined);
  const seats = [0, 1, 2].map((slot) => ({
    slot,
    voicePeer: 'driver' + slot,
    voiceWire: true,
    fastPose: true,
    talk: false,
  }));
  const q = { to: 1, dest: 'driver1', kind: 'hello', data: 'a'.repeat(88) };
  assert.ok(addressed(seats, 0, q));
  assert.equal(addressed(seats, 2, q), undefined);
  seats[1].fastPose = false;
  assert.equal(addressed(seats, 0, q), undefined);
});
test('Plaza motion retains its original time through host fan-out and HTTPS coalescing', () => {
  const state = Array(21).fill(0);
  state[0] = 42;
  state[4] = 1200;
  const host = new MeetRelay(),
    rows = [],
    base = { arena: true, wake() {}, moving() {} };
  assert.equal(host.put(1, state, 21330, 21078), true);
  const a = new RadioLink({ ...base, host: true }, 'guest'),
    b = new RadioLink({ ...base, host: false }, 'host');
  b.on('data', (msg) => rows.push(...msg.rows));
  a.send({ op: 'fleet', rows: host.frame(2, 21350) });
  b.take(a.frame(performance.now()));
  assert.deepEqual(rows, [[1, state, 21078]]);
});
test('A burst of reordered packets cannot rewind a moving car, duplicate its score or hide a real recovery', () => {
  const d = new RemoteDriver({ slot: 2 });
  d.viaServer = true;
  const pose = (seq, x) => {
    const a = Array(21).fill(0);
    a[0] = a[16] = seq;
    a[1] = Math.round(x * 100);
    a[4] = 1500;
    return a;
  };
  assert.ok(d.receive(pose(1, 0), 210, 0));
  assert.ok(d.receive(pose(3, 3), 370, 200));
  assert.equal(d.receive(pose(2, 1.5), 389, 100), false);
  assert.equal(d.score, 3);
  assert.ok(Math.abs(d.sample(400, true).x - 6) < 0.01);
  d.receive(pose(4, 42), 415, 300);
  assert.ok(d.sample(420, true).x >= 42);
  const old = d.sample(980, true);
  assert.ok(old.stale && old.holdVisible && !old.speed);
  assert.equal(d.sample(3000, true), null);
});
test('Returning to a direct link after a contact settles the lateral error without a jolt', () => {
  // The relay is 11 frames behind and is replaced by a fresh direct feed.
  // Its first pose differs by 62 cm, with no remaining lateral velocity.
  const d = new RemoteDriver({ slot: 2 });
  d.viaServer = true;
  let largest = 0,
    distance = 0,
    maxV = 0,
    lateralStep = 0,
    prev;
  for (let frame = 0; frame < 138; frame++) {
    const now = (1000 * frame) / 60,
      fast = frame >= 102;
    if (frame % (fast ? 2 : 6) === 0) {
      const n = frame - (fast ? 1 : 11);
      const a = Array(21).fill(0);
      a[0] = n + 12;
      a[1] = n * 25;
      a[2] = fast ? 62 : 0;
      a[4] = 1500;
      a[15] = 2;
      assert.ok(d.receive(a, now, (n * 1000) / 60));
    }
    const s = d.sample(now, true);
    assert.ok(s && !s.stale);
    if (fast && prev) {
      const delta = s.z - prev.z;
      const step = Math.abs(delta - (s.vz + prev.vz) / 120);
      largest = Math.max(largest, step);
      maxV = Math.max(maxV, Math.abs(s.vz));
      lateralStep = Math.max(lateralStep, Math.abs(delta));
      distance = Math.abs(s.z - 0.62);
    }
    prev = { z: s.z, vz: s.vz };
    advancePose(s, STEP);
    advancePose(s, STEP);
  }

  assert.ok(largest < 0.008 && lateralStep < 0.05 && maxV < 3);
  assert.ok(distance < 0.015);
});
const pct = (items) => items.sort((a, b) => a - b)[Math.floor(items.length * 0.95)];
// A real 24 second drift under load. Vary delivery time, skip packets and
// compare frame motion to an independent, undelayed 120 Hz simulation.
function route(meet, interval, latency, jitter, loss) {
  const rng = random(847),
    d = new RemoteDriver({ slot: 1 }),
    driver = new Coach(TRACKS[1], 0);
  driver.car.reset(TRACKS[1].at(0), 16);
  d.meet = meet;
  d.viaServer = interval >= 6;
  const ground = [],
    queue = [];
  for (let i = 0; i <= 1440; i++) {
    const { x, z, yaw } = driver.car;
    ground.push({ x, z, yaw, state: packet({ car: driver.car, total: 0, fraction: 0 }, i) });
    driver.step(1.03);
    driver.step(1.03);
  }
  for (let i = 0; i < ground.length; i += interval) {
    if (rng() < loss) continue;
    const f = Math.round(i),
      t = (f * 1000) / 60;
    const at = t + latency + jitter * (rng() + rng() - 0.75) + (rng() < 0.05 ? jitter * 1.35 : 0);
    queue.push({ a: ground[f].state, t, at });
  }
  queue.sort((a, b) => a.at - b.at);
  const motion = [],
    heading = [],
    angle = [],
    distance = [];
  let previous;
  for (let f = 0; f < ground.length; f++) {
    const now = (f * 1000) / 60;
    while (queue.length && queue[0].at <= now) {
      const { a, t, at } = queue.shift();
      d.receive(a, at, t);
    }
    const s = d.sample(now, true),
      u = ground[f];
    if (now >= 1000) assert.ok(s && !s.stale && s.speed > 2);
    if (!s) continue;
    const x = s.x - u.x,
      z = s.z - u.z,
      a = wrap(s.yaw - u.yaw);
    if (previous && now >= 1000) {
      motion.push(Math.hypot(x - previous.x, z - previous.z));
      heading.push(Math.abs(a) / DEG);
      angle.push(Math.abs(wrap(a - previous.a)) / DEG);
      distance.push(Math.hypot(x, z));
    }
    previous = { x, z, a };
    advancePose(s, STEP);
    advancePose(s, STEP);
  }
  return { heading: pct(heading), motion: pct(motion), distance: pct(distance), yaw: pct(angle) };
}
for (const meet of [false, true])
  test((meet ? 'Plaza' : 'Race') + ': phone jitter, dropped and bunched updates stay drivable', () => {
    const mobile = route(meet, 3, 55, 43, 0.035);
    assert.ok(mobile.motion < 0.006 && mobile.distance < 0.03 && mobile.yaw < 0.13);
    const backup = route(meet, 7.5, 145, 72, 0.025);
    assert.ok(backup.motion < 0.025 && backup.distance < 0.19 && backup.yaw < 0.6);
    const slow = route(meet, 9, 210, 93, 0.035);
    assert.ok(slow.motion < 0.034 && slow.distance < 0.35 && slow.yaw < 0.86);
    // 10 Hz snapshots, roughly 300 ms old on arrival. A smooth car must still
    // face in the same direction as the driver during a transition.
    const delayed = route(meet, 6, 280, 52, 0.025);
    assert.ok(delayed.heading < 6.4 && delayed.distance < 0.31);
    assert.ok(delayed.motion < 0.03 && delayed.yaw < 0.6);
  });
