import { strike } from './damage.js';
import { clamp, DEG, damp, mix, move, smooth, wrap } from './math.js';
import { steeringTarget } from './assist.js';
import { vehicleSpec } from './specs.js';
import { pedalPower } from './tuning.js';

import { BASE } from './dimensions.js';

export const STEP = 1 / 120,
  WB = BASE,
  TRACK = 1.44;
const g = 9.81,
  wheelRadius = 0.298,
  efficiency = 0.9;
const ratios = [3.67, 2.1, 1.36, 1, 0.82];
const stockInertia = 0.145, lightInertia = 0.1; // effective engine inertia in kg m²
const shaftRpm = (velocity, ratio) => (velocity * ratio * 60) / (wheelRadius * 2 * Math.PI);
// The garage displays road speed in km/h at zero tyre slip. Share the
// racing gearset, tyre radius and final-drive units (410 means 4.10).
export function gearSpeed(gear, rpm, finalDrive) {
  if (!Number.isInteger(gear) || gear < 1 || gear > ratios.length ||
      !Number.isFinite(rpm) || rpm <= 0 || !Number.isFinite(finalDrive) || finalDrive <= 0) return 0;
  return (3.6 * rpm) / shaftRpm(1, ratios[gear - 1] * (finalDrive / 100));
}
const sign = Math.sign,
  abs = Math.abs,
  sqrt = Math.sqrt;

// Normalised brush response. Peak grip falls gently as the studs start to plough.
function tire(s) {
  return (s / sqrt(1 + s * s)) * (0.875 + 0.125 / (1 + 0.155 * s * s));
}

// SI units. Local forward is -Z, right is +X. Positive yaw steers right.
// No acceleration is applied by the steering aid. It only turns the front rack.
export class Car {
  constructor(config = {}) {
    this.configure(config);
    this.dents = 0;
    this.reset({ x: 0, z: 0, yaw: 0 });
  }
  configure(config) {
    this.spec = vehicleSpec(config);
    this.a = WB * (1 - this.spec.front);
    this.b = WB - this.a;
    const box=this.spec.tune;
    this.ratios = ratios.map((v,i) => (i>0&&i<4?box['gear'+(i+1)]/100:v) * (box.finalDrive / 100));
    // Both shift modes operate the same linkage. Shortening its throw
    // reduces the torque interruption, not the driver's clutch travel.
    this.shiftScale = this.spec.shifter ? 0.7 : 1;
    this.engineInertia = this.spec.flywheel ? lightInertia : stockInertia;
    this.freeRevRate = 7 * (stockInertia / this.engineInertia);
    // A taller third gear may not have enough wheel torque to keep the rear
    // tyres sliding. In manual steering with the automatic gearbox, let
    // second run longer on those combinations of engine, tyres and gearing.
    const { hp, mass, front, mu, tune } = this.spec;
    this.peakTorque = hp * 1.245;
    const thrust = (this.peakTorque * this.ratios[2] * efficiency) / wheelRadius;
    const grip = mass * g * (1 - front) * mu * (1 + tune.rearGrip * 0.01);
    this.upshiftSlip = mix(1.34, 1.55, smooth(0.83, 1.02, thrust / grip));
    this.split = 0;
  }
  reset(p, speed = 0) {
    Object.assign(this, {
      x: p.x,
      z: p.z,
      yaw: p.yaw,
      r: 0,
      steer: 0,
      rackVelocity: 0,
      spinDemand: 0,
      turn: 0,
      swingLoad: 0,
      charge: 0,
      anchor: 0,
      hang: 0,
      flick: 0,
      slipFL: 0,
      slipFR: 0,
      slipRear: 0,
      vx: Math.sin(p.yaw) * speed,
      vz: -Math.cos(p.yaw) * speed,
      u: speed,
      v: 0,
      speed,
      beta: 0,
      ax: 0,
      ay: 0,
      wheel: speed,
      split: 0,
      clutch: 0,
      clutchPedal: 0,
      autoClutch: false,
      handRecovery: 0,
      lockedSlip: 0,
      freeGas: 0,
      driveLoad: 0,
      lift: 0,
      shiftGuard: 0,
      bodySlip: 0,
      couplingTime: 0,
      throttle: 0,
      brake: 0,
      hand: 0,
      slip: 0,
      spin: 0,
      gear: 1,
      manual: false,
      rpm: 950,
      shift: 0,
      roll: 0,
      pitch: 0,
      rollV: 0,
      pitchV: 0,
      off: 0,
      snowDepth: 0,
      paceBrake: 0,
      guard: 0,
      impact: 0,
      damageDelay: 0,
      nudge: 0,
      scrape: 0,
      reverseDelay: 0,
      frontSpin: 0,
      rearSpin: 0,
      steerL: 0,
      steerR: 0,
    });
  }
  // One event, one gear. The driver can select neutral while rolling.
  // Never engage the opposite direction at speed or mechanically overrev.
  changeGear(dir, requireClutch = false, pedal = 0) {
    if (dir !== 1 && dir !== -1) return 'limit';
    const next = this.gear + dir;
    if (next < -1 || next > 5) return 'limit';
    if ((next < 0 && this.u > 1.1) || (next > 0 && this.u < -1.1)) return 'stop';
    if (next > 0 && shaftRpm(Math.abs(this.u), this.ratios[next - 1]) > 7580) return 'rpm';
    if (requireClutch && Math.max(this.clutchPedal, pedal) < 0.55) return 'clutch';
    this.gear = next;
    this.shift = next === 0 ? 0 : (requireClutch ? 0.052 : 0.118) * this.shiftScale;
    this.reverseDelay = 0;
    return 'ok';
  }
  // steer in [-1,1], gas/brake/hand in [0,1]. Assist 0 = manual, 1 = sport, 2 = drift.
  step(input, dt = STEP, assist = 2, snow = this.snowDepth) {
    const c = this.spec,
      mass = c.mass,
      co = Math.cos(this.yaw),
      si = Math.sin(this.yaw);
    let u = this.vx * si - this.vz * co,
      v = this.vx * co + this.vz * si;
    const speed = Math.hypot(u, v),
      r = this.r,
      beta = Math.atan2(-v, Math.max(0.5, abs(u)));
    const tune = c.tune,
      ratios = this.ratios;
    const manual = (this.manual = input.manual === true);
    const turn = clamp(input.steer || 0, -1, 1),
      pedal = pedalPower(clamp(input.gas || 0), tune.pedal),
      stop = clamp(input.brake || 0);
    const lever = clamp(input.hand || 0);
    // The vertical master cylinder follows short pulls and releases more
    // closely. The pressure curve and the player's lever limit stay intact.
    const pulling = lever > this.hand;
    const leverRate = c.hydro ? (pulling ? 20 : 30) : (pulling ? 12 : 22);
    this.hand = move(this.hand, lever, dt * leverRate);
    // Analogue controls have already gone through a small dead zone.
    // Avoid a second long delay. The preference only affects input rate,
    // never available lock, tyre grip, bot driving or the time step.
    const counter = this.turn * turn < 0;
    const gain = input.response === 0 ? 0.73 : input.response === 2 ? 1.48 : 1;
    const digital =
      assist === 2
        ? abs(turn) > abs(this.turn)
          ? 6.3
          : 8
        : counter
          ? 15.6
          : abs(turn) > abs(this.turn)
            ? 8.4
            : 11;
    const response = input.analog ? (counter ? 20 : 13.6) : digital;
    this.turn = damp(this.turn, turn, response * gain, dt);
    this.off = smooth(0.03, 2.25, snow);
    this.nudge = move(this.nudge, 0, dt * 2.9);
    this.scrape = move(this.scrape, 0, dt * 5);
    this.impact = move(this.impact, 0, dt * 2.5);
    if (this.damageDelay > 0) this.damageDelay -= dt;
    const hand = this.hand,
      off = this.off;
    // The automatic uses press-and-hold brake for reverse. With a manual
    // gearbox, R, N and 1-5 are real positions and the pedals never swap.
    if (!manual) {
      if (!this.gear) this.gear = u < -0.55 ? -1 : 1;
      if (stop > 0.05 && pedal < 0.05 && speed < 1.15) this.reverseDelay += dt;
      else if (!stop || pedal) this.reverseDelay = 0;
      if (this.reverseDelay > 0.24 && speed < 1.15) this.gear = -1;
      if (this.gear < 0 && pedal > 0.01 && u > -0.55) this.gear = 1;
    } else this.reverseDelay = 0;
    const rev = this.gear < 0,
      swap = rev && !manual;
    this.brake = move(this.brake, swap ? pedal : stop, dt * 7.8);
    this.throttle = damp(this.throttle, swap ? stop : pedal, (assist === 0 ? 14 : 10) + c.hp / 55, dt);
    const pressed = clamp(input.clutch || 0);
    this.clutchPedal = move(this.clutchPedal, pressed, dt * (pressed > this.clutchPedal ? 21 : 10));
    // The hydraulic handbrake can pull the clutch independently of the pedal.
    // Keep driver pressure when the lever comes back, including a partial pedal.
    this.autoClutch = input.handClutch !== false && (lever > 0 || hand > 0.08);
    const release = this.autoClutch ? 1 : pressed;
    this.clutch = move(this.clutch, release, dt * (release > this.clutch ? 23 : 10));
    this.handRecovery = hand > 0 ? 0.34 : Math.max(0, this.handRecovery - dt);
    this.couplingTime = this.clutch > 0.6 ? 0.19 : Math.max(0, this.couplingTime - dt);
    const t = this.throttle,
      brake = this.brake;
    this.driveLoad = damp(this.driveLoad, t, t >= this.driveLoad ? 14 : 2.25, dt);
    this.lift =
      !rev && !this.handRecovery && !pressed && !stop && !brake
        ? smooth(0.05, 0.36, this.driveLoad - pedal) *
          smooth(0.74, 0.18, pedal) *
          smooth(8, 24, abs(beta) / DEG) *
          smooth(3.2, 8, speed)
        : 0;
    const steerInput = this.turn;
    const mu = c.mu * mix(1, 0.68, off);
    const weight = mass * g;
    // The spring load builds over the stroke. The immediate share models
    // unsprung transfer, the rest follows the pitch and roll springs.
    const fore = mix(this.ax, (this.pitch * 165 * c.stiffness) / 0.91, 0.28);
    const sideLoad = mix(this.ay, (this.roll * 157 * c.stiffness) / 1.19, 0.34);
    const frontShare = clamp(c.front - (fore * c.height) / (g * WB), 0.32, 0.72);
    const cross = clamp((sideLoad * c.height) / (g * TRACK), -0.28, 0.28);
    // Relax lateral tyre deflection over distance rather than frame count.
    const range = Math.max(4, abs(u)) * dt;
    const moving = smooth(2, 7, speed);
    const settleF = 1 - moving * Math.exp(-range / 0.37);
    const settleR = 1 - moving * Math.exp(-range / 0.49);
    const frontN = weight * frontShare,
      rearN = weight - frontN;
    let fx = 0,
      fy = 0,
      moment = 0;
    let wheelForce = 0;
    let wheelDifference = 0;
    // The axle speed is the mean of the two wheels. The difference is
    // integrated separately, against the locking torque of the differential.
    const rv = v - this.b * r;
    this.slipRear += settleR * (rv - this.slipRear);
    // Once a braked rear wheel stops rolling, the studs slide on the ice.
    // Recover grip as the tread speeds back up. The front axle always keeps
    // its own contact forces and still responds to steering and foot brake.
    // On a backwards entry the contact patch keeps sliding across the ice
    // even when forward speed crosses zero. A held lever must not restore
    // rear grip abruptly at the apex. Lateral speed only counts for a
    // nearly stopped, braked axle and does not apply the foot brake.
    // Full assistance also replays the pre-recorded Cup inputs. Retain its
    // calibrated response so a published demonstration keeps its line.
    const guided = assist === 2 && (this.assistPercent ?? 100) === 100;
    const crossing = guided ? 0 : hand * smooth(0.65, 0.1, abs(this.wheel)) * smooth(5, 1, abs(u));
    const ground = Math.max(abs(u), abs(rv) * crossing);
    const underSpeed = (ground - abs(this.wheel)) / Math.max(2, ground);
    const lockSlip = this.handRecovery ? smooth(0.09, 0.91, underSpeed) * smooth(2, 6, speed) : 0;
    this.lockedSlip = damp(this.lockedSlip, lockSlip, lockSlip > this.lockedSlip ? 28 : 10, dt);
    const slidingMu = mu * (1 - 0.51 * this.lockedSlip * (1 - 0.6 * off));
    for (let side = -1; side < 2; side += 2) {
      const arm = side * TRACK * 0.5,
        ru = u - arm * r;
      const normal = rearN * (0.5 - side * cross);
      const scale = 9.8 / Math.max(4, abs(ru));
      const sx = (this.wheel + side * this.split - ru) * scale,
        sy = -this.slipRear * scale;
      const slip = sqrt(sx * sx + sy * sy) + 1e-7;
      const f =
        ((normal * slidingMu * (1 + tune.rearGrip * 0.01) * tire(slip)) / slip) *
        (1 + 0.055 * side * cross * 2);
      const x = f * sx,
        y = f * sy;
      fx += x;
      fy += y;
      moment -= this.b * y + arm * x;
      wheelForce += x;
      wheelDifference += side * x;
    }
    const driveSpeed = abs(this.wheel),
      shift = (this.shift = Math.max(0, this.shift - dt));
    const rpmAt = (gear) => shaftRpm(driveSpeed, ratios[gear - 1]);
    this.shiftGuard = Math.max(0, this.shiftGuard - dt);
    if (!manual && !rev && !shift && !this.handRecovery && this.clutch < 0.1) {
      // A spinning driven wheel alone is not a request for the next gear.
      const ratio = assist === 0 && this.gear === 2 ? this.upshiftSlip : 1.55;
      // The AI meters its own throttle with an existing shift schedule.
      // Both shift maps use the same physical ratios, torque and limits.
      const sliding = guided ? 0 : smooth(6, 18, abs(beta) / DEG) * smooth(5, 10, speed);
      const loaded = smooth(0.38, 0.9, t) * sliding;
      const limit = assist === 0 && abs(beta) > 0.18 ? 1.2 : ratio;
      const inGear = rpmAt(this.gear);
      // Avoid dropping out of third on a loaded corner entry. Distinguish
      // true road speed from a burst of wheelspin. At the limiter a fast
      // enough car can still pull the next gear, even under lateral load.
      const ceiling = this.gear >= 3 ? mix(limit, 1.07, loaded) : limit;
      // If the engine bogs on exit from third, request second under power.
      // Give a fresh shift time to couple and never kick down on a blip.
      const low = this.gear === 3 ? 2760 + 780 * loaded : 2760;
      if (this.gear < 5 && inGear > 6940 && driveSpeed < Math.max(14, speed * ceiling)
          && (guided || (!this.shiftGuard && u > 0 && (!sliding || !this.lift)))) {
        this.gear++;
        this.shift = 0.13 * this.shiftScale;
        this.shiftGuard = guided ? 0 : 0.42;
      } else if (this.gear > 1 && inGear < low && rpmAt(this.gear - 1) < 6520 &&
          (guided || inGear < 1850 || (!this.shiftGuard && (!sliding || this.lift < 0.25)))) {
        this.gear--;
        this.shift = 0.09 * this.shiftScale;
        this.shiftGuard = guided ? 0 : 0.42;
      }
    }
    const gearIndex = Math.max(1, this.gear);
    const rpm = rpmAt(gearIndex);
    const neutral = this.gear === 0;
    const coupled = neutral ? 0 : 1 - smooth(0.06, 0.9, this.clutch);
    const shaft = clamp(Math.max(940 + 1550 * t, rpm), 900, 7440);
    // Optional blip only turns a disconnected engine. The throttle pedal
    // always overrides it. No positive wheel torque is inserted on release.
    const blip =
      input.blip && this.autoClutch && coupled === 0 && !rev && !neutral && !stop && !pedal
        ? 0.6 * smooth(3, 7, speed)
        : 0;
    this.freeGas = Math.max(t, blip);
    const free = 940 + Math.pow(this.freeGas, 0.8) * 6500;
    // Spin the flywheel independently with the pedal in. On engagement only
    // the excess rotational energy can reach the rear tyres, in either sign.
    const extra =
      this.couplingTime > 0 && !rev
        ? clamp(((this.rpm - shaft) * (Math.PI / 30) * this.engineInertia) / 0.155, -62, 165)
        : 0;
    this.rpm = damp(this.rpm, coupled === 1 ? shaft : mix(free, shaft, coupled),
      coupled === 1 ? 15 : this.freeRevRate, dt);
    const torque = this.peakTorque * (1 - 0.28 * ((this.rpm - 4400) / 3800) ** 2);
    let drive =
      (((t * torque + extra) * ratios[gearIndex - 1] * efficiency) / wheelRadius) *
      (this.shift ? (manual ? 0.12 : 0.18) : 1) *
      coupled;
    // A progressive throttle map keeps a phone's digital pedal usable on ice.
    // Torque is cut above the target wheel speed, never added above engine output.
    const slipAim =
      (0.13 + (0.045 + 0.04 * t) * abs(steerInput)) * Math.max(6, speed) +
      abs(rv) * (0.58 + 0.27 * abs(steerInput)) +
      0.45;
    // The torque follows the pedal immediately. The wheelspin limiter
    // releases more slowly, so it won't cut torque a second time as the
    // driver gets back on the gas after a brief correction.
    const pedalling = assist === 0 || assist === 1;
    this.spinDemand = pedalling ? damp(this.spinDemand, t, t >= this.spinDemand ? 18 : 1.9, dt) : t;
    const demand = this.spinDemand;
    const traction = rev ? 1.45 : assist === 2 ? 1 : 0.29 + 0.83 * demand * (0.4 + 0.6 * demand);
    const spinLimit = Math.max(0, rev ? -u : u) + slipAim * traction;
    // No target spin, steering-dependent throttle cut or stability brake in
    // manual steering. Only the engine limiter, clutch and tyres limit drive.
    if ((assist !== 0 || rev) && !this.couplingTime)
      drive *= 1 - smooth(spinLimit * 0.93, spinLimit + 0.5, driveSpeed);
    drive *= 1 - smooth(6950, 7530, rpm);
    if (rev) drive *= -0.69 * (1 - smooth(6, 10, -u));
    const dragTorque = coupled * (1 - t) * mix(110, 270, driveSpeed / 38);
    // A spinning axle also has to slow the coupled engine on overrun.
    // Reflect the flywheel through the selected ratio while there is excess
    // wheel speed. No throttle, target attitude or force on the body is added.
    const overrun =
      this.lift * smooth(0.45, 2.3, driveSpeed - abs(u)) * coupled *
      (guided ? 0.53 : 0.82) * (guided ? clamp(1 - pedal / 0.4) : smooth(0.4, 0.16, pedal));
    const inertiaEq = 44 + overrun * Math.min(125, this.engineInertia * (ratios[gearIndex - 1] / wheelRadius) ** 2);
    this.wheel += (dt * (drive - wheelForce)) / inertiaEq;
    const linePressure = hand * (1400 + 5300 * hand);
    const stopRear = brake * rearN * 0.73 * ((100 - tune.brakes) / 40) + linePressure;
    this.wheel = move(this.wheel, 0, ((dragTorque + stopRear) * dt) / inertiaEq);
    if (tune.diff < 100 && hand < 0.85) {
      const lock = tune.diff / 100;
      const spinDelta = this.split - (wheelDifference * dt) / inertiaEq;
      const friction = ((lock * lock * (520 + abs(drive) * 0.34) + stopRear) * dt) / inertiaEq;
      this.split = clamp(move(spinDelta, 0, friction) * Math.exp(-dt * (0.8 + 7 * lock)), -12, 12);
    } else this.split = 0;
    this.slip = abs(this.wheel - u);
    this.spin = clamp(this.slip / Math.max(speed, 5));
    // Driver assistance: predict the required front slip angle from rear forces,
    // requested attitude and yaw error. A limited rack can still run out of lock.
    const fv = v + this.a * r,
      lock = c.lock * DEG;
    const target = steeringTarget(this, u, speed, beta, fv, frontN * mu, moment, mu, assist, turn, dt);
    const desired = clamp(target, -lock, lock);
    const rackSpeed = c.rackRate * DEG;
    if (assist === 0 && !rev) {
      // A low-inertia rack with mechanical trail still has to slow down
      // before it can change direction. Integrate at the tyre step.
      const frequency = 36 + (c.rackRate - 265) * 0.04;
      this.rackVelocity = clamp(
        this.rackVelocity + frequency * dt * (frequency * (desired - this.steer) - 1.66 * this.rackVelocity),
        -rackSpeed,
        rackSpeed
      );
      this.steer = clamp(this.steer + this.rackVelocity * dt, -lock, lock);
      if (Math.abs(this.steer) >= lock) this.rackVelocity = 0;
    } else {
      this.rackVelocity = 0;
      this.steer = move(this.steer, desired, rackSpeed * dt);
    }
    const leftRight = ((0.14 * TRACK) / WB) * Math.sin(this.steer) ** 2;
    this.steerL = this.steer - leftRight;
    this.steerR = this.steer + leftRight;
    for (let side = -1; side < 2; side += 2) {
      const arm = side * TRACK * 0.5,
        fu = u - r * arm;
      const a = (side < 0 ? this.steerL : this.steerR) - side*tune.toe*0.1*DEG;
      const s = Math.sin(a),
        q = Math.cos(a);
      const long = fu * q + fv * s,
        lat = fv * q - fu * s;
      const normal = frontN * (0.5 - side * cross),
        f = normal * mu * (1 + 0.01 * c.trim) * (1 + 0.055 * side * cross * 2)
          * (1+(-15-tune.camber)*0.001*(smooth(0.03,0.12,abs(cross))*1.65-0.8));
      const relaxation =
        side < 0
          ? (this.slipFL += settleF * (lat - this.slipFL))
          : (this.slipFR += settleF * (lat - this.slipFR));
      const longitudinal = -brake * Math.min(0.985, 0.93 * (tune.brakes / 60)) * clamp(long * 2, -1, 1);
      const lateral = -tire((10.2 * relaxation) / Math.max(3.8, abs(long))) * sqrt(1 - longitudinal ** 2);
      const x = f * (q * longitudinal - s * lateral),
        y = f * (q * lateral + s * longitudinal);
      fx += x;
      fy += y;
      moment += this.a * y - arm * x;
    }
    const loss = (0.14 + 0.00052 * speed ** 2 + off * (2.8 + 0.026 * speed * speed)) / Math.max(1, speed);
    const ax = fx / mass - u * loss,
      ay = fy / mass - v * loss;
    this.ax = damp(this.ax, ax, c.stiffness * 8, dt);
    this.ay = damp(this.ay, ay, c.stiffness * 8, dt);
    this.vx += (ax * si + ay * co) * dt;
    this.vz += (-ax * co + ay * si) * dt;
    this.r = clamp(r + dt * (moment / c.inertia - (0.35 + off * 1.6) * r), -3.4, 3.4);
    if (speed < 0.24 && t < 0.04 && driveSpeed < 0.24) {
      this.vx = move(this.vx, 0, dt);
      this.vz = move(this.vz, 0, dt);
      this.r = move(this.r, 0, dt * 1.5);
    }
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    this.yaw = wrap(this.yaw + this.r * dt);
    this.u = u;
    this.v = v;
    this.beta = beta;
    // Keep the folded tyre angle used by v1 packets and scoring. This
    // separate signed angle measures entries past 90° without a protocol
    // change or artificial extra drift points while reversing.
    this.bodySlip = speed > 1 ? Math.atan2(-v, u) : 0;
    this.speed = speed;
    this.frontSpin = wrap(
      this.frontSpin - (dt * (u * Math.cos(this.steer) + fv * Math.sin(this.steer))) / wheelRadius
    );
    this.rearSpin = wrap(this.rearSpin - (dt * this.wheel) / wheelRadius);
    // Sprung body response, separate from the unsprung wheels.
    const k = c.stiffness;
    this.rollV += dt * (1.19 * this.ay - 157 * k * this.roll - 15 * k * this.rollV);
    this.pitchV += dt * (0.91 * this.ax - 165 * k * this.pitch - 16 * k * this.pitchV);
    this.roll += this.rollV * dt;
    this.pitch += this.pitchV * dt;
  }
  bank(p, half, dt = STEP) {
    // Support point of a rounded rectangle against the bank normal. A tail
    // sweep can hit a snow wall even when both axles are still on the ice.
    const dir = sign(p.offset),
      nx = p.rx * dir,
      nz = p.rz * dir;
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw);
    const longitudinal = nx * s - nz * c,
      lateral = nx * c + nz * s;
    const radius = 0.115,
      length = this.spec.bodyLength * 0.5 - radius,
      halfWidth = 0.81 - radius,
      offset = this.spec.bodyOffset;
    const extent = abs(longitudinal) * length - longitudinal * offset + abs(lateral) * halfWidth + radius;
    const depth = abs(p.offset) + extent - half;
    // Loose snow at the lip loads the tyres before the body hits the packed wall.
    const axle = abs(longitudinal) * (longitudinal > 0 ? this.a : this.b);
    this.snowDepth = Math.max(0, abs(p.offset) + axle + abs(lateral) * 0.79 + 0.38 - half);
    if (depth <= 0) return 0;
    // Blend the moment arm over a small angle to avoid sudden reversals when
    // both bumpers touch together. The snow deforms and dissipates energy.
    const arm =
      (length * clamp(longitudinal * 8, -1, 1) - offset) * lateral -
      halfWidth * clamp(lateral * 8, -1, 1) * longitudinal;
    const velocity = this.vx * nx + this.vz * nz;
    const contactSpeed = velocity + arm * this.r;
    const angular = ((arm * this.spec.mass) / this.spec.inertia) * 0.36;
    const kick = (Math.max(0, depth * 21 + contactSpeed * 5.7) * dt) / (1 + arm * angular);
    this.vx -= nx * kick;
    this.vz -= nz * kick;
    this.r = clamp(this.r - kick * angular, -3.4, 3.4);
    if (contactSpeed > 2.8 && depth > 0.16) this.impact = Math.max(this.impact, clamp(contactSpeed / 9));
    if (depth > 0.145 && contactSpeed > 6.2)
      strike(
        this,
        contactSpeed,
        halfWidth * clamp(lateral * 7, -1, 1),
        length * clamp(longitudinal * 8, -1, 1),
        true
      );
    const limit = 1.47;
    if (depth > limit) {
      this.x -= nx * (depth - limit);
      this.z -= nz * (depth - limit);
      const outgoing = Math.max(0, velocity - kick);
      this.vx -= nx * outgoing * 1.11;
      this.vz -= nz * outgoing * 1.11;
      if (outgoing > 0) this.r *= 0.75;
    }
    return depth;
  }
}
