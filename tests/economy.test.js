import assert from 'node:assert/strict';
import test from 'node:test';
import { buyStyle, current, newProfile, readProfile, reward, saveProfile, setCollection, upgrade } from '../src/profile.js';
import { applySetup, personalSetup, tuneValues } from '../src/tuning.js';
import { invoice, partCost, techValue } from '../src/hardware.js';
import { mountBuild, unlockAdjustment } from '../src/winter-build.js';
import { mergeProgress, normalizeProgress, snapshotProgress } from '../src/cloud-progress.js';

const pilot = credits => ({ ...newProfile(), credits, enrolled:true, country:'RU' });
function memory() {
  const data = new Map();
  return {
    getItem:key => data.get(key) ?? null,
    setItem:(key, value) => data.set(key, value),
  };
}
const reload = p => readProfile({ getItem:() => JSON.stringify(p) });

test('Bad balances and failed saves never issue parts. A direct slider purchase is final and unique', () => {
  for (const balance of [undefined, NaN, Infinity, '5000', 3100.01, -1]) {
    const p = pilot(balance), before = structuredClone(p);
    const store = { setItem:() => assert.fail('Unexpected write') };
    assert.equal(mountBuild(p,{ hydro:1 },true,store),false);
    assert.equal(unlockAdjustment(p,'diff',store),false);
    assert.deepEqual(p,before);
  }
  const p = pilot(5400), store = memory();
  assert.equal(unlockAdjustment(p,'diff',{ setItem(){ throw Error('quota'); } }),false);
  assert.deepEqual(p,pilot(5400));
  assert.equal(unlockAdjustment(p,'leverSkin',store),false);
  assert.ok(unlockAdjustment(p,'diff',store));
  assert.equal(unlockAdjustment(p,'diff',store),false);
  assert.equal(p.credits,2700);
  assert.deepEqual(p.tech,['diff']);
  assert.deepEqual(readProfile(store),p);
});

test('A v30 save cannot claim the legacy allowance for unpurchased hardware, presets or accessories', () => {
  const p = pilot(500);
  p.tech = ['shifter:1','shifter:1','engine:99','tow:2'];
  Object.assign(current(p),{ engine:2, hydro:1, shifter:1, tow:2, strip:3 });
  p.tuning[0] = tuneValues({ pedal:20, diff:55, finalDrive:444 });
  p.savedSetups[0] = personalSetup(p);
  const clean = reload(p);
  assert.deepEqual(clean.tech,['shifter:1']);
  assert.equal(current(clean).shifter,1);
  for (const key of ['engine','hydro','tow','strip']) assert.equal(current(clean)[key],0);
  assert.deepEqual(clean.tuning[0],tuneValues({ pedal:20 }));
  assert.equal(applySetup(clean,clean.savedSetups[0]),false);
  assert.equal(clean.credits,500);
});

test('A build costs the sum of unique missing mechanisms. Insufficient funds never buy a subset', () => {
  const draft = { hydro:1, shifter:1, tires:1, tune:{ diff:55, pedal:20 } };
  const price = 3100 + 2300 + 1200 + 2700;
  const p = pilot(price - 1), store = memory();
  assert.ok(saveProfile(p,store));
  const before = structuredClone(p);
  assert.equal(invoice(p,draft).cost,price);
  assert.equal(applySetup(p,draft),false);
  assert.equal(upgrade(p,'tires'),false);
  assert.equal(mountBuild(p,draft,true,store),false);
  assert.deepEqual(p,before);
  assert.deepEqual(readProfile(store),before);
  p.credits++;
  assert.ok(mountBuild(p,draft,true,store));
  assert.equal(p.credits,0);
  assert.equal(invoice(p,draft).cost,0);
  assert.equal(techValue([...p.tech,...p.tech,'tow:1','hydro:88']),price);
  assert.ok(mountBuild(p,draft,true,store));
  assert.equal(p.tech.length,4);
  assert.deepEqual(p,readProfile(store));
  p.model = 2;
  assert.ok(upgrade(p,'tires'));
  assert.equal(upgrade(p,'tires'),false);
  assert.equal(partCost(p,'tires',2),3900);
  assert.equal(current(p).tires,1);
  assert.ok(applySetup(p,p.savedSetups[0]));
  assert.ok(mountBuild(p,{ ...draft, tune:{ diff:0 } },false,store));
  assert.equal(p.tuning[0].diff,55);
  assert.equal(p.tuning[2].diff,0);
  assert.equal(p.credits,0);
});

test('Steering return and throttle are free. Buying a slider once unlocks its whole range', () => {
  const p = pilot(3200), store = memory();
  assert.ok(applySetup(p,{ tune:{ pedal:10, trail:95 } }));
  assert.equal(p.credits,3200);
  assert.deepEqual(p.tech,[]);
  assert.equal(applySetup(p,{ tune:{ finalDrive:444 } }),false);
  assert.ok(mountBuild(p,{ tune:{ finalDrive:444 } },true,store));
  assert.equal(p.credits,0);
  for (const finalDrive of [350,410,470,444]) {
    assert.ok(applySetup(p,{ tune:{ finalDrive } }));
    assert.equal(p.tuning[0].finalDrive,finalDrive);
  }
  assert.deepEqual(p.tech,['finalDrive']);
});

test('Spike grants cannot unlock mechanisms, and points or a preview cannot grant visual parts', () => {
  const p = pilot(50000), store = memory();
  const looks = { tow:2, strip:3, leverSkin:1, shiftSkin:2 };
  for (const [k,v] of Object.entries(looks)) assert.equal(buyStyle(p,k,v),false);
  assert.ok(mountBuild(p,{ ...looks, hydro:1, shifter:1 },true,store));
  assert.equal(p.credits,44600);
  assert.deepEqual(p.owned,[]);
  for (const key of Object.keys(looks)) assert.equal(current(p)[key],0);
  assert.ok(applySetup(p,{}));
  setCollection(p,['tow:2','strip:3','leverSkin:1','shiftSkin:2','engine:3']);
  const stock = personalSetup(p);
  for (const [k,v] of Object.entries(looks)) assert.ok(buyStyle(p,k,v));
  assert.deepEqual(personalSetup(p),stock);
  assert.equal(applySetup(p,{ engine:3 }),false);
  assert.ok(applySetup(p,p.savedSetups[0]));
  assert.equal(current(p).leverSkin,1);
  setCollection(p,[]);
  assert.equal(current(p).leverSkin,0);
  assert.equal(current(p).shiftSkin,0);
  assert.equal(current(p).hydro,1);
  assert.equal(current(p).shifter,1);
  assert.equal(p.credits,44600);
});

test('Migration retains fitted v29 accessories and personal setups, cashes the reserve once, and obeys account grants', () => {
  const old = pilot(500);
  delete old.tech;
  old.repairPoints = 129;
  Object.assign(old.garage[0],{ hydro:1, engine:2, tow:1, leverSkin:2 });
  old.customLooks[1] = { strip:2, tow:2 };
  old.tuning[0].finalDrive = 444;
  old.savedSetups[2] = { tires:3, shifter:1, tune:tuneValues({ diff:55 }) };
  const p = reload(old);
  assert.equal(p.credits,512);
  assert.equal(p.repairPoints,0);
  assert.deepEqual(p.tech,['tires:3','engine:2','shifter:1','hydro:1','finalDrive','diff']);
  assert.deepEqual(new Set(p.owned),new Set(['tow:1','strip:2','tow:2']));
  assert.equal(current(p).leverSkin,0);
  assert.equal(p.customLooks[1].strip,2);
  assert.deepEqual(reload({ ...p, repairPoints:129 }),p);
  assert.ok(applySetup(p,p.savedSetups[2]));
  setCollection(p,['tow:1']);
  assert.equal(current(p).tow,1);
  assert.equal(p.customLooks[1].strip,0);
  assert.equal(p.customLooks[1].tow,0);
  assert.equal(current(p).shifter,1);
  const legacy = snapshotProgress(p,memory());
  legacy.profile = old;
  const migrated = normalizeProgress(legacy);
  assert.equal(migrated.profile.credits,512);
  assert.deepEqual(migrated.profile.tech,p.tech);
  assert.deepEqual(normalizeProgress(migrated),migrated);
});

test('Account sync subtracts overlapping tech once, never pays for a Spike grant or refunds stale devices', () => {
  const a = pilot(10000), b = pilot(10000), store = memory();
  assert.ok(mountBuild(a,{ hydro:1, tires:1 },true,store));
  b.model = 1;
  assert.ok(mountBuild(b,{ hydro:1, shifter:1 },true,store));
  setCollection(a,['tow:2']);
  setCollection(b,['strip:1']);
  const account = snapshotProgress(a,store), guest = snapshotProgress(b,store);
  const wallet = { grants:['tow:2'], balance:100 };
  const merged = mergeProgress(guest,account,wallet);
  assert.equal(merged.profile.credits,3400);
  assert.deepEqual(merged.profile.tech,['tires:1','shifter:1','hydro:1']);
  assert.deepEqual(merged.profile.owned,['tow:2']);
  assert.equal(merged.profile.savedSetups[1].shifter,1);
  assert.equal(merged.profile.garage[0].tires,1);
  for (const prior of [guest, account, snapshotProgress(pilot(10000),store), merged])
    assert.deepEqual(mergeProgress(prior,merged,wallet),merged);
  assert.equal(wallet.balance,100);
});

test('Open-run rewards settle only new points. No second balance for damage, practice or Cup', () => {
  const p = pilot(0);
  const run = { mode:'pair', earned:120, score:1200, car:{ dents:3 } };
  assert.equal(reward(p,run),120);
  assert.equal(reward(p,run),0);
  run.earned = 185;
  assert.equal(reward(p,run),65);
  for (const skip of [{ mode:'practice' },{ practice66:true },{ cup:true }])
    assert.equal(reward(p,{ ...run, ...skip, earned:5000 }),0);
  assert.equal(p.credits,185);
  assert.equal(p.repairPoints,0);
});
