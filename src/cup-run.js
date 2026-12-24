import { clamp, mix, smooth, wrap } from './math.js';
import { STEP, Car } from './physics.js';
import { Coach, Run } from './session.js';
import { moderate } from './tandem.js';
import { cornerPressure } from './assist.js';
import { LineJudge, ChaseJudge } from './judging.js';
import { CUP_PILOTS, DEMOS, BUTTON_DEMOS, STOCK } from './cup-drivers.js';

const GAP = 6.9;
// All bots run the same stock 2105, including after the role swap. They
// differ in how tightly they close up and how early they read a transition.
const pursuit = [
  { aim: 6.95, preview: 0.74 },
  { aim: 5.9, preview: 0.77 },
  { aim: 5.05, preview: 0.81 },
];

class Rival extends Coach {
  constructor(track, cup, setup) {
    super(track, 0, setup, cup.lead);
    this.motion = cup.lead ? Array.from({ length: 60 }, () => ({})) : null;
    this.samples = 0;
    this.lastRate = 0;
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
    const p = run.car, c = this.car, n = this.near;
    const { aim, preview } = pursuit[this.skill];
    const gap = run.distance - this.dist;
    // At 30 Hz keep two seconds of motion, independent of the leader's
    // controls, setup or assists. Sample the line at our own station, but
    // read yaw farther ahead so we can start a transition before arriving.
    const tape = this.motion, head = this.samples++;
    const current = tape[head % tape.length];
    current.s = run.distance;
    current.offset = run.near.offset;
    current.travel = p.yaw - p.beta;
    current.beta = p.beta;
    current.rate = p.r;
    current.accel = clamp((p.r - this.lastRate) / dt, -12, 12);
    this.lastRate = p.r;
    const target = this.dist + preview * gap;
    let arc = current, line = current;
    for (let i = 1; i < tape.length && i <= head; i++) {
      const sample = tape[(head - i) % tape.length];
      if (Math.abs(sample.s - target) < Math.abs(arc.s - target)) arc = sample;
      if (Math.abs(sample.s - this.dist) < Math.abs(line.s - this.dist)) line = sample;
      if (sample.s <= this.dist) break;
    }
    // The rack takes time to settle. Predict the next slip from the
    // observed rotation, then trim the line with the velocity vector.
    const cue = clamp((arc.beta + 0.26 * arc.rate + 0.07 * arc.accel) / 0.72, -1, 1);
    const travel = c.yaw - c.beta;
    const bend = wrap(current.travel - run.near.yaw + n.yaw - line.travel);
    const heading = wrap(travel - line.travel - 0.15 * bend);
    const limit = this.track.half - 2.2;
    const lateral = clamp(line.offset, -limit, limit) - n.offset;
    const correction = clamp(0.095 * lateral - 7.3 * heading, -0.55, 0.55);
    // Anticipate the snow bank before the swinging bumper reaches it.
    const edge = n.offset + 0.9 * c.speed * Math.sin(travel - n.yaw);
    const risk = smooth(this.track.half - 4.5, this.track.half - 2.8, Math.abs(edge));
    this.analog = true;
    this.steer = clamp(cue + correction - 0.36 * risk * Math.sign(edge), -1, 1);

    // Regulate bumper clearance along the chord, not the centreline. A
    // wide line can add metres to a bend. Keep the driven wheels spinning
    // and trim speed with the left foot before cutting power.
    const dir = line.travel + 0.5 * wrap(current.travel - line.travel);
    const space = (p.x - c.x) * Math.sin(dir) - (p.z - c.z) * Math.cos(dir);
    const pace = clamp(p.ax * Math.cos(p.beta) - p.ay * Math.sin(p.beta), -6, 4);
    const demand = 0.82 * pace + 1.5 * (space - aim) + 2.7 * (p.speed - c.speed);
    const drift = smooth(0.08, 0.63, Math.abs(this.steer));
    const power = Math.max(0.135 + 0.82 * drift, smooth(-3.4, -1.7, pace));
    this.gas = clamp(power + Math.max(demand, 0) * 0.36) * (1 - smooth(2, 5.1, -demand));
    this.brake = clamp((power * 3.25 - drift * 1.84 - demand) * 0.17);
    // When the lead grows, blend back to a surveyed line.
    // Don't imitate a distant leader who is already on the next bend.
    const recover = smooth(12, 21, gap);
    if (recover) {
      const { steer, gas, brake } = this;
      this.plan(1.07);
      this.steer = mix(steer, this.steer, recover);
      this.gas = mix(gas, this.gas, recover);
      this.brake = mix(brake, this.brake, recover);
    }
    // A straight-line emergency stop needs full grip before the gap
    // disappears. Detect it from closing speed, never the leader's brake.
    const stopping = pace < -1.2 && c.speed > p.speed + 0.2 &&
      Math.abs(p.r) < 0.1 && Math.abs(c.beta) + Math.abs(p.beta) < 0.05;
    if (stopping || (p.speed < 0.3 && pace <= 0.1)) {
      this.gas = 0;
      this.brake = c.speed > 0.5 ? 1 : 0;
    }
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
      // The app reapplies the pilot's slider before each tick. Both reference runs
      // were driven with full assistance, including pedal and gearbox logic.
      this.car.assistPercent = 100;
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
