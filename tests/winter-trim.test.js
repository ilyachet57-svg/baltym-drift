import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Group, MeshBasicMaterial } from 'three';
import { Batch } from '../src/geometry.js';
import { cleanConfig } from '../src/specs.js';
import { dimensions } from '../src/dimensions.js';
import { readPanels, fitPanels } from '../src/coachwork.js';
import { cabin } from '../src/windows.js';
import { shell } from '../src/body.js';
import { aero } from '../src/aero.js';
import { lamps } from '../src/fascia.js';
import { outline } from '../src/silhouette.js';
import { strapX } from '../src/winter-trim.js';
import { portion } from '../src/livery.js';

const panels = readPanels(Uint8Array.from(gunzipSync(readFileSync(new URL('../src/coachwork.bin', import.meta.url)))).buffer);
const surfaces = ['paint', 'trim', 'glass', 'driver', 'decals', 'metal', 'emissive', 'brakes', 'reversing'];
const batches = () => Object.fromEntries(surfaces.map(k => [k, new Batch(new MeshBasicMaterial())]));
function car(model, kit, low, overrides = {}) {
  const cfg = cleanConfig({
    model, kit, shell: 3, wing: 4, wheels: 6, lights: 2, vinyl: 0,
    tow: 2, strip: 1, hydro: 1, shifter: 1, flywheel: 1, ...overrides,
  });
  return { ...batches(), cfg, low, size: dimensions(model), classic: model === 1,
    wagon: model === 2, coachbuilt: true, printOnSteel: cfg.vinyl !== 2 };
}

test('A sunstrip replaces the front decal and works independently of side and rear graphics', () => {
  for (const low of [false, true]) for (const vinyl of [0, 2]) for (const strip of [0, 1, 2, 3]) {
    const b = car(2, 0, low, { strip, vinyl });
    const front = new Batch(), rear = new Batch();
    b.piece = (_, name) => {
      if (name === 'Windscreen') return { ...b, decals: front };
      if (name === 'Rear screen') return { ...b, decals: rear };
      return b;
    };
    cabin(b);
    assert.deepEqual(front.uv, vinyl !== 2 || strip ? portion(579,772,1455,115).flat() : []);
    assert.deepEqual(rear.uv, vinyl !== 2 ? portion(579,907,1455,112).flat() : []);
    for (let i=1; i<front.p.length; i+=3) assert.ok(front.p[i] > 1.22);
  }
});

test('Both recovery loops follow removable rails and clear the plate, lamp and exhaust', () => {
  for (const model of [0,1,2]) for (const kit of [0,1,2,3]) for (const coachbuilt of [false,true]) {
    const b = car(model, kit, !coachbuilt, { tow: coachbuilt ? 1 : 2 });
    b.coachbuilt = coachbuilt;
    const sections = new Map();
    b.piece = (_, name) => {
      if (!sections.has(name)) sections.set(name, { ...b, ...batches() });
      return sections.get(name);
    };
    lamps(b);
    for (const front of [true,false]) {
      const row = sections.get(front ? 30 : 31);
      const x = strapX(b.cfg,front), dir = front ? -1 : 1;
      const end = front ? b.size.nose : b.size.tail;
      const face = end - dir * (b.classic && !kit ? 0.051 : 0);
      const {p,n} = row.trim;
      const depth = [];
      for (let i=0; i<p.length; i+=3) {
        assert.ok(Math.abs(p[i]-x)<0.052);
        assert.ok(Math.abs(p[i]) > 0.276 || !front);
        assert.ok(p[i+1]>0.20 && p[i+1]<0.39);
        if (!front) assert.ok(p[i]>-0.35 && p[i]<0);
        depth.push(dir*(p[i+2]-face));
        assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>0.999);
      }
      assert.ok(Math.min(...depth)<0 && Math.max(...depth)>0.059);
      assert.ok((row.trim.idx.length + row.metal.idx.length)/3 <= (b.low ? 32 : 66));
    }
    const registration = sections.get('Front plate').decals;
    const label = registration.p[2];
    if (kit) {
      sections.clear();
      aero(b);
      const {p} = sections.get(30).trim;
      let pad = false;
      for (let i=0; i<p.length; i+=3) if (Math.abs(p[i])<0.25 && p[i+1]>=0.316 && p[i+1]<=0.418) {
        pad = true;
        assert.ok(label < p[i+2]);
      }
      assert.ok(pad);
    }
  }
});

test('Exterior hardware stays under the mobile body and mirror triangle ceilings', () => {
  for (const model of [0,1,2]) for (const kit of [0,1,2,3]) for (const low of [false,true]) {
    const b = car(model,kit,low);
    shell(b);
    cabin(b);
    lamps(b);
    fitPanels(b,panels[model]);
    const body = surfaces.reduce((n,k) => n + b[k].idx.length/3,0);
    assert.ok(body < (low ? 17500 : 31500), [model,kit,low,body].join(' '));
    const group = new Group();
    outline(group,b,null,true);
    const far = group.children.reduce((n,m) => n + m.geometry.index.count/3,0);
    assert.ok(far < 1150, 'mirror triangles ' + far);
  }
});
