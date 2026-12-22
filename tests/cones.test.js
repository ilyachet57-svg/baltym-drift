import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP, Car } from '../src/physics.js';
import { ConeField, edgeMarkers, support } from '../src/cones.js';
import { Tape } from '../src/motion.js';
import { PLACES, TRACKS } from '../src/tracks.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { markCup } from '../src/cup-marks.js';
import { markSchool } from '../src/school-marks.js';
import { schoolTrack } from '../src/school-track.js';
import { PLAZA } from '../src/plaza.js';

const marker = { x: 0, z: 0, scale: 1.26 };
const far = { x: 77, z: 63, yaw: 0, vx: 0, vz: 0 };
function hit(v, offset = 0, reverse = false) {
  const f = new ConeField([{ ...marker, x: offset }]);
  const sign = reverse ? -1 : 1;
  const c = { x: 0, z: sign * 3.1, yaw: 0, vx: 0, vz: -v * sign, r: 0 };
  let peak = 0,
    spin = 0,
    bounces = 0,
    prev = 0;
  const q = f.items[0];
  for (let i = 0; i < 960; i++) {
    c.z += c.vz * STEP;
    f.step(c, []);
    assert.equal(c.vz, -v * sign);
    peak = Math.max(peak, q.y);
    spin = Math.max(spin, Math.abs(q.turn));
    assert.ok(q.y >= support(q.tilt, q.k) - 1e-8);
    if (prev < 0 && q.vy > 0) bounces++;
    prev = q.vy;
  }
  return { peak, spin, bounces, q, hits: f.hits };
}
test('Direct hits pitch, bounce and settle. Slow pushes, glances, reverse and clear misses are distinct', () => {
  const light = hit(0.62),
    slow = hit(5),
    hard = hit(14),
    glance = hit(14, 1),
    reverse = hit(14, 0, true),
    miss = hit(32, 1.08);
  assert.equal(hard.hits, 1);
  assert.equal(light.hits, 1);
  assert.ok(-light.q.z > 4 && -light.q.z < 4.2 && Math.abs(light.q.tilt) < 0.02);
  assert.ok(hard.peak > slow.peak + 0.26 && hard.spin > slow.spin && hard.bounces >= 1);
  assert.ok(-hard.q.z > -glance.q.z && glance.q.x > 1.8);
  assert.ok(hard.q.grounded && !hard.q.active && Math.abs(hard.q.tilt) > 1.57);
  assert.ok(reverse.q.z > 8 && Math.abs(hard.q.z + reverse.q.z) < 0.01);
  assert.equal(miss.hits, 0);
  assert.equal(miss.q.tilt, 0);
});
test('A slow bumper pushes without repeated hits, even with fresh online poses. Backing away leaves the cone to settle', () => {
  const f = new ConeField([marker]),
    q = f.items[0];
  let z = 3;
  for (let i = 0; i < 460; i++) {
    z -= 1.1 * STEP;
    f.step(far, [{ id: 'one', x: 0, z, yaw: 0, vx: 0, vz: -1.1 }]);
    if (i > 100) assert.ok(z - q.z > 2.25 && z - q.z < 2.31);
  }
  assert.equal(f.hits, 1);
  const released = q.z;
  for (let i = 0; i < 210; i++) {
    z += 2 * STEP;
    f.step(far, [{ id: 'one', x: 0, z, yaw: 0, vx: 0, vz: 2 }]);
  }
  assert.ok(!q.active && q.z < released && q.z > released - 0.5);
  for (let i = 0; i < 90; i++) {
    z -= 11 * STEP;
    f.step(far, [{ id: 'one', x: 0, z, yaw: 0, vx: 0, vz: -11 }]);
  }
  assert.equal(f.hits, 2);
  assert.ok(q.z < released - 3);
});
test('At high speed a swept corner still catches a glancing blow on either side', () => {
  const a = hit(32, 1),
    b = hit(32, -1);
  assert.equal(a.hits, 1);
  assert.equal(b.hits, 1);
  assert.ok(a.q.x > 1.5 && b.q.x < -1.5);
  assert.ok(Math.abs(a.q.z - b.q.z) < 0.01);
});
test('Tail sweep, avoiding a parked or stale car and sharing energy with nearby cones', () => {
  const f = new ConeField([{ x: -0.94, z: 1.56, scale: 1.25 }]);
  const car = { x: 0, z: 0, vx: 0, vz: 0, r: 3, yaw: 0 };
  f.step(far, [
    { ...car, stale: true },
    { ...car, parked: true },
  ]);
  assert.equal(f.hits, 0);
  f.step(far, [car]);
  assert.equal(f.hits, 1);
  assert.ok(f.items[0].vx < -3);
  const pair = new ConeField([marker, { ...marker, z: -1.1 }]);
  pair.step({ x: 0, z: 2.21, yaw: 0, vx: 0, vz: -9 }, []);
  for (let i = 0; i < 360; i++) pair.step(far, []);
  assert.equal(pair.hits, 1);
  assert.ok(pair.items[1].z < -2);
});
test('A snow bank catches the base at the boundary instead of losing it behind the wall', () => {
  const field = new ConeField([{ x: 0, z: -135, scale: 1.22 }], PLAZA);
  field.step({ x: 0, z: -133, yaw: 0, vx: 0, vz: -22 }, []);
  for (let i = 0; i < 850; i++) field.step(far, []);
  const q = field.items[0];
  assert.ok(q.z < -137 && q.z > -140);
  assert.equal(q.active, false);
});
test('Marker layouts are stable and fit the replay channel budget for every venue', () => {
  for (const t of [...TRACKS, ...CUP_TRACKS, PLAZA, ...Array.from({ length: 6 }, (_, i) => schoolTrack(i))]) {
    const list = edgeMarkers(t);
    const draw = t.cup ? markCup : t.school ? markSchool : null;
    draw?.(t, { lit: { quad() {} }, stake() {}, cone: (x, z, scale) => list.push({ x, z, scale }) });
    const field = new ConeField(list, t);
    assert.ok(list.length >= 20 && list.length < 180);
    for (const q of field.items) assert.ok(Number.isFinite(q.x + q.z + q.y + q.k));
    assert.equal(field.version, 0);
    for (let i = 0; i < 3; i++) field.step(far, []);
    assert.equal(field.hits, 0);
  }
});
test('A sparse saved tape plays the airborne cone at the same time and can rewind across the hit', () => {
  const f = new ConeField([marker, { x: 10, z: 0 }]),
    car = new Car();
  const t = new Tape(0, 0, 'solo', {});
  car.reset({ x: 0, z: 12, yaw: 0 }, 14);
  for (let i = 0; i < 920; i++) {
    car.z += car.vz * STEP;
    f.step(car, []);
    t.record(car, [], 0, null, f);
  }
  const save = t.pack();
  assert.equal(save.cones.length, 1);
  assert.ok(save.cones[0].data.length < save.count * 6);
  const replay = Tape.restore(save, PLACES);
  const scene = new ConeField([marker, { x: 10, z: 0 }]);
  const read = (film, time) => {
    film.playCones(scene, time);
    const { x, y, z, tilt, yaw } = scene.items[0];
    return [x, y, z, tilt, yaw].map((v) => +v.toFixed(3));
  };
  const mid = read(t, 0.98);
  assert.ok(mid[1] > 0.6);
  assert.deepEqual(read(replay, 0.98), mid);
  assert.ok(read(replay, 6.8)[2] < -11);
  assert.deepEqual(read(replay, 0.2), [0, +support(0, marker.scale).toFixed(3), 0, 0, 0]);
  assert.deepEqual(read(replay, 0.98), mid);
  // Corrupt effect data disables that layer only. Older car-only tapes
  // continue to play with the same course and pilot.
  save.cones[0].data[2] = NaN;
  const old = Tape.restore(save, PLACES);
  assert.ok(old.sample(1).car);
  assert.equal(old.cones, undefined);
});
test('An early fallen marker is preserved at the start of a rolling three-minute recording', () => {
  const c = new Car(),
    t = new Tape(0, 0, 'solo', {}),
    f = new ConeField([marker]);
  c.reset({ x: 0, z: 3, yaw: 0 }, 12);
  for (let i = 0; i < 190 / STEP; i++) {
    c.z += c.vz * STEP;
    f.step(c, []);
    t.record(c, [], 0, null, f);
  }
  const save = t.pack();
  assert.equal(save.cones[0].data.length, 6);
  assert.equal(save.cones[0].data[0], 0);
  const replay = Tape.restore(save, PLACES);
  assert.equal(replay.duration, 180);
  const scene = new ConeField([marker]);
  replay.playCones(scene, 0);
  assert.ok(Math.abs(scene.items[0].z - f.items[0].z) < 0.001);
});
