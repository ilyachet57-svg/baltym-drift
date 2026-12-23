import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Group, MeshBasicMaterial, Triangle, Vector3 } from 'three';
import { dimensions } from '../src/dimensions.js';
import { cleanConfig } from '../src/specs.js';
import { Batch } from '../src/geometry.js';
import { fitPanels, readPanels } from '../src/coachwork.js';
import { aero } from '../src/aero.js';
import { shell } from '../src/body.js';
import { lamps } from '../src/fascia.js';
import { cabin } from '../src/windows.js';
import { outline } from '../src/silhouette.js';
import { travel } from '../src/hinges.js';
import { newProfile, readProfile, saveProfile, applyBuild, setCollection } from '../src/profile.js';

const library = readPanels(Uint8Array.from(gunzipSync(readFileSync(new URL('../src/coachwork.bin',import.meta.url)))).buffer);
const surfaces = ['paint','trim','glass','driver','decals','metal','emissive','brakes','reversing'];
const parts = () => Object.fromEntries(surfaces.map(k=>[k,new Batch(new MeshBasicMaterial())]));
function build(model, kit, low=false, body=3, coachbuilt=true) {
  const cfg = cleanConfig({model,kit,shell:body,wing:4,wheels:6,lights:2,vinyl:0});
  return { ...parts(),cfg,low,size:dimensions(model),classic:model===1,wagon:model===2,
    coachbuilt,printOnSteel:coachbuilt };
}
const models = [0,1,2];
test('Stock rails, guards and pendant lamp are removed before assembly, apron and headlamps stay',()=>{
  for (const model of models) for (const kit of [0,1,2,3]) {
    const b = build(model,kit);
    const used = new Set();
    b.piece = (joint,id) => { used.add(id);return b; };
    fitPanels(b,library[model]);
    for (const section of [30,31,33]) assert.equal(used.has(section),!kit);
    for (const section of [32,10]) assert.ok(used.has(section));
    assert.deepEqual(travel(30),travel('Front plate'));
    assert.deepEqual(travel(30),travel('Rally lights'));
    assert.equal(travel('Sill · L')[0],-travel('Sill · R')[0]);
  }
});
test('Tailpipe clearance through the entire valance including fins and inner flange',()=>{
  const tri = new Triangle(), p = new Vector3(), q = new Vector3();
  for (const model of models) for (const kit of [1,2,3]) for (const body of [0,1,2,3]) {
    const b = build(model,kit,false,body), sections = new Map();
    b.piece = (joint,id) => {
      const o = {...b,...parts()};
      sections.set(id,o);
      return o;
    };
    aero(b);
    assert.deepEqual([...sections.keys()],kit===3 ? [30,31] : [30,31,'Sill · L','Sill · R']);
    const {tail,pipe} = b.size;
    let clearance = 1;
    for (const k of ['paint','trim','metal']) {
      const {idx,n,p:coords} = sections.get(31)[k];
      for (let j=0;j<n.length;j+=3) assert.ok(Math.hypot(n[j],n[j+1],n[j+2])>0.999);
      for (let i=0;i<idx.length;i+=3) {
        tri.a.fromArray(coords,3*idx[i]); tri.b.fromArray(coords,3*idx[i+1]); tri.c.fromArray(coords,3*idx[i+2]);
        assert.ok(tri.getArea()>1e-10);
        for (let j=0;j<=16;j++) {
          const dz=0.019+0.01*j;
          p.set(pipe,0.211+0.06*(dz-0.019),tail-dz);
          clearance = Math.min(clearance,tri.closestPointToPoint(p,q).distanceTo(p));
        }
      }
    }
    assert.ok(clearance>0.039, [model,kit,body,clearance].join(' '));
  }
});
test('Rally bank clears the registration; a light upgrade opens covers instead of doubling fixtures',()=>{
  for (const model of models) for (const coachbuilt of [false,true]) for (const lights of [0,1,2]) {
    const b = build(model,3,false,0,coachbuilt);
    b.cfg.lights = lights;
    const bank = parts(), plate = parts();
    b.piece = (_,name) => name==='Rally lights' ? {...b,...bank} : name==='Front plate' ? {...b,...plate} : b;
    lamps(b);
    const y = part=>part.p.filter((_,i)=>i%3===1);
    assert.ok(Math.min(...y(bank.emissive))>Math.max(...y(plate.trim)));
    assert.equal(bank.emissive.p.length/3,28*(lights===2 ? 4 : 2));
    assert.ok(!bank.trim.p.some(Number.isNaN));
  }
});
test('Fitted cars stay inside race and mirror geometry budgets with full hardware',()=>{
  for (const model of models) for (const kit of [1,2,3]) for (const low of [false,true]) {
    const b = build(model,kit,low);
    shell(b);cabin(b);lamps(b);fitPanels(b,library[model]);
    const count = surfaces.reduce((total,k)=>total+b[k].idx.length/3,0);
    assert.ok(count<(low ? 17500 : 31500),[model,kit,low,count].join(' '));
    for (const k of surfaces) {
      const {n,p}=b[k];
      assert.ok(p.every(Number.isFinite));
      for(let j=0;j<n.length;j+=3) assert.ok(Math.hypot(n[j],n[j+1],n[j+2])>0.999,k);
    }
    const group = new Group();
    outline(group,b,null,true);
    const triangles = group.children.reduce((a,m)=>a+m.geometry.index.count/3,0);
    assert.ok(triangles<1150,'mirror '+triangles);
  }
});
test('Factory preset swaps both the rails and the arches and restores only owned upgrades',()=>{
  const p = newProfile(), data = {};
  const store = {getItem:k=>data[k],setItem:(k,v)=>{data[k]=v;}};
  p.owned=['kit:2','shell:3'];
  Object.assign(p.garage[0],{kit:2,shell:3});
  const orig = structuredClone(p.garage[0]);
  applyBuild(p,0,true);
  assert.equal(p.garage[0].kit,0); assert.equal(p.garage[0].shell,0);
  assert.ok(saveProfile(p,store));
  const saved = readProfile(store);
  applyBuild(saved,0,false);
  assert.deepEqual(saved.garage[0],orig);
  setCollection(p,['kit:2']);
  applyBuild(p,0,false);
  assert.equal(p.garage[0].kit,2); assert.equal(p.garage[0].shell,0);
});
