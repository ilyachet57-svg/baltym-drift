import { DEG, clamp, smooth } from './math.js';
import { bodyGap } from './contact.js';
import { turnAt } from './cup-course.js';

const tenth = (n) => Math.round(n * 10) / 10;
const abs = Math.abs;

// Score the outer corners of the bumpers, not the GPS point at the centre
// of the car. A positive body offset puts the rear farther behind the CG.
export function bumper(car, near, s, zone) {
  const relative = car.yaw - near.yaw,
    sin = Math.sin(relative),
    cos = Math.cos(relative);
  const end = (zone.kind === 'IC' ? 1 : -1) * car.spec.bodyLength * 0.5 - car.spec.bodyOffset;
  const corner = zone.side * 0.81;
  const depth = near.offset + end * sin + corner * cos;
  const scale = clamp(1 - near.k * depth, 0.65, 1.35);
  return { s: s + (end * cos - corner * sin) / scale, depth: zone.side * depth };
}

export function clipQuality(zone, at, depth) {
  if (at < zone.start || at > zone.end) return 0;
  if (zone.kind === 'IC') {
    const dx = (depth - zone.edge + 0.3) * (depth > zone.edge ? 1.8 : 1);
    return 1 - smooth(0.65, 3.8, Math.hypot(dx, at - zone.centre));
  }
  return (
    smooth(zone.edge - 4.7, zone.edge - 0.8, depth) * (1 - smooth(zone.edge + 0.85, zone.edge + 1.65, depth))
  );
}

// Every metre counts at most once. Outside zones are integrated over their
// full length. An inside clip and Touch & Go each use one closest approach.
export class LineJudge {
  constructor(track) {
    this.plan = track.cup;
    this.fills = this.plan.zones.map(() => 0);
    this.cursors = this.plan.zones.map((z) => z.start);
    this.progress = this.plan.start;
    this.next = 0;
    this.lastAngle = 0;
    this.committed = 0;
    this.fluid = 0;
    this.angled = 0;
    this.lost = 0;
    this.opposite = 0;
    this.hand = 0;
    this.stopped = 0;
    this.off = 0;
    this.touching = false;
    this.hits = 0;
    this.placed = false;
    this.late = false;
    this.done = false;
    this.zero = '';
    this.transitions = 0;
    this.switched = false;
    this.turn = this.plan.first;
  }
  fail(reason) {
    if (this.done) return;
    this.done = true;
    this.zero = reason;
  }
  get active() {
    return this.plan.zones[this.next];
  }
  get fraction() {
    return clamp((this.progress - this.plan.start) / this.plan.length);
  }
  get line() {
    let n = 0;
    for (let i = 0; i < this.fills.length; i++) n += this.fills[i] * this.plan.zones[i].weight;
    return Math.max(0, (40 * n) / this.plan.weight - this.hits * 2);
  }
  get angle() {
    return 40 * clamp(this.angled / this.plan.judged);
  }
  get style() {
    const pace = this.committed / this.plan.judged;
    const flow = this.fluid / this.plan.judged;
    return clamp(10 * pace + 10 * flow - (this.late ? 3 : 0) - this.hits, 0, 20);
  }
  get score() {
    return this.zero ? 0 : tenth(tenth(this.line) + tenth(this.angle) + tenth(this.style));
  }
  report() {
    const parts = [this.line, this.angle, this.style].map(tenth);
    return {
      score: this.score,
      parts,
      zero: this.zero,
      hits: this.hits,
      late: this.late,
      transitions: this.transitions,
      fills: this.fills.map((v) => Math.round(100 * v)),
      progress: this.fraction,
    };
  }
  step(car, near, s, dt, hit = 0) {
    if (this.done) return;
    const plan = this.plan;
    const beta = car.beta / DEG,
      angle = abs(beta),
      speed = car.speed;
    const swing = abs(beta - this.lastAngle) / dt;
    this.lastAngle = beta;
    if (s < plan.start && this.progress === plan.start) return;
    this.stopped = speed < 1.6 ? this.stopped + dt : 0;
    if (car.u < -1 || (speed > 3 && angle > 79)) return this.fail('Разворот');
    if (this.stopped > 1.3) return this.fail('Остановка');
    if (this.progress - s > 4 || s - this.progress > Math.max(1.5, speed * dt * 2.7))
      return this.fail('Сход с конфига');
    if (hit > 0.22 && !this.touching) {
      this.hits++;
      this.touching = true;
    }
    if (hit <= 0.01) this.touching = false;
    this.off = hit > 0.6 ? this.off + dt : 0;
    if (this.off > 0.45 || hit > 1.43) return this.fail('Вылет в бруствер');
    this.hand = car.hand > 0.2 ? this.hand + dt : Math.max(0, this.hand - dt * 2);
    const ds = Math.min(plan.finish, s) - this.progress;
    if (ds <= 0) return;
    const at = this.progress + ds * 0.5;
    this.progress += ds;
    const side = turnAt(plan, at);
    const signed = beta * side;
    const valid = speed >= 6 && angle >= 9 && angle <= 70 && car.u > 2;
    if (!this.placed) {
      this.placed = valid && signed >= 9;
      if (s > plan.start + 5 && !this.placed) this.late = true;
      if (s > plan.start + 17 && !this.placed) return this.fail('Нет постановки');
    }
    if (!side) {
      this.switched = true;
      this.lost = this.opposite = 0;
    } else {
      this.turn = side;
      if (this.switched && signed >= 12) {
        this.transitions++;
        this.switched = false;
      }
      this.lost = (signed < 7.5 || speed < 4) && this.placed ? this.lost + ds : 0;
      this.opposite = signed < -10 ? this.opposite + ds : 0;
      if (this.lost > 17) return this.fail('Распрям');
      if (this.opposite > 10) return this.fail('Оппозит');
      if (valid && signed > 0) {
        const clean = 1 - smooth(0.2, 0.85, hit);
        const load = clamp((signed - 6) / (plan.angle - 6)) * (1 - smooth(49, 70, signed));
        const quality = clean * ds;
        this.angled += quality * load;
        this.committed +=
          quality * smooth(6, 15, speed) * (1 - smooth(0.46, 1.35, this.hand)) * (1 - 0.55 * car.brake);
        this.fluid += quality * (1 - smooth(20, 90, swing)) * (0.62 + 0.38 * load);
      }
    }
    const zone = this.active;
    if (zone && s > zone.start - 5) {
      const probe = bumper(car, near, s, zone);
      const measured = clamp(probe.s, zone.start, zone.end);
      const i = this.next;
      const length = Math.max(0, measured - this.cursors[i]);
      if (valid && beta * zone.turn > 0 && hit < 0.24) {
        const quality = clipQuality(zone, zone.kind === 'OZ' ? measured : probe.s, probe.depth);
        if (zone.kind === 'OZ')
          this.fills[i] = clamp(this.fills[i] + (quality * length) / (zone.end - zone.start));
        else this.fills[i] = Math.max(this.fills[i], quality);
      }
      this.cursors[i] = Math.max(this.cursors[i], measured);
      if (probe.s >= zone.end || s > zone.end + 4) this.next++;
    }
    if (s >= plan.finish) {
      if (!this.placed) this.fail('Нет постановки');
      else this.done = true;
    }
  }
}

// Judge on the leader's progress. A late or stationary chase car cannot
// score by catching up after the finish, or by cutting across the infield.
// Compare lines at the same section of the bend, attitudes at the same time.
export class ChaseJudge {
  constructor(track) {
    this.plan = track.cup;
    this.progress = this.plan.start;
    this.trail = new Float32Array(this.plan.length + 32);
    this.last = 0;
    this.parts = [0, 0, 0, 0];
    this.zero = '';
    this.done = false;
    this.away = 0;
    this.gap = Infinity;
    this.close = 0;
    this.streak = 0;
    this.best = 0;
    this.off = 0;
    this.passed = 0;
    this.hits = 0;
    this.touching = false;
  }
  fail(reason) {
    if (this.done) return;
    this.done = true;
    this.zero = reason;
  }
  get fraction() {
    return clamp((this.progress - this.plan.start) / this.plan.length);
  }
  get score() {
    return this.zero
      ? 0
      : tenth(tenth(this.parts[0]) + tenth(this.parts[1]) + tenth(this.parts[2]) + tenth(this.parts[3]));
  }
  report() {
    return {
      score: this.score,
      parts: this.parts.map(tenth),
      zero: this.zero,
      progress: this.fraction,
      hits: this.hits,
      close: tenth(this.close),
      best: tenth(this.best),
    };
  }
  step(lead, follow, dt, hit = 0) {
    if (this.done) return;
    const a = lead.car,
      b = follow.car;
    const plan = this.plan;
    const s = lead.distance;
    const deficit = s - follow.distance;
    const index = Math.min(this.trail.length - 1, Math.floor(s - plan.start) + 30);
    while (this.last <= index) this.trail[this.last++] = lead.near.offset;
    this.gap = bodyGap(a, b);
    this.passed = deficit < -1.5 ? this.passed + dt : 0;
    if (this.passed > 0.36) return this.fail('Обгон лидера');
    if (s < plan.start) return;
    if (b.u < -1 || (b.speed > 3 && abs(b.beta) > 79 * DEG)) return this.fail('Разворот');
    if (deficit > 36) return this.fail('Отстал от лидера');
    if (hit > 0.22 && !this.touching) {
      this.hits++;
      this.touching = true;
    }
    if (hit <= 0.01) this.touching = false;
    this.off = hit > 0.6 ? this.off + dt : 0;
    if (this.off > 0.45 || hit > 1.43) return this.fail('Вылет в бруствер');
    const ds = Math.min(plan.finish, s) - this.progress;
    if (ds <= 0) return;
    this.progress += ds;
    const drift = b.speed >= 5 && b.u > 1.6 && abs(b.beta) >= 8 * DEG && abs(b.beta) < 72 * DEG;
    const together = drift && a.beta * b.beta > 0 && abs(a.beta) > 7 * DEG;
    const close = together && this.gap < 1.8 && hit < 0.24;
    if (close) this.close += dt;
    this.streak = close ? this.streak + dt : 0;
    this.best = Math.max(this.best, this.streak);
    const switching = turnAt(plan, s) === 0;
    this.away = drift || switching || abs(a.beta) < 9 * DEG ? 0 : this.away + ds;
    if (this.away > 27) return this.fail('Распрям в погоне');
    if (together && !switching) {
      const row = clamp(Math.round(follow.distance - plan.start) + 30, 0, this.last - 1);
      const path = abs(this.trail[row] - follow.near.offset);
      const angle = abs(a.beta - b.beta) / DEG;
      const sync = (1 - smooth(0.13, 0.96, abs(a.r - b.r))) * (1 - smooth(1.7, 7.5, abs(a.speed - b.speed)));
      const sample = (ds / plan.judged) * (1 - smooth(0.12, 0.74, hit)) * (1 - smooth(8, 19, this.gap));
      this.parts[0] += 40 * sample * (1 - smooth(0.65, 7.8, this.gap));
      this.parts[1] += 30 * sample * sync;
      this.parts[2] += 20 * sample * (1 - smooth(0.9, 5, path));
      this.parts[3] += 10 * sample * (1 - smooth(4, 26, angle));
    }
    if (s >= plan.finish) {
      this.done = true;
      this.parts = this.parts.map((v, i) => Math.min(v, [40, 30, 20, 10][i]));
    }
  }
}
