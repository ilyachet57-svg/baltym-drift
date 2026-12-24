import test from 'node:test';
import assert from 'node:assert/strict';
import { ICE_PASS as pass, TRACKS } from '../src/tracks.js';
import { Run, Coach } from '../src/session.js';
import { STEP } from '../src/physics.js';
import { newProfile, reward } from '../src/profile.js';
import { mapSVG } from '../src/map.js';
import { routes, results } from '../src/menu.js';
import { snapshot } from '../src/stats.js';

test('The active route has two map symbols, no lap selector and no closing line', () => {
  const p = {...newProfile(), track: pass.id, lapLimit: 0};
  const card = routes(p);
  assert.match(card,/class="sprintLine"/);
  assert.doesNotMatch(card,/data-action="laps"/);
  assert.match(mapSVG(pass), /<polyline /);
  assert.match(mapSVG(pass), /<rect /);
  assert.doesNotMatch(mapSVG(pass), /<polygon /);
  assert.match(mapSVG(TRACKS[0]), /<polygon /);
  p.track = 0;
  assert.match(routes(p),/data-action="laps"/);
  assert.equal(new Run(TRACKS[0],{},0,'solo',false,p.lapLimit).lapLimit,0);
});

for (const [mode,slot,laps] of [['solo',0,10],['online',7,0]]) {
  test(mode + ' sprint always stops at B, reports one finish and pays once', () => {
    const p=newProfile(), run=new Run(pass,{},slot,mode,false,laps);
    const auto=new Coach(pass,0);
    auto.car=run.car;
    let last;
    for (let n=0;n<260/STEP && !run.done;n++) {
      if(n%6===0) { auto.near=run.near; auto.plan(.94); }
      last=run.distance;
      run.step(auto,2);
    }
    assert.ok(run.done && last<pass.length && run.distance>=pass.length);
    assert.equal(run.check,pass.gates);
    assert.equal(run.fraction,1);
    assert.equal(run.completed,1);
    assert.ok(run.time>180 && run.time<240);
    const time=run.time;
    run.step(auto,2);
    assert.equal(run.time,time);
    assert.ok(reward(p,run)>0);
    assert.equal(reward(p,run),0);
    const stats=snapshot(run,'test',0,true);
    assert.equal(stats.laps,1);
    assert.equal(stats.track,pass.id);
    assert.ok(stats.finished);
    const page=results(run,p,run.reward,mode==='online');
    assert.doesNotMatch(page,/круг/i);
    assert.match(page,mode==='online'?/В комнату/:/Ещё спринт/);
  });
}

test('The grid cannot be used to skip to the finish or wrap backwards', () => {
  const r=new Run(pass,{},0,'solo',false,0);
  r.car.reset(pass.at(pass.length-.3),12);
  for(let n=0;n<24;n++) r.step({gas:1,steer:0},0);
  assert.equal(r.check,0);
  assert.equal(r.bestProgress,0);
  assert.ok(!r.done);
  r.recover();
  assert.ok(r.near.s<=0);
  r.distance=-pass.runIn+1;
  const spot=pass.at(r.distance);
  r.near=pass.nearest(spot.x,spot.z);
  r.car.reset({...spot,yaw:spot.yaw+Math.PI},12);
  for(let n=0;n<240;n++) r.step({gas:1,steer:0},0);
  const start=pass.at(0);
  const along=(r.car.x-start.x)*Math.sin(start.yaw)-(r.car.z-start.z)*Math.cos(start.yaw);
  assert.ok(along>=-pass.runIn-0.01);
  assert.equal(r.check,0);
});
