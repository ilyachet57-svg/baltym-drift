import test from 'node:test';
import assert from 'node:assert/strict';
import { newProfile,readProfile,saveProfile } from '../src/profile.js';
import { ADJUSTMENTS,personalSetup } from '../src/tuning.js';
import { setupCode,library,readCode } from '../src/tune-code.js';
import { encodeDetails,details,options } from '../src/build-detail.js';
import { mountBuild } from '../src/winter-build.js';
import { normalizeProgress,snapshotProgress } from '../src/cloud-progress.js';
import { Car,STEP } from '../src/physics.js';
import { career,careerRun,rank,promotion,quests } from '../src/career.js';
import { TRACKS } from '../src/tracks.js';
import { Run,Coach } from '../src/session.js';
function memory(){
 const map=new Map();
 return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
}
test('legacy garage grows once without moving entitlements, tunes or car slots',()=>{
 const p=newProfile(),store=memory();
 p.enrolled=true;p.country='RU';p.model=2;p.credits=961;
 p.tech=['rack:1'];p.garage[0].rack=1;p.owned=['kit:2'];p.garage[1].kit=2;
 const snap=snapshotProgress(p,store);
 for (const k of ['garage','dents','tuning','savedSetups'])snap.profile[k].pop();
 for (const k of ['library','career'])delete snap.profile[k];
 const restored=normalizeProgress(snap);
 assert.ok(restored);
 assert.equal(restored.profile.garage.length,4);
 assert.equal(restored.profile.garage[1].kit,2);
 assert.equal(restored.profile.garage[0].rack,1);
 assert.equal(restored.profile.garage[3].model,3);
 assert.equal(restored.profile.credits,961);
 assert.deepEqual(normalizeProgress(restored),restored);
});
test('3 setup slots and packed visual details round trip, code cannot grant parts or cash',()=>{
 const p=newProfile(),store=memory();
 p.enrolled=true;p.country='RU';p.model=3;p.credits=6;
 const spec=personalSetup(p);
 for(const {key,high} of ADJUSTMENTS)spec.tune[key]=high;
 spec.engine=3;spec.shifter=1;
 const code=setupCode(spec);
 assert.deepEqual(readCode(code),spec);
 assert.equal(readCode(code+'XXX'),null);
 assert.equal(readCode('BL1-'+'Z'.repeat(48)),null);
 assert.equal(mountBuild(p,readCode(code),false,store),false);
 assert.equal(p.credits,6);assert.equal(p.garage[3].engine,0);
 p.library=library([code,setupCode(personalSetup(p)),code]);
 p.garage[3].detail=encodeDetails({...options,noFront:0});
 assert.deepEqual(details(p.garage[3]),{...options,noFront:0});
 assert.equal(details({detail:encodeDetails(options)}).lip,0);
 saveProfile(p,store);
 const reloaded=readProfile(store);
 assert.deepEqual(reloaded.library,p.library);
 assert.deepEqual(reloaded.garage,p.garage);
 assert.deepEqual(snapshotProgress(reloaded,store).profile.library,p.library);
});
test('each new adjustment changes measured motion or RPM at its own ratio',()=>{
 for (const {key,low,high} of ADJUSTMENTS.slice(6)){
   const drive=value=>{
     const c=new Car({tune:{[key]:value}});
     const g=key.startsWith('gear')?+key.slice(-1):2;
     c.reset({x:0,z:0,yaw:0},g*6.8);c.gear=g;
     const trace=[];
     for(let i=0;i<300;i++){
       c.step({steer:i<85?1:i<121?-0.5:0,gas:i<180?.85:.22,manual:true,analog:true},STEP,0);
       if(i%20===0)trace.push(c.rpm,c.x,c.z,c.yaw,c.roll,c.steer);
     }
     assert.ok(trace.every(Number.isFinite));
     return trace;
   };
   const a=drive(low),b=drive(high);
   assert.ok(a.some((x,i)=>Math.abs(x-b[i])>.0001),key);
 }
});
test('assistance slider has intermediate physical effects without changing grip',()=>{
 function drive(strength){
  const r=new Run(TRACKS[0],{},0,'solo');
  r.car.assistPercent=strength;r.car.reset(r.track.at(0),13);
  for(let i=0;i<170;i++)r.step({gas:.9,steer:i<100?.95:0},Math.ceil(strength/50));
  return Math.round(r.car.yaw*1e5);
 }
 assert.equal(new Set([0,20,50,75,100].map(drive)).size,5);
});
test('competitive AI uses motion, not the other driver’s pedal values',()=>{
 const sample=(throttle,brake,turn)=>{
   const r=new Run(TRACKS[0],{},0,'pair',true);r.car.reset(r.track.at(0),12);
   r.car.throttle=throttle;r.car.brake=brake;r.car.turn=turn;
   const bot=new Coach(r.track,1.15,{},true,3);bot.reset(-5,12);
   bot.tandem(r);return [bot.steer,bot.gas,bot.brake];
 };
 assert.deepEqual(sample(.2,.8,-1),sample(1,0,1));
});
test('daily and team rewards count once, weekly rollover and tournament titles',()=>{
 const c=career(),time=1798052400000;
 const r={done:true,time:100,metres:820,mode:'online',completed:1,driftTime:92,pairTime:56,crewTime:22,closeBest:5.5};
 assert.ok(careerRun(c,r,true,time).bonus>0);
 assert.equal(c.crew,1);
 const copy=career(c);careerRun(c,r,true,time);assert.deepEqual(c,copy);
 assert.ok(quests(c,time+7*86400000).every(q=>q[1]===0));
 assert.ok(promotion(c,{players:4,place:1}).bonus>=80);
 assert.equal(c.wins,1);assert.ok(rank(c.xp).level>1);
});
