import { clamp, damp, DEG, mix, wrap, smooth } from './math.js';

import { rotorLines } from './rotor-lines.js';
import { clearance } from './contact.js';
export { clearance, bodyGap } from './contact.js';

const tuning = {
  nose: 5.09,
  tail: 3.6,
  pressure: 0.5,
  zone: 0.32,
  short: 3.6,
  span: 4.34,
  turn: 1.35,
  bias: 0.72,
  offset: 1.3,
  mirror: 0.94,
  match: 0.585,
  fast: 0.72,
  slow: 0.19,
};

// Low-amplitude pursuit oscillates around the middle of a bend, repeatedly
// unsettling the rear axle. Commit to one side until the velocity vector has
// nearly caught the exit. A genuine change of direction can flip it immediately.
// Only driver inputs are produced here. The chassis still has to rotate.
function arcInput(bot, error, threshold, release, trim) {
  if (bot.arcSide * error < release) {
    bot.arcSide = Math.abs(error) > threshold ? Math.sign(error) : 0;
  }
  return bot.arcSide || error * trim;
}

// Approach the outside marker before the apex. The aim is a point down
// the road, not the car's desired centre. The turn-in lets the tail sweep
// across the hatch while the nose is already heading for the exit.
function carryArc(bot, pace, gap, forward) {
  const c = bot.car, t = bot.track, v = c.speed;
  const wide = smooth(43, 55, c.spec.lock);
  const notes = bot.tactics.sweepGuard ? rotorLines[bot.tireStage][t.id] : null;
  const baseAdvance = mix(10, 13, wide), baseMargin = mix(1.42, 1.067, wide);
  const look = clamp(v * 1.3, 9, 30);
  const begin = mix(56, 43, wide), end = mix(29, 49, wide);
  let line = bot.offset, side = 0, approach = 0, entryTrim = 0, exitTrim = 0;
  for (let i = 0; i < t.clips.length; i++) {
    const z = t.clips[i], d = t.delta(z.s, bot.near.s);
    if (d > 100 || d < -50) continue;
    const note = notes?.[i];
    const prepare = note ? smooth(72, 48, d) : 0;
    const advance = note ? baseAdvance + (note[1] - baseAdvance) * prepare : baseAdvance;
    const margin = note ? baseMargin + (note[2] - baseMargin) * prepare : baseMargin;
    const g = d - look - advance;
    const intensity = g > 0 ? smooth(begin, 5, g) : smooth(-end, -5, g);
    line += intensity * (z.side * (t.half - margin) - line);
    const commit = d > 0 ? smooth(35, 19, d) : smooth(-21, -5, d);
    approach = Math.max(approach, commit);
    if (d < (note?.[0] ?? mix(16, 18, wide)) && d > -mix(3, 4, wide)) side = -z.side;
    if (note) {
      entryTrim += note[3] * prepare * smooth(-2, 14, d);
      exitTrim += note[4] * smooth(12, 1, d) * smooth(-42, -22, d);
    }
  }
  const aim = t.at(bot.near.s + look, line);
  const error = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - c.yaw + c.beta);
  let speed = bot.desiredSpeed * mix(0.988, 1.059, wide) + mix(0.59, 0.771, wide);
  if (notes) {
    // Keep the entry predictable. On exit, let a moving chaser come back
    // to the rear quarter without waiting for a stalled or spun-out car.
    const follow = smooth(6, 10, forward) * smooth(26, 14, gap) * (1 - approach);
    const correction = clamp((4.6 - gap) * 0.6 + (forward - v) * 0.75, -1.45, 0.25);
    speed = speed + correction * follow + (entryTrim + exitTrim);
  }
  bot.gas = clamp(1 - 0.18 * Math.max(v - speed, 0));
  bot.brake = clamp((v - speed) * 0.28);
  if (side) return side * mix(1, 0.94, wide);
  // Dampen the corrections using acceleration normal to the travel vector.
  const accel = c.ay * Math.cos(c.beta) + c.ax * Math.sin(c.beta);
  const steer = clamp(error * mix(5.709, 5.483, wide) * (v / 14) - mix(0.06, 0.094, wide) * accel, -1, 1);
  const weight = bot.tactics.lift ? 2.5 * smooth(0.85, 0.87, pace) * (1 - approach) : 0;
  return clamp(steer * (1 + weight * (1 - Math.abs(steer))), -1, 1);
}

function overlapRisk(car, follower, gap, closing) {
  // A crossed-up transition sweeps a wider area than two parallel doors.
  const room = Math.min(
    clearance(car, follower),
    clearance(car, follower, 0.3),
    clearance(car, follower, 0.65)
  );
  const guard = clamp((5.27 - gap) * 0.51 + closing * 0.69);
  const cross = smooth(0.3, 0.7, Math.abs(wrap(car.yaw - follower.yaw)));
  const panic = Math.max(clamp((0.52 - room) * 1.02), clamp(1.3 - room) * cross);
  return Math.max(panic, guard * (1 - smooth(0.65, 3.15, room)));
}

// Leaders plan their own line and brake for turns and traffic, including
// a car caught a lap later. Only the pro eases off for a trailing player.
export function leadLap(bot, run, dt) {
  const c = bot.car,
    p = run.car,
    t = bot.track;
  const ahead = t.delta(run.near.s, bot.near.s);
  const forward = p.vx * run.near.rz - p.vz * run.near.rx;
  const closing = c.speed - forward;
  const side = run.near.offset;
  // Commit to one side well before the corner. Keep that side until the
  // tail has cleared the car, even when it slides across the centreline.
  if (ahead < -6 || ahead > 92 || forward > 12) bot.passSide = 0;
  // Above 27 km/h a long side-by-side pass can span an entire switchback.
  const slower = forward < 6 || (forward < 7.5 && closing > 2.5);
  if (!bot.passSide && ahead > 0 && ahead < clamp(4.4 * closing, 18, 82) && slower) {
    bot.passSide = Math.abs(side) > 0.6 ? -Math.sign(side) : Math.sign(run.near.k) || 1;
  }
  let offset = 0,
    cap = Infinity;
  if (bot.passSide) {
    const room = clamp(5.8 + bot.passSide * side, 0, t.half - 3);
    offset = bot.passSide * room;
    // Leave room to turn across the track on ice, then drive off the exit.
    if (room > 0) cap = Math.sqrt(Math.max(7.6, forward + 2) ** 2 + Math.max(0, ahead - 42) * 5.2);
  } else if (ahead > 0 && ahead < 28) {
    // When passed by another fast car, leave enough room for both to
    // change sides. A pass in the next lane should not touch our pedals.
    const lane = 1 - smooth(3.2, 5.8, Math.abs(side - bot.near.offset));
    const safe = Math.sqrt(forward ** 2 + 6.2 * Math.max(0, ahead - 7 - closing * 0.45));
    if (lane > 0) cap = safe - clamp((9 - ahead) * 0.68, 0, 4) + (1 - lane) * 9;
  }
  bot.offset = damp(bot.offset, offset, 2.4, dt);
  const last = bot.steer;
  const style = bot.tactics;
  // A chaser can close back up after being lapped.
  const lead = bot.dist - run.distance;
  const gap = lead > t.length / 2 ? Math.abs(ahead) : lead;
  const lift = style.lift ? style.lift * smooth(7, 23, gap) : 0;
  const pace = style.leadPace * (1 - lift);
  bot.plan(pace, cap);
  if (bot.passSide) {
    // At low speed the normal drift line cuts across the turn. Correct
    // both cross-track error and sideways velocity until clear of traffic.
    const n = bot.near;
    const lateral = c.vx * n.rx + c.vz * n.rz;
    bot.steer += (bot.offset - n.offset) * 0.12 - lateral * 0.18;
  }
  const traffic = Number.isFinite(cap);
  if (traffic) bot.arcSide = 0;
  const intent = traffic ? clamp(bot.steer * 1.13, -1, 1) : carryArc(bot, pace, gap, forward);
  bot.steer = damp(last, intent, 12, dt);

  // The collision cue only informs the player's existing assisted pedals.
  // Never feed the follower's throttle, brake or steering back into the leader.
  c.guard = 0;
  if (ahead < 0 && ahead > -10 && c.speed > 2.5) {
    // In full assist the inside car travels a shorter arc. Leave a buffer
    // to tuck back in as the leader rotates out of the outside zone.
    const spread = Math.abs(bot.near.offset - run.near.offset);
    const gap = -ahead - Math.max(-1.5, -closing) * 1.2 - 0.2 * spread;
    const converge = 1 - smooth(9, 11.5, spread);
    c.guard = Math.max(overlapRisk(c, p, -ahead, -closing), smooth(5, 2, gap) * 0.8 * converge);
  }
}

// Compare velocities in the rotating frame of the bend. An inside line
// requires fewer metres for the same arc, even at the same indicated speed.
export function pacePartner(bot, run, dt) {
  const p = run.car,
    c = bot.car,
    n = bot.near,
    v = c.speed;
  const style = bot.tactics;
  const tandem = !!style && run.mode === 'pair';
  const rotor = tandem && run.lead && style.sweepGuard;
  const chasing = run.lead || bot.passed,
    role = chasing ? -1 : 1;
  const gap = bot.dist - run.distance;
  const mid = bot.track.at((bot.dist + run.distance) * 0.5);
  const cos = Math.cos(mid.yaw),
    sin = Math.sin(mid.yaw);
  const dx = c.x - p.x,
    dz = c.z - p.z;
  const course = dx * sin - dz * cos,
    off = dx * cos + dz * sin;
  const close = 1 - smooth(12, 24, Math.abs(gap));
  const parallel = 1 - smooth(0.1, 0.55, Math.abs(wrap(c.yaw - p.yaw)));
  const sliding =
    c.beta * p.beta > 0 ? smooth(0.2, 0.54, Math.min(Math.abs(c.beta), Math.abs(p.beta))) * parallel : 0;
  // Let the bumper sweep past before closing on a leader on the outer arc.
  const outer = tandem && chasing ? smooth(3.5, 5.5, Math.abs(run.near.offset)) : 0;
  // Close the gap on a steady arc. Leave space when one tail starts
  // swinging across the other's path, before the headings diverge.
  const sweep = rotor ? smooth(4, 11, v) *
    (-0.39 + 0.2 * smooth(0.14, 0.74, Math.abs(p.r - c.r))) : 0;
  const target = 1.1 * outer + sweep +
    mix(tuning.nose, tuning.tail, clamp(sliding * (style?.turn ?? tuning.turn))) +
    (chasing ? (style?.trail ?? 0) - 0.36 : (style?.room ?? 0) + (tandem ? 0.38 : 0));
  const delta = role * target - mix(gap, course, close);
  const lateral = clamp(off, -5, 5) * mid.k * (v + p.speed) * 0.5;
  const dv = (p.vx - c.vx) * sin - (p.vz - c.vz) * cos - lateral * close * 0.88;
  const playerAccel = clamp(p.ax * Math.cos(p.beta) - p.ay * Math.sin(p.beta), -5, 3.45);
  // Don't copy a hard lift from the player when they are already too close.
  const weight = chasing ? 1 : 1 - smooth(0.1, 1.7, delta) * smooth(0.4, 3.2, -playerAccel);
  // Match the harder drive out of a turn on double studs. Keep the
  // lighter feed-forward term on the starter tyres.
  const grip = chasing ? smooth(0.674, 0.772, p.spec.mu) : 0;
  // The training leaders ease off when their partner falls behind.
  const attack = !chasing && style ? style.pull * (1 - smooth(8, 16, gap)) * smooth(2, 7, p.speed) : 0;
  const acceleration = clamp(
    attack +
      weight * 0.85 * playerAccel +
      (rotor ? 2.06 : 1.48) * delta +
      (rotor ? 3.08 : 2.55) * dv +
      (chasing ? mix(tuning.fast, 0.82, grip) : tuning.slow),
    -6,
    4
  );

  // Blend look-ahead steering with the player's slip and direction of travel.
  // Return to the racing line if the partner runs wide or turns around.
  const bias = clamp(p.beta / 0.46, -1, 1) * (chasing ? (style?.bias ?? tuning.bias) : -tuning.offset);
  const apex = style && !chasing ? style.apex * clamp(mid.k * 38, -1, 1) : 0;
  // A missed apex is repeatable for the same pilot, not random input noise.
  // The least experienced drivers leave more space on quick reversals.
  const wobble = !style ? 0 : (1-style.mirror)*Math.sin(bot.dist*0.068+style.number)*
    smooth(0.003,0.022,Math.abs(mid.k))*smooth(6,11,v);
  const room = bot.track.half - 3.2;
  const lineShare = rotor ? 0.74 : chasing ? (style?.line ?? 0.32) : 0.18;
  const path = clamp(run.near.offset * lineShare + bias + apex + wobble, -3.7, 3.7);
  // Predict the leader's lateral motion 400 ms ahead to stay on the arc
  // while the leader clips the edge.
  const route = outer ? clamp(run.near.offset + bias +
    0.4 * (p.vx * run.near.rx + p.vz * run.near.rz), -room, room) : path;
  bot.offset = damp(bot.offset, mix(path, route, outer), 2.65, dt);
  const previousSteer = bot.steer;
  // Faster studs allow a higher corner speed. Without this margin a
  // fully upgraded leader pulls away from the coach on successive bends.
  // A novice driving second can close a large gap on the straight, even
  // though their steering response is still slower than that of the pros.
  const escape = chasing ? smooth(6.5, 12, -gap) : 1 - smooth(3.2, 6.2, gap - dv * 0.7);
  const pace = style ? mix(style.pace, Math.max(style.pace, chasing ? 1.015 : 1.04), escape) : 1;
  bot.plan(clamp(1.072 + 0.11 * grip + 0.024 * delta, 0.92, 1.32) * pace);
  const travel = c.yaw - c.beta;
  const look = clamp(v * 1.3, 9, 30);
  const aim = bot.track.at(n.s + look, bot.offset);
  const err = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - travel);
  const command = (((2 * Math.sin(err)) / look) * Math.max(40, v * v)) / 4.6;
  const aimSteer = clamp(mix(bot.steer, command, 0.18), -1, 1);
  const travelError = wrap(travel - (p.yaw - p.beta) - mid.k * clamp(course, -7, 7));
  const adjust = rotor
    ? -off * 0.08 - travelError * 3.41
    : -off * 0.075 - travelError * 1.9;
  // Estimate the other car's next attitude from its travel direction and
  // yaw velocity. The same pilot works with recorded poses and no pedals.
  const wide = smooth(43, 55, p.spec.lock);
  const courseRate=(p.ay*Math.cos(p.beta)+p.ax*Math.sin(p.beta))/Math.max(p.speed,4);
  const rate=clamp(p.r-courseRate,-2.4,2.4);
  const forecast=clamp((p.beta+rate*(0.255+0.07*wide))/(0.57+0.2*wide),-1,1);
  // The driving-school line uses the turn signal as an earlier cue. In
  // competitive pairs the pilot can only observe position and motion.
  const cue=tandem?forecast:mix(p.turn,p.beta/0.66,chasing?0.55*(1-wide):0.22);
  const match = chasing
    ? cue * (tandem ? 0.91 - 0.09 * grip : 0.82) +
      adjust * (tandem ? 1.3 - 0.2 * grip : 1)
    : tandem?mix(aimSteer,forecast,0.55):cue;
  const tracing =
    close *
    (1 - smooth(1.5, 5, Math.abs(off))) *
    (1 - smooth(0.23, 0.61, Math.abs(err))) *
    mix(1 - smooth(2, 6, Math.abs(n.offset)),
      0.95 * (1 - smooth(room - 0.5, room + 1, Math.abs(n.offset))), outer);
  let desire = mix(
    aimSteer,
    clamp(match, -1, 1),
    tracing * (chasing ? (style?.mirror ?? tuning.mirror) : (style?.match ?? tuning.match))
  );
  if (tandem && !chasing) {
    const yaw = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - c.yaw + c.beta);
    desire = mix(desire, arcInput(bot, yaw, 0.105, 0.015, 1), 0.44);
  }
  bot.steer = damp(
    previousSteer,
    desire,
    chasing ? (style?.react ?? 12) : ((style?.react ?? 12) * 6.5) / 12,
    dt
  );

  // Keep torque at the rear wheels while trimming pace with the brakes.
  const drift = smooth(0.08, 0.63, Math.abs(bot.steer));
  // Use spare power to close a gap. Fade the correction out at the door.
  const push = tandem && run.lead ? smooth(2.5, 6, -gap) * smooth(6, 12, p.speed) : 0;
  const demand = Math.min(
    acceleration + ((rotor ? mix(0.68, 0.81, grip * grip) : 0.42) + 0.38 * grip) * push,
    (bot.desiredSpeed + 1.62 + push * 1.15 - v) * 2
  );
  const traction = smooth(-3.4,-1.7,playerAccel);
  const baseline = Math.max(0.135 + drift * 0.82, chasing ? 0.68 * traction : 0);
  bot.gas = clamp(baseline + Math.max(demand, 0) * 0.36) * (1 - smooth(2, 5.1, -demand));
  bot.brake = clamp((baseline * 3.25 - drift * 1.84 - demand) * 0.17);
  if (v < 0.55 && demand <= 0) {
    bot.gas = bot.brake = 0;
  }
  if (p.speed < 0.68 && Math.abs(gap) > target - 0.3 && role * course >= 0) {
    bot.gas = 0;
    bot.brake = v > 0.42 ? 0.87 : 0;
  }
  if (playerAccel>0.1 && p.u>=0 && p.speed < 4 && role * gap > 0 && (gap < 6.6 || chasing)) {
    bot.gas = 1;
    bot.brake = 0;
  }
  // Check both sweeping bumpers before committing to the next transition.
  // Pedals remain independent. Do not constrain positions or clear contacts.
  if (rotor && course < -1 && course > -10 && v > 4) {
    const space = Math.min(clearance(c, p), clearance(c, p, 0.22), clearance(c, p, 0.4));
    const limit = mix(0.53, 0.57, Math.sqrt(grip));
    const pressure = smooth(limit, limit - 0.5, space) * 0.63;
    bot.brake = Math.max(bot.brake, pressure);
    bot.gas *= 1 - pressure;
  }
  // Closing speed and braking distance also work when the leader is coasting.
  if (chasing && course < 0 && course > -7 && v > 0.5) {
    const cue =
      smooth(1, 3.4, -playerAccel) * (1-smooth(5,9,v)) *
      smooth(-1.4, -0.18, v - p.speed);
    bot.brake = Math.max(bot.brake, cue);
    bot.gas *= 1 - cue;
    if (p.speed < 1.9 && -course < 4.95 && playerAccel < 0.1 && v > p.speed - 0.15) {
      bot.gas = 0;
      bot.brake = Math.max(bot.brake, 0.82);
    }
  }
  // A nudge at full lock may leave the rear swinging faster than the front
  // wheels can catch it. Lift before the rack saturates to recover rear grip.
  const excess = Math.abs(c.beta) / DEG - c.spec.lock;
  if (v > 4.5 && excess > -1) {
    bot.gas *= 1 - 0.93 * smooth(-1, 6, excess);
  }
  if (tandem && !chasing && v > 3) {
    c.guard = course > 0 && close ? overlapRisk(c, p, course, dv) : 0;
    return;
  }
  // Ignore a leader who has already slid off our line. Closing on a car
  // several metres to the side should never apply the player's brakes.
  c.guard = 0;
  if (!chasing && course >= 0 && v >= 2.5 && close) {
    const space = Math.min(clearance(p, c), clearance(p, c, 0.45));
    const ease = style ? clamp((1 - style.pace) * 5) : 0;
    const risk = 1 - smooth(0.5, (style ? 2.45 : 2.15) + ease * 0.6, space);
    c.guard = clamp(((tuning.span + ease * 0.65 - course) * 0.47 + dv * (0.53 + 0.15 * ease)) * close) * risk;
  }
}

// Predict the space the tail will sweep through, not just the current gap.
export function approachPressure(a, b, online = false) {
  if (a.speed < 3.4 || b.speed < 2.5 || a.u < 2 || b.gear === -1 || a.hand > 0.3) return 0;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const dist = Math.hypot(dx, dz);
  if (dist > 13 || dist < 0.4) return 0;
  const align = (a.vx * b.vx + a.vz * b.vz) / (a.speed * b.speed);
  if (align < 0.65) return 0;
  const ux = a.vx / a.speed,
    uz = a.vz / a.speed;
  if (dx * ux + dz * uz < 1.2) return 0;
  const delta = Math.abs(dz * ux - dx * uz);
  const closing = ((a.vx - b.vx) * dx + (a.vz - b.vz) * dz) / dist;
  const slip =
    smooth(0.25, 0.56, Math.min(Math.abs(a.beta), Math.abs(b.beta))) *
    (1 - smooth(0.07, 0.37, Math.abs(wrap(b.yaw - a.yaw))));
  const separation = Math.min(dist - mix(4.97, tuning.short, slip), clearance(a, b) - tuning.pressure);
  const correction = -separation * 0.48 + closing * 0.39 + Math.max(0, closing) ** 2 * 0.013;
  const line = 1 - smooth(1.42, online ? 2.45 : 3.68, delta);
  const forecast = clearance(a, b, online ? 0.26 : 0.71);
  const guard = (tuning.zone - forecast) * 0.87;
  const pressure = clamp(Math.max(correction * line, guard), 0, 0.9) * smooth(0.64, 0.92, align);
  // Delayed packets must not trigger a hard stop or prevent overtaking.
  if (online)
    return a.beta * b.beta > 0 ? Math.min(0.22, pressure) * smooth(0.12, 0.3, Math.abs(a.beta)) * line : 0;
  return pressure;
}

export function moderate(car, controls, rivals, dt, online = false, corner = 0) {
  let requested = Math.max(corner, online ? 0 : rivals[0]?.guard || 0);
  for (const other of rivals)
    if (!other.stale && !other.finished)
      requested = Math.max(requested, approachPressure(car, other, online));
  const pressure = (car.paceBrake = damp(car.paceBrake, requested, requested > car.paceBrake ? 16 : 8, dt));
  if (pressure < 0.015 || car.speed < 2.4 || car.u < 2 || controls.hand > 0 || car.handRecovery > 0)
    return controls;
  return {
    gas: (controls.gas || 0) * (1 - smooth(0.23, 0.74, pressure) * (requested === corner ? 0.52 : 1)),
    brake: Math.max(controls.brake || 0, pressure),
    steer: controls.steer,
    hand: controls.hand,
    analog: controls.analog,
    response: controls.response,
    clutch: controls.clutch,
    manual: controls.manual,
  };
}
