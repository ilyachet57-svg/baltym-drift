import { clamp, damp, DEG, mix, smooth } from './math.js';

// Store the side and magnitude of an established slide. The signed value is a
// fraction of the assist to relax, not a torque or a change to the car's yaw.
function transfer(car, beta, speed, turn, dt, courseRate) {
  const side = Math.sign(beta);
  const angle = Math.abs(beta) / DEG;
  const growth = (side * (car.r - courseRate)) / DEG;
  const load =
    smooth(8, 23, angle + clamp(growth * 0.145, 0, 9)) * smooth(6, 12, angle) * smooth(4.2, 8.7, speed);
  if (side * car.turn > 0.44 && side * turn > 0.25 && load > 0.05) {
    if (car.swingLoad * side <= 0) car.swingLoad = 0;
    car.flick = damp(car.flick, 0, 14, dt);
    car.swingLoad = damp(car.swingLoad, side * load, load > Math.abs(car.swingLoad) ? 12 : 3, dt);
  } else if (car.swingLoad) {
    const initial = Math.sign(car.swingLoad);
    const crossed = initial * beta < 1.2 * DEG;
    const caught = crossed && initial * car.r > -0.034;
    const settled = load < 0.1 && Math.abs(car.r) < 0.23 && angle < 9;
    // Brief opposite input adds follow-through. Recover damping at the first
    // turning point so a single release cannot start a perpetual pendulum.
    if (initial * turn < -0.25 && initial * beta > 3 * DEG)
      car.flick = damp(car.flick, Math.abs(turn), 8, dt);
    car.swingLoad = damp(car.swingLoad, 0, caught ? 2.1 : settled ? 7 : 0.05, dt);
    if (Math.abs(car.swingLoad) < 0.001) car.swingLoad = car.flick = 0;
  }
  const free = 1 - smooth(0.05, 0.65, Math.abs(car.turn));
  const onGas = 0.72 + 0.28 * Math.pow(car.throttle, 0.88);
  return clamp(Math.abs(car.swingLoad) * 1.08) * Math.pow(free, 1.26) * onGas;
}

// Let the driven wheels lose torque immediately on a lift. Release the
// cornering target more slowly, so a dab of gas can still recover the slide.
function storedSlip(car, beta, speed, turn, dt, mode) {
  const direction = Math.sign(beta),
    power = car.throttle;
  const loaded = smooth(7, 20, Math.abs(beta) / DEG) * smooth(4.2, 8, speed);
  const sustaining = smooth(0.08, 0.62, turn * direction) * loaded;
  // Wide lock needs more time to recover rear wheel speed. Apply the
  // extra margin only at the beginning of a lift, never on a long coast.
  const wide =
    smooth(43, 53, car.spec.lock) * smooth(35, 51, Math.abs(beta) / DEG) * smooth(0.54, 0.88, car.charge);
  car.charge = damp(
    car.charge,
    power,
    power >= car.charge ? 13 : mix(12, 2.05 - 1.06 * wide, sustaining),
    dt
  );
  const hold = mode === 2 ? 1 : 0.94;
  // Remember only the side for a short release. Vary relief continuously
  // with line pressure. Countersteering cancels it, even with the lever held.
  const opposed = car.anchor * turn < -0.18;
  car.hang = Math.max(0, car.hang - dt);
  if (car.hand && loaded > 0.1 && direction * turn > -0.18 && !opposed) {
    if (!car.hang) car.anchor = direction;
    const relief = smooth(0, 0.67, car.hand) * smooth(0.1, 0.45, loaded);
    car.hang = Math.max(car.hang, 0.44 * hold * relief);
  }
  if (opposed || car.anchor * beta < 0 || speed < 4.2 || car.brake > 0.6) car.hang = 0;
  if (!car.hang) car.anchor = 0;
  return mix(power, Math.max(power, car.charge), sustaining * hold * (0.91 + 0.064 * wide));
}

// A thumb or a short stick applies pressure to the rack. With the hands
// relaxed, positive trail lets the front wheels follow the velocity at the
// front axle, not the heading of the body. There is no requested drift angle
// in this mode. Load, tyre slip and pedal position decide the resulting yaw.
function freeRack(car, u, speed, beta, frontVelocity, raw) {
  const steer = car.turn,
    lock = car.spec.lock * DEG;
  const rolling = smooth(2, 7, speed) * smooth(1, 3.5, u);
  // Mechanical trail acts on the released wheel. Keeping the same input
  // won't hold a drift angle: full steering still overrides the return.
  const trail = Math.pow(car.spec.tune.trail * 0.01, 0.44)*(1+(car.spec.tune.caster-40)*0.003);
  const road = Math.atan2(frontVelocity, Math.max(1.8, u));
  const path = (car.ay * Math.cos(beta) + car.ax * Math.sin(beta)) / Math.max(4, speed);
  const counter = smooth(2, 16, (-Math.sign(steer) * beta) / DEG);
  const limit = mix(
    lock,
    Math.min(lock, (13.5 + car.spec.lock * 0.055) * DEG),
    smooth(3, 13, speed) * (1 - counter)
  );
  const pressure = steer * (0.69 + 0.31 * steer * steer);
  // With the rears sliding, less torque is needed at the front wheels
  // to follow the road. Keep positive trail and leave full lock to the driver.
  const caster = mix(trail, 1, car.lockedSlip * 0.24);
  const self = caster * (road - (car.r - path) * (0.078 + 0.038 * car.lockedSlip)) * (1 - Math.abs(pressure));
  return mix(raw, pressure * limit + self, rolling);
}

// Compute only the rack request. The four contact patches, rack travel and
// rotational inertia determine how fast the car can actually change sides.
export function steeringTarget(
  car,
  u,
  speed,
  beta,
  frontVelocity,
  frontGrip,
  rearMoment,
  mu,
  mode,
  turn,
  dt
) {
  const spec = car.spec,
    steer = car.turn,
    t = car.throttle;
  // At a backwards entry there can be ample sideways speed but very
  // little rolling speed across the front axle. Preserve the driver's
  // available rack travel as the car passes through 90 degrees.
  const rackPace = mode === 0 && car.gear > 0
    ? mix(speed, Math.abs(u), smooth(62, 84, Math.abs(beta) / DEG))
    : speed;
  const raw = (steer * spec.lock * DEG) / (1 + rackPace * (mode === 0 ? 0.055 : 0.115));
  if (mode === 0 || car.gear < 0 || u <= 1.5) {
    car.swingLoad = car.flick = 0;
    car.charge = car.throttle;
    car.anchor = car.hang = 0;
    return mode === 0 && car.gear > 0 ? freeRack(car, u, speed, beta, frontVelocity, raw) : raw;
  }
  const response = smooth(2, 8, speed);
  const course = (car.ay * Math.cos(beta) + car.ax * Math.sin(beta)) / Math.max(4.2, speed);
  const swing = transfer(car, beta, speed, turn, dt, course) * response;
  const opposite = (-Math.sign(car.swingLoad) * beta) / DEG;
  const widen = 1 + 0.32 * car.flick;
  const overshoot = smooth(6 * widen, 29 * widen, opposite);
  const driftDamping = mix(mix(1.05, 0.32, car.flick), 3.5, overshoot);
  const restoring = mix(4.3, 2.1, car.flick);
  const stiffness = mix(14.6, restoring, swing * smooth(-6, 6, opposite)) * mix(0.97, 1.08, spec.trim / 3);
  const damping = mix(6.18, driftDamping, swing);
  // At walking speed a high-lock build needs a smaller target angle to retain
  // enough forward tyre speed for counter-steer to catch it.
  const power = storedSlip(car, beta, speed, turn, dt, mode);
  const peak = 6 + (power + power * (1 - power) * 0.59) * (spec.lock - 10) + 4 * car.brake;
  const safeSlip = 31 + 32 * smooth(4.4, 11.8, speed);
  const desired = (steer + steer * (1 - steer * steer) * 0.16) * Math.min(peak, safeSlip) * DEG * response;
  const pathRate = ((steer * mu * 9.81) / Math.max(5, speed)) * (0.92 - 0.16 * t);
  // In Sport, include the turn of the actual velocity vector. Ease off
  // steering effort before the body outruns the countersteer. A collision
  // can still turn the car faster: no hard clamp on yaw or sideslip.
  const strength = clamp((car.assistPercent ?? mode*50)/50,0,2);
  const intervention=mode===2?clamp(strength-1):0;
  const rate = mix(pathRate, course, 0.48 * (1 - swing)*(1-intervention));
  let angularAcceleration = (desired - beta) * stiffness + (rate - car.r) * damping;
  // With the rear tyres sliding under the lever, let the driver change yaw
  // with the front axle instead of trying to hold an entry angle.
  const side = Math.sign(beta);
  if (car.hang) {
    const free =
      smooth(0, 0.3, car.hang) * smooth(0, 8, Math.abs(beta) / DEG) * smooth(-0.18, 0, side * turn);
    const roll = course + steer * (0.22 + 0.22 * car.hand) - beta * (0.34 - 0.24 * car.hand);
    angularAcceleration = mix(angularAcceleration, (roll - car.r) * 3.65, free);
  } else if (side * turn >= -0.08 && side * angularAcceleration < 0 && !car.brake) {
    // Cutting the throttle with neutral steering is not a request for
    // opposite lock. Ease the return until the driven wheels regain grip.
    // A little maintenance throttle should retain more angle than a full
    // lift. Relax the rack near neutral only; a deliberate counter-tap
    // and a powered side change still use the driver's normal response.
    // The path follower already meters its own corrections at 20 Hz.
    const fullHelp = mode===2 && intervention===1;
    const feather = fullHelp ? 0 : smooth(0.04, 0.3, t) * smooth(0.74, 0.42, t);
    const coast = (course - car.r) * 3.8 - beta * (1.6 - 0.95 * feather);
    const relaxed =
      smooth(0.55, 0.03, Math.abs(steer)) *
      (fullHelp ? smooth(0.6, 0.05, t) : smooth(0.79, 0.39, t)) *
      smooth(3, 17, Math.abs(beta) / DEG) *
      smooth(3, 8, speed) *
      smooth(0.05, 0.65, Math.abs(car.swingLoad));
    angularAcceleration = mix(angularAcceleration, coast, Math.max(car.lift * 0.91, relaxed * (0.71 + 0.245 * feather)));
  }
  if (intervention < 1) {
    const shift = car.r - course;
    const sign = Math.sign(shift);
    const edge = smooth(62, 105, Math.abs(shift) / DEG);
    const cap = (94 * DEG - Math.abs(shift)) * 7.5;
    angularAcceleration -= (1-intervention) * sign * edge * Math.max(0, sign * angularAcceleration - cap);
  }
  const momentAim = angularAcceleration * spec.inertia;
  const requested = clamp((momentAim - rearMoment) / (car.a * frontGrip), -0.91, 0.91);
  const slipAngle = (requested / Math.sqrt(1 - requested * requested)) * 0.105;
  const counter = Math.atan2(frontVelocity, Math.max(3.8, Math.abs(u))) + slipAngle;
  const antiSpin = smooth(8, 24, Math.abs(beta + 0.17 * (car.r - course)) / DEG);
  const engagement =
    smooth(0.8, 2.6, u) * smooth(1.6, 5.5, speed) * mix(mix(0.897, 0.992, antiSpin),1,intervention);
  const guided = mix(raw,counter,engagement);
  if(strength>=1)return guided;
  const rack=freeRack(car,u,speed,beta,frontVelocity,(steer*spec.lock*DEG)/(1+speed*0.055));
  return mix(rack,guided,strength);
}

// Look ahead at most 90 m at 20 Hz. v² = lateral acceleration / curvature.
// Add braking distance and tyre grip so an upgrade buys speed on corner entry.
// This pedal aid is enabled only in the most accessible driving mode.
export function cornerPressure(run, input) {
  const c = run.car,
    t = run.track,
    v = c.speed;
  if (v < 8 || c.u < 3 || c.hand > 0.1 || !input.gas) {
    run.bendTick = 0;
    return 0;
  }
  if (run.bendTick++ % 6 === 0) {
    let maxSpeed2 = Infinity;
    const grip = c.spec.mu / 0.674;
    const travel = Math.min(v * 3.5 + 10, 90);
    for (let d = 0; d < travel; d += 4) {
      const index = run.near.index + Math.round(d / t.ds);
      if (t.sprint && index >= t.n) break;
      const curve = Math.abs(t.path[index % t.n].curv);
      const braking = Math.max(0, d - v * 0.48) * 6.82;
      maxSpeed2 = Math.min(maxSpeed2, (5.41 / Math.max(0.001, curve) + braking) * grip);
    }
    run.bendLimit = Math.sqrt(maxSpeed2);
  }
  return 0.56 * smooth(-0.2, 2.35, v - run.bendLimit) * smooth(8, 11, v);
}
