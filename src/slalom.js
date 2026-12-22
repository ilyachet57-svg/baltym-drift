import { Batch, matte } from './geometry.js';
import { receiveLamps } from './lights.js';
import { castSun } from './sun-shadow.js';
import { clamp } from './math.js';
import { CENTRE, FOOT, SOLE, HEIGHT, TOP, ConeField, support } from './cones.js';
import { DynamicDrawUsage, InstancedMesh, Matrix4 } from 'three';

function body() {
  const b = new Batch();
  const rubber = 0x171f2d,
    orange = 0xff4b13;
  b.box(0, SOLE / 2 - CENTRE, 0, FOOT * 2, SOLE, FOOT * 2, rubber);
  const at = (y) => [0, y - CENTRE, 0];
  const radius = (y) => TOP + ((0.145 - TOP) * (HEIGHT - y)) / (HEIGHT - SOLE);
  // The foot, reflective tape, hollow neck and inner lip all follow the
  // same rigid transform. Shared geometry regardless of marker count.
  const bands = [SOLE, 0.136, 0.208, 0.29, 0.382, HEIGHT];
  for (let i = 1; i < bands.length; i++) {
    const a = bands[i - 1],
      z = bands[i];
    b.pipe(at(a), at(z), radius(a), i % 2 ? orange : 0xfffbea, 9, radius(z), true);
  }
  b.pipe(at(HEIGHT - 0.011), at(HEIGHT), TOP + 0.006, orange, 9, TOP + 0.006, true);
  b.pipe(at(HEIGHT - 0.012), at(HEIGHT - 0.004), TOP - 0.003, 0x522317, 8);
  return b.make();
}

// Keep the existing single draw for all cones. Four vertices per shadow
// stay in the shared contact batch, independent of the sun and mirror.
export function movingCones(root, maps, markers, track, shadows, shade) {
  const field = new ConeField(markers, track);
  const m = new Matrix4();
  const mesh = castSun(new InstancedMesh(body(), receiveLamps(matte(), maps.ice), markers.length));
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  root.add(mesh);
  const start = shadows.p.length / 3;
  for (const q of field.items) shade(q.x, q.z, 0.84 * q.k, 0.76 * q.k);
  const surface = shadows.finish(root, { renderOrder: 1 });
  const pos = surface.geometry.attributes.position;
  pos.setUsage(DynamicDrawUsage);
  const depth = (q, c, s, t) => {
    const h = Math.max(0, q.y - support(q.tilt, q.k));
    const width = 0.42 * q.k * clamp(1 - h * 0.55, 0.36, 1);
    const length = width * (0.91 + 0.53 * Math.abs(t));
    const distance = 0.071 * t * q.k;
    const x = q.x + distance * s,
      z = q.z - distance * c;
    const sideX = c * width,
      sideZ = s * width,
      backX = -s * length,
      backZ = c * length;
    const i = start + 4 * q.id;
    pos.setXYZ(i, x - sideX - backX, 0.009, z - sideZ - backZ);
    pos.setXYZ(i + 1, x + sideX - backX, 0.009, z + sideZ - backZ);
    pos.setXYZ(i + 2, x + sideX + backX, 0.009, z + sideZ + backZ);
    pos.setXYZ(i + 3, x - sideX + backX, 0.009, z - sideZ + backZ);
  };
  let previous = -1;
  field.sync = () => {
    if (previous === field.version && !field.resetView) return;
    previous = field.version;
    field.resetView = false;
    let lo = Infinity,
      hi = -1;
    for (const q of field.items)
      if (q.dirty) {
        const { k, x, y, z } = q;
        const s = Math.sin(q.yaw),
          c = Math.cos(q.yaw),
          u = Math.cos(q.tilt),
          v = Math.sin(q.tilt);
        m.set(
          c * k,
          s * v * k,
          -s * u * k,
          x,
          0,
          u * k,
          v * k,
          y,
          s * k,
          -c * v * k,
          c * u * k,
          z,
          0,
          0,
          0,
          1
        );
        mesh.setMatrixAt(q.id, m);
        depth(q, c, s, v);
        lo = Math.min(lo, q.id);
        hi = Math.max(hi, q.id);
        q.dirty = false;
      }
    if (hi < lo) return;
    const count = hi - lo + 1;
    mesh.instanceMatrix.addUpdateRange(lo * 16, count * 16);
    pos.addUpdateRange((start + 4 * lo) * 3, count * 12);
    mesh.instanceMatrix.needsUpdate = pos.needsUpdate = true;
  };
  field.sync();
  return field;
}
