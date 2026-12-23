import test from 'node:test';
import assert from 'node:assert/strict';
import { PhoneBudget } from '../src/phone-budget.js';
import { World } from '../src/world.js';

const feed = (w, rate, seconds)=>{
  for(let i=0;i<rate*seconds;i++) World.prototype.adapt.call(w,1/rate);
};
test('Auto uses a measured display budget before promoting detail on a warm GPU',()=>{
  for (const [ceiling,rate] of [[60,54],[90,69],[120,90]]) {
    for(const mobile of [false,true]) {
      const w={frameCeiling:ceiling,age:30,mobile};
      World.prototype.setQuality.call(w,'auto');
      const original=w.auto;
      feed(w,rate,9);
      assert.equal(w.auto,original);
      assert.ok(w.resScale>=.81 && w.resScale<.91);
      feed(w,rate,32);
      assert.equal(w.auto,original);
      feed(w,ceiling,60);
      assert.equal(w.resScale,1);
    }
  }
});
test('Auto stops repeating failed resizes at a compositor ceiling and wakes after a further drop',()=>{
  const b=new PhoneBudget();
  let changes=0;
  for(let i=0;i<30*120;i++)changes+=Number(b.sample(1/30));
  assert.equal(changes,2);
  assert.equal(b.level,0);
  for(let i=0;i<40;i++)b.sample(1/16);
  assert.ok(b.level>0);
});
test('Departures clear held opponent references and their last tyre stamp, leaving the player intact',()=>{
  const disposed=[];
  const one={dispose(){disposed.push(1)}},two={dispose(){disposed.push(2)}};
  const previous=new Map([['self',1],['p1',2],['p2',3]]);
  const w={foes:new Map([['p1',one],['p2',two]]),traces:{previous},visitors:[one,two]};
  World.prototype.remove.call(w,'p1');
  World.prototype.remove.call(w,'p1');
  assert.deepEqual(w.visitors,[two]);
  assert.equal(previous.has('p1'),false);
  World.prototype.clearRivals.call(w);
  assert.equal(w.visitors.length,0);
  assert.equal(w.foes.size,0);
  assert.deepEqual([...previous.keys()],['self']);
  assert.deepEqual(disposed,[1,2]);
});
