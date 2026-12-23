import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BufferGeometry, Float32BufferAttribute, Scene } from 'three';
import { SnowPack } from '../src/snowbank.js';
import { lampUniforms, placeLight, beamShadows } from '../src/lights.js';
import { Spray, Tracks } from '../src/effects.js';
import { Car } from '../src/physics.js';

test('Pressure modifies only snow under the bumpers and leaves a raised rim until restart', () => {
  const g = new BufferGeometry();
  g.setAttribute(
    'position',
    new Float32BufferAttribute([0, 0.48, 0, 1.11, 0.33, 0, 0, 0.42, 2.02, 7, 0.16, 2.9, 1.7, 0.28, 0], 3)
  );
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(10), 2));
  const snow = new SnowPack(g);
  const c = { x: 0, z: 0, yaw: 0 };
  assert.ok(snow.press(c).strength > 0.95);
  const uv = snow.pressure;
  assert.ok(uv.getX(0) > 0.98 && uv.getX(2) > 0.86);
  assert.ok(uv.getY(1) > 0.94 && uv.getX(1) < 0.12);
  assert.equal(uv.getX(3), 0);
  assert.equal(uv.getX(4), 0);
  assert.equal(snow.press(c), null);
  c.yaw = Math.PI / 2;
  snow.press(c);
  assert.ok(uv.getX(4) > 0.98 && uv.getX(2) > 0.86);
  snow.clear();
  assert.ok(uv.array.every((x) => x === 0));
  g.dispose();
});
test('All four sets of headlights move with their cars, retaining individual tint and brake signals', () => {
  const u = lampUniforms(),
    c = new Car();
  for (let i = 0; i < 4; i++) {
    c.x = 5 * i;
    c.yaw = Math.PI * i * 0.5;
    c.brake = i / 3;
    placeLight(u, i, c, { lights: i % 3 }, 0.11);
  }
  assert.equal(u.lightsOn.value, 4);
  assert.equal(u.carLight.value[0].w, -1);
  assert.ok(Math.abs(u.carLight.value[1].x - 4.89) < 1e-5);
  assert.equal(u.beam.value[0].x, 0);
  assert.equal(u.beam.value[1].x, 1);
  assert.ok(u.beam.value[2].y > 1);
  assert.equal(u.beam.value[3].z, 1);
});
test('A close leader masks the following headlights only within the forward cone', () => {
  const u = lampUniforms(),
    a = new Car(),
    b = new Car();
  b.z = -6;
  placeLight(u, 0, a, { lights: 0 }, 0);
  placeLight(u, 1, b, { lights: 0 }, 0);
  beamShadows(u);
  assert.ok(Math.abs(u.blocker.value[0].y - (6 - 1.73 - 0.28)) < 1e-5);
  assert.ok(u.blocker.value[1].y > 30);
  b.x = 5;
  placeLight(u, 1, b, { lights: 0 }, 0);
  beamShadows(u);
  assert.ok(u.blocker.value[0].y > 30);
});
test('Tyre tracks follow each car’s individual cosmetic wheel offset', () => {
  const tracks = new Tracks(new Scene(), lampUniforms());
  const c = new Car();
  c.x = c.z = c.yaw = 0;
  for (const shell of [0,1,2,3]) tracks.push(c,shell,0,{shell});
  const stock = tracks.previous.get(0).wheels;
  for (const shell of [1,2,3]) {
    const changed = tracks.previous.get(shell).wheels;
    for (let i=0;i<4;i++) {
      const shift = (i%2 ? 1 : -1)*(shell===3 ? 0.048 : 0.02);
      assert.ok(Math.abs(changed[i].x-stock[i].x-shift)<1e-6);
      assert.equal(changed[i].z,stock[i].z);
    }
  }
});

test('Four tyre ribbons use a bounded buffer and never bridge a recovery jump', () => {
  const tracks = new Tracks(new Scene(), lampUniforms()),
    c = new Car();
  tracks.push(c, 'me');
  c.z = -0.5;
  c.steerL = c.steerR = 0.3;
  tracks.push(c, 'me');
  assert.equal(tracks.top, 4);
  assert.notEqual(tracks.position.getZ(2), tracks.position.getZ(3));
  assert.equal(tracks.position.getZ(10), tracks.position.getZ(11));
  c.z = -50;
  tracks.push(c, 'me');
  assert.equal(tracks.top, 4);
  for (let i = 0; i < 2000; i++) {
    c.z += 0.17;
    tracks.push(c, 'me');
  }
  assert.equal(tracks.count, tracks.capacity);
  assert.ok(tracks.top < tracks.capacity);
  tracks.clear();
  assert.equal(tracks.mesh.geometry.drawRange.count, 0);
  assert.equal(tracks.previous.size, 0);
});

test('Rolling front tyres keep tread on the handbrake. Sideways rear paths stay broad and connected', () => {
  const tracks = new Tracks(new Scene(), lampUniforms());
  const c = new Car();
  c.hand = c.spin = 1;
  tracks.push(c, 'me');
  const wheel = tracks.previous.get('me').wheels[2];
  c.z = -0.42;
  tracks.push(c, 'me');
  assert.equal(tracks.fade.getW(0), 0);
  assert.equal(tracks.fade.getW(8), 1);
  for (let i = 0; i < 30; i++) {
    c.x += 0.28;
    c.z += i % 2 ? 0.014 : -0.014;
    tracks.push(c, 'me');
    const end = (tracks.top - 2) * 4;
    if (i > 0) {
      assert.ok(Math.abs(tracks.position.getZ(end + 2) - tracks.position.getZ(end + 3)) > 0.35);
      assert.ok(tracks.position.getZ(end + 2) > tracks.position.getZ(end + 3));
      assert.equal(tracks.position.getZ(end), tracks.position.getZ(end - 16 + 3));
    }
  }
  assert.equal(tracks.previous.get('me').wheels[2], wheel);
});

test('A wrapped tyre buffer draws each group exactly once, then drops expired marks on parked ice', () => {
  const tracks = new Tracks(new Scene(), lampUniforms());
  const c = new Car(),
    g = tracks.mesh.geometry;
  tracks.push(c, 'me');
  for (let i = 0; i < tracks.capacity / 4 + 5; i++) {
    c.z -= 0.2;
    tracks.push(c, 'me');
    tracks.tick(1 / 120);
  }
  assert.equal(tracks.count, tracks.capacity);
  assert.equal(g.drawRange.start, 5 * 4 * 6);
  assert.equal(g.drawRange.count, tracks.capacity * 6);
  const rows = g.index.array.slice(g.drawRange.start, g.drawRange.start + g.drawRange.count);
  assert.equal(new Set(rows).size, tracks.capacity * 4);
  assert.equal(rows[0], 5 * 4 * 4);
  assert.equal(rows.at(-1), 5 * 4 * 4 - 2);
  tracks.tick(9);
  assert.ok(tracks.count > 0 && tracks.count < tracks.capacity);
  assert.equal(g.drawRange.count, tracks.count * 6);
  tracks.tick(8.01);
  assert.equal(g.drawRange.count, 0);
  c.z -= 0.3;
  tracks.push(c, 'me');
  assert.equal(tracks.count, 0);
  c.z -= 0.3;
  tracks.push(c, 'me');
  tracks.tick(1 / 120);
  assert.equal(g.drawRange.count, 24);
});
function sprayPool() {
  const spray = Object.assign(Object.create(Spray.prototype), {
    count: 128,
    queue: Array.from({ length: 128 }, () => ({})),
    group: { geometry: {} },
  });
  spray.reset();
  return spray;
}
test('Wheelspin kicks up snow at launch and reverses the plume in reverse. A locked stationary car only exhales', () => {
  const make = (wheel) => {
    const car = new Car(),
      pool = sprayPool();
    Object.assign(car, { wheel, spin: 1, hand: !wheel ? 1 : 0, rpm: 4850 });
    for (let frame = 0; frame < 24; frame++) pool.emit(car, 1 / 60);
    assert.ok(pool.queue.some((p) => p.alive && p.kind === 2));
    return pool.queue.filter((p) => p.alive && p.kind !== 2);
  };
  const a = make(9),
    b = make(-9);
  assert.equal(make(0).length, 0);
  assert.ok(a.length >= 28 && a.length === b.length);
  assert.ok(a.every((p) => p.z > 1 && p.vz > 0));
  assert.ok(b.every((p) => p.z > 1 && p.vz < 0));
});
test('A clump of ice follows one ballistic arc and a smaller bounce at 30, 60 and 120 Hz', () => {
  const at = (hz, sec) => {
    const pool = sprayPool(),
      chip = pool.particle();
    Object.assign(chip, { kind: 1, x: 0, z: 0, y: 0.064, vx: 1.55, vy: 1.6, vz: 3.26, ttl: 1 });
    for (let i = 0; i < Math.round(hz * sec); i++) pool.tick(1 / hz, 0, false);
    return chip;
  };
  for (const h of [30, 60, 120]) {
    const peak = at(h, 0.2),
      bounce = at(h, 0.4),
      baseline = at(120, 0.4);
    assert.ok(Math.abs(peak.y - (0.064 + 0.2 * 1.6 - 4.905 * 0.04)) < 1e-8);
    assert.ok(bounce.alive && bounce.bounced && bounce.y > 0.01 && bounce.y < 0.03);
    for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz']) assert.ok(Math.abs(baseline[k] - bounce[k]) < 1e-8);
    assert.ok(!at(h, 0.5).alive);
  }
});
