import test from 'node:test';
import assert from 'node:assert/strict';
import { readProfile } from '../src/profile.js';
import { DriveAnalysis } from '../src/drive-analysis.js';
import { collides, pedalRects } from '../src/pad-layout.js';
import { turnWheel } from '../src/touch-wheel.js';

test('Regripping the rim, crossing 180°, reaching lock, reversing and crossing the hub',()=>{
  const touch={area:{left:40,top:50,width:120,height:120},wheel:{value:0,previous:null}};
  const at=d=>turnWheel(touch,100+52*Math.cos(d*Math.PI/180),110+52*Math.sin(d*Math.PI/180));
  assert.equal(at(168),0);
  assert.ok(Math.abs(at(-165)-.2)<.00001);
  assert.ok(at(-75)>.85);
  assert.equal(at(-20),1);
  assert.ok(at(-22)<1);
  const old=touch.wheel.value;
  assert.equal(turnWheel(touch,100,110),old);
  assert.equal(at(145),old);
  assert.ok(at(55)<.34);
  assert.ok(at(-35)<-.3);
  assert.equal(at(-135),-1);
});
test('Wheel never collides with pedals or gear buttons in any preset, including mirrored',()=>{
  for(const [w,h] of [[304,415],[374,691],[916,252],[814,226],[640,269],[552,225],[468,182],[718,826],[994,653],[481,123]])
  for(const preset of [0,1,2])
  for(const gasMode of ['smooth','button'])
  for(const manual of [true,false])
  for(const clutch of [true,false]){
    const boxes=pedalRects({controls:'wheel',gasMode,manual,clutch},{buttons:{},preset},w,h,w>h,true,false);
    assert.ok(boxes.wheel && !boxes.slider && !boxes.left && !boxes.right);
    assert.equal(boxes.wheel.w,boxes.wheel.h);
    assert.equal(boxes.wheel.x>w*.5,preset===2);
    const list=Object.entries(boxes);
    for(const [i,[k,b]] of list.entries()){
      assert.ok(b.x>=0 && b.y>=0 && b.x+b.w<=w+.01 && b.y+b.h<=h+.01 && b.w>=42 && b.h>=42,k);
      for(const [name,r] of list.slice(i+1))assert.ok(!collides(b,r,2.95),[w,h,preset,gasMode,manual,clutch,k,name].join('/'));
    }
  }
});
test('Wheel and slider keep independent custom positions, analytic summaries identify actual use',()=>{
  const buttons={wheel:[.14,.91,.85],slider:[.04,.81,1.1]};
  for(const controls of ['wheel','slider','tilt','keys']){
    const settings=readProfile({getItem:()=>JSON.stringify({settings:{controls,layouts:{wide:{buttons}}}})}).settings;
    assert.equal(settings.controls,controls);
    assert.deepEqual(settings.layouts.wide.buttons,buttons);
  }
  const analysis=new DriveAnalysis();
  analysis.devices({analog:true,steer:.6},{touches:new Map([[1,{start:'turn',wheel:{value:.6}}]])});
  assert.equal(analysis.control,'wheel');
});
