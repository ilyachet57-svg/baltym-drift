import { DEG, wrap, clamp } from '../src/math.js';
import { GATES } from '../src/school-track.js';

// A driver for regression checks only. Just three binary buttons and
// a pair of steering keys, sampled ten times a second.
export function schoolDriver(run) {
  let tick = 0,
    gas = 1,
    steer = 0,
    brake = 0,
    released = false;
  const c = run.car;
  const manual = run.assist === 0;
  function aim(look, x, k, damp, slope) {
    const pt = run.track.at(run.distance + look, x);
    const e = wrap(Math.atan2(pt.x - c.x, c.z - pt.z) - c.yaw + c.beta);
    if (!manual) return Math.abs(e) > k ? Math.sign(e) : 0;
    const rate = c.r - (c.ay * Math.cos(c.beta) + c.ax * Math.sin(c.beta)) / Math.max(4, c.speed);
    const command = (e - slope * c.beta - damp * rate) / DEG;
    return Math.abs(command) > k ? Math.sign(command) : 0;
  }
  return () => {
    if (tick++ % 12 === 0) {
      const angle = c.beta / DEG,
        v = c.speed * 3.6;
      switch (run.index) {
        case 0:
          if (v >= 43) gas = 0;
          else if (v < 40) gas = 1;
          break;
        case 1:
          if (run.commandTime >= 0 && run.time - run.commandTime >= 0.26) {
            gas = 0;
            brake = 1;
          }
          break;
        case 2: {
          const target = GATES.find((g) => g.s >= run.distance + (manual ? 2 : 5)) || GATES[2];
          steer = aim(manual ? 11 : 15, target.x, manual ? 6 : 0.061, 0.28, 0.7);
          const cap = manual ? 39 : 42;
          if (v > cap) gas = 0;
          else if (v < cap - 4) gas = 1;
          break;
        }
        case 3:
          if (angle >= (manual ? 1 : 34)) released = true;
          if (angle > (manual ? 17 : 19)) gas = 0;
          else if (angle < (manual ? 13 : 15)) gas = 1;
          steer = !released ? 1 : angle > 36 ? -1 : 0;
          break;
        case 4:
          if (angle >= (manual ? 5 : 18)) released = true;
          steer = released ? -1 : 1;
          break;
        case 5:
          // Look a little farther through the corner with the longer coast.
          steer = aim(clamp(c.speed * (manual ? 1.68 : 1.5), 10, 29), 0, manual ? 5 : 0.105, 0.32, 0.64);
          if (manual) {
            if (Math.abs(angle) > 33) gas = 0;
            else if (Math.abs(angle) < 15) gas = 1;
          }
      }
    }
    return { gas, steer, brake };
  };
}
