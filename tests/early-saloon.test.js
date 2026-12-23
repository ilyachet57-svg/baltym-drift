import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Group, MeshBasicMaterial } from 'three';
import { Batch } from '../src/geometry.js';
import { fitPanels, readPanels } from '../src/coachwork.js';
import { dimensions } from '../src/dimensions.js';
import { cleanConfig } from '../src/specs.js';
import { details, encodeDetails } from '../src/build-detail.js';
import { shell } from '../src/body.js';
import { lamps } from '../src/fascia.js';
import { cabin } from '../src/windows.js';
import { outline } from '../src/silhouette.js';
import { wheelGeo } from '../src/wheels.js';
import { lampUniforms, placeLight, shafts } from '../src/lights.js';

const library = readPanels(Uint8Array.from(gunzipSync(readFileSync(new URL('../src/coachwork.bin',import.meta.url)))).buffer);
const surfaces = ['paint','trim','glass','driver','decals','metal','emissive','brakes','reversing'];
const models = [0,1,2,3];

function build(model, parts, kit=0, low=false, fitted=true) {
  const cfg = cleanConfig({model, kit, lights:2, vinyl:0, wing:2, detail:encodeDetails(parts)});
  const custom = details(cfg);
  if (custom.arches) cfg.shell = custom.arches === 1 ? 2 : 3;
  if (custom.rims) cfg.wheels = custom.rims + 6;
  const b = {cfg,custom,classic:model===1||model===3,wagon:model===2,low,
    size:dimensions(model),coachbuilt:fitted,printOnSteel:fitted};
  for (const k of surfaces) b[k] = new Batch(new MeshBasicMaterial());
  b.jigs = new Set();
  b.piece = (_,name) => { b.jigs.add(name); return b; };
  shell(b); cabin(b); lamps(b);
  if (fitted) fitPanels(b, library[model]);
  return b;
}

test('2101 reuses the steel dies but replaces the 2106 grille and the pair of twin headlights', () => {
  assert.strictEqual(library[3],library[1]);
  const b=build(3,{}), six=build(1,{});
  assert.equal(b.size.length,4.073);
  assert.notDeepEqual(b.size.lamp,six.size.lamp);
  assert.notDeepEqual(b.size.tailLamp,six.size.tailLamp);
  assert.ok(b.jigs.has(10) && b.jigs.has(12));
  assert.ok(!b.jigs.has(13) && !b.jigs.has(8));
  assert.ok(b.jigs.has('Door mirror'));
  assert.ok(b.emissive.p.some((v,i)=>i%3===2 && v < -1.72));
  assert.ok(b.brakes.p.length>0 && b.reversing.p.length>0);
});

test('Removal is independent at front and rear, including the kit, its lips and all optical passes', () => {
  for (const model of models) for (const kit of [0,2]) for (const front of [true,false]) {
    const b=build(model,{noFront:+front,noRear:+!front,lip:2,frontLamps:+front,rearLamps:+!front},kit);
    assert.equal(b.jigs.has(30),!front);
    assert.equal(b.jigs.has(31),front);
    assert.equal(b.jigs.has(33),front && !kit && model!==3);
    assert.equal(b.custom.lip,front ? 0 : 2);
    assert.equal(!!b.brakes.p.length,front);
    assert.equal(!!b.reversing.p.length,front);
    const minZ = Math.min(...b.emissive.p.filter((_,i)=>i%3===2));
    // The amber indicator repeaters on the fenders stay wired separately.
    assert.equal(minZ < b.size.front,!front,'model '+model+' kit '+kit+' minZ '+minZ);
    const u=lampUniforms();
    placeLight(u,0,{x:0,z:0,yaw:0,gear:-1,hand:1,brake:1},b.cfg,0);
    assert.equal(u.beam.value[0].y===0,front);
    assert.equal(u.beam.value[0].w<0,!front);
    const glow=shafts(new Group(),b.cfg,u);
    assert.equal(glow.geometry.index.count,front?12:24);
  }
  for(const model of models) {
    const b=build(model,{frontLamps:1,rearLamps:1,noFront:1,noRear:1},3,true);
    assert.equal(b.brakes.p.length+b.reversing.p.length,0);
    const markers = b.emissive.p.filter((_,i)=>!(i%3));
    assert.ok(markers.length && markers.every(x=>Math.abs(x)>0.755));
    const g=new Group();
    const show=outline(g,b);
    show(true);
    assert.ok(g.children.every(o=>o.geometry.index.count>0));
  }
});

test('Alternate cockpit trims, mirror housings, LEDs, splitters, spoilers and flares share valid mobile batches',()=>{
  for (const model of models) for (const tier of [1,2]) for (const low of [false,true]) {
    const b=build(model,{lip:tier, mirrors:tier, arches:tier, rims:tier, spoiler:tier,
      tint:tier,neon:tier + 4,interior:tier},tier,low);
    assert.ok(!b.jigs.has(8) && b.jigs.has('Door mirror'));
    assert.ok(b.emissive.uv.some((x,i)=>!(i%2) && x>=2));
    let count=0;
    for(const key of surfaces){
      const {p,col,n,uv,idx}=b[key];
      assert.ok(idx.every(i=>i>=0 && i < p.length/3));
      assert.ok([p,col,n,uv].every(a=>a.every(Number.isFinite)));
      assert.equal(p.length,n.length);
      assert.equal(p.length,col.length);
      assert.equal(uv.length/2,p.length/3);
      for(let j=0;j<n.length;j+=3)
        assert.ok(Math.hypot(n[j],n[j+1],n[j+2])>.998,'surface '+key+' model '+model+' trim '+tier);
      count+=idx.length/3;
    }
    assert.ok(count<(low?21000:35000),'budget '+count);
  }
});

test('Turbine and crossed rims have real, distinct geometry for all four models and both detail levels',()=>{
  for (const model of models) for (const low of [false,true]) {
    const rim=[7,8].map(style=>wheelGeo(style,new MeshBasicMaterial(),low,model));
    assert.notEqual(rim[0].index.count,rim[1].index.count);
    for(const geo of rim) for(const attr of Object.values(geo.attributes))
      assert.ok(attr.array.every(Number.isFinite));
  }
});
