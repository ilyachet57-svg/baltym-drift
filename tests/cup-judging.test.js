import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP, Car } from '../src/physics.js';
import { DEG } from '../src/math.js';
import { TRACKS } from '../src/tracks.js';
import { CUP_TRACKS, turnAt, laneAt, TRANSFER } from '../src/cup-course.js';
import { bumper, clipQuality, LineJudge, ChaseJudge } from '../src/judging.js';
import { markCup } from '../src/cup-marks.js';
import { callout, scheme } from '../src/cup-guide.js';
import { CupRun } from '../src/cup-run.js';
import { STOCK } from '../src/cup-drivers.js';
import { newProfile, reward } from '../src/profile.js';
import { recordBody } from '../src/damage.js';

const first = CUP_TRACKS[0],
  p = first.cup;
const car = (deg = 28) => Object.assign(new Car(), { u: 14, speed: 16, beta: deg * DEG, yaw: deg * DEG });
const tangent = (offset = 0) => ({ offset, k: 0, yaw: 0 });
function judgePass(track, offset, control = () => {}, end = track.cup.finish) {
  const j = new LineJudge(track),
    c = car(),
    stage = track.cup;
  for (let n = 0; n < 10000 && !j.done; n++) {
    const s = stage.start - 0.5 + n * 0.25;
    if (s > end) break;
    c.yaw = c.beta = stage.angle * DEG * turnAt(stage, s);
    const hit = control(c, s, stage) || 0;
    j.step(c, tangent(offset(s)), s, 1 / 64, hit);
  }
  return j;
}
test('four surveyed sectors share the lake paths but keep their own start, switches, zones and finish', () => {
  assert.equal(CUP_TRACKS.length, 4);
  assert.deepEqual(
    CUP_TRACKS.map((t) => t.cup.zones.length),
    [4, 6, 6, 7]
  );
  for (const [id, t] of CUP_TRACKS.entries()) {
    const stage = t.cup,
      lap = TRACKS[id];
    assert.equal(t.path, lap.path);
    assert.ok(lap.clips.length > 0);
    assert.equal(lap.cup, undefined);
    assert.equal(t.clips.length, 0);
    assert.ok(stage.start - stage.spawn >= 60);
    assert.ok(stage.finish < t.length);
    assert.ok(
      stage.zones.every(
        (z, i) =>
          turnAt(stage, z.centre) === z.turn &&
          z.start >= (stage.zones[i - 1]?.end || stage.start) &&
          z.end < stage.finish - 4
      )
    );
    for (const s of stage.switches) {
      assert.equal(turnAt(stage, s), 0);
      assert.equal(turnAt(stage, s - TRANSFER - 1), -turnAt(stage, s + TRANSFER + 1));
    }
    for (let s = stage.spawn; s < stage.finish; s++) assert.ok(Math.abs(laneAt(stage, s)) < t.half - 1);
    const svg = scheme(t);
    assert.ok(!/NaN|undefined|Infinity/.test(svg));
    let cones = 0,
      quads = 0;
    const valid = (...args) => {
      assert.ok(args.flat().every(Number.isFinite));
    };
    markCup(t, {
      lit: {
        quad(...args) {
          valid(...args);
          quads++;
        },
      },
      stake: valid,
      cone(...args) {
        valid(...args);
        cones++;
      },
    });
    assert.equal(cones, 12 + stage.zones.filter((z) => z.kind === 'IC').length);
    assert.ok(quads > 100);
  }
});
test('probe the actual rear corner at an outside mark and front corner at an inside one', () => {
  const c = car(),
    oz = p.zones[0],
    ic = p.zones.at(-1),
    q = tangent();
  const rear = bumper(c, q, 100, oz),
    nose = bumper(c, q, 100, ic);
  assert.ok(rear.s < 100 && nose.s > 100);
  assert.ok(rear.depth > 1.5 && nose.depth > 1.5);
  assert.equal(clipQuality(oz, oz.start - 0.01, oz.edge), 0);
  assert.equal(clipQuality(oz, oz.start + 1, oz.edge), 1);
  assert.equal(clipQuality(oz, oz.start + 1, 0), 0);
  assert.equal(clipQuality(ic, ic.centre, ic.edge), 1);
  assert.equal(clipQuality(ic, ic.centre, ic.edge + 4), 0);
  assert.ok(clipQuality(ic, ic.centre, ic.edge - 1.6) > clipQuality(ic, ic.centre, ic.edge + 1.6));
});
test('a short touch fills TG, not a long OZ; an inside clip is awarded only once', () => {
  const [outside, touch, , inside] = p.zones;
  const offset = (s) =>
    Math.abs(s - outside.centre) < 1 || Math.abs(s - touch.centre) < 1
      ? -8.8
      : Math.abs(s - inside.centre) < 3
        ? inside.edge - 2
        : 0;
  const j = judgePass(first, offset);
  assert.ok(j.fills[0] > 0.02 && j.fills[0] < 0.14);
  assert.equal(j.fills[1], 1);
  assert.equal(j.fills[2], 0);
  assert.equal(j.fills[3], 1);
  assert.equal(j.angle, 40);
  assert.equal(j.style, 20);
  assert.ok(j.score < 80);
  const a = judgePass(first, (s) => laneAt(p, s));
  assert.equal(a.score, 100);
  assert.equal(a.zero, '');
  const held = judgePass(
    first,
    (s) => laneAt(p, s),
    (c) => {
      c.hand = 1;
    }
  );
  assert.ok(held.style < 11);
  const rough = judgePass(
    first,
    (s) => laneAt(p, s),
    (c, s) => (s > 85 && s < 90 ? 0.28 : 0)
  );
  assert.equal(rough.hits, 1);
  assert.ok(rough.score < a.score - 3);
});
test('sweeping back and forth over a scored metre cannot earn it again', () => {
  const j = judgePass(
      first,
      () => -8,
      () => {},
      82
    ),
    c = car();
  const before = j.report();
  for (let k = 0; k < 200; k++) j.step(c, tangent(-9), k % 2 ? 82 : 81, STEP);
  assert.deepEqual(j.report(), before);
  j.step(c, tangent(-7), 75, STEP);
  assert.equal(j.zero, 'Сход с конфига');
  assert.equal(j.score, 0);
});
test('zeros distinguish no initiation, straightening, opposite drift, spin, stop and going off', () => {
  for (const [cause, change] of [
    [
      'Нет постановки',
      (c, s) => {
        c.beta = 0;
      },
    ],
    [
      'Распрям',
      (c, s) => {
        if (s > 100) c.beta = 0;
      },
    ],
    [
      'Оппозит',
      (c, s) => {
        if (s > 100) c.beta = -19 * DEG;
      },
    ],
    [
      'Разворот',
      (c, s) => {
        if (s > 100) c.beta = 82 * DEG;
      },
    ],
    ['Вылет в бруствер', (c, s) => (s > 100 ? 1.44 : 0)],
  ]) {
    const j = judgePass(first, (s) => laneAt(p, s), change);
    assert.equal(j.zero, cause);
    assert.equal(j.score, 0);
    assert.ok(j.done && j.fraction < 1);
  }
  const stopped = judgePass(
    first,
    () => 0,
    () => {},
    80
  );
  const c = car();
  c.speed = c.u = 0;
  for (let i = 0; i < 190; i++) stopped.step(c, tangent(), 80, STEP);
  assert.equal(stopped.zero, 'Остановка');
  const late = judgePass(
    first,
    () => 0,
    (c, s) => {
      if (s < p.start + 9) c.beta = 0;
    }
  );
  assert.ok(late.late && late.style < 17 && !late.zero);
});
test('the marked transfer window allows a clean side change and scores the exit', () => {
  for (const t of CUP_TRACKS) {
    const j = judgePass(t, (s) => laneAt(t.cup, s));
    assert.equal(j.zero, '');
    assert.equal(j.transitions, t.cup.switches.length);
    assert.ok(j.score <= 100 && j.score > 98);
    assert.equal(j.fraction, 1);
  }
});
test('the stock demonstration uses physical inputs and reaches all 23 marks in the real Run', () => {
  const profile = newProfile();
  const before = JSON.stringify(profile);
  for (const t of CUP_TRACKS) {
    const r = new CupRun(t, { model: 2, tires: 3 }, { type: 'demo' });
    assert.equal(r.car.spec.id, '2105');
    assert.match(callout(r)[0], /Постановка/);
    let ticks = 0;
    const seen = new Set();
    while (!r.done && ++ticks < STEP ** -1 * 51) {
      seen.add(callout(r)[0].split(' ')[0]);
      r.step({ gas: 0, steer: -1 }, 0);
    }
    const rep = r.result().self;
    assert.ok(r.done && !rep.zero && r.time > 20);
    assert.ok(rep.fills.every((n) => n >= 95));
    assert.ok(rep.score >= 79 && rep.score <= 100);
    assert.equal(rep.score, Math.round(rep.parts.reduce((a, b) => a + b) * 10) / 10);
    assert.equal(rep.transitions, r.plan.switches.length);
    for (const z of r.plan.zones) assert.ok(seen.has(z.label), z.label);
    assert.equal(reward(profile, r), 0);
    assert.equal(recordBody(profile, r), false);
    assert.equal(r.reward, 0);
    assert.equal(r.completed, 0);
    assert.equal(r.flow.linked, 0);
  }
  assert.equal(JSON.stringify(profile), before);
});

test('both cup demonstrations keep their calibrated inputs across driver assistance changes', () => {
  for (const track of CUP_TRACKS) {
    for (const buttons of [false, true]) {
      const play = (levels) => {
        const demo = new CupRun(track, STOCK, { type: 'demo', buttons });
        for (let tick = 0; !demo.done && tick < 60 / STEP; tick++) {
          // The game applies the profile to the car before every simulation step.
          const percent = levels[Math.floor(tick * STEP) % levels.length];
          demo.car.assistPercent = percent;
          demo.step({}, percent === 0 ? 0 : percent <= 50 ? 1 : 2);
        }
        assert.ok(demo.done && !demo.lineJudge.zero, track.cup.label + ' ' + levels);
        return demo.result().self;
      };
      const reference = play([100]);
      for (const levels of [[0], [50], [75], [0, 50, 100, 25, 95]]) {
        assert.deepEqual(play(levels), reference);
      }
    }
  }
  const pilot = new CupRun(first, STOCK, { type: 'train' });
  for (const percent of [0, 50, 75, 100, 30]) {
    pilot.car.assistPercent = percent;
    pilot.step({ gas: 1 }, percent === 0 ? 0 : percent <= 50 ? 1 : 2);
    assert.equal(pilot.car.assistPercent, percent);
  }
});

function follow(gap, off = 0, angle = 28, spin = 0) {
  const judge = new ChaseJudge(first);
  const lead = { car: car(), near: tangent() };
  const chase = { car: car(angle), near: tangent(off) };
  chase.car.r = spin;
  for (let s = p.start; s <= p.finish && !judge.done; s += 0.25) {
    lead.distance = s;
    chase.distance = s - gap;
    lead.car.z = -s;
    chase.car.z = gap - s;
    chase.car.x = off;
    judge.step(lead, chase, 1 / 64);
  }
  return judge;
}
test('door-to-door chase rewards proximity, matching slide and line, not merely speed', () => {
  const door = follow(3.2);
  assert.deepEqual(door.report().parts, [40, 30, 20, 10]);
  assert.equal(door.score, 100);
  assert.ok(door.best > 10);
  assert.ok(follow(11).score < 70);
  assert.ok(follow(5, 5).parts[2] < 1);
  assert.equal(follow(4, 0, 55).parts[3], 0);
  assert.equal(follow(4, 0, 28, 1.4).parts[1], 0);
  assert.equal(follow(-3).zero, 'Обгон лидера');
  assert.equal(follow(45).zero, 'Отстал от лидера');
  assert.equal(follow(5, 0, 2).zero, 'Распрям в погоне');
});
test('withdrawal never award full drift credits or alter the car in the garage', () => {
  const r = new CupRun(first, STOCK, { type: 'battle', rival: 2, lead: false });
  assert.equal(r.distance, first.cup.spawn - 6.9);
  assert.equal(r.foe.dist, p.spawn);
  r.step({ brake: 1 });
  assert.equal(r.time, 0);
  r.step({ gas: 1 });
  r.withdraw();
  assert.equal(r.result().self.zero, 'Сход');
  assert.deepEqual(r.result().points, [0, 100]);
  assert.equal(r.reward, 0);
});
