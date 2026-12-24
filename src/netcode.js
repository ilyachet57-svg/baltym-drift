import { cleanDents } from './damage.js';
import { clamp, wrap, mix } from './math.js';
import { STEP } from './physics.js';
import { nickname } from './profile.js';
import { cleanConfig, vehicleSpec } from './specs.js';

export const ROOM_SIZE = 8,
  SPECTATOR_LIMIT = 16,
  CODE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
export function roomCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return [...crypto.getRandomValues(new Uint8Array(6))].map((v) => abc[v % abc.length]).join('');
}
export function validRoster(data, capacity = ROOM_SIZE, allowEmpty = false) {
  if (!Array.isArray(data) || (!allowEmpty && !data.length) || data.length > capacity) return null;
  const set = new Set(),
    players = [];
  for (const q of data) {
    if (
      !q ||
      typeof q !== 'object' ||
      !Number.isInteger(q.slot) ||
      q.slot < 0 ||
      q.slot >= capacity ||
      set.has(q.slot)
    )
      return null;
    set.add(q.slot);
    const voicePeer =
      typeof q.voicePeer === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(q.voicePeer) ? q.voicePeer : '';
    if (capacity > ROOM_SIZE && (!voicePeer || players.some((p) => p.voicePeer === voicePeer))) return null;
    players.push({
      slot: q.slot,
      ...(Number.isSafeInteger(q.roomMemberId) && q.roomMemberId > 0 ? { roomMemberId: q.roomMemberId } : {}),
      name: nickname(q.name),
      cfg: cleanConfig(q.cfg),
      dents: cleanDents(q.dents),
      voicePeer,
      ...(q.voiceWire === true ? { voiceWire: true } : {}),
      ...(q.fastPose === true ? { fastPose: true } : {}),
      talk: q.talk === true,
    });
  }
  return players;
}
export function packet(run, seq) {
  const c = run.car;
  return [
    seq,
    Math.round(c.x * 100),
    Math.round(c.z * 100),
    Math.round(c.yaw * 1000),
    Math.round(c.vx * 100),
    Math.round(c.vz * 100),
    Math.round(c.r * 1000),
    Math.round(c.steer * 1000),
    Math.round(c.beta * 1000),
    Math.round(c.roll * 1000),
    Math.round(c.pitch * 1000),
    Math.round(c.wheel * 100),
    Math.round(c.spin * 100),
    Math.round(c.brake * 100),
    Math.round(c.hand * 100),
    c.gear,
    run.total,
    Math.round(run.fraction * 1000),
    run.done ? 1 : 0,
    Math.round(c.rpm),
    Math.round(c.throttle * 100),
  ];
}
export function validState(a) {
  if (!Array.isArray(a) || a.length !== 21 || !a.every(Number.isSafeInteger)) return false;
  return (
    a[0] >= 0 &&
    a[0] < 1e8 &&
    Math.abs(a[1]) < 55000 &&
    Math.abs(a[2]) < 55000 &&
    Math.abs(a[3]) <= 3142 &&
    Math.abs(a[4]) < 7800 &&
    Math.abs(a[5]) < 7800 &&
    Math.abs(a[6]) <= 3600 &&
    Math.abs(a[7]) <= 1300 &&
    Math.abs(a[8]) <= 1571 &&
    Math.abs(a[9]) < 500 &&
    Math.abs(a[10]) < 500 &&
    Math.abs(a[11]) <= 9000 &&
    a.slice(12, 15).every((x) => x >= 0 && x <= 100) &&
    a[15] >= -1 &&
    a[15] <= 5 &&
    a[16] >= 0 &&
    a[16] <= 1e12 &&
    a[17] >= 0 &&
    a[17] <= 1000 &&
    (a[18] === 1 || a[18] === 0) &&
    a[19] >= 0 &&
    a[19] <= 7600 &&
    a[20] >= 0 &&
    a[20] <= 100
  );
}
// Advance only the predicted physical proxy, never a packet. This lets both
// cars move for each 120 Hz contact step, including on 30 Hz phones.
export function advancePose(pose, dt) {
  pose.x += pose.vx * dt;
  pose.z += pose.vz * dt;
  pose.yaw = wrap(pose.yaw + pose.r * dt);
  pose.predictedTo += dt * 1000;
}
// Estimate acceleration from velocities at the *sender*. Arrival intervals on
// cellular links have almost nothing to do with the time between physics steps.
// Don't extrapolate a single collision impulse or a teleport as a lasting force.
function motion(previous, a, time) {
  const d = (time - previous.time) * 0.001,
    p = previous.a;
  if (d < 0.014 || d > 0.72) return;
  const ax = (a[4] - p[4]) / (100 * d),
    az = (a[5] - p[5]) / (100 * d);
  const ar = (a[6] - p[6]) / (1000 * d);
  if (ax * ax + az * az > 120 || Math.abs(ar) > 8) return;
  const dx = (p[1] - a[1] + (p[4] + a[4]) * d * 0.5) / 100,
    dz = (p[2] - a[2] + (p[5] + a[5]) * d * 0.5) / 100;
  if (Math.hypot(dx, dz) > 0.35) return;
  // Both the centimetre position and the millisecond tick round independently.
  // Carry forward the sub-centimetre residual only while the two velocities
  // agree with that displacement. Physics moves with the end-of-step velocity,
  // so its displacement exceeds the trapezoid by half a step times delta-v.
  const ox = (previous.change?.ox || 0) + dx + ax * d * STEP * 0.5,
    oz = (previous.change?.oz || 0) + dz + az * d * STEP * 0.5;
  const weight = d <= 0.09 && Math.hypot(ox, oz) < 0.015 ? 0.65 : 0;
  return { ax, az, ar, span: d, ox: ox * weight, oz: oz * weight };
}

// Integrate acceleration only for the reliable part of the prediction,
// continuing with the resulting velocity instead of a hard cutoff.
function travel(t, limit) {
  const active = Math.min(t, limit);
  return active * (t - 0.5 * active);
}

function border(track, pose, x, z, yaw, vx, vz) {
  const edge = track.nearest(x, z, pose.edge);
  pose.edge = edge.index;
  const depth = Math.abs(edge.offset) - track.half;
  if (depth < -2.35) return null;
  const sign = Math.sign(edge.offset),
    nx = edge.rx * sign,
    nz = edge.rz * sign;
  const longitudinal = nx * Math.sin(yaw) - nz * Math.cos(yaw);
  const reach =
    0.81 + Math.abs(longitudinal) * (pose.spec.bodyLength * 0.5 - 0.81) - longitudinal * pose.spec.bodyOffset;
  const cut = Math.max(0, depth + reach - 0.9);
  const brake = clamp((depth + reach) / 0.86);
  const outward = Math.max(0, vx * nx + vz * nz) * brake;
  return { x: x - nx * cut, z: z - nz * cut, vx: vx - nx * outward, vz: vz - nz * outward };
}

export class RemoteDriver {
  constructor(player, track) {
    this.track = track;
    this.id = 'player' + player.slot;
    this.name = player.name;
    this.slot = player.slot;
    this.list = [];
    this.score = 0;
    this.progress = 0;
    this.done = false;
    this.pose = {
      spec: vehicleSpec(player.cfg),
      dents: cleanDents(player.dents),
      id: this.id,
      name: this.name,
      rearSpin: 0,
      frontSpin: 0,
      off: 0,
    };
    this.last = 0;
    this.relayUntil = -Infinity;
    this.recoveryUntil = -Infinity;
  }
  // time is the timestamp in the local simulation clock. Older plaza clients
  // didn't transmit one. In that case recover short intervals from travel,
  // anchoring them to receipt time so the estimate cannot drift away.
  receive(a, received, time) {
    if (!validState(a) || !Number.isFinite(received)) return false;
    const prev = this.list[this.list.length - 1];
    if (prev && a[0] <= prev.a[0]) return false;
    if (!Number.isFinite(time)) {
      time = received;
      if (prev && received - prev.received < 550) {
        const p = prev.a,
          vx = (a[4] + p[4]) * 0.5,
          vz = (a[5] + p[5]) * 0.5,
          v2 = vx * vx + vz * vz;
        const ms = (1000 * ((a[1] - p[1]) * vx + (a[2] - p[2]) * vz)) / Math.max(1, v2);
        if (v2 > 160000 && ms > 12 && ms < 480) time = mix(prev.time + ms, received, 0.08);
      }
    }
    // Preserve the actual spacing on the wire. Clipping every old update to
    // "receipt minus 165 ms" converted network jitter into wheel movement.
    return this.push(a, clamp(time, received - (this.viaServer ? 1450 : 950), received + 38), received);
  }
  push(a, time, received = time) {
    if (
      !validState(a) ||
      !Number.isFinite(time) ||
      !Number.isFinite(received) ||
      (this.list.length && a[0] <= this.list[this.list.length - 1].a[0])
    )
      return false;
    const previous = this.list[this.list.length - 1];
    const stamp = Math.max(time, (previous?.time ?? -Infinity) + 0.1);
    const change = previous && motion(previous, a, stamp);
    // Time on the relay varies by device. One-way transit is measured in
    // the shared simulation clock, separately from the gap between arrivals.
    const lag = clamp(received - stamp, 0, 900);
    this.transit = previous ? mix(this.transit, lag, 0.22) : lag;
    // A gap can end with a direct packet followed by a late relay reply.
    // Stay on the same reconciliation path for a short run of fresh packets
    // so a change of route cannot also change the correction in mid-contact.
    if (this.transit > 120 || lag > 190) this.relayUntil = received + 320;
    // Continue the same smooth correction for a few good packets after a
    // short outage. The first fresh packet may be several metres ahead.
    if (previous && received - previous.received > 260) this.recoveryUntil = received + 540;
    this.list.push({ a, time: stamp, received, change });
    if (this.list.length > 8) this.list.shift();
    this.score = a[16];
    this.progress = a[17];
    this.done = !!a[18];
    return true;
  }
  sample(now, live = false) {
    const latest = this.list[this.list.length - 1];
    if (!latest || (now - latest.time > 2200 && !this.done)) return null;
    const target = live ? now : now - 72;
    while (this.list.length >= 3 && this.list[1].time <= target) this.list.shift();
    const one = this.list[0],
      two = this.list[1] || one;
    const a = one.a,
      b = two.a;
    const ratio = clamp((target - one.time) / Math.max(1, two.time - one.time));
    const dt = clamp((now - this.last) * 0.001, 0, 0.1);
    const latency = Math.max(0, two.received - two.time);
    const slowLink = live && this.viaServer && (this.transit > 225 || latency > 320) && !this.done;
    const value = (k, scale = 100) => mix(a[k], b[k], ratio) / scale;
    const s = this.pose;
    // Blend new samples into the previous prediction for small network
    // corrections only. A recovery or a long outage must snap to the new pose.
    const elapsed = (now - s.predictedTo) * 0.001;
    const smooth = live && !this.done && elapsed >= -0.002 && elapsed < 0.135;
    const age = now - latest.received;
    // Losing a burst on a low-latency path used to stop a 54 km/h car in
    // a single frame, followed by a 3–5 m jump. Keep the visual proxy
    // coasting. Contact and scoring still stop at the old safety cutoff.
    const gap = smooth && (age > 250 || now < this.recoveryUntil);
    const coast = slowLink ? 0.93 : this.viaServer || this.meet ? 0.79 : 0.62;
    const brakeAt = Math.min(1.6, latency * 0.001 + coast);
    const horizon = !live ? 0.12 : slowLink || gap ? brakeAt + 0.22 : this.viaServer || this.meet ? 0.64 : 0.38;
    const further = this.done ? 0 : clamp((target - two.time) * 0.001, 0, horizon);
    if (smooth) advancePose(s, elapsed);
    const px = s.x,
      pz = s.z,
      pyaw = s.yaw;
    // Keep the locally predicted impulse until we have a pose produced
    // AFTER the contact. Otherwise each old packet replays a bumper hit.
    const holdHit = slowLink ? clamp(this.transit + 120, 260, 625) : 260;
    const pending = smooth && now - s.hitAt < holdHit && latest.time < s.hitAt + 9;
    s.predictedTo = now;
    s.finished = this.done;
    s.parked = !!(this.meet && b[17]);
    // A relay can receive a whole burst late. Never grant tandem points or
    // apply contact to a stale prediction, even when it is still visible.
    s.stale = age > (s.parked ? 1900 : this.meet ? 650 : this.viaServer ? 475 : 350);
    if (!s.parked && now - latest.time > 760) s.stale = true;
    s.holdVisible = !!(s.stale && age <= (this.viaServer ? 1150 : 830));
    const recovering = live && this.viaServer && !this.done && !s.stale && latest.received < this.relayUntil;
    const roll = (slowLink || recovering || gap) && !s.parked;
    if (!pending) {
      // Keep stale prediction strictly visual. On a slow relay a packet may
      // already be 500 ms old when it arrives. Coast, then let speed decay
      // continuously to zero. Do not snap backwards to a short horizon.
      const tail = roll ? clamp((further - brakeAt) / 0.22) : 0;
      const f = roll ? further - tail * tail * 0.11 : s.stale ? Math.min(further, 0.39) : further;
      const change = live && (!s.stale || roll) ? two.change : null;
      const ax = change?.ax || 0,
        az = change?.az || 0;
      // Angular acceleration reverses much sooner than centre-of-mass
      // acceleration during an S bend. Decay it before it can start a spin.
      const ar = change?.ar || 0;
      const vx = value(4),
        vz = value(5);
      const yawRate = this.done ? 0 : value(6, 1000);
      const arc = roll ? 0.41 : 0.19;
      const drift = travel(f, arc);
      const moving = this.done || s.parked ? 0 : ratio;
      let x = value(1) + (change?.ox || 0) * moving + vx * f + ax * drift;
      let z = value(2) + (change?.oz || 0) * moving + vz * f + az * drift;
      // In a transition the body can cross zero yaw rate while the car
      // keeps moving on the same arc. Continue the arc, not a spin.
      const course = roll ? clamp((vx * az - vz * ax) / Math.max(25, vx * vx + vz * vz), -0.75, 0.75) : 0;
      const fade = roll && f > 0.24 ? Math.exp((0.24 - f) / 0.14) : 1;
      const turnTime = fade === 1 ? f : 0.24 + 0.14 * (1 - fade);
      // At 80–150 ms one-way, cutting angular acceleration after 74 ms
      // leaves the bumpers behind the actual rotation throughout transitions.
      const turnLimit = roll ? 0.24 : 0.13;
      const angle = wrap(
        a[3] / 1000 +
          wrap((b[3] - a[3]) / 1000) * ratio +
          yawRate * turnTime +
          ar * travel(turnTime, turnLimit) +
          course * (f - turnTime)
      );
      let forwardX = (vx + ax * Math.min(f, arc)) * (1 - tail);
      let forwardZ = (vz + az * Math.min(f, arc)) * (1 - tail);
      if (roll && change) {
        // The measured acceleration belongs to the middle of the previous
        // sample interval. On a long arc its direction turns with the path.
        // Integrate the first-order rotation for the same bounded interval
        // as the acceleration. A missing update can't keep bending the car.
        const dur = Math.min(f, arc);
        const delta = dur * (change.span + dur) * 0.5;
        const path = dur * dur * (dur / 6 + change.span * 0.25) + delta * (f - dur);
        x -= course * az * path;
        z += course * ax * path;
        forwardX -= course * az * delta * (1 - tail);
        forwardZ += course * ax * delta * (1 - tail);
      }
      const r = (course + (yawRate + ar * Math.min(f, turnLimit) - course) * fade) * (1 - tail);
      if (roll && this.track) {
        const bank = border(this.track, s, x, z, angle, forwardX, forwardZ);
        if (bank) {
          x = bank.x;
          z = bank.z;
          forwardX = bank.vx;
          forwardZ = bank.vz;
        }
      }
      const dx = x - px,
        dz = z - pz,
        da = wrap(angle - pyaw);
      const err = dx * dx + dz * dz;
      const blend =
        smooth &&
        ((slowLink || gap) && !s.parked
          ? err < 225
          : !s.stale && err < (this.viaServer || this.meet ? 30.25 : 7.84) && Math.abs(da) < 1.02);
      if (blend && roll) {
        if (err > 3.24 || Math.abs(da) > 0.96) s.stale = s.holdVisible = true;
        // Steer the estimated velocity over several physics steps instead of
        // applying a whole position error on receipt of a late update.
        const fresh = clamp((225 - this.transit) / 45);
        // With a fresh route, remove the leftover offset without a sudden
        // sideways velocity spike next to the other car.
        const cap = mix(5.5, 2.75 + Math.min(2.75, err * 0.65), fresh);
        const k = Math.min(mix(9.5, 12.5, fresh), cap / Math.max(0.001, Math.sqrt(err)));
        const ux = forwardX + dx * k - s.vx,
          uz = forwardZ + dz * k - s.vz;
        const amount = Math.min(
          1 - Math.exp(-dt * mix(19, 26, fresh)),
          (dt * mix(56, 40, fresh)) / Math.max(0.001, Math.hypot(ux, uz))
        );
        const omega = (clamp(r + da * 11, -2.35, 2.35) - s.r) * (1 - Math.exp(-dt * 22));
        s.x = px + ux * amount * 0.5 * dt;
        s.z = pz + uz * amount * 0.5 * dt;
        s.yaw = wrap(pyaw + omega * 0.5 * dt);
        s.vx += ux * amount;
        s.vz += uz * amount;
        s.r += omega;
      } else {
        const slow = clamp((latency + f * 360 - 35) / 225);
        const catchup = blend ? 1 - Math.exp(-dt * mix(19, 8.5, slow)) : 1;
        const turn = blend ? 1 - Math.exp(-dt * mix(22, 10, slow)) : 1;
        // Correct the moving prediction, never lerp the car towards a past
        // packet. Bound single-frame corrections while keeping resets instant.
        const correction = blend
          ? Math.min(catchup, ((2.75 + Math.min(4, err)) * dt) / Math.max(0.001, Math.sqrt(err)))
          : 1;
        s.x = blend ? px + dx * correction : x;
        s.z = blend ? pz + dz * correction : z;
        s.yaw = blend ? wrap(pyaw + clamp(da * turn, -dt * 2, dt * 2)) : angle;
        s.vx = forwardX;
        s.vz = forwardZ;
        s.r = blend ? mix(s.r, r, 1 - Math.exp(-dt * mix(55, 23, slow))) : r;
      }
      s.speed = this.done ? 0 : Math.hypot(s.vx, s.vz);
      if (s.holdVisible && !roll && smooth) {
        s.x = px;
        s.z = pz;
        s.yaw = pyaw;
      }
    }
    if (s.holdVisible && !roll) s.vx = s.vz = s.speed = s.r = 0;
    const settle = smooth ? 1 - Math.exp(-dt * (this.viaServer ? 18 : 35)) : 1;
    const trim = (old, k) => (settle === 1 ? value(k, 1000) : mix(old, value(k, 1000), settle));
    s.steer = s.steerL = s.steerR = trim(s.steer, 7);
    if (!pending) s.beta = trim(s.beta, 8);
    s.roll = trim(s.roll, 9);
    s.pitch = trim(s.pitch, 10);
    s.v = -Math.sin(s.beta) * s.speed;
    s.wheel = value(11);
    s.spin = value(12);
    s.brake = value(13);
    s.hand = value(14);
    s.gear = b[15];
    s.rpm = value(19, 1);
    s.throttle = value(20);
    s.u = s.speed * Math.cos(s.beta) * (s.gear < 0 ? -1 : 1);
    if (!this.done) {
      s.frontSpin = wrap(s.frontSpin - (s.speed * dt) / 0.298);
      s.rearSpin = wrap(s.rearSpin - (s.wheel * dt) / 0.298);
    }
    this.last = now;
    return s;
  }
}
