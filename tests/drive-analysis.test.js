import assert from 'node:assert/strict';
import test from 'node:test';
import { Statistics } from '../src/stats.js';
import { newProfile } from '../src/profile.js';
import { Run } from '../src/session.js';
import { TRACKS } from '../src/tracks.js';
import { STEP } from '../src/physics.js';

function harness() {
  const map = new Map(), sent = [];
  const storage = { getItem: key=>map.get(key), setItem:(key,v)=>map.set(key,v) };
  const p = { ...newProfile(), enrolled: true, country: 'RU' };
  p.settings.assist = 2; // The mixed-control test switches from full assistance to manual.
  const options = { storage, url:'local', send:async (_,payload)=>{
    sent.push(structuredClone(payload));
    return {ok:true};
  }};
  const s = new Statistics(p,options);
  const drive = (fields={}) => Object.assign(new Run(TRACKS[0],{},0,'pair'), {
    started:true,time:4,driftTime:3,pairTime:2,
    car:{speed:10,beta:0.6,u:8,gear:2},angle:33,drifting:true,partner:{},pairGap:1.75,...fields,
  });
  const input = {gas:1,steer:-1,hand:0};
  const controls = {settings:p.settings,keys:new Set(['KeyW','KeyA']),value:input};
  return {s,p,storage,options,sent,drive,input,controls};
}

test('Analysis needs an explicit choice and begins with the next eligible run only', async ()=>{
  const {s,sent,drive,input,controls}=harness();
  assert.equal(s.state.analysis,false);
  const run=drive();
  s.begin(run);
  await s.setAnalysis(true);
  s.sample(run,input,controls,STEP);
  s.end();await s.flush();
  assert.equal(sent[0].action,'profile');
  assert.equal(sent[0].analysisChoice,1);
  assert.ok(!('analysis' in sent.at(-1).run));
  for(const flags of [{mode:'practice'},{cup:true},{school:true},{demo:true},{practice66:true}]){
    const r=drive(flags);
    s.begin(r);
    s.sample(r,input,controls,STEP);
    assert.ok(!s.current?.analysis);
  }
});

test('Fixed steps yield bounded cumulative aggregates only, with actual control source and no coordinates',async()=>{
  const {s,sent,drive,input,controls}=harness();
  await s.setAnalysis(true);
  const r=drive();
  s.begin(r);
  for(let i=0;i<120;i++) s.sample(r,input,controls,STEP);
  s.checkpoint();
  await s.flush();
  assert.deepEqual(sent.at(-1).run.analysis,{
    control:'keyboard',assist:2,gas:'button',active:1000,drift:1000,angle:330,speed:360,
    hand:0,full:1000,counter:1000,spins:0,resets:0,close:1000,
  });
  Object.assign(input,{gas:0.5,steer:1,hand:0.6});
  Object.assign(r,{partner:null,pairGap:4,angle:43,resetCount:1});
  r.car.speed=20;
  for(let i=0;i<120;i++) s.sample(r,input,controls,STEP);
  s.end();await s.flush();
  assert.deepEqual(sent.at(-1).run.analysis,{
    control:'keyboard',assist:2,gas:'button',active:2000,drift:2000,angle:380,speed:540,
    hand:1000,full:1000,counter:1000,spins:0,resets:1,close:1000,
  });
  assert.equal(s.local().runs,1);
  assert.ok(!('analysis' in s.local()));
});

test('Ignore parking, automatic plaza input, steering preset alone and reverse. One incident per spin',async()=>{
  const {s,drive,input,controls,sent}=harness();
  await s.setAnalysis(true);
  const r=drive();
  s.begin(r);
  r.car.parked=true;
  s.sample(r,input,controls,STEP);
  r.car.parked=false;
  s.sample(r,{gas:0,hand:1},controls,STEP);
  s.checkpoint();await s.flush();
  assert.ok(!sent.at(-1).run.analysis);
  r.angle=135;r.spinout=true;
  r.drifting=false;
  controls.keys.clear();
  for(let i=0;i<120;i++)s.sample(r,input,controls,STEP);
  r.angle=20;r.spinout=false;s.sample(r,input,controls,STEP);
  r.angle=170;r.spinout=true;r.car.gear=-1;s.sample(r,input,controls,STEP);
  r.car.gear=2;
  s.end();await s.flush();
  const a=sent.at(-1).run.analysis;
  assert.equal(a.spins,1);
  assert.equal(a.drift+a.angle+a.counter+a.close,0);
  assert.equal(a.control,'mixed');
  assert.equal(a.gas,'mixed');
  assert.equal(a.active,1017);
});

test('Deep slides and recoverable backwards do not count as spins', async()=>{
  const {s,drive,input,controls,sent}=harness();
  await s.setAnalysis(true);
  const run=drive({angle:85});
  s.begin(run);
  for (let i=0;i<120;i++) s.sample(run,input,controls,STEP);
  run.angle=106;run.catching=true;run.drifting=false;run.car.u=-2;
  for (let i=0;i<120;i++) s.sample(run,input,controls,STEP);
  s.end();await s.flush();
  assert.equal(sent.at(-1).run.analysis.spins,0);
});

test('Touch, pad, tilt and changing controls do not masquerade as keyboard input', async()=>{
  const {s,p,sent,drive,input,controls}=harness();
  await s.setAnalysis(true);
  const r=drive();
  s.begin(r);
  controls.keys.clear();
  controls.touches=new Map([[1,{start:'turn'}],[2,{start:'gas'}]]);
  p.settings.gasMode='smooth';
  input.analog=true;
  for(let i=0;i<20;i++)s.sample(r,input,controls,STEP);
  s.checkpoint();await s.flush();
  assert.equal(sent.at(-1).run.analysis.control,'slider');
  assert.equal(sent.at(-1).run.analysis.gas,'smooth');
  p.settings.assist=0;
  controls.touches.clear();
  controls.pad={steer:0.4,gas:1};
  for(let i=0;i<20;i++)s.sample(r,input,controls,STEP);
  s.end();await s.flush();
  assert.equal(sent.at(-1).run.analysis.control,'mixed');
  assert.equal(sent.at(-1).run.analysis.assist,3);
  assert.equal(sent.at(-1).run.analysis.gas,'mixed');
  s.begin(r);
  s.sample(r,input,controls,STEP);s.end();await s.flush();
  assert.equal(sent.at(-1).run.analysis.control,'pad');
  assert.equal(sent.at(-1).run.analysis.gas,'analog');
  controls.tilt={status:'ready'};
  controls.tiltTurn=0.3;
  controls.pad={};
  s.begin(r);
  s.sample(r,input,controls,STEP);s.end();await s.flush();
  assert.equal(sent.at(-1).run.analysis.control,'tilt');
  controls.touches=new Map([[1,{start:'left'}]]);
  input.analog=false;
  s.begin(r);s.sample(r,input,controls,STEP);s.end();await s.flush();
  assert.equal(sent.at(-1).run.analysis.control,'buttons');
});

test('Offline opt-out purges summaries, retries on reload, revokes before any new consent',async()=>{
  const {p,s,options,sent,drive,input,controls}=harness();
  s.send=async()=>{throw Error('offline')};
  await s.setAnalysis(true);
  const r=drive();
  s.begin(r);s.sample(r,input,controls,STEP);s.checkpoint();
  assert.ok(s.state.pending[0].analysis);
  await s.setAnalysis(false);
  assert.ok(!s.state.pending[0].analysis);
  assert.ok(!s.current.analysis);
  await s.setAnalysis(true);
  const t=new Statistics(p,options);
  assert.equal(t.state.analysis,true);
  await t.flush();
  assert.deepEqual(sent.map(q=>q.analysisChoice),[0,1,undefined]);
  assert.equal(sent[2].action,'score');
  assert.ok(!sent[2].run.analysis);
  await t.policy('off');
  assert.equal(t.state.analysis,false);
  assert.equal(sent.at(-1).analysisChoice,0);
  assert.equal(sent.at(-1).withdraw,true);
  await t.setAnalysis(true);
  assert.equal(t.state.analysis,false);
  await t.policy('alias');
  assert.equal(t.state.analysis,false);
});

test('Withdrawal during an in-flight consent update is not cancelled by a delayed response',async()=>{
  const {s,sent,drive,input,controls}=harness();
  let release;
  const wait=new Promise(resolve=>{release=resolve});
  s.send=async (_,payload)=>{
    sent.push(structuredClone(payload));
    if(sent.length===1)await wait;
    return {ok:true};
  };
  const grant=s.setAnalysis(true);
  const r=drive();
  s.begin(r);s.sample(r,input,controls,STEP);s.end();
  const revoke=s.setAnalysis(false);
  release();
  await Promise.all([grant,revoke]);
  assert.deepEqual(sent.map(q=>q.analysisChoice),[1,0,undefined]);
  assert.ok(!sent.at(-1).run.analysis);
});

test('Profile changes send the new choice before any pending race, even with no nickname change', async()=>{
  const {s,sent,drive,input,controls}=harness();
  await s.policy('alias',true);
  assert.equal(sent[0].analysisChoice,1);
  const initial=s.send;
  s.send=async()=>{throw Error('offline')};
  const r=drive();
  s.begin(r);s.sample(r,input,controls,STEP);s.end();await s.flush();
  s.send=initial;
  await s.policy('alias',false);
  assert.equal(sent[1].analysisChoice,0);
  assert.equal(sent[2].action,'score');
  assert.equal(sent[2].run.analysis,undefined);
  await Promise.all([s.policy('alias'),s.setAnalysis(true)]);
  assert.equal(sent.at(-1).analysisChoice,1);
  const before=sent.length;
  await s.policy('name',false);
  assert.equal(sent.length,before+1);
  assert.equal(sent.at(-1).analysisChoice,0);
  assert.equal(sent.at(-1).nick,s.profile.name);
  await s.policy('alias',true);
  assert.equal(sent.length,before+2);
  assert.equal(sent.at(-1).analysisChoice,1);
  assert.equal(sent.at(-1).nick,'');
  await s.policy('off',true);
  assert.equal(sent.length,before+3);
  assert.equal(sent.at(-1).withdraw,true);
  assert.equal(sent.at(-1).analysisChoice,0);
  assert.equal(s.state.analysis,false);
});

test('Real fixed-step drives agree with the reported drift clock on all four layouts and assist modes',async()=>{
  for(const track of TRACKS.slice(0,4)) for(let assist=0;assist<3;assist++) {
    const {s,p,sent,input,controls}=harness();
    p.settings.assist=assist;
    await s.policy('alias',true);
    const r=new Run(track);
    s.begin(r);
    controls.keys.clear();
    controls.pad=input;
    for(let i=0;i<1200;i++){
      input.steer=Math.sin(i*STEP);
      input.hand=Number(i===300);
      r.step(input,assist);
      s.sample(r,input,controls,STEP);
      s.step(r);
      if(i===800) r.recover();
    }
    s.end();await s.flush();
    const run=sent.at(-1).run, a=run.analysis;
    assert.equal(Object.keys(a).length,13);
    assert.ok(a.active>0 && a.active<=10000 && a.active<=run.time);
    assert.equal(a.drift,run.drift);
    assert.equal(a.assist,assist);
    assert.equal(a.resets,1);
    assert.equal(a.control,'pad');
    assert.equal(a.gas,'analog');
  }
});
