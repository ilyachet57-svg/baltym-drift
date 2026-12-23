import test from 'node:test';
import assert from 'node:assert/strict';
import { newProfile, readProfile, applyBuild, setCollection } from '../src/profile.js';
import { snapshotProgress, normalizeProgress } from '../src/cloud-progress.js';
import { applySetup, personalSetup, tuneValues, matchesSetup } from '../src/tuning.js';
import { cleanConfig } from '../src/specs.js';
import { Car } from '../src/physics.js';
import { benchSections, winterBuilds, mountBuild, assembled, stageBuild, sameBuild } from '../src/winter-build.js';

const storage = () => {
  const values = new Map();
  return { getItem:k=>values.get(k)??null, setItem:(k,v)=>values.set(k,v) };
};
test('Winter garage keeps original cars stock and validates accessory indices',()=>{
  const base = cleanConfig({});
  for (const key of ['hydro','shifter','flywheel','strip','tow']) assert.equal(base[key],0);
  const c=cleanConfig({strip:9,tow:99,hydro:'1',flywheel:-1,shifter:1.2});
  assert.equal(c.strip,3);
  assert.equal(c.tow,2);
  assert.equal(c.hydro+c.flywheel+c.shifter,0);
  assert.equal(tuneValues({finalDrive:444}).finalDrive,444);
  assert.equal(tuneValues({finalDrive:387}).finalDrive,385);
});
test('Mounting uses actual gear ratios, steering, axle lock and physical parts on every chassis',()=>{
  for(const model of [0,1,2]) {
    const p=newProfile(),store=storage();
    p.model=model;
    const sections=benchSections(model);
    for(const recipe of winterBuilds) {
      const draft=stageBuild(assembled(p),recipe);
      for(const row of sections.flatMap(s=>s.rows)) {
        const value=draft[row.key]??draft.tune[row.key];
        assert.ok(row.options.some(o=>o.value===value),row.key);
      }
      assert.ok(mountBuild(p,draft,false,store));
      const saved=readProfile(store);
      const car=new Car({...saved.garage[model],tune:saved.tuning[model]});
      assert.equal(car.ratios[3],recipe.tune.finalDrive/100);
      assert.equal(car.spec.tune.diff,recipe.tune.diff);
      assert.equal(car.spec.lock,[43,49,55,61][recipe.rack]);
      for(const key of ['hydro','shifter','flywheel']) assert.equal(car.spec[key],recipe[key]);
      assert.ok(sameBuild(draft,assembled(saved)));
      assert.ok(matchesSetup(recipe,personalSetup(saved)));
    }
  }
});
test('Preview, cancelled save and mounting keep the wallet, number, cosmetics and other models intact',()=>{
  const p=newProfile();
  p.owned=['kit:3','shell:2','plate:1','knob:3'];
  Object.assign(p.garage[0],{kit:3,shell:2,plate:1,reg:535,area:96,knob:3});
  const old=structuredClone(p);
  const draft=stageBuild(assembled(p),winterBuilds[2]);
  Object.assign(draft,{strip:3,tow:2,kit:2,knob:1});
  assert.deepEqual(p,old);
  assert.equal(mountBuild(p,draft,true,{setItem(){throw Error('quota');}}),false);
  assert.deepEqual(p,old);
  const store=storage();
  assert.ok(mountBuild(p,draft,true,store));
  const saved=readProfile(store);
  assert.equal(saved.credits,old.credits);
  assert.deepEqual(saved.owned,old.owned);
  assert.deepEqual(saved.garage.slice(1),old.garage.slice(1));
  for (const key of ['kit','shell','plate','reg','area','knob']) assert.equal(saved.garage[0][key],old.garage[0][key]);
  applyBuild(saved,0,true);
  assert.equal(saved.garage[0].strip+saved.garage[0].tow,0);
  assert.equal(saved.garage[0].hydro,1);
  applyBuild(saved,0,false);
  assert.equal(saved.garage[0].strip,3);
  assert.equal(saved.garage[0].tow,2);
});
test('Winter builds restore from a cloud snapshot and do not require paid grants',()=>{
  const p={...newProfile(),name:'Лёд',enrolled:true,country:'RU'};
  const store=storage();
  const draft=stageBuild(assembled(p),winterBuilds[2]);
  Object.assign(draft,{strip:1,tow:1});
  assert.ok(mountBuild(p,draft,true,store));
  const copy=normalizeProgress(snapshotProgress(p,store)).profile;
  setCollection(copy,[]);
  assert.ok(sameBuild(assembled(copy),draft));
  applySetup(copy,winterBuilds[0]);
  assert.equal(copy.garage[0].hydro,0);
  applySetup(copy,copy.savedSetups[0]);
  assert.ok(sameBuild(assembled(copy),draft));
  copy.tuning[0].diff=0;
  assert.equal(copy.savedSetups[0].tune.diff,100);
});
