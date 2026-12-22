import { clamp, mix, smooth, wrap } from './math.js';
import { STEP, Car } from './physics.js';
import { Coach, Run } from './session.js';
import { pacePartner, moderate } from './tandem.js';
import { cornerPressure } from './assist.js';
import { LineJudge, ChaseJudge } from './judging.js';
import { CUP_PILOTS, DEMOS, BUTTON_DEMOS, STOCK } from './cup-drivers.js';

const GAP = 6.9;
// All bots run the same stock 2105, including after the role swap. They
// differ in how tightly they close up and how early they read a transition.
const pursuit = [
  { kp: 0.033, kd: 2.4, pace: 0.67, aim: 10.3, share: 0.95, bias: 0.4, lag: 0.13, pull: 0.21, rel: 0.45 },
  { kp: 0.062, kd: 2.77, pace: 0.38, aim: 8.2, share: 0.97, bias: 0.25, lag: 0.032, pull: 0.18, rel: 0.43 },
  { kp: 0.05, kd: 2.7, pace: 0.31, aim: 6.8, share: 0.97, bias: 0.25, lag: 0.032, pull: 0.18, rel: 0.43 },
];

class Rival extends Coach {
  constructor(track, cup, setup) {
    super(track, 0, setup, cup.lead);
    this.skill = cup.rival;
    this.profile = CUP_PILOTS[this.skill];
    this.config = { ...STOCK, paint: this.profile.paint, number: this.profile.number };
    this.car = new Car(STOCK);
    if (!cup.lead) {
      this.inputs = this.profile.runs[track.id][cup.repeat ? 1 : 0];
    }
    this.reset(track.cup.spawn - (cup.lead ? GAP : 0));
    this.car.id = 'coach';
    this.car.noDamage = true;
    this.bendTick = 0;
    this.bendLimit = Infinity;
  }
  get distance() {
    return this.dist;
  }
  chase(run, dt) {
    pacePartner(this, run, dt);
    const p = run.car,
      c = this.car,
      o = pursuit[this.skill];
    const gap = run.distance - this.dist;
    const curve = run.near.k;
    // Compare travel directions in the local tangent frame of each car.
    // On an outside zone the normal coach's centreline target is too far
    // inside. Follow the swinging tail, preserving room for both bumpers.
    const delta = run.near.offset - this.near.offset;
    const heading = wrap(c.yaw - c.beta - this.near.yaw - (p.yaw - p.beta - run.near.yaw));
    const trail = gap * Math.sin(run.near.yaw - p.yaw + p.beta);
    const limit = run.track.half - 2.7;
    const line = clamp(run.near.offset + 0.6 * trail + clamp(p.beta * 1.35, -1, 1) * o.bias, -limit, limit);
    const steer = mix(p.turn, p.beta / 0.61, o.lag);
    const command = clamp(
      clamp(steer, -1, 1) + clamp((line - this.near.offset) * o.kp - heading * o.kd, -0.76, 0.76),
      -1,
      1
    );
    const aligned = smooth(2, 7, c.speed) * (1 - smooth(8, 19, gap)) * (1 - smooth(6, 15, Math.abs(delta)));
    this.steer = mix(this.steer, command, aligned * o.share);
    // Relative pace on the arc, with an independent throttle and brake.
    const rel = p.speed - c.speed - delta * curve * c.speed;
    const correction = clamp((gap - o.aim) * o.pull + rel * o.rel, -1, 1);
    this.gas = mix(this.gas, clamp(p.throttle + correction * 0.68), o.pace);
    this.brake = mix(this.brake, clamp(p.brake - correction * 0.54), o.pace);
  }
  drive(run, dt) {
    // No catch-up teleport or forced pose. The follower has to close
    // the door with real steering and both pedals like the regular coach.
    if (run.lead) {
      if (this.counter++ % 4 === 0) this.chase(run, 4 * dt);
      const input = moderate(this.car, this, [run.car], dt);
      this.car.step(input, dt, 2);
    } else {
      const input = this.inputs(this.dist - this.track.cup.spawn);
      const brake = cornerPressure(this, input);
      this.car.step(moderate(this.car, input, [], dt, false, brake), dt, 2);
    }
  }
  project(dt) {
    const n = this.track.nearest(this.car.x, this.car.z, this.near.index);
    const hit = this.car.bank(n, this.track.half, dt);
    this.dist += this.track.delta(n.s, this.near.s);
    this.near = n;
    return hit;
  }
}

export class CupRun extends Run {
  constructor(track, setup, cup) {
    const demo = cup.type === 'demo';
    super(track, demo ? STOCK : setup, 0, 'cup');
    this.cup = cup;
    this.demo = demo;
    this.plan = track.cup;
    this.foe = cup.type === 'battle' ? new Rival(track, cup, setup) : null;
    this.lead = !this.foe || cup.lead;
    const spawn = this.plan.spawn - (this.lead ? 0 : GAP);
    this.car.reset(track.at(spawn));
    this.car.noDamage = true;
    this.near = track.nearest(this.car.x, this.car.z);
    this.bestProgress = this.distance = spawn;
    this.lineJudge = new LineJudge(track);
    this.chaseJudge = this.foe ? new ChaseJudge(track) : null;
    this.judge = this.lead ? this.lineJudge : this.chaseJudge;
    this.otherJudge = !this.foe ? null : this.lead ? this.chaseJudge : this.lineJudge;
    this.opponents = this.foe ? [this.foe.car] : [];
  }
  get fraction() {
    return this.lineJudge.fraction;
  }
  get total() {
    return this.judge.score;
  }
  get reward() {
    return 0;
  }
  get stars() {
    return 0;
  }
  get approach() {
    return this.lead ? this.distance : this.foe.dist;
  }
  step(input = {}, assist = 2, rivals = this.opponents, dt = STEP) {
    if (this.done) return;
    if (this.demo) {
      input = (this.cup.buttons ? BUTTON_DEMOS : DEMOS)[this.track.id](this.distance - this.plan.spawn);
      this.demonstration = input;
      assist = 2;
    }
    if (!this.started && !(input.gas > 0)) return;
    if (this.foe) {
      const o = this.foe.car;
      this.relativeSpeed = Math.hypot(o.vx - this.car.vx, o.vz - this.car.vz);
      this.foe.drive(this, dt);
    }
    super.step(input, assist, this.opponents, dt);
  }
  judgeStep(advance, dt, hit) {
    const lead = this.lead ? this : this.foe;
    const chase = this.lead ? this.foe : this;
    const otherHit = this.foe?.project(dt);
    if (this.time > 90 || this.distance < this.plan.spawn - 13) return this.withdraw('Сход с конфига');
    if (this.foe) {
      // A bumper can sweep quickly across the door on a transition even
      // when the centres move together. Let a rub be settled by the tyres.
      if (
        this.contact &&
        (this.contact.closing > 7.5 || (this.contact.closing > 4.5 && this.relativeSpeed > 3.5))
      ) {
        if (lead.car.brake > 0.74 && lead.car.throttle < 0.24)
          this.lineJudge.fail('Блокировка преследователя');
        else this.chaseJudge.fail('Удар по лидеру');
      }
      this.chaseJudge.step(lead, chase, dt, this.lead ? otherHit : hit);
    }
    this.lineJudge.step(lead.car, lead.near, lead.distance, dt, this.lead ? hit : otherHit);
    this.done = this.lineJudge.done || !!this.chaseJudge?.zero;
    this.transitions = this.lineJudge.transitions;
    this.score = this.judge.score;
    if (this.foe) this.pairGap = this.chaseJudge.gap;
  }
  withdraw(reason = 'Сход') {
    if (this.done) return;
    this.judge.fail(reason);
    this.done = true;
    this.score = 0;
  }
  result() {
    const self = this.judge.report();
    const other = this.otherJudge?.report();
    let points;
    if (other) {
      // A single terminal fault concedes this heat. Keep the actual
      // telemetry subtotal separate so a walkover never looks like a PB.
      points = [
        self.zero ? 0 : other.zero ? 100 : self.score,
        other.zero ? 0 : self.zero ? 100 : other.score,
      ];
    }
    return { self, other, points };
  }
}
