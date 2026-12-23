import test from 'node:test';
import assert from 'node:assert/strict';
import { PAIR_ROUTES, PLAYBACK_PLACES } from '../src/pair-routes.js';
import { PLACES, TRACKS } from '../src/tracks.js';
import { Coach, Run } from '../src/session.js';
import { newProfile, reward } from '../src/profile.js';
import { clipCall, markOuter } from '../src/clip-guide.js';
import { Tape } from '../src/motion.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { markCup, paintCup } from '../src/cup-marks.js';

test('Local reverse route IDs never replace standard courses; replay metadata is independent',()=>{
  assert.equal(PLACES.length,5);
  assert.equal(TRACKS.length,4);
  for(const track of PAIR_ROUTES){
    const base=TRACKS[track.source];
    assert.ok(track.localPair);
    assert.ok(Math.abs(track.length-base.length)<.05);
    assert.equal(PLACES[track.id],undefined);
    assert.equal(PLAYBACK_PLACES[track.id],track);
    for(let s=0;s<track.length;s+=13){
      const a=track.at(s), b=base.at(-s);
      assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.14);
      assert.ok(Math.cos(a.yaw-b.yaw)<-.99);
    }
    const p=newProfile(),original=structuredClone(p.records), money=p.credits;
    const run=new Run(track,p.garage[0],0,'pair',true,1);
    const film=new Tape(track.id,1,run.mode,p.garage[0]);
    for(let i=0;i<36;i++)film.capture(run.car,[]);
    const replay=Tape.restore(structuredClone(film.pack()),PLAYBACK_PLACES);
    assert.equal(PLAYBACK_PLACES[replay.track],track);
    assert.ok(Math.hypot(replay.sample(.1).car.x-run.car.x,replay.sample(.1).car.z-run.car.z)<.001);
    Object.assign(run,{completed:1,earned:320,done:true,bestLapScore:1400});
    const gain=reward(p,run);
    assert.ok(gain>0 && p.credits===money+gain);
    assert.equal(reward(p,run),0);
    assert.deepEqual(p.records,original);
  }
});
test('Both new routes work with an independent leader and a chasing bot through a full lap',()=>{
  for(const track of PAIR_ROUTES) {
    for(const lead of [false,true]){
      const run=new Run(track,newProfile().garage[0],0,'pair',lead,1);
      const leadCar=new Coach(track,0), other=new Coach(track,1.15,newProfile().garage[0],lead,1);
      leadCar.car=run.car;
      if(lead)other.reset(-17);
      const cars=[other.car];
      for(let tick=0;tick<120*220 && !run.done;tick++){
        if(tick%6===0){leadCar.near=run.near;leadCar.plan(.94);}
        other.tandem(run);
        run.step(leadCar,2,cars);
      }
      assert.equal(run.completed,1,track.name+' lead='+lead+' d='+run.distance);
      assert.ok(Number.isFinite(other.car.x+other.car.z));
    }
  }
});
test('The clipping indicator follows the judge and disappears outside the approach and exit',()=>{
  for(const track of [...TRACKS,...PAIR_ROUTES]){
    let count=0;
    markOuter(track,{quad(...args){
      count++;
      for(const p of args.slice(0,4)) assert.ok(p.every(Number.isFinite));
    }});
    assert.equal(count,14*track.clips.length);
    assert.ok(count>0);
    const zone=track.clips[0];
    const r={track,near:{s:zone.s-15},distance:zone.s-15,clips:new Set(),started:true};
    assert.ok(clipCall(r).label.endsWith(zone.side>0?'→':'←'));
    r.near.s=zone.s+8;
    assert.ok(clipCall(r).label.endsWith('×'));
    r.clips.add(zone);
    assert.ok(clipCall(r).label.endsWith('✓'));
    r.near.s+=22;
    assert.equal(clipCall(r),undefined);
  }
});
test('Judge markings have finite world positions in WebGL and Canvas on all routes',()=>{
  class Path {
    moveTo(...p){assert.ok(p.every(Number.isFinite))}
    lineTo(...p){this.moveTo(...p)}
    arc(...p){this.moveTo(...p)}
    closePath(){}
  }
  const prev = globalThis.Path2D;
  globalThis.Path2D=Path;
  try{
    for(const t of [...TRACKS,...PAIR_ROUTES,...CUP_TRACKS]){
      assert.ok(paintCup(t,[]).length>=3,t.name);
      if(!t.cup)continue;
      let n=0;
      markCup(t,{stake(){},cone(){},lit:{quad(...args){
        n++;
        for(const p of args.slice(0,4))assert.ok(p.every(Number.isFinite));
      }}});
      assert.ok(n>90,t.name);
    }
  }finally{
    if(prev)globalThis.Path2D=prev;
    else delete globalThis.Path2D;
  }
});
