import { clamp, smooth } from './math.js';

// A "drifting" car can still be catching a slide. Record the physics and
// tandem time independently of whether that slide is worth points yet.
export class DriftScore {
  constructor() {
    this.orbit = 0;
    this.travel = 0;
    this.handTime = 0;
    this.clear();
  }
  clear() {
    this.side = 0;
    this.held = 0;
    this.deep = 0;
    this.linked = 0;
    this.catchTime = 0;
    this.lastAdvance = -1;
  }
  step(run, advance, dt) {
    const { car, track, angle, near } = run;
    const side = Math.sign(car.beta);
    // On the lake there is no lap progress to protect against donuts.
    // Charge for a fresh arc, not endless circles on the same steering lock.
    // This counter survives banking, brief lifts and taps of the handbrake.
    if (track.arena) {
      this.orbit = clamp(this.orbit + car.r * dt, -6.8, 6.8);
      this.travel = Math.abs(car.r) < 0.16 && car.u > 3 ? this.travel + advance : 0;
      if (this.travel > 26) this.orbit = 0;
    }
    const turn = track.arena ? 1 - smooth(4.5, 6.8, Math.abs(this.orbit)) : 1;
    this.handTime = car.hand > 0.25 ? this.handTime + dt : Math.max(0, this.handTime - dt * 2);
    // Outside a bend, a segment projection can stay pinned to a vertex
    // for a few physics ticks. Preserve existing slip through that gap.
    // Award no distance, time, clip or points until progress actually resumes.
    // Loop wrap can turn a zero delta into a few ulps (e.g. 5.7e-14 m
    // on Snake). Use the same minimum progress as Run.drifting.
    if (advance > 0.001) this.lastAdvance = run.time;
    else if (this.held > 0 && run.time - this.lastAdvance < 0.1 &&
      Math.abs(near.s - Math.round(near.s / track.ds) * track.ds) < 1e-6 &&
      !track.arena && !track.cup && !track.school && !run.onEdge &&
      run.distance >= run.bestProgress - 1e-6 && run.time - run.hardTouch > 0.45 &&
      this.handTime < 0.5 && car.u > 0 && car.gear >= 0 && side === this.side &&
      angle >= 12 && angle < 70 && car.speed * 3.6 >= 22 &&
      car.vx * near.rz - car.vz * near.rx > 1.8) return;
    const valid =
      run.drifting &&
      angle >= 12 &&
      // Full lock can continue a genuine slide. Starting from a parked
      // sideways spin still requires a proper entry before it pays.
      (angle < 70 || (angle < 90 && (this.held > 0 || run.chain > 0))) &&
      car.u > 0 &&
      car.gear >= 0 &&
      advance > 0 &&
      car.speed * 3.6 >= 22 &&
      run.time - run.hardTouch > 0.45 &&
      turn > 0 &&
      this.handTime < 1.2;
    this.catchTime = run.catching && !valid ? this.catchTime + dt : 0;
    if (!valid) {
      this.held = this.deep = 0;
      // With the rear briefly leading, preserve the combo but award no
      // metres, clips, tandem bonuses or transitions until the catch.
      if (run.catching && this.catchTime < 3 && turn > 0 && this.handTime < 1.2 && run.time - run.hardTouch > 0.45) {
        run.idle = 0;
        return;
      }
      if (run.chain > 0 || run.pending > 0) {
        run.idle += dt;
        if (run.idle >= 1.05) run.bank();
      }
      return;
    }
    if (this.side !== side) {
      this.held = this.deep = 0;
      this.side = side;
    }
    this.held += dt;
    if (angle >= 21 && angle < 59) this.deep += dt;
    if (this.held < 0.22) return;
    // Pay once for a committed transition, after the second arc is caught.
    // Oscillating around zero or grazing the threshold cannot claim it.
    if (this.deep >= 0.46 && run.direction !== side) {
      if (run.direction) {
        run.transitions++;
        this.linked++;
        run.pending += 55 * run.combo;
        if (track.arena) this.orbit = side * Math.min(1, Math.abs(car.r) * 0.46);
      }
      run.direction = side;
    }
    run.idle = 0;
    run.chain += dt;
    run.combo = 1 + 0.2 * (Math.min(3, Math.floor(run.chain / 3.5)) + Math.min(2, this.linked));
    const attitude = (0.38 + 0.62 * smooth(12, 40, angle)) * (1 - 0.58 * smooth(54, 89, angle));
    const pace = 0.42 + 0.58 * smooth(6, 16, car.speed);
    const flow = (1 - smooth(0.5, 1.2, this.handTime)) * turn;
    const earned = advance * 6.15 * attitude * pace * flow * run.combo;
    run.pending += earned * run.pairBoost;
    if (this.deep < 0.26 || this.handTime > 0.5) return;
    for (const clip of track.clips) {
      if (side === clip.side || Math.abs(near.s - clip.s) >= 6 || run.clips.has(clip)) continue;
      const yaw = car.yaw - near.yaw;
      const rear = near.offset - (car.spec.bodyLength * 0.5 + car.spec.bodyOffset) * Math.sin(yaw);
      const edge = rear * clip.side + 0.81 * Math.abs(Math.cos(yaw));
      if (edge < track.half - 2.3 || edge > track.half + 0.12) continue;
      run.clips.add(clip);
      run.clipCount++;
      run.pending += 175;
    }
  }
}
