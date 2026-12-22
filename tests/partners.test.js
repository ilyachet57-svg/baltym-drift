import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/physics.js';
import { PARTNERS, DEFAULT_PARTNER, partnerId, partnerAppearance } from '../src/partners.js';
import { Run, Coach } from '../src/session.js';
import { clamp, wrap, DEG } from '../src/math.js';
import { clearance } from '../src/tandem.js';
import { newProfile, readProfile, saveProfile } from '../src/profile.js';
import { TRACKS } from '../src/tracks.js';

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
  for (const [i, level] of PARTNERS.entries())
    for (const meFirst of [true, false])
      for (const t of TRACKS) {
        const r = new Run(t, {}, 0, 'pair', meFirst);
        const b = new Coach(t, 1.15, {}, meFirst, i);
        const row = results[i],
          c = r.car,
          input = { gas: 1, steer: 0 };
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
          if (!meFirst) continue;
          const space = clearance(c, b.car);
          if (j < 400) continue;
          row.samples++;
          row.plan += b.desiredSpeed;
          row.gap += Math.max(0, space);
          if (space < 1.6) row.near++;
        }
        assert.ok(r.done && r.pairTime > 5, level.name + ' / ' + t.name);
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
