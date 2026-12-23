import test from 'node:test';
import assert from 'node:assert/strict';
import { current, newProfile, readProfile, stylePrice } from '../src/profile.js';
import { encodePlate, plateText, regionText } from '../src/plates.js';
import { installPart } from '../src/fitting.js';
import { STYLES, cleanConfig, vehicleSpec } from '../src/specs.js';
import { snapshotProgress, normalizeProgress } from '../src/cloud-progress.js';
function setup() {
  const p = newProfile();
  p.enrolled = true;
  let data;
  const store = { getItem:()=>data, setItem:(_,s)=>{data=s;} };
  return {p,store};
}
test('only unlocked parts can be installed and unlock the whole garage, without altering race specs',()=>{
  const {p,store}=setup(), initial = structuredClone(p);
  assert.equal(installPart(p,'shell',3,0,196,store),false);
  assert.equal(installPart(p,'gloves',1,0,196,{setItem(){throw Error()}}),false);
  for(const [k,v] of [['gloves',-1],['gloves',9],['kit','1'],['engine',2],['plate',1],['paid',0]])
    assert.equal(installPart(p,k,v,0,0,store),false);
  assert.deepEqual(p,initial);
  p.credits=50000;
  for(const part of STYLES) {
    for(const [v,cost] of part.costs.entries()){
      const before=p.credits;
      if(cost) {
        assert.ok([100,200,300].includes(stylePrice(p,part.key,v)));
        assert.equal(installPart(p,part.key,v,encodePlate('А777ВЕ'),96,store),false);
        p.owned.push(part.key+':'+v);
      } else assert.equal(stylePrice(p,part.key,v),0);
      for(let model=0;model<3;model++){
        p.model=model;
        const spec=vehicleSpec(current(p));
        assert.ok(installPart(p,part.key,v,encodePlate('А777ВЕ'),96,store));
        assert.equal(stylePrice(p,part.key,v),0);
        assert.equal(p.credits,before);
        assert.deepEqual(vehicleSpec(current(p)),spec);
        assert.equal(readProfile(store).garage[model][part.key],v);
      }
    }
  }
  assert.equal(p.owned.length,37);
  assert.equal(p.repairPoints,0);
  const copy = snapshotProgress(p,{getItem(){return null}});
  assert.deepEqual(copy.profile.garage,p.garage);
  assert.deepEqual(copy.profile.owned,p.owned);
  copy.profile.owned=[];
  const reverted=normalizeProgress(copy);
  for(const car of reverted.profile.garage) for(const {key,costs} of STYLES)
    assert.equal(costs[car[key]],0);
});
test('Lever trims fit stock and upgraded linkages without changing a paid knob, input or handling',()=>{
  const {p,store}=setup();
  p.owned.push('knob:3','shiftSkin:1','leverSkin:2');
  assert.ok(installPart(p,'knob',3,0,196,store));
  for (const shifter of [0,1]) for (const hydro of [0,1]) {
    const cfg=current(p);
    Object.assign(cfg,{shifter,hydro});
    const spec=vehicleSpec(cfg);
    for (const [key,index] of [['shiftSkin',1],['leverSkin',2],['shiftSkin',0],['leverSkin',0]]) {
      assert.ok(installPart(p,key,index,0,196,store));
      assert.equal(current(p).knob,3);
      assert.deepEqual(vehicleSpec(current(p)),spec);
    }
  }
});
test('registration plates round trip without sending free text in a room',()=>{
  for(const text of ['А001АА','Х999ХХ','Т066ВТ','В777РЕ'])
    assert.equal(plateText(cleanConfig({plate:2,reg:encodePlate(text)})),text);
  assert.equal(encodePlate('x999xx'),1728*999);
  assert.equal(encodePlate('ZZZ999'),0);
  assert.equal(encodePlate('T000AB'),0);
  assert.equal(regionText({plate:2,area:5}),'05');
  assert.equal(plateText({plate:0,reg:999,number:8}),'Т008ВТ');
});
