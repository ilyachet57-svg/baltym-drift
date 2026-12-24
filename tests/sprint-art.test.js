import test from 'node:test';
import assert from 'node:assert/strict';
import { OrthographicCamera, Texture } from 'three';
import { course } from '../src/route-art.js';
import { lampUniforms } from '../src/lights.js';
import { iceRibbon, snowEdge } from '../src/course-surface.js';
import { ICE_PASS as t, TRACKS } from '../src/tracks.js';
import { Run } from '../src/session.js';

test('Sprint ice and snow extend to the staging and braking limits, old circuits remain closed', () => {
  for (const track of [t, TRACKS[0]]) {
    const ice = iceRibbon(track);
    const { position: pos, uv } = ice.attributes;
    const start = track.sprint ? -track.runIn : 0;
    const end = track.sprint ? track.length + track.runOut : track.length;
    assert.ok(Math.abs(uv.getY(0) * 24 - start) < 0.001);
    assert.ok(Math.abs(uv.getY(pos.count - 1) * 24 - end) < 0.001);
    for (let i = 0; i < pos.count; i += 4) {
      const a = uv.getY(i) * 24, b = uv.getY(i + 3) * 24;
      assert.ok(b > a && b - a <= track.ds + 0.001);
      if (i > 0) assert.equal(uv.getY(i), uv.getY(i - 1));
      if (a > start + 6 && a < end - 6) assert.ok(pos.getY(i) === 0);
      const p = track.at(a, -track.half - 1.72);
      assert.ok(Math.hypot(pos.getX(i) - p.x, pos.getZ(i) - p.z) < 0.001);
    }
    const gap = Math.hypot(pos.getX(0) - pos.getX(pos.count - 1), pos.getZ(0) - pos.getZ(pos.count - 1));
    assert.ok(track.sprint ? gap > 100 : gap < 0.001);
    for (const side of [-1, 1]) {
      const bank = snowEdge(track, side);
      assert.equal(bank[0].s, start);
      assert.equal(bank.at(-1).s, end);
      assert.ok(bank.some(p => p.s === 0));
      assert.ok(bank.some(p => p.s === track.length));
    }
    ice.dispose();
  }
});

test('Live 3D geometry has two labelled gantries, eight starting boxes and no shortcut in either mirror', () => {
  // Capture the actual atlas labels, avoiding a WebGL context or network.
  const labels = [];
  const context = new Proxy({ fillText: text => labels.push(text) }, {
    get: (target, name) => target[name] ?? (() => {}),
  });
  const doc = globalThis.document;
  const maps = {
    ice: lampUniforms(), sunShadow: { uniforms: {} },
    flags: new Texture(), gate: new Texture(), contact: new Texture(),
  };
  let root;
  try {
    globalThis.document = { createElement: () => ({ getContext: () => context }) };
    root = course(t, maps);
  } finally {
    if (doc === undefined) delete globalThis.document;
    else globalThis.document = doc;
  }
  assert.deepEqual(labels.slice(-5), ['А', 'СТАРТ', 'Б', 'ФИНИШ', 'СБРОСЬ ГАЗ']);
  const banner = root.children.find(obj => obj.material?.map === maps.passGate);
  const { position: pos, uv } = banner.geometry.attributes;
  const corners = [0, 0, 0, 0];
  for (let i = 0; i < pos.count; i++) {
    const face = Math.floor((1 - uv.getY(i)) * 4);
    if (!face) continue;
    const gate = t.at(face === 1 ? 0 : t.length);
    const along = (pos.getX(i) - gate.x) * Math.sin(gate.yaw) - (pos.getZ(i) - gate.z) * Math.cos(gate.yaw);
    assert.ok(face === 3 ? along > 12 && along < 16 : Math.abs(along) <= 0.4);
    corners[face]++;
  }
  assert.deepEqual(corners.slice(1), [8, 8, 8]);
  const cones = root.userData.cones.items;
  assert.ok(cones.length <= 180);
  for (const d of [-36, -4, t.length + 4, t.length + 36]) {
    for (const side of [-1, 1]) {
      const p = t.at(d, side * (t.half - 0.46));
      assert.ok(cones.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 0.001));
    }
  }
  // Inspect the paint in the same scene buffers as the timing stripes.
  const paint = root.children.find(obj => obj.material?.isMeshLambertMaterial && !obj.material.map);
  const v = paint.geometry.attributes.position;
  for (let slot = 0; slot < 8; slot++) {
    const car = new Run(t, {}, slot, 'online').car;
    for (const side of [-1, 1]) {
      const x = car.x + 2.25 * Math.sin(car.yaw) + side * 1.2 * Math.cos(car.yaw);
      const z = car.z - 2.25 * Math.cos(car.yaw) + side * 1.2 * Math.sin(car.yaw);
      let found = false;
      for (let i = 0; i < v.count; i++) {
        if (Math.hypot(v.getX(i) - x, v.getZ(i) - z, v.getY(i) - 0.014) < 0.001) {
          found = true;
          break;
        }
      }
      assert.ok(found, 'missing grid paint by slot ' + slot);
    }
  }
  // Cull with the whole lake in frame. An accidental last-to-first snow
  // triangle across the lake would be hundreds of metres in one dimension.
  const bank = root.children.find(obj => obj.geometry?.attributes.position === root.userData.snow.position);
  const camera = new OrthographicCamera(-800, 800, 800, -800, 0.1, 2000);
  camera.position.set(0, 1000, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  root.updateMatrixWorld();
  const geo = bank.geometry, vertices = geo.attributes.position;
  for (const view of [0, 1, 2]) {
    camera.userData.opticalView = view;
    bank.onBeforeRender(null, null, camera);
    const { start, count } = geo.drawRange;
    assert.ok(count > 0);
    for (let i = start; i < start + count; i += 3) {
      const a = geo.index.getX(i);
      for (let j = 1; j < 3; j++) {
        const b = geo.index.getX(i + j);
        const dx = vertices.getX(a) - vertices.getX(b), dz = vertices.getZ(a) - vertices.getZ(b);
        assert.ok(dx * dx + dz * dz < 100, 'unexpected snowbank bridge in view ' + view);
      }
    }
  }
});
