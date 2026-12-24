import { clamp, damp, smooth, wrap } from './math.js';

// Only the chase cameras may reframe a tandem. A fixed view follows the
// driver's speed and yaw, regardless of how many cars join or pass by.
export function framePair(view, car, others, dx, dz, narrow, dt, first, enabled) {
  if (!enabled) {
    view.reach = view.behind = view.ahead = view.pairPan = view.pairWidth = view.pairHold = 0;
    return;
  }
  let reach = 0, behind = 0, ahead = 0, left = 0, right = 0;
  for (const other of others) {
    if (other.stale || other.finished || other.parked) continue;
    const x = other.x - car.x, z = other.z - car.z;
    const near = 1 - smooth(7, 15, Math.hypot(x, z));
    if (!near) continue;
    const along = x * dx + z * dz;
    const lateral = (z * dx - x * dz) * near * (1 - smooth(5, 12, Math.abs(along)));
    right = Math.max(right, lateral);
    left = Math.min(left, lateral);
    reach = Math.max(reach, near * clamp(-along - 4, 0, 3.4));
    behind = Math.max(behind, near * smooth(0.8, 4.5, -along));
    ahead = Math.max(ahead, near * smooth(0.8, 4.5, along));
  }
  const pan = clamp((left + right) * 0.36, -2, 2) * narrow;
  const width = smooth(1.75, 6, right - left) * narrow;
  // Don't pump the zoom during a brief network gap. The short hold is
  // measured in seconds, then the boom eases back at any refresh rate.
  if (reach || behind || ahead || width || pan) view.pairHold = 0.18;
  else if (!first && view.pairHold > 0) {
    const hold = Math.min(dt, view.pairHold);
    view.pairHold -= hold;
    dt -= hold;
  } else view.pairHold = 0;
  view.reach = first ? reach : damp(view.reach, reach, 2.25, dt);
  view.behind = first ? behind : damp(view.behind, behind, behind > view.behind ? 2.65 : 1.65, dt);
  view.ahead = first ? ahead : damp(view.ahead, ahead, 2.15, dt);
  view.pairPan = first ? pan : damp(view.pairPan, pan, 2.35, dt);
  view.pairWidth = first ? width : damp(view.pairWidth, width, 2.35, dt);
}

// Fade out the counter-look near a stop and through reverse. A sideways
// slide can pass through zero forward speed without flipping the view.
export function lookSlip(car) {
  return car.beta * smooth(1.45, 6.8, car.speed) * smooth(-3.4, 2.1, car.u);
}

// Exact critically damped response to a linearly moving angular target.
// Store the velocity of the boom through a transition. Sampling the target
// as a ramp instead of a series of steps keeps the same lead on 30–144 Hz.
export class Chase {
  turn(angle, dt, high, reset) {
    if (reset || this.target === undefined) {
      this.target = this.yaw = angle;
      this.velocity = 0;
      return angle;
    }
    if (!(dt > 0)) return this.yaw;
    const omega = high ? 14.5 : 20;
    const travel = wrap(angle - this.target);
    const rate = travel / dt;
    const drag = (2 * rate) / omega;
    const delta = wrap(this.yaw - this.target) + drag;
    const tangent = this.velocity - rate + omega * delta;
    const decay = Math.exp(-omega * dt);
    const response = delta + dt * tangent;
    this.yaw = wrap(angle - drag + response * decay);
    this.velocity = rate + (tangent - omega * response) * decay;
    this.target = angle;
    return this.yaw;
  }
  sample(car, high, dt, first) {
    const target = car.yaw - 0.78 * lookSlip(car);
    const distance = clamp(car.speed / 32);
    this.speed =
      first || this.speed === undefined
        ? distance
        : distance + (this.speed - distance) * Math.exp(-dt * 6.15);
    const angle = this.turn(target, dt, high, first);
    return angle + (high ? 0.055 : 0.012) * clamp(this.velocity, -1.4, 1.4);
  }
}
