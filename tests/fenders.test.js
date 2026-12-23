import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Matrix4, MeshBasicMaterial } from 'three';
import { Batch } from '../src/geometry.js';
import { shell } from '../src/body.js';
import { limits } from '../src/coach-doors.js';
import { AXLES, TRACK, dimensions } from '../src/dimensions.js';
import { fenderReach, wheelTrack } from '../src/fitment.js';
import { cleanConfig } from '../src/specs.js';
import { wheels } from '../src/wheels.js';
import { clamp, mix } from '../src/math.js';

function arches(model, choice, low) {
  const batches = () => Object.fromEntries(
    ['paint', 'metal', 'trim', 'decals', 'emissive'].map((key) => [key, new Batch()])
  );
  const parts = [];
  const b = {
    ...batches(),
    cfg: cleanConfig({ model, shell: choice, kit: 3, wheels: 4 }),
    size: dimensions(model),
    classic: model === 1,
    wagon: model === 2,
    low, coachbuilt: !low, workshop: !low,
    piece(_id, name) {
      if (!/^(Front|Rear) arch · /.test(name)) return b;
      const part = { ...b, ...batches(), axle: Number(name.startsWith('Rear')) };
      parts.push(part);
      return part;
    },
  };
  shell(b);
  assert.equal(parts.length, 4);
  return parts;
}

test('Flared wings replace the stamped lip and clear the rear door and tyre at full compression', () => {
  for (const model of [0, 1, 2]) for (const style of [1, 2, 3]) for (const low of [false, true]) {
    for (const { axle, cfg, trim, paint, metal } of arches(model, style, low)) {
      assert.equal(paint.idx.length === 0, style === 1);
      let radius = Infinity, door = Infinity, triangles = 0, width = 0;
      for (const { p, idx, n } of [trim, paint, metal]) {
        triangles += idx.length / 3;
        for (let i = 0; i < p.length; i += 3) {
          assert.ok(Math.hypot(n[i], n[i + 1], n[i + 2]) > 0.999);
          width = Math.max(width, Math.abs(p[i]));
        }
        // Project each outer edge into the wheel plane. Include the
        // middle of the edge, where the crown is closest to the tyre.
        for (let i = 0; i < idx.length; i++) {
          const a = 3 * idx[i], b = 3 * idx[i % 3 === 2 ? i - 2 : i + 1];
          if (Math.abs(p[a]) < 0.75 || Math.abs(p[b]) < 0.75) continue;
          const y = p[a + 1] - (0.299 + 0.05), z = p[a + 2] - AXLES[axle];
          const dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
          const t = clamp(-(dy * y + dz * z) / (dy * dy + dz * dz || 1));
          radius = Math.min(radius, Math.hypot(y + dy * t, z + dz * t));
          if (axle) for (let j = 0; j <= 10; j++) {
            const edge = limits(true, mix(p[a + 1], p[b + 1], j / 10))[1];
            door = Math.min(door, mix(p[a + 2], p[b + 2], j / 10) - edge);
          }
        }
      }
      // The front tyre sweeps a sphere at full lock. The rear stays straight.
      assert.ok(radius > (axle ? 0.3 : Math.hypot(0.298, 0.081)), 'tyre radius ' + radius);
      assert.ok(door > 0.007, 'door margin ' + door);
      assert.ok(triangles < (low ? 260 : 710), 'arch triangles ' + triangles);
      const bolt = !low && style !== 2 ? 0.004 : 0;
      assert.ok(Math.abs(width - fenderReach(cfg, 0.6) - bolt) < 0.0001);
    }
  }
});

test('Wheel centre, caps and fixed hubs follow the selected offset through workshop disassembly', () => {
  for (const style of [0, 1, 2, 3]) for (const rim of [0, 4]) {
    const root = new Group(), mat = new MeshBasicMaterial();
    const cfg = cleanConfig({ model: 1, shell: style, wheels: rim });
    const update = wheels(root, cfg, mat, false, mat, true);
    const matrix = new Matrix4();
    for (const extra of [0, 0.36, 0]) {
      update({ steerL: 1.11, steerR: 0.91, frontSpin: 0, rearSpin: 0, u: 0, v: 0, wheel: 0 },
        true, [extra, 0, 0]);
      for (let i = 0; i < 4; i++) {
        const axle = i >> 1;
        const track = TRACK[axle] + [0, 0.02, 0.02, 0.048][style];
        assert.equal(wheelTrack(cfg, axle), track);
        for (const mesh of root.children) {
          mesh.getMatrixAt(i, matrix);
          const x = track + (mesh.name === 'Hubs' ? 0 : extra);
          assert.ok(Math.abs(matrix.elements[12] - (i % 2 ? x : -x)) < 1e-6);
        }
      }
    }
  }
});
