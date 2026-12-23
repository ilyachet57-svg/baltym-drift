import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { Batch } from '../src/geometry.js';
import {
  brakeHousing, brakePivot, brakeSweep, quickShift,
  selectorHousing, shortDrop, shortTravel, tunnelFinish, verticalLever,
} from '../src/tunnel.js';

test('Independent cockpit mechanisms clear both seat rails and stay within the interior batch budget', () => {
  const support = new Batch(), selector = new Batch(), arm = new Batch(), stick = new Batch();
  brakeHousing(support, brakePivot);
  selectorHousing(selector, -0.005, 0.64, -0.016);
  verticalLever(arm);
  quickShift(stick);
  const batches = [support, selector, arm, stick];
  for (const { p, idx, n } of batches) {
    assert.ok(p.length && p.every(Number.isFinite));
    assert.equal(p.length, n.length);
    assert.ok(idx.every(i => 3*i < p.length));
    for (let j=0; j<n.length; j+=3) assert.ok(Math.hypot(n[j],n[j+1],n[j+2])>0.999);
  }
  assert.ok(batches.reduce((sum,b)=>sum+b.idx.length/3,0)<1800);
  const x = batch => batch.p.filter((_,i)=>!(i%3));
  assert.ok(Math.min(...x(support)) > -0.125);
  assert.ok(Math.max(...x(selector)) < 0.125);
  const z = batch => batch.p.filter((_,i)=>i%3===2);
  assert.ok(Math.min(...z(support)) > Math.max(...z(selector)), 'brake bracket behind selector');
  const pivot = new Vector3(...brakePivot);
  for (let j=0; j<=10; j++) {
    const angle = j*brakeSweep/10;
    const point = new Vector3();
    for (let k=0; k<arm.p.length; k+=3) {
      point.fromArray(arm.p,k).applyAxisAngle(new Vector3(1,0,0),angle).add(pivot);
      assert.ok(point.y > 0.621, 'brake clears the tunnel');
      assert.ok(point.x > -0.125 && point.x < -0.08, 'brake clears the seat and gear knob');
      if (point.y > 0.735) assert.ok(point.z < 0.19, 'full stroke stays ahead of the driver shoulder');
    }
    const rod = new Vector3(0,0.034,0).applyAxisAngle(new Vector3(1,0,0),angle);
    assert.ok(Math.abs(rod.y-0.034)<0.002 && rod.z<0.032, 'clevis stays on the piston rod');
  }
});
test('Raised gate keeps a distinct but shorter first-to-second lever throw', () => {
  const full = 2*0.165*Math.sin(0.22);
  const shortened = 2*(0.165-shortDrop)*Math.sin(0.22*shortTravel);
  assert.ok(shortened > 0.5*full && shortened < 0.7*full);
});

test('Trim colours are baked into the same brackets and moving lever geometry',()=>{
  assert.equal(tunnelFinish(0), null);
  for (const assemble of [
    (batch,finish)=>brakeHousing(batch,brakePivot,finish), verticalLever,
    (batch,finish)=>selectorHousing(batch,-0.005,0.64,-0.016,finish), quickShift,
  ]) {
    const [factory,blue,gold] = [0,1,2].map(n=>{
      const batch = new Batch();
      assemble(batch,tunnelFinish(n));
      return batch;
    });
    for (const trim of [blue,gold]) {
      assert.deepEqual(trim.p,factory.p);
      assert.deepEqual(trim.idx,factory.idx);
      assert.notDeepEqual(trim.col,factory.col);
    }
    assert.notDeepEqual(blue.col,gold.col);
  }
});
