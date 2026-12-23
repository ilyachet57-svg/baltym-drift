import test from 'node:test';
import assert from 'node:assert/strict';
import { Mileage } from '../src/mileage.js';
import { Cloud } from '../src/cloud.js';

const status = (metres = 0) => ({
  ok: true, goal: 10_000_000, prize: 1000, metres, leader: metres, done: false, won: false,
});
const driver = () => ({ mode: 'solo', metres: 554, distance: 778, odometer: 12000 });
function setup() {
  let now = 0;
  const calls = [], notices = [];
  const cloud = {
    account: { token: 'DRIVER' },
    active() { return !!this.account; },
    request(action) { calls.push({ action }); return status(); },
    accountCall(action, fields, keepalive) {
      calls.push({ action, ...fields, keepalive });
      return this.reply(action, fields);
    },
    reply: (action, fields) => action === 'mileageStart'
      ? { ...status(), ticket: 'RACE' } : status(fields?.metres),
  };
  const m = new Mileage(cloud, () => {}, msg => notices.push(msg), () => now);
  const tick = async ms => { now += ms; m.step(now); await m.queue; };
  return { m, calls, cloud, notices, tick };
}

test('guests get public status only and joining is not a racing account', async () => {
  const {m, calls, cloud} = setup();
  cloud.joining = true;
  m.begin(driver());
  cloud.account = null;
  await m.refresh();
  m.begin(driver());
  await m.queue;
  assert.deepEqual(calls, [{action:'mileage'}]);
  assert.equal(m.view().linked, false);
});
test('demos, practice and school never open a ticket', async () => {
  const {m,calls} = setup();
  for (const fields of [{demo:true},{practice66:true},{cup:{type:'train'}},{mode:'practice'},{mode:'replay'},{done:true}]) {
    m.begin({...driver(), ...fields});
    await m.queue;
  }
  assert.equal(calls.length, 0);
});
test('only metres since ticket receipt count, no teleport, bot, or device totals', async () => {
  const {m,calls,tick} = setup();
  const r = driver();
  m.begin(r);
  r.metres += 100;
  await m.queue;
  r.metres += 64.9;
  r.distance += 4555;
  r.odometer = 4000000;
  r.foe = {metres:122222};
  await tick(19999);
  assert.equal(calls.length,1);
  await tick(1);
  assert.equal(calls[1].metres,64);
  r.metres += 0.3;
  m.stop();
  m.stop();
  m.begin({...driver(),mode:'online'});
  await m.queue;
  assert.deepEqual(calls[2],{action:'mileageMark',keepalive:true,ticket:'RACE',metres:65});
  assert.equal(calls[3].action, 'mileageStart');
});
test('lost checkpoint retries cumulative distance and never reclaims a newer ticket', async () => {
  const {m,calls,cloud,tick} = setup();
  const r = driver();
  m.begin(r);
  await m.queue;
  for (const status of [0,422,409]) {
    cloud.reply = () => { throw Object.assign(new Error('offline'), {status}); };
    r.metres += 40;
    await tick(20000);
  }
  r.metres += 500;
  await tick(200000);
  assert.deepEqual(calls.slice(1).map(c=>c.metres), [40,80,120]);
});
test('after sleep longer than the ticket lifetime re-anchor on current odometer', async () => {
  const {m,calls,tick} = setup();
  const r = driver();
  m.begin(r);
  await m.queue;
  r.metres += 1100;
  await tick(130000);
  r.metres += 6;
  await tick(20000);
  assert.equal(calls[1].action, 'mileageStart');
  assert.equal(calls[2].metres,6);
});
test('finish is submitted immediately, server decides who won, no repeats', async () => {
  const {m,calls,cloud,tick,notices} = setup();
  cloud.reply = action => action === 'mileageStart' ? {...status(9999992),ticket:'RACE'} :
    {...status(10000000), done:true, won:true, wallet:{balance:1000}};
  const r = driver();
  m.begin(r);
  await m.queue;
  r.metres += 8;
  await tick(1000);
  assert.equal(calls[1].metres,8);
  assert.equal(notices.length,1);
  assert.equal(m.view().data.won,true);
  m.stop();
  m.begin(driver());
  await tick(30000);
  assert.equal(calls.length,2);
  cloud.account = null;
  assert.equal(m.view().data,null);
});
test('late mark cannot alter another driver or access their token', async () => {
  const {m,calls,cloud,tick} = setup();
  const r = driver();
  m.begin(r);
  await m.queue;
  cloud.account = { token:'SECOND' };
  r.metres += 600;
  await tick(20000);
  assert.equal(calls.length,1);
  assert.equal(m.view().data,null);
});
test('cloud accepts marks without wallet and preserves keepalive on final mark', async () => {
  const cloud = new Cloud({}, {storage:{getItem:()=>1}}, ()=>true, ()=>{},
    async (action,fields,keepalive) => {
      assert.equal(action,'mileageMark');
      assert.deepEqual(fields,{token:'DRIVER',ticket:'RACE',metres:99});
      assert.equal(keepalive,true);
      return status(99);
    });
  cloud.account = {token:'DRIVER',id:1,rev:1};
  const res = await cloud.accountCall('mileageMark',{ticket:'RACE',metres:99},true);
  assert.equal(res.metres,99);
});
