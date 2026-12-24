// Run: node scripts/tandem-lines.mjs [--upgraded] [--solo]
// A second DriftScore observes the leader. It must never affect the player's
// points or the bot's controls, and it must not integrate the car twice.
import { pathToFileURL } from 'node:url';
import { Run, Coach } from '../src/session.js';
import { COURSES } from '../src/tracks.js';
import { STEP } from '../src/physics.js';
import { clamp, wrap, DEG } from '../src/math.js';
import { PARTNERS } from '../src/partners.js';
import { ZONE_HALF } from '../src/clip-guide.js';

export function driveLine(track, level, setup = {}, moving = true) {
  const bot = new Coach(track, 1.15, setup, false, level);
  const player = new Run(track, setup, 0, 'pair', false, 1);
  const shadow = new Run(track, setup, 0, 'pair', true, 1);
  const car = shadow.car = bot.car;
  const bank = car.bank.bind(car);
  car.bank = (...args) => {
    const penetration = bank(...args);
    shadow.onEdge = penetration > 0;
    return penetration;
  };
  const input = { gas: 1, steer: 0 };
  let close = 0, streak = 0, best = 0;
  let tick = 0, edge = 0, spins = 0, angle = 0, samples = 0;
  while (bot.dist < track.length && shadow.time < 400) {
    // Same four steering decisions per second as the button-only pair test.
    if (moving && tick++ % 30 === 0) {
      const c = player.car;
      const aim = track.at(player.distance + clamp(c.speed * 1.5, 10, 29));
      const e = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - c.yaw + c.beta);
      input.steer = Math.abs(e) > 0.105 ? Math.sign(e) : 0;
    }
    bot.tandem(player);
    const contacts = player.touches;
    if (moving) player.step(input, 2, [car]);
    // Use the genuine bumper-to-body gap with both cars already in
    // synchronized drift. A transition breaks a continuous close run.
    if (player.pair > 0 && player.pairGap <= 1.75 && !player.contact && !shadow.onEdge) {
      close += STEP;
      streak += STEP;
      best = Math.max(best, streak);
    } else streak = 0;
    shadow.time += STEP;
    if (player.touches !== contacts) shadow.hardTouch = shadow.time;
    const n = shadow.near = bot.near;
    const forward = car.vx * n.rz - car.vz * n.rx;
    shadow.distance = bot.dist;
    const prev = shadow.bestProgress;
    shadow.bestProgress = Math.max(prev, bot.dist);
    const advance = Math.min(shadow.bestProgress - prev, car.speed * STEP * 1.6);
    const a = shadow.angle = Math.abs(car.bodySlip) / DEG;
    shadow.drifting = a > 8.5 && a < 90 && car.u > 0 && car.gear >= 0 &&
      car.speed > 4.6 && advance > 0.001 && !shadow.onEdge && forward > 1.8;
    if (shadow.onEdge) edge += STEP;
    if (a >= 90 && car.speed > 3) spins++;
    shadow.flow.step(shadow, advance, STEP);
    if (track.clips.some(z => Math.abs(n.s - z.s) < ZONE_HALF)) {
      angle += a;
      samples++;
    }
  }
  return {
    pilot: PARTNERS[level].name, track: track.name, finished: bot.dist >= track.length,
    zones: track.clips.length, clips: shadow.clipCount, angle: +(angle / samples).toFixed(1),
    spinTicks: spins, snowSec: +edge.toFixed(2), contacts: player.touches,
    closeSec: +close.toFixed(2), longestSec: +best.toFixed(2),
    pairSec: +player.pairTime.toFixed(1), time: +shadow.time.toFixed(1),
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const setup = process.argv.includes('--upgraded') ? { engine: 3, rack: 3, tires: 3, springs: 3 } : {};
  for (const level of [2, 3]) {
    for (const t of COURSES)
      console.log(JSON.stringify(driveLine(t, level, setup, !process.argv.includes('--solo'))));
  }
}
