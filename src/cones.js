import { SLALOM } from './plaza.js';
import { STEP } from './physics.js';
import { clamp, smooth, wrap } from './math.js';

// Physical dimensions at unit scale. Position is the centre of mass,
// above the rubber foot. The hollow plastic top is much lighter.
export const FOOT = 0.18,
  SOLE = 0.062,
  HEIGHT = 0.503,
  CENTRE = 0.137,
  TOP = 0.026;
const LIP = TOP + 0.006;
const REST = Math.PI / 2 + Math.atan((FOOT - LIP) / (HEIGHT - SOLE));
const GRAVITY = 9.81;
const SKIN = 0.011;
export function support(tilt, k) {
  const s = Math.abs(Math.sin(tilt)),
    c = Math.cos(tilt);
  return (
    SKIN + k * Math.max(FOOT * s + c * (c < 0 ? CENTRE - SOLE : CENTRE), LIP * s - c * (HEIGHT - CENTRE))
  );
}

// Keep the same numbering in WebGL, the overhead view and recorded runs.
// The course-specific cones follow the permanent edge markers.
export function edgeMarkers(t) {
  const list = [];
  const place = (s, x, scale) => {
    const p = t.at(s, x);
    // A gantry cone can coincide with a regular marker on a short loop.
    if (!list.some((q) => (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 0.35)) list.push({ x: p.x, z: p.z, scale });
  };
  const n = Math.ceil(t.length / 10);
  if (t.arena) {
    for (let i = 1; i < n; i += 4) place((i * t.length) / n, -0.68, 1.3);
    list.push(...SLALOM);
  } else {
    const finish = t.cup?.finish ?? t.school?.finish ?? 0;
    for (const side of [-1, 1]) {
      for (let i = 1; i < n; i += 4) {
        const s = (i * t.length) / n;
        if (s >= 6 && s <= t.length - 5) place(s, side * (t.half - 0.56), 1.22);
      }
      if (t.sprint) {
        // The staging lane and braking area are both drivable. Index the
        // extra cones after the timed route on each side for replay parity.
        for (const d of [4, 12, 24, 36]) {
          if (d < t.runIn) place(-d, side * (t.half - 0.46), 1.2);
          if (d < t.runOut) place(t.length + d, side * (t.half - 0.46), 1.2);
        }
      } else {
        for (let i = 0; i < 4; i++) place(finish + 4 + 4 * i, side * (t.half - 0.46), 1.2);
      }
    }
  }
  return list;
}
function reset(q) {
  q.x = q.homeX;
  q.z = q.homeZ;
  q.y = support(0, q.k);
  q.vx = q.vz = q.vy = q.tilt = q.yaw = q.turn = q.spin = 0;
  q.active = false;
  q.grounded = true;
  q.rest = null;
  q.cooldown = 0;
  q.ignore = null;
  q.held = false;
  q.near = -1;
  q.dirty = true;
  q.version = 0;
}

// Closest point on a rounded, oriented body. Use the velocity at the
// bumper or door, so a swinging tail can flick a marker sideways even
// when the centre of mass is travelling almost along the line.
function strike(q, c) {
  const dx = q.x - c.x,
    dz = q.z - c.z;
  const id = c.id ?? c;
  const same = q.ignore === id;
  if (Math.abs(dx) > 3.26 || Math.abs(dz) > 3.26) {
    if (same) q.ignore = null;
    return false;
  }
  if ((same ? !q.held : q.cooldown > 0) || c.stale || c.parked || q.y > 1.3) return false;
  const s = Math.sin(c.yaw),
    co = Math.cos(c.yaw);
  const half = (c.spec?.bodyLength ?? 4.14) * 0.5;
  const x = dx * co + dz * s,
    z = dx * s - dz * co + (c.spec?.bodyOffset || 0);
  const edge = 0.14,
    w = 0.845 - edge,
    l = half - edge;
  let side = x - clamp(x, -w, w),
    nose = z - clamp(z, -l, l);
  let d2 = side * side + nose * nose;
  const radius = edge + q.k * (0.16 + 0.053 * Math.abs(Math.sin(q.tilt)));
  if (same && d2 > (radius + 0.045) ** 2) q.ignore = null;
  if (d2 > (radius + 0.42) ** 2) return false;
  const u = c.vx - (c.r || 0) * dz - q.vx,
    v = c.vz + (c.r || 0) * dx - q.vz;
  // At walking pace the rubber foot stays ahead of the bumper. Resolve
  // only the closing velocity, without relaunching it every few ticks.
  if (same && d2 > 1e-8 && d2 < radius * radius && q.grounded && Math.abs(q.tilt) < 0.9) {
    const d = Math.sqrt(d2);
    const nx = (side * co + nose * s) / d,
      nz = (side * s - nose * co) / d;
    const closing = u * nx + v * nz;
    if (closing < 2.8) {
      if (closing > 0) {
        q.vx += closing * nx;
        q.vz += closing * nz;
        q.x += (radius - d) * nx;
        q.z += (radius - d) * nz;
        q.active = true;
      }
      return false;
    }
  }
  const speed = Math.hypot(u, v);
  if (!(speed > 0.22)) return false;
  // Find the first contact along the last physics step. The nearest
  // normal at the end of a fast step would miss a glancing corner.
  const du = (u * co + v * s) * STEP,
    dv = (u * s - v * co) * STEP;
  const oldX = x + du,
    oldZ = z + dv;
  const oldSide = oldX - clamp(oldX, -w, w),
    oldNose = oldZ - clamp(oldZ, -l, l);
  const r2 = radius * radius;
  if (oldSide * oldSide + oldNose * oldNose > r2) {
    let lo = 0,
      hi = 1;
    if (d2 >= r2) {
      lo = clamp(-(side * du + nose * dv) / (du * du + dv * dv));
      const a = x + lo * du,
        b = z + lo * dv;
      if ((a - clamp(a, -w, w)) ** 2 + (b - clamp(b, -l, l)) ** 2 >= r2) return false;
    }
    for (let j = 0; j < 6; j++) {
      const f = (lo + hi) * 0.5,
        A = x + f * du,
        B = z + f * dv;
      if ((A - clamp(A, -w, w)) ** 2 + (B - clamp(B, -l, l)) ** 2 < r2) lo = f;
      else hi = f;
    }
    const a = x + hi * du,
      b = z + hi * dv;
    side = a - clamp(a, -w, w);
    nose = b - clamp(b, -l, l);
    d2 = side * side + nose * nose;
  } else if (d2 >= r2) return false;
  // A first remote sample can already overlap a marker. Use the local
  // travel direction only if the centre is inside the solid box.
  const inv = d2 > 1e-8 ? 1 / Math.sqrt(d2) : 0;
  const nx = inv ? (side * co + nose * s) * inv : u / speed;
  const nz = inv ? (side * s - nose * co) * inv : v / speed;
  const normal = u * nx + v * nz;
  if (normal < 0.11) return false;
  const tangent = v * nx - u * nz;
  // Lower transfer on a brush. Friction limits tangential impulse.
  const push = Math.min(21, normal * 1.04);
  const sweep = clamp(0.36 * tangent, -0.58 * push, 0.58 * push);
  const deflect = clamp(x / 0.86, -1, 1) * clamp(z / l, -1, 1);
  const slide = sweep + deflect * 0.18 * push;
  const impact = push + 0.28 * Math.abs(slide);
  q.vx += nx * push - nz * slide;
  q.vz += nz * push + nx * slide;
  const limit = 22 / Math.max(22, Math.hypot(q.vx, q.vz));
  q.vx *= limit;
  q.vz *= limit;
  q.vy = Math.max(q.vy, clamp((impact - 0.85) * 0.24, 0, 4.9));
  q.yaw = Math.atan2(q.vx, -q.vz);
  q.turn = clamp(impact * 1.44 + Math.abs(q.turn) * 0.2, 0, 26) / Math.sqrt(q.k);
  q.spin = clamp(tangent * 0.53 + deflect * push * 0.42, -12, 12);
  q.grounded = q.vy <= 0;
  q.rest = null;
  q.active = true;
  q.ignore = id;
  q.held = impact < 3.1;
  q.cooldown = 0.103;
  return true;
}

// A knocked marker can catch another one in a tightly packed row.
// Equal plastic masses, inelastic normal impulse. No energy is passed
// back into the much heavier car or the scoring simulation.
function bump(a, b) {
  if (a.y > 0.65 || b.y > 0.65 || Math.abs(a.y - b.y) > 0.33) return;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const sum = 0.17 * (a.k + b.k);
  const d2 = dx * dx + dz * dz;
  if (d2 > sum * sum || d2 < 0.00001) return;
  const d = Math.sqrt(d2),
    nx = dx / d,
    nz = dz / d;
  const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (closing <= 0.2) return;
  const impulse = 0.61 * closing;
  a.vx -= impulse * nx;
  a.vz -= impulse * nz;
  b.vx += impulse * nx;
  b.vz += impulse * nz;
  if (!b.active || b.grounded) {
    b.active = true;
    b.yaw = Math.atan2(b.vx, -b.vz);
    b.turn = clamp(impulse * 1.94, 0, 20);
    b.spin = clamp((a.vz * nx - a.vx * nz) * 0.27, -6, 6);
    b.vy = clamp((impulse - 1) * 0.19, 0, 2.4);
    b.grounded = !b.vy;
    b.rest = null;
  }
}
function packSnow(q, t) {
  const n = t.nearest(q.x, q.z, q.near);
  q.near = n.index;
  const depth = Math.abs(n.offset) - t.half + 0.14;
  if (depth <= 0) return;
  const side = Math.sign(n.offset);
  const nx = n.rx * side,
    nz = n.rz * side;
  q.x -= nx * depth;
  q.z -= nz * depth;
  const outward = Math.max(0, q.vx * nx + q.vz * nz);
  q.vx = (q.vx - 1.1 * outward * nx) * 0.39;
  q.vz = (q.vz - 1.1 * outward * nz) * 0.39;
  q.vy *= 0.48;
  q.spin *= 0.51;
  q.turn *= 0.66;
}

function move(q, tick, track) {
  const h = STEP;
  q.cooldown = Math.max(0, q.cooldown - h);
  q.x += q.vx * h;
  q.z += q.vz * h;
  q.yaw += q.spin * h;
  if (!q.grounded) {
    q.y += q.vy * h - 0.5 * GRAVITY * h * h;
    q.vy -= GRAVITY * h;
    q.tilt += q.turn * h;
    q.turn *= 1 - 0.27 * h;
    q.spin *= 1 - 0.48 * h;
    const floor = support(q.tilt, q.k);
    if (q.y <= floor && q.vy < 0) {
      q.y = floor;
      const rebound = -q.vy * 0.31;
      q.vy = rebound > 0.56 ? rebound : 0;
      q.grounded = !q.vy;
      q.turn *= 0.66;
      q.spin *= 0.76;
      q.vx *= 0.83;
      q.vz *= 0.83;
    } else q.y = Math.max(q.y, floor);
  }
  if (q.grounded) {
    // Find a low-energy support face. A light nudge can leave it on
    // the foot. A tipped cone rests on the rubber edge and the rim.
    if (q.rest === null) {
      let a = wrap(q.tilt + q.turn * 0.093);
      const side = Math.sign(a) || 1;
      q.rest = Math.abs(a) < 0.89 && Math.abs(q.turn) < 7 ? 0 : side * REST;
      q.tilt = q.rest + wrap(q.tilt - q.rest);
    }
    q.turn += ((q.rest - q.tilt) * 178 - q.turn * 15.3) * h;
    q.tilt += q.turn * h;
    q.y = support(q.tilt, q.k);
    q.spin *= 1 - 2.85 * h;
  }
  const v = Math.hypot(q.vx, q.vz);
  // Air drag, then sliding friction and ploughing of loose snow.
  const drag = q.grounded ? Math.max(0, 1 - h * (0.41 + 1.53 / Math.max(0.001, v))) : 1 - 0.16 * h;
  q.vx *= drag;
  q.vz *= drag;
  if (track && tick % 3 === 0) packSnow(q, track);
  if (
    q.grounded &&
    v < 0.036 &&
    Math.abs(q.spin) < 0.062 &&
    Math.abs(q.turn) < 0.08 &&
    Math.abs(q.tilt - q.rest) < 0.012
  ) {
    q.active = false;
    q.vx = q.vz = q.vy = q.spin = q.turn = q.cooldown = 0;
    q.tilt = q.rest;
    q.y = support(q.tilt, q.k);
  }
  q.dirty = true;
  q.version = tick;
}

export class ConeField {
  constructor(markers, track) {
    this.track = track;
    this.items = markers.map(({ x, z, scale }, id) => ({ homeX: x, homeZ: z, k: scale || 1.66, id }));
    this.reset();
  }
  reset() {
    this.tick = this.hits = this.version = 0;
    this.resetView = true;
    this.busy = false;
    for (const q of this.items) reset(q);
  }
  // Fixed 120 Hz step, before rendering or recording. At the maximum
  // driving speed the bumper advances less than the contact width.
  step(driver, others) {
    this.tick++;
    this.busy = false;
    for (const q of this.items) {
      if (strike(q, driver)) this.hits++;
      else
        for (let j = 0; j < others.length; j++)
          if (strike(q, others[j])) {
            this.hits++;
            break;
          }
      if (!q.active) continue;
      if (Math.abs(q.vx) + Math.abs(q.vz) > 0.28)
        for (const other of this.items)
          if (other !== q && Math.abs(q.x - other.x) < 1.1 && Math.abs(q.z - other.z) < 1.1) bump(q, other);
      move(q, this.tick, this.track);
      this.version = this.tick;
      if (q.active) this.busy = true;
    }
  }
}
