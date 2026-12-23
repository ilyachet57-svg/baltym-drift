import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/physics.js';
import { PARTNERS, DEFAULT_PARTNER, MASTER_PARTNER, partnerId, partnerAppearance } from '../src/partners.js';
import { Run, Coach } from '../src/session.js';
import { clamp, wrap, DEG } from '../src/math.js';
import { clearance } from '../src/tandem.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';
import { TRACKS } from '../src/tracks.js';
import { winterBuilds } from '../src/winter-build.js';

test('Profiles remember a valid partner, keep previous mechanics as the default and avoid identical paints', () => {
  let value;
  const store = {
    getItem: () => value,
    setItem: (_, s) => {
      value = s;
    },
  };
  assert.equal(newProfile().partner, DEFAULT_PARTNER);
  assert.equal(new Set(PARTNERS.map((p) => p.name)).size, 4);
  for (const [i, p] of PARTNERS.entries()) {
    const base = newProfile();
    base.partner = i;
    saveProfile(base, store);
    assert.equal(readProfile(store).partner, i);
    assert.notEqual(partnerAppearance(i, p.paint).paint, p.paint);
    assert.equal(partnerAppearance(i, 0).number, p.number);
  }
  for (const v of [-1, 8, 2.1, '0', true, {}, null]) assert.equal(partnerId(v), DEFAULT_PARTNER);
});
test('All four partners brake for a stopped car and get going again on light and heavy builds', () => {
  for (let model = 0; model < 3; model++)
    for (const level of [0, 3])
      for (let i = 0; i < 4; i++) {
        const cfg = { model, tires: level, engine: level, rack: level, springs: level };
        const r = new Run(TRACKS[0], cfg, 0, 'pair', true);
        const partner = new Coach(r.track, 1.15, cfg, true, i);
        partner.reset(-17);
        for (let tick = 0; tick < 1440; tick++) {
          const input = tick < 468 || tick >= 1080 ? { gas: 1 } : { brake: r.car.speed > 1.45 ? 1 : 0 };
          partner.tandem(r);
          r.step(input, 2, [partner.car]);
          assert.ok(clearance(r.car, partner.car) > 0);
          if (tick === 1079) assert.ok(partner.car.speed < 0.6);
        }
        assert.ok(partner.car.speed > 6);
      }
});
test('Drive both roles on every config with four steering decisions per second, measure actual separation', () => {
  const results = PARTNERS.map(() => ({ gap: 0, samples: 0, near: 0, plan: 0 }));
  const counts = () => ({ bends: 0, slides: 0, drifting: 0, matched: 0, touches: 0 });
  const drift = PARTNERS.map(() => ({ lead: counts(), chase: counts() }));
  for (const [i, level] of PARTNERS.entries())
    for (const meFirst of [true, false])
      for (const t of TRACKS) {
        const r = new Run(t, {}, 0, 'pair', meFirst);
        const b = new Coach(t, 1.15, {}, meFirst, i);
        const row = results[i],
          c = r.car,
          input = { gas: 1, steer: 0 };
        const role = meFirst ? drift[i].chase : drift[i].lead;
        if (meFirst) b.reset(-17);
        for (let j = 0; j < 137 / STEP && !r.done; j++) {
          if (j % 30 === 0) {
            const aim = t.at(r.distance + clamp(c.speed * 1.5, 10, 29));
            const e = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - c.yaw + c.beta);
            input.steer = Math.abs(e) > 0.105 ? Math.sign(e) : 0;
          }
          const prev = b.dist;
          b.tandem(r);
          r.step(input, 2, [b.car]);
          assert.ok(Math.abs(b.dist - prev) < 1);
          assert.ok(Math.abs(b.car.beta) < 75 * DEG);
          if (j < 400) continue;
          // Count real signed slip through the bend. Steering into it or
          // sliding the wrong way through a transition is not enough.
          if (Math.abs(b.near.k) > 0.008) {
            role.bends++;
            if (Math.sign(b.near.k) * b.car.beta > 18 * DEG) role.slides++;
          }
          if (r.drifting) {
            role.drifting++;
            if (r.pair > 0) role.matched++;
          }
          if (!meFirst) continue;
          const space = clearance(c, b.car);
          row.samples++;
          row.plan += b.desiredSpeed;
          row.gap += Math.max(0, space);
          if (space < 1.6) row.near++;
        }
        role.touches += r.touches;
        assert.ok(r.done && r.pairTime > 5, level.name + ' / ' + t.name);
      }
  for (const [i, { lead, chase }] of drift.entries()) {
    const name = PARTNERS[i].name;
    assert.ok(lead.slides > lead.bends * (PARTNERS[i].leadPace ? 0.55 : 0.4), name + ' lead angle');
    assert.ok(chase.slides > chase.bends * 0.37, name + ' chase angle');
    assert.ok(lead.matched > lead.drifting * 0.48, name + ' lead sync');
    assert.ok(chase.matched > chase.drifting * 0.55, name + ' chase sync');
    assert.ok(lead.touches <= 3 * TRACKS.length && chase.touches <= 3 * TRACKS.length, name + ' contacts');
  }
  const mean = (key) => results.map((x) => x[key] / x.samples);
  const dist = mean('gap'),
    near = mean('near'),
    plan = mean('plan');
  assert.ok(dist[0] > dist[1] && dist[1] > dist[2] && dist[2] + 0.3 > dist[3], dist.join(' '));
  assert.ok(near[0] < near[1] && near[1] < near[2] && near[3] > 0.4, near.join(' '));
  for (let k = 1; k < 4; k++) assert.ok(plan[k] > plan[k - 1], plan.join(' '));
});
test('After being passed the leader can follow and then take the lead again', () => {
  const r = new Run(TRACKS[0], {}, 0, 'pair', false);
  const b = new Coach(r.track, 1.15, {}, false, 0);
  b.reset(r.distance - 5, 10);
  b.tandem(r);
  assert.equal(b.passed, true);
  b.dist = r.distance;
  b.tandem(r);
  assert.equal(b.passed, true);
  b.dist = r.distance + 4;
  b.tandem(r);
  assert.equal(b.passed, false);
});

test('Berkut leads on his own line regardless of a trailing driver lifting, stopping or spinning', () => {
  for (const track of TRACKS) {
    const chase = new Run(track, {}, 0, 'pair', false, 0);
    const stalled = new Run(track, {}, 0, 'pair', false, 0);
    const a = new Coach(track, 1.15, {}, false, MASTER_PARTNER);
    const b = new Coach(track, 1.15, {}, false, MASTER_PARTNER);
    // Compare the same leader with two followers. Keep the moving one
    // safely behind him and place the stationary one across the lane.
    stalled.car.reset({ ...track.at(-17), yaw: track.at(-17).yaw + Math.PI / 2 });
    for (let tick = 0; tick < 15 / STEP; tick++) {
      const target = a.dist - 7;
      chase.distance = target;
      chase.car.reset(track.at(target), a.car.speed);
      chase.near = track.nearest(chase.car.x, chase.car.z, chase.near.index);
      chase.car.throttle = 1;
      a.tandem(chase);
      b.tandem(stalled);
      assert.equal(a.dist, b.dist);
      assert.equal(a.car.yaw, b.car.yaw);
    }
    assert.ok(b.dist > 145 && b.car.speed > 6, track.name);
  }
});

test('Rotor trims up to eight percent when the chaser falls away and resumes on closing', () => {
  const track = TRACKS[1];
  const r = new Run(track, {}, 0, 'pair', false, 0);
  const target = (gap) => {
    const bot = new Coach(track, 1.15, {}, false, DEFAULT_PARTNER);
    r.distance = bot.dist - gap;
    r.car.reset(track.at(r.distance));
    r.near = track.nearest(r.car.x, r.car.z);
    bot.tandem(r);
    return bot.desiredSpeed;
  };
  const full = target(5);
  assert.equal(target(7), full);
  assert.ok(Math.abs(target(15) / full - 0.96) < 1e-6);
  assert.ok(Math.abs(target(40) / full - 0.92) < 1e-6);
  assert.equal(target(40), target(150));
  assert.equal(target(6), full);
  assert.equal(target(track.length + 6), full);
});

test('Leaders lap a stopped player without waiting, shunting the player or warping across the line', () => {
  for (const level of [DEFAULT_PARTNER, MASTER_PARTNER]) {
    for (const track of TRACKS) {
      const r = new Run(track, {}, 0, 'pair', false, 0);
      const bot = new Coach(track, 1.15, {}, false, level);
      for (let tick = 0; tick < 130 / STEP; tick++) {
        const previous = bot.dist;
        bot.tandem(r);
        const drive = tick < 5 / STEP;
        const pedals = drive
          ? { gas: 1 }
          : { brake: r.car.speed > 1.45 ? 1 : 0, hand: r.car.speed < 1.6 ? 1 : 0 };
        r.step(pedals, 2, [bot.car]);
        assert.ok(Math.abs(bot.dist - previous) < 0.55);
        if (tick > 8 / STEP) assert.ok(bot.car.speed > 3, track.name);
        if (bot.dist > track.length + r.distance + 18) break;
      }
      assert.ok(r.car.speed < 0.1);
      assert.ok(bot.dist > track.length + r.distance + 17, track.name);
      assert.equal(r.touches, 0);
      assert.equal(r.completed, 0);
      assert.equal(r.done, false);
    }
  }
});

test('A leader caught up with moving traffic passes a slow car and leaves room behind a fast one', () => {
  for (const speed of [5, 12]) {
    const track = TRACKS[1];
    const run = new Run(track, {}, 0, 'pair', false, 0);
    const bot = new Coach(track, 0, {}, false, MASTER_PARTNER);
    bot.reset(track.length - 60, 15);
    for (let tick = 0; tick < 27 / STEP; tick++) {
      run.distance = tick * STEP * speed;
      run.car.reset(track.at(run.distance), speed);
      run.near = track.nearest(run.car.x, run.car.z, run.near.index);
      bot.tandem(run);
      assert.ok(clearance(bot.car, run.car) > 0);
      assert.ok(bot.car.speed > 4);
    }
    const lead = bot.dist - track.length - run.distance;
    assert.ok(speed === 5 ? lead > 18 : lead < -4);
  }
});

test('A master a long way behind continues driving instead of relocating to the player', () => {
  const track = TRACKS[0];
  const run = new Run(track, {}, 0, 'pair', false, 0);
  const bot = new Coach(track, 0, {}, false, MASTER_PARTNER);
  run.distance = 100;
  run.car.reset(track.at(100), 15);
  run.near = track.nearest(run.car.x, run.car.z);
  bot.reset(0, 12);
  bot.tandem(run);
  assert.ok(bot.dist > 0 && bot.dist < 0.2);
  assert.equal(bot.passed, false);
  assert.equal(bot.setsPace(new Run(track, {}, 0, 'pair', true)), false);
  for (const level of [0, 1]) assert.equal(new Coach(track, 1.15, {}, false, level).setsPace(run), false);
});

test('Leaders survive crossed transitions on upgraded cars without spinning or locking bumpers', () => {
  const max = { model: 2, tires: 3, rack: 3, engine: 3, springs: 3 };
  for (const [track, setup, level, buttons, lift] of [
    [TRACKS[0], max, 0, true, false],
    [TRACKS[1], winterBuilds[1], MASTER_PARTNER, false, false],
    [TRACKS[1], winterBuilds[1], MASTER_PARTNER, false, true],
  ]) {
    const r = new Run(track, setup, 0, 'pair', false, 1);
    const b = new Coach(track, 1.15, setup, false, level);
    const c = r.car,
      input = { gas: 1, steer: 0 };
    for (let j = 0; j < 125 / STEP && !r.done; j++) {
      if (j % (buttons ? 30 : 11) === 0) {
        const aim = track.at(r.distance + clamp(c.speed * (buttons ? 1.5 : 1.45), 10, 29));
        const e = wrap(Math.atan2(aim.x - c.x, c.z - aim.z) - c.yaw + c.beta);
        input.steer = buttons ? (Math.abs(e) > 0.105 ? Math.sign(e) : 0) : clamp(e * 5, -1, 1);
        input.gas = lift ? (r.time % 9 > 7.5 ? 0.24 : 0.93) : 1;
      }
      const prev = b.dist;
      b.tandem(r);
      r.step(input, 2, [b.car]);
      assert.ok(Math.abs(b.dist - prev) < 1);
      assert.ok(Math.abs(b.car.beta) < 65 * DEG);
    }
    assert.ok(r.done && r.touches < 4);
  }
});
