import test from 'node:test';
import assert from 'node:assert/strict';
import { DailyDesk,dailyScreen } from '../src/daily.js';
import { CupDesk } from '../src/cup.js';
import { costLabel } from '../src/spikes.js';
import { walletPanel } from '../src/parts-wallet.js';

test('async ticket keeps both attempts, including zeros, in order without sharing profile data',async()=>{
  const events=[];
  const cloud={active:()=>true,account:{token:'session'},async accountCall(action,fields){
    events.push({action,...fields});
    return {race:'private'};
  }};
  const desk=new DailyDesk(cloud,()=>{},()=>true);
  desk.begin(1);
  desk.mark(1,0);
  desk.mark(2,[300,310,180,0,95,90,81,91,92,70]);
  desk.mark(3,null,1);
  await desk.round.pending;
  assert.deepEqual(events.map(x=>x.action),['dailyStart','dailyMark','dailyMark','dailyMark']);
  assert.deepEqual(events[1],{action:'dailyMark',race:'private',stage:1,pass:0});
  assert.deepEqual(events[3],{action:'dailyMark',race:'private',stage:3,place:1});
  desk.begin(0);
  desk.mark(1,0);
  cloud.account.token='different';
  await desk.round.pending;
  assert.equal(events.length,5);
});

test('training and bot demos never spend a weekly start',()=>{
  const desk=new CupDesk(()=>{},()=>{},()=>{});
  let starts=0;
  desk.daily={begin:()=>starts++};
  for(const action of ['cup-demo','cup-train','cup-buttons'])desk.handle(action);
  assert.equal(starts,0);
  desk.handle('cup-qual');
  assert.equal(starts,1);
});

test('weekly trial has no claim button, daily awards must be complete and unclaimed',()=>{
  const input={now:0,until:500000,wallet:{balance:20},week:{prizes:[500,300,200],track:2,until:530000,top:[156],used:1,total:1,score:156,rank:1},
    tasks:[{kind:'score',goal:45,reward:2,value:61,claimed:true},{kind:'double',goal:60,reward:3,value:63},{kind:'tour',goal:2,reward:5,value:1}]};
  const page=dailyScreen(input,true);
  assert.match(page,/В тесте призы не начисляются/);
  assert.equal(page.match(/data-action="daily-claim"/g).length,1);
  assert.doesNotMatch(dailyScreen(input,false),/data-action="daily-claim"/);
  input.tasks[1].claimed=true;
  assert.doesNotMatch(dailyScreen(input,true),/data-action="daily-claim"/);
});

test('ruble total only appears when reviewing an actual Telegram top-up',()=>{
  const cloud={active:()=>true,account:{wallet:{balance:200,pending:[]}}};
  const room={cloud,draft:{wheels:0},item:{key:'wheels',levels:['Бронза']}};
  for(const page of ['packs','confirm'])assert.doesNotMatch(walletPanel({...room,page},100),/₽/);
  assert.doesNotMatch(costLabel(200),/₽/);
  assert.match(walletPanel({...room,page:'receipt',receipt:{id:'ABC',amount:200}},100),/К оплате 200 ₽/);
});
