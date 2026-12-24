import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Texture } from 'three';
import { course } from '../src/route-art.js';
import { lampUniforms } from '../src/lights.js';
import { COURSES, COURSE_BY_ID, PLACE_BY_ID, ICE_PASS as track, legacyIcePass } from '../src/tracks.js';
import { PAIR_ROUTES, PLAYBACK_PLACES } from '../src/pair-routes.js';
import { LOT_ID, PLAZA } from '../src/plaza.js';
import { STEP } from '../src/physics.js';
import { Coach, Run } from '../src/session.js';
import { Tape } from '../src/motion.js';
import { ROOM_SIZE } from '../src/netcode.js';
import { newProfile, readProfile, saveProfile, reward } from '../src/profile.js';
import { snapshotProgress, applyProgress } from '../src/cloud-progress.js';
import { routes } from '../src/menu.js';
import { Statistics } from '../src/stats.js';
import { BoardPanel } from '../src/stats-ui.js';

test('The pass is selectable for solo, tandem and network races, with legacy IDs intact', () => {
  assert.equal(track.id, 8);
  assert.equal(PLACE_BY_ID[LOT_ID], PLAZA);
  assert.deepEqual(COURSES.map(t => t.id), [0, 1, 2, 3, 8]);
  assert.equal(PLAYBACK_PLACES[7], legacyIcePass());
  assert.deepEqual(PAIR_ROUTES.map(t => t.id), [5, 6]);
  for (const t of PLAYBACK_PLACES) {
    assert.equal(PLAYBACK_PLACES[t.id], t);
    assert.equal(COURSE_BY_ID[t.id], t.arena || t.localPair || t.id === 7 ? undefined : t);
    assert.equal(PLACE_BY_ID[t.id], t.localPair || t.id === 7 ? undefined : t);
  }
  for (const mode of ['solo', 'pair', 'online']) {
    const html = routes({ ...newProfile(), mode, track: track.id }, mode === 'online');
    assert.match(html, /class="routeItem chosen" data-value="8"/);
    assert.match(html, /Ледовый перевал/);
    assert.match(html, /3–4 мин/);
    assert.doesNotMatch(html, /NaN/);
  }
});

test('An open path has separate arches, straight extensions and eight correctly signed grid positions', () => {
  assert.equal(track.sprint, true);
  assert.equal(track.path.length, track.n + 1);
  const a = track.path[0], b = track.path.at(-1);
  assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 400);
  assert.equal(track.delta(track.length, 0), track.length);
  assert.equal(track.delta(0, track.length), -track.length);
  const last = track.length;
  for (const s of [-track.runIn, -11, 0, 7, last - 10, last, last + 12, last + track.runOut]) {
    const p = track.at(s, -1.75);
    for (const hint of [-1, 0, track.n - 1]) {
      const n = track.nearest(p.x, p.z, hint);
      assert.ok(Math.abs(n.s - s) < 1e-5, 'projection at ' + s);
      assert.ok(Math.abs(n.offset + 1.75) < 1e-5);
    }
  }
  assert.deepEqual(track.at(last + 500), track.at(last + track.runOut));
  assert.deepEqual(track.at(-500), track.at(-track.runIn));
  const positions = new Set();
  for (let slot = 0; slot < ROOM_SIZE; slot++) {
    const r = new Run(track, {}, slot, 'online', false, 0);
    assert.equal(r.lapLimit, 1);
    assert.ok(r.near.s < 0 && r.near.s > -track.runIn);
    assert.ok(Math.abs(r.near.s - r.distance) < 1e-5);
    positions.add([r.car.x, r.car.z].join(','));
  }
  assert.equal(positions.size, ROOM_SIZE);
});

test('Independent leaders cross the line, brake on the apron and stay there if the driver stops', () => {
  for (const level of [2, 3]) {
    const run = new Run(track, {}, 0, 'pair', false);
    const bot = new Coach(track, 1.15, {}, false, level);
    bot.reset(track.length - 65, 21);
    for (let i = 0; i < 15 / STEP; i++) bot.tandem(run);
    const end = track.at(track.length);
    const metres = (bot.car.x - end.x) * Math.sin(end.yaw) - (bot.car.z - end.z) * Math.cos(end.yaw);
    assert.ok(metres > 3 && metres < track.runOut - 3);
    assert.ok(Math.abs(bot.dist - track.length - metres) < .01);
    assert.ok(bot.car.speed < .1 && bot.car.gear >= 0);
  }
});

test('Both edges of the ice strip stay on their own hairpin, with room to accelerate between turns', () => {
  const straights = [];
  let length = 0;
  for (const p of track.path) {
    assert.ok(Math.hypot(p.x - track.cx, p.z - track.cz) + track.half + 15 < 207 * track.shoreScale);
    if (Math.abs(p.curv) < .0052) length += track.ds;
    else {
      if (length > 90) straights.push(length);
      length = 0;
    }
  }
  if (length > 90) straights.push(length);
  assert.ok(straights.length >= 3 && Math.max(...straights) > 200);
  assert.ok(track.clips.some(c => c.side === 1) && track.clips.some(c => c.side === -1));
  for (let s = -track.runIn; s < track.length + track.runOut; s += 2) {
    for (const side of [-1, 1]) {
      for (const extra of [1.72, 5.07]) { // Ice ribbon, then outermost snowbank vertices.
        const p = track.at(s, side * (track.half + extra));
        const nearest = track.nearest(p.x, p.z);
        assert.ok(Math.abs(track.delta(nearest.s, s)) < track.ds, 'offset fold near ' + s);
      }
    }
  }
});

test('The full course fits the cone replay budget and retains valid snow indices in both mirrors', () => {
  const maps = {
    ice: lampUniforms(), sunShadow: { uniforms: {} },
    flags: new Texture(), gate: new Texture(), passGate: new Texture(), contact: new Texture(),
  };
  const root = course(track, maps);
  assert.ok(root.userData.cones.items.length <= 180);
  const camera = new PerspectiveCamera(64, 1.9, 0.1, 280);
  camera.position.set(0, 3, 8);
  camera.updateMatrixWorld();
  root.updateMatrixWorld();
  const bank = root.children.find(obj => obj.geometry?.attributes.position === root.userData.snow.position);
  const geo = bank.geometry;
  const vertices = geo.attributes.position.count;
  assert.ok(vertices < 300000, 'dense loose snow doubles the vertex budget on the long pass');
  assert.ok(geo.attributes.position.array.every(Number.isFinite));
  for (const view of [0, 1, 2]) {
    camera.userData.opticalView = view;
    bank.onBeforeRender(null, null, camera);
    const { start, count } = geo.drawRange;
    assert.ok(count > 0 && start + count <= geo.index.count);
    assert.ok(geo.index.array.subarray(start, start + count).every(i => i < vertices));
  }
});

test('A stock car and an independent tandem partner finish both roles in three to four minutes', () => {
  for (const lead of [true, false]) {
    const profile = newProfile();
    const cfg = profile.garage[0];
    const run = new Run(track, cfg, 0, 'pair', lead, lead ? 0 : 3);
    const pilot = new Coach(track, 0);
    pilot.car = run.car;
    const bot = new Coach(track, 1.15, cfg, lead, 2);
    if (lead) bot.reset(-17);
    const others = [bot.car];
    const tape = new Tape(track.id, track.theme, 'pair', cfg, [[bot.car.id, cfg]]);
    const start = run.car.x;
    for (let tick = 0; tick < 240 / STEP && !run.done; tick++) {
      if (tick % 6 === 0) {
        pilot.near = run.near;
        pilot.plan(.94);
      }
      const prev = bot.dist;
      bot.tandem(run);
      assert.ok(Math.abs(bot.dist - prev) < 2);
      assert.ok(Math.abs(bot.near.offset) < track.half);
      tape.capture(run.car, others);
      run.step(pilot, 2, others);
    }
    assert.equal(run.completed, 1);
    assert.equal(run.done, true);
    assert.ok(Math.abs(run.near.s - track.length) < .3);
    assert.equal(run.check, track.gates);
    assert.ok(run.time >= 180 && run.time <= 240, 'lap time ' + run.time);
    assert.ok(run.pairTime > 25);
    const replay = Tape.restore(tape.pack(), PLAYBACK_PLACES);
    assert.ok(Math.abs(replay.duration - run.time) < .1);
    assert.ok(Math.abs(replay.sample(0).car.x - start) < .001);
    assert.equal(replay.sample(195).others.length, 1);
    reward(profile, run);
    assert.equal(profile.records[track.id].score, run.bestLapScore);
  }
});

test('The five-minute ring keeps all eight racers in order, rejects excess drivers and wrong capacities', () => {
  const tape = new Tape(track.id, 1, 'online', {});
  const foes = Array.from({ length: ROOM_SIZE - 1 }, (_, i) => ({ id: 'car' + i, x: i }));
  for (const foe of foes) tape.join(foe.id, {});
  tape.join('overflow', {});
  assert.equal(tape.drivers.length, 8);
  for (let i = 0; i <= 310 / STEP; i++) tape.capture({ x: i * STEP, dents: 1 }, foes, 2 * i * STEP);
  const raw = tape.pack();
  const replay = Tape.restore(raw, PLAYBACK_PLACES);
  assert.equal(replay.duration, 300);
  for (const s of [0, 120, 200, 295, 300]) {
    const { car, others } = replay.sample(s);
    assert.equal(car.x, s + 10);
    assert.equal(car.mileage, car.x * 2);
    assert.equal(car.dents, 1);
    assert.equal(others.length, 7);
  }
  assert.equal(Tape.restore({ ...raw, track: 1 }, PLAYBACK_PLACES), null);
  assert.equal(Tape.restore({ ...raw, drivers: [...raw.drivers, raw.drivers[0]] }, PLAYBACK_PLACES), null);
});

test('Local selection, cloud record restore and leaderboard filters preserve the pass independently', () => {
  const data = new Map();
  const storage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  const p = { ...newProfile(), enrolled: true, name: 'Снег', track: 7 };
  p.records[1] = { score: 1040, time: 50, stars: 0 };
  p.records[7] = { score: 9300, time: 202, stars: 2 };
  p.records[track.id] = { score: 6331, time: 217, stars: 2 };
  assert.ok(saveProfile(p, storage));
  const saved = readProfile(storage);
  assert.equal(saved.track, track.id);
  assert.deepEqual(saved.records, p.records);
  const otherDevice = newProfile();
  assert.ok(applyProgress(snapshotProgress(saved, storage), otherDevice, storage));
  assert.deepEqual(otherDevice.records, p.records);
  assert.equal(otherDevice.track, 0); // Device preferences stay local.
  const stats = new Statistics(otherDevice, { storage, url: '' });
  stats.track = String(track.id);
  stats.scope = 1;
  let panel;
  new BoardPanel(stats, (_, html) => { panel = html; }).show();
  assert.match(panel, /value="t8" selected/);
  assert.match(panel, /<span>Ледовый перевал<\/span>/);
});

test('An archived five-minute v1 replay keeps the old loop and its original coordinates', () => {
  const original = legacyIcePass();
  assert.equal(original.id, 7);
  assert.equal(original.at(0).z, 0);
  assert.ok(Math.abs(original.length - 3153.1831) < .001);
  assert.ok(Math.abs(original.delta(1, original.length - 1) - 2) < 1e-5);
  const film = new Tape(7, 1, 'solo', {});
  for (let i = 0; i <= 216 / STEP; i++) film.capture(original.at(i * STEP * 15), []);
  const replay = Tape.restore(film.pack(), PLAYBACK_PLACES);
  assert.equal(replay.duration, 216);
  assert.equal(PLAYBACK_PLACES[replay.track], original);
  const car = replay.sample(211).car, pos = original.at(211 * 15);
  assert.ok(Math.hypot(car.x - pos.x, car.z - pos.z) < 1e-4);
});
