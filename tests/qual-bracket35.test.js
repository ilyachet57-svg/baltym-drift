import test from 'node:test';
import assert from 'node:assert/strict';
import {
  newGrid, admit, leaveGrid, record, draw, launch, ready, readGrid, rematch, finished,
  podium, due, pairs, order, inRun, canLaunch,
} from '../src/qualifying.js';
import { QualRoom } from '../src/qual-room.js';

const row = x => x ? [400,x,200,0,100,100,100,100] : 0;
function play(t,results) {
  for (const p of t.drivers)
    if (p.slot) assert.equal(ready(t,p.slot,t.series,t.attempt+1,true),due(t,p));
  assert.ok(launch(t));
  assert.deepEqual(readGrid(t,0),t);
  for (const p of t.drivers) {
    const value = results[p.slot];
    assert.equal(record(t,p.slot,t.series,t.attempt,row(value)),value!=null);
    assert.ok(!record(t,p.slot,t.series,t.attempt,row(400)));
  }
  assert.ok(!inRun(t));
  assert.deepEqual(readGrid(t,0),t);
}
function seeded(results) {
  const t = newGrid(0,1,'Ведущий');
  for(let i=1;i<results.length;i++) admit(t,'Пилот '+i);
  play(t,results);
  assert.equal(draw(t),false);
  play(t,results.map(()=>0));
  assert.ok(finished(t));
  return t;
}
test('A tournament is optional. Only rated pilots get seeds, and two drivers go straight to a fresh final',()=>{
  const t = seeded([290,300,0]);
  assert.ok(!canLaunch(t));
  assert.ok(draw(t));
  assert.deepEqual(t.seeds,[1,0]);
  assert.equal(draw(t),false);
  assert.equal(rematch(t,0),false);
  const old=order(t).map(p=>p.best);
  play(t,[350,100]);
  assert.deepEqual(order(t).map(p=>p.best),old);
  assert.deepEqual(podium(t),[0,1]);
  assert.ok(rematch(t,1));
  assert.equal(t.series,2);
  assert.equal(t.seeds,undefined);
  assert.equal(t.drawId,undefined);
  assert.ok(!record(t,0,1,3,row(380)));
  assert.ok(!draw(seeded([0,200])));
});
test('Three drivers give the top qualifier a bye. Higher seed breaks a tie in the final',()=>{
  const t=seeded([260,350,240]);
  draw(t);
  assert.deepEqual(pairs(t,3),[[1,undefined],[0,2]]);
  play(t,[100,undefined,340]);
  assert.deepEqual(pairs(t,4),[[1,2]]);
  play(t,[undefined,280,280]);
  assert.deepEqual(podium(t),[1,2]);
});
test('Four drivers progress by new marks. Reject reused slots, phantom qualifiers and scores by spectators',()=>{
  const t=seeded([130,280,350,120]);
  draw(t);
  assert.deepEqual(pairs(t,3),[[2,3],[1,0]]);
  assert.equal(readGrid({...t,seeds:[1,3,2,0]},0),null);
  assert.equal(readGrid({...t,seeds:[2,1,1,3]},0),null);
  assert.equal(readGrid({...t,seeds:[2,1]},0),null);
  play(t,[25,290,40,310]);
  assert.deepEqual(pairs(t,4),[[3,1]]);
  assert.ok(!due(t,t.drivers[0]));
  assert.ok(!ready(t,2,t.series,4,true));
  play(t,[undefined,270,undefined,330]);
  assert.deepEqual(podium(t),[3,1]);
  assert.ok(Buffer.byteLength(JSON.stringify(t))<2400);
  const spoof=structuredClone(t);
  spoof.drivers[2].scores[3]=row(400);
  assert.equal(readGrid(spoof,0),null);
});
test('A missing opponent receives zero. Double zero cannot award a champion or leave the room blocked',()=>{
  const t=seeded([330,360]);
  draw(t);
  assert.ok(ready(t,1,1,3,true));
  launch(t);
  leaveGrid(t,1);
  assert.ok(record(t,0,1,3,row(290)));
  assert.deepEqual(podium(t),[0,1]);
  const s = seeded([120,250,350,290]);
  draw(s);
  play(s,[0,100,0,280]);
  assert.ok(finished(s));
  assert.equal(podium(s),null);
  assert.ok(rematch(s,0));
});
test('A spectator host starts the final and enforces timeouts. Old guests remain eligible for ordinary qualifying',()=>{
  let starts=0;
  const room=new QualRoom({name:'Беркут',id:0,light:1,start:()=>starts++,lost:()=>{},timeout:()=>{},update:()=>{}});
  room.online=true;
  const t=room.grid=seeded([0,260,300]);
  const peer = {send:()=>{}};
  room.links.set(1,peer);
  room.tournament();
  assert.ok(!t.seeds);
  peer.bracket=true;
  room.tournament();
  assert.deepEqual(t.seeds,[2,1]);
  for(const slot of [1,2])ready(t,slot,1,3,true);
  room.radio={clock:{stamp:()=>42},close:()=>{}};
  try{
    room.go();
    assert.equal(starts,0);
    assert.ok(inRun(t));
    room.expire();
    assert.ok(finished(t));
    assert.equal(podium(t),null);
  }finally{room.close();}
});
