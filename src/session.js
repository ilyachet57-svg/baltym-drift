import { DEG, clamp, mix, smooth, wrap } from './math.js';
import { pacePartner, leadLap, bodyGap, moderate } from './tandem.js';
import { PARTNERS, partnerId } from './partners.js';
import { collide, recoverySpot } from './contact.js';
import { cornerPressure } from './assist.js';
import { lapLimit } from './rules.js';
import { pressPost } from './plaza.js';
import { DriftScore } from './drift-score.js';
import { Car, STEP } from './physics.js';

export class Run {
  constructor(track, config = {}, slot = 0, mode = 'solo', lead = false, laps = 1) {
    this.track = track;
    this.mode = mode;
    this.car = new Car(config);
    this.slot = slot;
    this.lead = mode === 'pair' && lead;
    const s = -11 + (mode === 'pair' && !this.lead ? -6 : mode === 'online' ? -5 * Math.floor(slot / 2) : 0);
    const x = mode === 'online' ? (slot % 2 ? 1.75 : -1.75) : 0;
    this.car.reset(track.arena ? track.spawn(slot) : track.at(s, x));
    if (track.arena) this.car.parked = true;
    this.near = track.nearest(this.car.x, this.car.z);
    this.distance = track.arena ? 0 : s;
    this.bestProgress = 0;
    this.check = 0;
    this.lapLimit = track.arena ? 0 : track.sprint ? 1 : lapLimit(laps);
    this.completed = 0;
    this.lastLap = null;
    this.lapStart = 0;
    this.lapBase = 0;
    this.bestLapTime = Infinity;
    this.bestLapScore = 0;
    this.earned = 0;
    this.stopEarly = false;
    this.clipCount = 0;
    this.score = 0;
    this.pending = 0;
    this.combo = 1;
    this.idle = 0;
    this.chain = 0;
    this.angle = 0;
    this.maxAngle = 0;
    this.topSpeed = 0;
    this.driftTime = 0;
    this.metres = 0;
    this.pairTime = 0;
    this.pairBoost = 1;
    this.closeTime = 0;
    this.closeBest = 0;
    this.closeGrace = 0;
    this.pairGap = Infinity;
    this.following = null;
    this.bestBoost = 1;
    this.contact = null;
    this.lastTouch = -10;
    this.hardTouch = -10;
    this.touches = 0;
    this.bestChain = 0;
    this.transitions = 0;
    this.direction = 0;
    this.onEdge = false;
    this.wrong = false;
    this.pair = 0;
    this.partner = null;
    this.clips = new Set();
    this.flow = new DriftScore();
    this.done = false;
    this.started = false;
    this.time = 0;
    this.drivingTime = 0;
    this.resetCount = 0;
    this.bendTick = 0;
    this.bendLimit = Infinity;
    this.crashed = false;
    this.spinout = this.catching = false;
    this.backwards = 0;
    this.lastCrash = -10;
  }
  get fraction() {
    if (this.track.arena) return 0;
    if (this.done && !this.stopEarly) return 1;
    return clamp(this.bestProgress / this.track.length - this.completed);
  }
  get total() {
    return Math.floor(this.score + this.pending);
  }
  get stars() {
    const score = this.stopEarly
      ? this.bestLapScore
      : this.completed
        ? Math.max(this.bestLapScore, this.total - this.lapBase)
        : this.total;
    return this.track.goals.filter((g) => score >= g).length;
  }
  get reward() {
    if (this.track.arena) return Math.floor(this.score / 10);
    const partial = Math.floor((this.score - this.lapBase) / 10);
    return (
      this.earned + partial + (this.done && !this.completed && !this.stopEarly ? 350 + this.stars * 100 : 0)
    );
  }
  bank(keep = 1) {
    this.flow.clear();
    const add = Math.floor(this.pending * keep);
    this.score += add;
    this.bestChain = Math.max(this.bestChain, add);
    this.pending = 0;
    this.combo = 1;
    this.chain = 0;
    this.direction = 0;
    this.idle = 0;
  }
  recover(rivals = []) {
    if (!this.started || this.done) return;
    this.bank(this.track.arena ? 1 : 0.5);
    this.resetCount++;
    this.closeTime = this.closeGrace = 0;
    this.following = null;
    this.spinout = this.catching = false;
    this.backwards = 0;
    if (this.track.arena) {
      this.car.reset(this.track.parkingSpot(this.slot, this.car.spec, rivals));
      this.car.parked = true;
      this.near = this.track.nearest(this.car.x, this.car.z);
      this.crashed = this.drifting = this.onEdge = false;
      this.angle = 0;
      this.partner = null;
      this.pairBoost = 1;
      this.pairGap = Infinity;
      this.pair = 0;
      return;
    }
    const { spot, s } = recoverySpot(this.track, Math.max(0, this.bestProgress - 3), this.car.spec, rivals);
    this.distance = s;
    this.bendTick = 0;
    this.car.reset(spot, 3);
    this.near = this.track.nearest(this.car.x, this.car.z);
    this.wrong = false;
    this.crashed = false;
    this.time += 2;
  }
  // Only synchronized forward drift earns the proximity bonus. A short
  // gap for a transition pauses the clock without awarding free points.
  updateTandem(rivals, dt) {
    const c = this.car;
    const blocked = this.time - this.hardTouch < 0.65 || this.crashed;
    this.pair = 0;
    this.partner = null;
    this.pairGap = Infinity;
    this.pairBoost = 1;
    if (this.drifting && !blocked)
      for (const o of rivals) {
        if (
          o.finished ||
          o.stale ||
          o.speed <= 4 ||
          o.gear < 0 ||
          o.u <= 0 ||
          Math.abs(o.beta) < 7 * DEG ||
          Math.abs(o.beta) > 90 * DEG ||
          o.beta * c.beta <= 0
        )
          continue;
        const dist = Math.hypot(c.x - o.x, c.z - o.z);
        if (dist >= 16 || Math.abs(wrap(o.yaw - c.yaw)) > 0.63) continue;
        const gap = bodyGap(c, o);
        if (gap < this.pairGap) {
          this.pairGap = gap;
          this.pair = Math.max(1 - smooth(4, 16, dist), 1 - smooth(2, 4, gap));
          this.partner = o;
        }
      }
    if (this.pairGap <= 1.75) {
      if (this.following !== this.partner) this.closeTime = 0;
      this.following = this.partner;
      this.closeGrace = 1.1;
      this.closeTime += dt;
      this.closeBest = Math.max(this.closeTime, this.closeBest);
    } else {
      this.closeGrace -= dt;
      if (blocked || this.closeGrace <= 0) {
        this.closeTime = this.closeGrace = 0;
        this.following = null;
      }
    }
    if (!this.partner) return;
    this.pairTime += dt;
    const close = 1 - smooth(0.75, 2.35, this.pairGap);
    const length = this.partner === this.following ? clamp(this.closeTime / 4) : 0;
    this.pairBoost = 1 + this.pair + close * (2 + 4 * length);
    this.bestBoost = Math.max(this.bestBoost, this.pairBoost);
  }
  step(input, assist = 2, rivals = [], dt = STEP) {
    if (this.done) return;
    if (!this.started && (input.gas > 0 || input.brake > 0)) this.started = true;
    if (!this.started) return;
    const c = this.car,
      t = this.track;
    this.time += dt;
    if (t.arena) {
      if (input.gas > 0.02 || input.brake > 0.02 || c.speed > 0.21 || Math.abs(c.r) > 0.13) c.parked = false;
      else if (c.speed < 0.15 && Math.abs(c.r) < 0.08) c.parked = true;
    }
    if (assist !== 2) c.paceBrake = 0;
    const actual =
      assist === 2
        ? moderate(
            c,
            input,
            this.lead ? [] : rivals,
            dt,
            this.mode === 'online',
            t.arena ? 0 : cornerPressure(this, input)
          )
        : input;
    if(actual!==input && c.assistPercent!=null && c.assistPercent<100){
      const k=clamp((c.assistPercent-50)/50);
      actual.gas=mix(input.gas||0,actual.gas,k);
      actual.brake=mix(input.brake||0,actual.brake,k);
    }
    c.step(actual, dt, assist);
    if (t.arena && !c.parked) this.drivingTime += dt;
    this.metres += c.speed * dt;
    this.contact = null;
    // If another contact pushes us back into the previous neighbour,
    // settle the whole group before moving the camera or awarding points.
    const passes = c.parked ? 0 : rivals.length > 1 ? 5 : 1;
    for (let i = 0; i < passes; i++) {
      let hit = false;
      for (const other of rivals) {
        const bump = collide(c, other, this.mode === 'online' || (t.arena && other.parked));
        if (!bump) continue;
        hit = true;
        if (this.time - this.lastTouch > 0.36) this.touches++;
        this.lastTouch = this.time;
        if (!this.contact || bump.closing > this.contact.closing) this.contact = bump;
        if (bump.closing > 3.4 || bump.depth > 0.42) this.hardTouch = this.time;
      }
      if (!hit) break;
    }
    const n = t.nearest(c.x, c.z, this.near.index);
    let endHit = 0;
    // An open grid has a real back wall. Project along the road normal's
    // perpendicular, even if the nearest point is clamped to the first metre.
    if (t.sprint && n.s < -t.runIn + 5) {
      const start = t.at(0);
      const rx = Math.sin(start.yaw), rz = -Math.cos(start.yaw);
      const offset = (c.x - start.x) * rx + (c.z - start.z) * rz;
      endHit = c.bank({ rx, rz, offset }, t.runIn, dt);
    }
    const hit = Math.max(c.bank(n, t.half, dt), t.arena ? pressPost(c) : endHit),
      delta = t.arena ? c.speed * dt : t.delta(n.s, this.near.s);
    this.near = n;
    if (t.sprint) {
      // Use the open distance directly. A projection jump onto a nearby
      // hairpin cannot advance any checkpoint, even after the next tick.
      const stepLimit = this.contact ? c.spec.bodyLength + 1 : 1.3;
      if (Math.abs(n.s - this.distance) < stepLimit) this.distance = n.s;
    } else if (Math.abs(delta) < 1.3) this.distance += delta;
    const previous = this.bestProgress;
    this.bestProgress = Math.max(previous, this.distance);
    const forward = t.arena ? c.u : c.vx * n.rz - c.vz * n.rx;
    this.wrong = !t.arena && forward < -2.5;
    this.onEdge = hit > 0;
    const judged = this.mode === 'cup' || this.mode === 'practice';
    // beta folds back towards zero past 90°. Use the full body angle to
    // distinguish a moving backwards entry from a completed spin.
    this.angle = Math.abs(judged ? c.beta : c.bodySlip) / DEG;
    this.topSpeed = Math.max(this.topSpeed, c.speed);
    this.backwards = c.u < 0 && c.speed > 1 ? this.backwards + dt : 0;
    const spinout = this.spinout = judged ? this.angle > 80 || c.u < -1 :
      this.angle >= 125 || this.backwards > 2.65 || (c.gear < 0 && c.u < -1);
    if ((hit > 0.25 || spinout) && !this.crashed && this.time - this.lastCrash > 0.85) {
      this.bank(spinout ? 0 : 0.25);
      this.lastCrash = this.time;
    }
    this.crashed = hit > 0.25 || spinout;
    // Credit only new, forward progress. Reversing and donuts cannot farm a lap.
    const advance = clamp(this.bestProgress - previous, 0, c.speed * dt * 1.6);
    this.catching = !judged && this.angle >= 84 && !this.crashed && !this.onEdge &&
      advance > 0.001 && c.gear >= 0 && c.speed > 2 && (t.arena || forward > 0);
    this.drifting =
      this.angle > 8.5 &&
      this.angle < (judged ? 78 : 90) &&
      c.u > (judged ? 1.8 : 0) &&
      c.gear >= 0 &&
      c.speed > 4.6 &&
      advance > 0.001 &&
      !this.onEdge &&
      (forward > 1.8 || (!judged && t.arena));
    this.updateTandem(rivals, dt);
    if (this.drifting) {
      this.driftTime += dt;
      this.maxAngle = Math.max(this.maxAngle, this.angle);
    }
    this.judgeStep(advance, dt, hit, forward);
  }
  judgeStep(advance, dt, hit, forward) {
    const t = this.track;
    this.flow.step(this, advance, dt);
    if (
      !t.arena &&
      this.distance >= (t.sprint && this.check === t.gates - 1
        ? t.length
        : this.completed * t.length + (this.check + 1) * t.spacing - 0.03) &&
      this.check < t.gates &&
      forward > 0
    ) {
      this.check++;
      if (this.check === t.gates) this.completeLap();
    }
  }
  // Each lap pays for itself, even in an open session. Keep only a summary
  // and let distance continue to grow so the coach never has to respawn.
  completeLap() {
    this.bank();
    const score = this.score - this.lapBase,
      time = this.time - this.lapStart;
    const stars = this.track.goals.filter((g) => score >= g).length;
    const credits = Math.floor(score / 10) + (score > 0 ? 350 + 100 * stars : 0);
    this.completed++;
    this.lastLap = { score, time, stars, credits };
    this.bestLapTime = Math.min(this.bestLapTime, time);
    this.bestLapScore = Math.max(this.bestLapScore, score);
    this.lapBase = this.score;
    this.lapStart = this.time;
    this.earned += credits;
    if (this.track.sprint || (this.lapLimit && this.completed >= this.lapLimit)) this.done = true;
    else {
      this.check = 0;
      this.clips.clear();
    }
  }
  finishSession() {
    if (this.done) return;
    this.stopEarly = true;
    this.done = true;
    this.bank();
  }
}

// The coach uses only pedals and steering. Curvature ahead determines its braking
// point and the actual velocity vector feeds the steering loop during drift.
export class Coach {
  constructor(track, offset = 1.45, setup = {}, pursuing = false, level) {
    if (level !== undefined) this.tactics = PARTNERS[partnerId(level)];
    this.track = track;
    this.offset = offset;
    // Match the player's power and grip on pace runs. A stock car should
    // be able to follow a leader without either car needing a speed override.
    const setsTempo = this.tactics?.leadPace && !pursuing;
    this.tireStage = clamp(Math.round(setup.tires || 0), 0, 3);
    this.car = new Car({
      model: 1,
      tires: setsTempo ? setup.tires : setup.tires >= 2 ? 3 : 2,
      // A shorter lock keeps pursuit corrections from turning into a deep slide.
      rack: Math.round((setup.rack || 0) * (pursuing ? 0.33 : 0.55)),
      engine: setsTempo ? setup.engine : Math.max(1, setup.engine || 0),
      springs: setup.springs,
    });
    this.reset(-11);
  }
  reset(s, speed = 0) {
    this.car.reset(this.track.at(s, this.offset), speed);
    this.dist = s;
    this.near = this.track.nearest(this.car.x, this.car.z);
    this.steer = 0;
    this.gas = 0;
    this.brake = 0;
    this.hand = 0;
    this.counter = 0;
    this.stalled = 0;
    this.passed = false;
    this.passSide = 0;
    this.arcSide = 0;
  }
  plan(pace, cap = Infinity) {
    const c = this.car,
      t = this.track,
      n = this.near,
      s = n.s,
      v = c.speed;
    let speed = Math.min(19 * pace, cap);
    if (cap < 0.28 && v < 2) {
      this.steer = 0;
      this.gas = 0;
      this.brake = v > 0.49 ? 1 : 0;
      return;
    }
    for (let d = 0; d <= 72; d += 4) {
      const k = Math.abs(t.at(s + d).k);
      speed = Math.min(
        speed,
        Math.sqrt((4.5 * pace * pace) / Math.max(0.001, k) + Math.max(0, d - v * 0.45) * 7.5)
      );
    }
    this.desiredSpeed = speed;
    const look = clamp(v * 1.42, 10, 32),
      aim = t.at(s + look, this.offset);
    const dir = c.yaw - c.beta;
    const error = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - dir);
    const future = wrap(t.at(s + look * 0.75).yaw - n.yaw) / (0.75 * look);
    const k = (2 * Math.sin(error)) / look;
    this.steer = clamp(((k * 0.84 + future * 0.16) * Math.max(32, v * v)) / 4.65, -1, 1);
    const drift = clamp(Math.abs(this.steer) * 1.35);
    const bias = 0.17 + 0.83 * drift;
    this.gas = clamp(
      Math.max(
        0.99 * smooth(0.14, 0.51, drift) * (1 - smooth(1.8, 4.8, v - speed)),
        bias + (speed - v) * 0.71
      )
    );
    this.brake = clamp((v - speed + 0.2) * 0.31);
    this.gas *= 1 - smooth(0.2, 2.8, v - cap);
  }
  setsPace(run) {
    return run.mode === 'pair' && !run.lead && !!this.tactics?.leadPace;
  }
  tandem(run, dt = STEP) {
    const interval = this.tactics?.beat ?? 4;
    // The leader keeps driving its own line. Being passed or lapped
    // must not switch a pace setter into pursuit or warp it behind the player.
    if (this.setsPace(run)) {
      if (this.counter++ % interval === 0) {
        leadLap(this, run, dt * interval);
        this.catchSlide();
      }
      this.advance(dt);
      return;
    }
    const gap = this.dist - run.distance,
      speed = run.car.speed;
    if (gap < -55 || this.stalled > 2.2) {
      this.reset(run.distance - 16, Math.min(12, speed));
    }
    this.stalled = this.car.speed < 0.43 && speed > 6 && gap < 0 ? this.stalled + dt : 0;
    // If a player overtakes, take the following line rather than trying
    // to drive back through their rear bumper. Allow a clean re-pass.
    if (this.tactics && !run.lead) {
      if (gap < -3.2) {
        this.passed = true;
        this.arcSide = 0;
      } else if (gap > 2.8) this.passed = false;
    }
    if (this.counter++ % interval === 0) {
      pacePartner(this, run, dt * interval);
      if (this.tactics && run.mode === 'pair') this.catchSlide();
    }
    this.advance(dt, run.lead || this.passed ? moderate(this.car, this, [run.car], dt) : this);
  }
  // A side hit can rotate the chassis beyond the steering lock before
  // the path follower sees an error. Ease off both pedals and countersteer.
  catchSlide() {
    const c = this.car;
    const sign = Math.sign(c.beta);
    const slip = Math.abs(c.beta) / DEG;
    if (slip < 43 || c.speed < 3) return;
    const risk = smooth(46, 56, slip + Math.max(0, sign * c.r - 0.4) * 9);
    this.steer = mix(this.steer, -sign, risk);
    this.brake *= 1 - risk;
    this.gas *= 1 - risk;
    if (risk > 0.4) this.arcSide = 0;
  }
  step(pace = 1, dt = STEP, cap = Infinity) {
    if (this.counter++ % 6 === 0) this.plan(pace, cap);
    this.advance(dt);
  }
  advance(dt, input = this) {
    const remaining = this.track.length - this.near.s;
    if (this.track.sprint && (remaining <= 0 ||
        this.car.speed ** 2 > 10.8 * (remaining + this.track.runOut - 8))) {
      // Leave stopping room on the apron even for a fast independent
      // leader. Release the brake below walking speed to avoid auto-reverse.
      this.gas = 0;
      this.brake = this.car.speed > 1.15 ? 1 : 0;
      this.hand = this.brake ? 0 : 1;
      this.steer = clamp(wrap(this.near.yaw - this.car.yaw) * 1.8, -1, 1);
      input = this;
    }
    this.car.step(input, dt, 2);
    const n = this.track.nearest(this.car.x, this.car.z, this.near.index);
    this.car.bank(n, this.track.half, dt);
    this.dist += this.track.delta(n.s, this.near.s);
    this.near = n;
  }
}
