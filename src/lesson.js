import { Run } from './session.js';
import { STEP } from './physics.js';
import { DEG } from './math.js';

// Start mid-lap on a wide S-bend. Every movement comes from the player's
// inputs and the usual driving assists. The lesson only measures the run.
export class Lesson extends Run {
  constructor(track, config, assist = 2) {
    super(track, config, 0, 'practice');
    this.distance = this.bestProgress = 629;
    this.check = Math.floor(this.distance / track.spacing);
    this.car.reset(track.at(this.distance), 12.5);
    this.car.gear = 2;
    this.near = track.nearest(this.car.x, this.car.z);
    this.assist = assist;
    this.holding = this.longest = this.demand = this.meanGas = 0;
    this.entry = 0;
    this.exit = 0;
    this.releasedAt = 0;
    this.crossedAt = 0;
    this.countered = false;
    this.lifted = false;
    this.success = false;
  }
  get gasLesson() {
    return this.assist === 0;
  }
  get modeLabel() {
    return ['Сам', 'Спорт', 'Помощь'][this.assist];
  }
  get cue() {
    if (!this.started) return 'ready';
    if (this.success) return 'caught';
    if (this.gasLesson) {
      if (this.releasedAt && this.time - this.releasedAt > 0.25) return 'swing';
      return this.entry >= 6 ? 'release' : 'build';
    }
    if (this.releasedAt) return 'swing';
    return this.entry >= 26 ? 'release' : 'build';
  }
  measureGas(input, angle, dt) {
    // Gauge only the unassisted right-hand arc after the driver has
    // relaxed or reversed the steering. Never substitute a target pedal.
    if (!this.releasedAt && this.entry >= 6 && input.steer < 0.2) this.releasedAt = this.time;
    if (this.releasedAt && angle >= 15 && angle <= 45 && this.car.u > 4 && !this.onEdge) {
      this.holding += dt;
      this.demand += dt * (input.gas || 0);
      if (this.holding > this.longest) {
        this.longest = this.holding;
        this.meanGas = this.demand / this.longest;
      }
      if (!this.success && this.holding >= 0.8 - 1e-8) {
        this.success = true;
        this.crossedAt = this.time;
      }
    } else {
      this.demand = this.holding = 0;
    }
    this.done =
      this.onEdge || this.crashed || this.time >= 5 || (this.success && this.time - this.crossedAt >= 0.6);
  }
  step(input, assist = this.assist, _rivals, dt = STEP) {
    if (this.done) return;
    this.assist = assist;
    if (!this.started && !(input.gas >= 0.5 && input.steer > 0.6)) return;
    super.step(input, assist, [], dt);
    const angle = this.car.beta / DEG;
    this.entry = Math.max(this.entry, angle);
    if (this.gasLesson) return this.measureGas(input, angle, dt);
    if (this.entry >= 22 && input.steer < 0.2 && !this.releasedAt) this.releasedAt = this.time;
    if (this.releasedAt) {
      if (input.steer < -0.24) this.countered = true;
      if (!input.gas) this.lifted = true;
      this.exit = Math.max(this.exit, -angle);
      if (this.exit >= 10 && !this.crossedAt) this.crossedAt = this.time;
      this.success = this.exit >= 10 && !this.onEdge;
    }
    this.done = this.onEdge || this.time >= 5 || (this.crossedAt > 0 && this.time - this.crossedAt >= 0.79);
  }
}
