import test from 'node:test';
import assert from 'node:assert/strict';
import { Run, Coach } from '../src/session.js';
import { STEP } from '../src/physics.js';
import { random, clamp, DEG, wrap } from '../src/math.js';
import { TRACKS } from '../src/tracks.js';
import { packet, RemoteDriver, advancePose } from '../src/netcode.js';
import { clearance } from '../src/contact.js';

test('Sub-centimetre smoothing leaves resets, parked cars and finishes at the transmitted position', () => {
  for (const mode of ['moving', 'reset', 'parked', 'finish']) {
    const remote = new RemoteDriver({ slot: 0 });
    remote.meet = mode === 'parked';
    const start = Array(21).fill(0);
    start[4] = remote.meet ? 0 : 1500;
    const next = [...start];
    next[0] = 1;
    next[1] = mode === 'reset' ? 1000 : remote.meet ? 1 : 50;
    next[17] = Number(remote.meet);
    next[18] = Number(mode === 'finish');
    assert.ok(remote.receive(Object.freeze(start), 0, 0));
    assert.ok(remote.receive(Object.freeze(next), 33, 33));
    const error = remote.sample(33, true).x - next[1] / 100;
    if (mode === 'moving') assert.ok(error < 0 && error > -0.01);
    else assert.equal(error, 0);
  }
});

// Record both cars together at 120 Hz, then replay identical trajectories
// through different networks. The reference car must never react to the proxy.
function tandem(lead) {
  const track = TRACKS[1],
    race = new Run(track, {}, 0, 'pair', lead),
    partner = new Coach(track, 1.15);
  if (lead) partner.reset(-17);
  const c = race.car,
    controls = { gas: 1, steer: 0 },
    frames = [];
  const body = ({ x, z, yaw, spec }) => ({ x, z, yaw, spec });
  for (let i = 0; i < 120 * 42 && !race.done; i++) {
    if (i % 30 === 0) {
      const aim = track.at(race.distance + clamp(c.speed * 1.5, 10, 29));
      const error = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - c.yaw + c.beta);
      controls.steer = Math.abs(error) > 0.105 ? Math.sign(error) : 0;
    }
    partner.tandem(race);
    race.step(controls, 2, [partner.car]);
    if (i % 2 === 0) frames.push({ ...body(c), buddy: body(partner.car), state: packet(race, i) });
  }
  return frames;
}

function replay(frames, { lag, jitter, loss = 0, pause = false, relay = false, fps = 60 }) {
  const rng = random(847),
    remote = new RemoteDriver({ slot: 0 }),
    queue = [];
  remote.viaServer = relay;
  for (let f = 0; f < frames.length; f += relay ? 6 : 2) {
    // Drop a continuous 600 ms in the bend, in addition to independent losses.
    if (rng() < loss || (pause && f >= 1200 && f < 1236)) continue;
    const t = (f * 1000) / 60;
    const at = t + lag + jitter * (rng() + rng() - 1 + (rng() < 0.05 ? 1.7 : 0));
    // As in Multiplayer.publish, round sender ticks but not the receipt clock.
    queue.push({ state: frames[f].state, at, stamp: Math.round(t) });
  }
  queue.sort((a, b) => a.at - b.at);
  const pos = [], jitterError = [], angle = [], gap = [];
  let last, older, seq = -1, rejected = 0, stale = 0, peak = 0;
  for (let f = 0; f < frames.length; f += 60 / fps) {
    const now = (f * 1000) / 60;
    while (queue.length && queue[0].at <= now) {
      const { state, at, stamp } = queue.shift();
      const accepted = remote.receive(state, at, stamp);
      assert.equal(accepted, state[0] > seq);
      if (accepted) seq = state[0];
      else rejected++;
    }
    const s = remote.sample(now, true), u = frames[f];
    if (f >= 240) assert.ok(s && (!s.stale || (pause && s.holdVisible)));
    if (!s) continue;
    const x = s.x - u.x, z = s.z - u.z;
    if (f >= 240 && older) {
      if (s.stale) stale++;
      else {
        pos.push(Math.hypot(x, z));
        angle.push(Math.abs(wrap(s.yaw - u.yaw)) / DEG);
        gap.push(Math.abs(clearance(s, u.buddy) - clearance(u, u.buddy)));
      }
      // Subtract real drift motion before measuring frame-to-frame changes.
      // Include coasting and the entire catch-up after an outage.
      peak = Math.max(peak, Math.hypot(x - last.x, z - last.z));
      jitterError.push(Math.hypot(x - 2 * last.x + older.x, z - 2 * last.z + older.z));
    }
    older = last;
    last = { x, z };
    for (let i = 0; i < 120 / fps; i++) advancePose(s, STEP);
  }
  assert.equal(rejected > 0, loss > 0);
  assert.equal(stale > 0, pause);
  assert.ok(!remote.pose.stale);
  const p95 = (values) => values.sort((a, b) => a - b)[Math.floor(values.length * 0.95)];
  return [p95(jitterError) * 1000, p95(gap) * 1000, p95(pos) * 1000, p95(angle), peak * 1000];
}

// node --test tests/netcode-motion.test.js
// Each pair of reference rows was measured with src/netcode.js at bc75e82
// (lead, chase). Lag is one-way. Columns are p95 second difference (mm/frame²),
// p95 clearance and position error (mm), p95 yaw error (deg), peak jump (mm).
const mobile = { lag: 150, jitter: 74, loss: 0.06 };
const routes = [
  [{ lag: 20, jitter: 5 }, [4.19, 7.30, 6.56, 0.25, 7.29], [3.92, 9.09, 8.07, 0.30, 13.35]],
  [{ lag: 80, jitter: 39, loss: 0.04 }, [3.63, 25.25, 12.80, 0.90, 10.92], [3.68, 34.39, 24.61, 1.23, 28.72]],
  [mobile, [3.61, 83.37, 36.40, 3.17, 22.38], [5.14, 86.04, 65.75, 3.55, 42.89]],
  [{ ...mobile, pause: true }, [3.99, 115.91, 47.02, 3.27, 61.35], [5.70, 91.33, 67.63, 3.26, 81.96]],
  [{ ...mobile, pause: true, fps: 30 }, [10.32, 104.24, 43.93, 3.04, 101.77], [15.36, 80.31, 63.57, 3.08, 140.74]],
  [{ ...mobile, pause: true, relay: true }, [3.92, 136.91, 103.47, 5.44, 42.17], [6.73, 171.07, 157.47, 6.32, 58.91]],
];

for (const lead of [true, false]) {
  test('Tandem ' + (lead ? 'lead' : 'chase') + ' under jitter, reordering and loss', (t) => {
    const frames = tandem(lead);
    for (const [route, first, second] of routes) {
      const prior = lead ? first : second;
      const result = replay(frames, route);
      const [shake, gap, pos, yaw, peak] = result;
      const name = JSON.stringify(route);
      t.diagnostic(name + ' ' + prior.join('/') + ' -> ' + result.map((n) => n.toFixed(2)).join('/'));
      const ratio = route.lag === 20 ? 0.5 : route.lag === 80 ? 0.85 : 1;
      assert.ok(shake <= prior[0] * ratio + 0.05, name + ' frame jitter');
      assert.ok(gap <= prior[1] + 1 && pos <= prior[2] + 1, name + ' contact geometry');
      assert.ok(yaw <= prior[3] + 0.05 && peak <= prior[4] + 1, name + ' turn or recovery');
    }
  });
}
