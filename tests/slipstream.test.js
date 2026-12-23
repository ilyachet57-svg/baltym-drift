import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Box3, DoubleSide, Mesh, MeshBasicMaterial, Ray, Raycaster, Vector3 } from 'three';
import { Batch } from '../src/geometry.js';
import { dimensions } from '../src/dimensions.js';
import { pressing } from '../src/body.js';
import { readPanels, fitPanels } from '../src/coachwork.js';
import { hinges, movingPanels } from '../src/hinges.js';
import { cabin } from '../src/windows.js';
import { spoilers } from '../src/slipstream.js';

function car(model, wing, low = false) {
  return {
    size: dimensions(model), classic: model === 1, wagon: model === 2, cfg: { wing }, low,
    paint: new Batch(), trim: new Batch(), metal: new Batch(),
  };
}

function build(model, wing, low = false) {
  const b = car(model, wing, low);
  spoilers(b, pressing(b));
  return [b.paint, b.trim, b.metal];
}

test('Each spoiler is a single choice, with bounded geometry at both detail levels', () => {
  for (const model of [0, 1, 2]) for (const low of [false, true]) {
    const variants = new Set();
    for (const wing of [0, 1, 2, 3, 4]) {
      const parts = build(model, wing, low);
      const tris = parts.reduce((sum, batch) => sum + batch.idx.length / 3, 0);
      assert.equal(tris === 0, wing === 1);
      assert.ok(tris <= (low ? 240 : 550));
      variants.add(parts.map((batch) => batch.p.join(',')).join('|'));
      for (const batch of parts) {
        const point = (index) => new Vector3().fromArray(batch.p, index * 3);
        for (let i = 0; i < batch.idx.length; i += 3) {
          const [a, b, c] = batch.idx.slice(i, i + 3).map(point);
          const normal = b.sub(a).cross(c.sub(a)).normalize();
          const expected = new Vector3().fromArray(batch.n, batch.idx[i] * 3);
          assert.ok(normal.dot(expected) > 0.05, 'folded face or invalid normal');
        }
      }
    }
    assert.equal(variants.size, 5);
  }
});

// Find connected components across material seams. A shoe or bolt can be
// visually close to a bracket without actually intersecting its surface.
function connected(parts) {
  const faces = [];
  for (const batch of parts) {
    for (let i = 0; i < batch.idx.length; i += 3) {
      const points = batch.idx.slice(i, i + 3).map((j) => new Vector3().fromArray(batch.p, j * 3));
      faces.push({ points, box: new Box3().setFromPoints(points).expandByScalar(1e-6) });
    }
  }
  const ray = new Ray(), hit = new Vector3();
  function crosses(from, to) {
    return from.some((a, i) => {
      if (to.some((v) => a.distanceToSquared(v) < 1e-12)) return true;
      const b = from[(i + 1) % 3];
      ray.origin.copy(a);
      ray.direction.subVectors(b, a).normalize();
      return ray.intersectTriangle(...to, false, hit) && a.distanceTo(hit) <= a.distanceTo(b) + 1e-6;
    });
  }
  const parent = faces.map((_, i) => i);
  const root = (i) => parent[i] === i ? i : (parent[i] = root(parent[i]));
  for (let i = 0; i < faces.length; i++) for (let j = 0; j < i; j++) {
    const a = faces[i], b = faces[j];
    if (root(i) === root(j) || !a.box.intersectsBox(b.box)) continue;
    if (crosses(a.points, b.points) || crosses(b.points, a.points)) parent[root(i)] = root(j);
  }
  return new Set(parent.map(root)).size === 1;
}

test('No isolated blade, support or fastener on either detail level', () => {
  for (const model of [0, 1, 2]) for (const wing of [0, 2, 3, 4]) for (const low of [false, true])
    assert.ok(connected(build(model, wing, low)), 'model ' + model + ', wing ' + wing + ', low ' + low);
});

const material = new MeshBasicMaterial({ side: DoubleSide });
const meshes = (parts) => parts.filter((p) => p.p.length).map((p) => new Mesh(p.make(), material));

// Compare actual triangles, not a nominal position or the spoiler's bounds.
function checkMount(body, spoiler, ray) {
  const surface = ray.intersectObjects(body)[0]?.distance;
  const hits = ray.intersectObjects(spoiler).map((hit) => hit.distance);
  assert.ok(hits.some((d) => d < surface - 0.002), 'no flange above panel');
  assert.ok(hits.some((d) => d > surface && d < surface + 0.035), 'no contact with panel');
}

test('Sedan lips and both wing feet seat on the moving Blender boot pressing', () => {
  const file = readFileSync(new URL('../src/coachwork.bin', import.meta.url));
  const parts = readPanels(Uint8Array.from(gunzipSync(file)).buffer);
  for (const model of [0, 1]) {
    const b = car(model, 1);
    fitPanels(b, parts[model].filter((p) => p.joint === 6 && p.kind === 'paint'));
    const boot = meshes([b.paint]);
    for (const wing of [0, 2, 3, 4]) {
      const lip = wing === 0 || wing === 3;
      const spoiler = meshes(build(model, wing));
      for (const x of lip ? [-0.62, 0, 0.62] : [-0.46, 0.46]) {
        const origin = new Vector3(x, 1.5, b.size.rear - (lip ? 0.094 : 0.15));
        checkMount(boot, spoiler, new Raycaster(origin, new Vector3(0, -1, 0)));
      }
    }
  }
});

test('2104 shoes land on the moving stiles and the opening hatch clears the roof', () => {
  const b = car(2, 1);
  Object.assign(b, { workshop: true, glass: new Batch(), driver: new Batch(), decals: new Batch() });
  movingPanels(b);
  cabin(b);
  const steel = meshes([b.piece(6, 'Rear screen').paint]);
  const roof = meshes([b.piece(0, 'Roof').paint]);
  const pivot = hinges(b.size)[6];
  for (const wing of [0, 2, 3, 4]) {
    const parts = build(2, wing);
    const spoiler = meshes(parts);
    for (const x of [-0.605, 0.605])
      checkMount(steel, spoiler, new Raycaster(new Vector3(x, 1.236, 2.4), new Vector3(0, 0, -1)));
    for (const batch of parts) for (let i = 0; i < batch.p.length; i += 3) {
      const dy = batch.p[i + 1] - pivot.at[1], dz = batch.p[i + 2] - pivot.at[2];
      for (let step = 0; step <= 12; step++) {
        const a = step * pivot.angle / 12;
        const z = pivot.at[2] + dz * Math.cos(a) + dy * Math.sin(a);
        const y = pivot.at[1] + dy * Math.cos(a) - dz * Math.sin(a);
        if (z > b.size.roof + 0.028 || y < 1.293) continue;
        const ray = new Raycaster(new Vector3(batch.p[i], 2, z), new Vector3(0, -1, 0));
        const hit = ray.intersectObjects(roof)[0];
        assert.ok(!hit || y > hit.point.y + 0.004, 'spoiler touches fixed roof');
      }
    }
  }
});
