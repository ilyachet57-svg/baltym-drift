import { legacyPurchase } from './legacy-shop.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Cloud, cloudRequest } from '../src/cloud.js';
import { cloudBadge } from '../src/cloud-badge.js';
import { snapshotProgress } from '../src/cloud-progress.js';
import { KEY, newProfile, readProfile, saveProfile } from '../src/profile.js';
import { Statistics } from '../src/stats.js';
import { GITHUB } from '../src/hosts.js';

const id = 'A'.repeat(16);
const token = 'B'.repeat(48);
const second = 'C'.repeat(48);
const pilot = (name = 'Север') => ({ ...newProfile(), name, country: 'RU', enrolled: true });
function memory() {
  const values = new Map();
  return {
    values,
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
}
const saved = (name) => snapshotProgress(pilot(name), memory());

// Exercise cloudRequest as well as Cloud. Every fetch, including logout,
// is intercepted here, with no network or access to a user's actual store.
function service(t, snapshot = null) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const old = globalThis.location;
  globalThis.location = { origin: GITHUB };
  t.after(() => {
    if (old === undefined) delete globalThis.location;
    else globalThis.location = old;
  });
  const backend = {
    calls: [],
    rev: snapshot ? 1 : 0,
    snapshot,
    read(key = token) {
      return { id, token: key, rev: this.rev, snapshot: structuredClone(this.snapshot), purchases: [] };
    },
    advance(data) {
      this.rev++;
      this.snapshot = structuredClone(data);
    },
    async tick(ms = 1000) {
      t.mock.timers.tick(ms);
      await new Promise((resolve) => setImmediate(resolve));
    },
  };
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const body = JSON.parse(options.body);
    const call = { ...body, status: 200, keepalive: options.keepalive };
    backend.calls.push(call);
    if (body.action === 'logout') return { ok: true, json: async () => ({}) };
    if (backend.offline) throw new Error('offline');
    const pause = backend.wait;
    backend.wait = null;
    if (pause) await pause;
    if (backend.reject === body.token) call.status = 401;
    else if (body.action === 'save') {
      if (body.rev !== backend.rev) call.status = 409;
      else backend.advance(body.snapshot);
    }
    const result = backend.read();
    delete result.token;
    return { status: call.status, ok: call.status === 200, json: async () => result };
  });
  return backend;
}

function browser(p = pilot()) {
  const store = memory(), sessions = new Map();
  const view = { idle: true, redraws: 0, sessions, store };
  const device = async (key, value) => {
    if (value === undefined) return structuredClone(sessions.get(key));
    if (value === null) sessions.delete(key);
    else sessions.set(key, structuredClone(value));
  };
  view.open = (driver = readProfile(store)) => {
    const stats = new Statistics(driver, { storage: store, url: '' });
    return new Cloud(driver, stats, () => view.idle, () => view.redraws++, cloudRequest, device);
  };
  view.cloud = view.open(p);
  return view;
}

test('choosing a linked garage keeps guest progress recoverable and never combines scores', async t => {
  const api = service(t, saved('Облако'));
  const {cloud} = browser({...pilot('Гость'),laps:345,credits:30000});
  await cloud.openLinked({...api.read(),telegram:true});
  assert.equal(cloud.profile.name,'Облако');
  assert.equal(cloud.profile.laps,api.snapshot.profile.laps);
  assert.equal(cloud.profile.credits,api.snapshot.profile.credits);
  assert.equal(cloud.localCopy().profile.name,'Гость');
  assert.throws(()=>cloud.restoreLocal());
  await cloud.leave();
  cloud.restoreLocal();
  assert.equal(cloud.profile.name,'Гость');
  assert.equal(cloud.profile.laps,345);
  assert.equal(cloud.localCopy(),null);
  assert.equal(api.calls.some(c=>c.action==='save'),false);
});

test('switching from an active cloud garage requires saved progress and isolates both profiles', async t => {
  const api = service(t, saved('Облако'));
  const {cloud,store} = browser();
  await cloud.connect(api.read());
  await api.tick();
  const target = { ...api.read(second), id:'X'.repeat(16), snapshot:saved('Второй'), telegram:true };
  cloud.profile.laps = 277;
  await assert.rejects(cloud.openLinked(target), /pending-switch/);
  assert.equal(cloud.account.id,id);
  await cloud.sync();
  await cloud.openLinked(target);
  assert.equal(cloud.profile.name,'Второй');
  assert.equal(cloud.profile.laps,target.snapshot.profile.laps);
  assert.equal(store.getItem('baltym-cloud-v1'),target.id);
  assert.equal(api.snapshot.profile.laps,277);
  assert.equal(cloud.localCopy(),null);
});

test('profile status follows verified cloud writes, offline retries and expired sessions', async (t) => {
  const api = service(t);
  const { cloud, store, open } = browser();
  const state = () => cloudBadge(cloud)[0];
  assert.equal(state(), 'guest');
  await cloud.connect(api.read());
  assert.equal(state(), 'sync');
  await api.tick();
  assert.equal(state(), 'saved');
  cloud.profile.name = 'Ротор';
  cloud.schedule();
  assert.equal(state(), 'sync');
  assert.notEqual(api.snapshot.profile.name, 'Ротор');
  api.offline = true;
  await api.tick();
  assert.equal(state(), 'offline');
  saveProfile(cloud.profile, store);
  const other = open();
  const checking = other.start();
  assert.equal(cloudBadge(other)[0], 'check');
  await checking;
  assert.equal(cloudBadge(other)[0], 'offline');
  assert.equal(cloudBadge(other)[1], 'Вход не проверен');
  api.offline = false;
  await cloud.sync(true);
  await api.tick();
  assert.equal(api.snapshot.profile.name, 'Ротор');
  assert.equal(state(), 'saved');
  store.removeItem('baltym-cloud-v1');
  assert.equal(state(), 'guest');
  store.setItem('baltym-cloud-v1', id);
  api.reject = token;
  await cloud.sync(true);
  assert.equal(state(), 'expired');
  assert.equal(cloud.active(), false);
});

test('signing in before the pilot form is submitted does not claim progress is saved', async (t) => {
  const api = service(t);
  const {cloud} = browser(newProfile());
  await cloud.connect({...api.read(), telegram:true});
  assert.equal(cloudBadge(cloud)[0], 'joining');
  assert.equal(cloudBadge(cloud)[1], 'Авторизован · Telegram');
  assert.equal(api.calls.length, 0);
  await cloud.leave();
  assert.equal(cloudBadge(cloud)[0], 'guest');
});

test('guests can register, play, reload and leave without a cloud session or requests', async (t) => {
  const api = service(t);
  const { cloud, store, sessions, open } = browser(newProfile());
  await cloud.start();
  assert.ok(cloud.register());
  cloud.profile.enrolled = true;
  cloud.profile.school[0] = 3;
  saveProfile(cloud.profile, store);
  cloud.schedule();
  await cloud.sync(true);
  await api.tick(30000);
  await cloud.leave();
  const again = open();
  await again.start();
  assert.equal(again.active(), false);
  assert.equal(again.profile.school[0], 3);
  assert.equal(sessions.size, 0);
  assert.deepEqual(api.calls, []);
});

test('a pending restore only commits on registration, and can be abandoned', async (t) => {
  const save = saved('Беркут');
  save.honors[0].victories = 3;
  save.profile.school[2] = 3;
  const api = service(t, save);
  const { cloud, store, sessions } = browser(newProfile());
  const info = await cloud.connect(api.read());
  assert.equal(info.name, 'Беркут');
  assert.equal(cloud.profile.enrolled, false);
  assert.equal(store.getItem(KEY), null);
  assert.equal(cloud.stats.journal.career.victories, 0);
  await cloud.sync(true);
  await api.tick();
  assert.deepEqual(api.calls, []);
  await cloud.leave();
  assert.ok(cloud.register());
  assert.equal(store.getItem(KEY), null);
  assert.equal(sessions.size, 0);
  assert.equal(cloud.active(), false);

  await cloud.connect(api.read(second));
  assert.ok(cloud.register());
  assert.equal(readProfile(store).name, 'Беркут');
  assert.equal(cloud.profile.school[2], 3);
  assert.equal(cloud.stats.journal.career.victories, 3);
  assert.equal(cloud.pending, null);
  assert.ok(!JSON.stringify([...store.values]).includes(second));
});

test('an unfinished login never reconnects a player who reloads and later registers as a guest', async (t) => {
  const api = service(t, saved('Первый'));
  const { cloud, store, open } = browser(newProfile());
  await cloud.connect(api.read());
  assert.equal(store.getItem('baltym-cloud-v1'), null);
  const guest = open();
  await guest.start();
  assert.ok(guest.register());
  guest.profile.name = 'Гость';
  guest.profile.enrolled = true;
  saveProfile(guest.profile, store);
  const secondBoot = open();
  await secondBoot.start();
  assert.equal(secondBoot.active(), false);
  assert.equal(secondBoot.profile.name, 'Гость');
  assert.deepEqual(api.calls, []);
});

test('a new device restores a purchase, then loads changes from the first device at startup', async (t) => {
  const api = service(t);
  const first = browser().cloud;
  await first.connect(api.read());
  assert.ok(legacyPurchase(first.profile, 'vinyl', 3));
  await api.tick();
  assert.equal(api.rev, 1);
  const other = browser(newProfile());
  await other.cloud.connect(api.read(second));
  assert.ok(other.cloud.register());
  assert.deepEqual(other.cloud.profile.owned, ['vinyl:3']);
  assert.equal(other.cloud.profile.credits, 150);
  first.profile.school[0] = 3;
  first.profile.name = 'Север 17';
  await first.sync();
  const reopened = other.open();
  await reopened.start();
  assert.equal(api.calls.at(-1).action, 'load');
  assert.equal(api.calls.at(-1).token, second);
  assert.equal(reopened.profile.name, 'Север 17');
  assert.equal(reopened.profile.school[0], 3);
  assert.equal(other.sessions.get(id).rev, 2);
  assert.equal(other.redraws, 1);
  assert.equal(readProfile(other.store).name, 'Север 17');
});

test('HTTP 409 preserves both devices’ unlocks and retries with the returned revision exactly once', async (t) => {
  const api = service(t, saved('Первый'));
  const { cloud } = browser();
  await cloud.connect(api.read());
  assert.ok(legacyPurchase(cloud.profile, 'wheels', 2));
  cloud.profile.school[1] = 2;
  const remote = saved('Второй');
  remote.profile.school[0] = 3;
  remote.honors[0].live = 1;
  api.advance(remote);
  await api.tick();
  assert.equal(api.calls[0].status, 409);
  assert.equal(api.calls[0].rev, 1);
  assert.equal(cloud.account.rev, 2);
  assert.equal(cloud.stats.journal.career.live, 1);
  assert.equal(cloud.profile.name, 'Второй');
  assert.deepEqual(cloud.profile.school.slice(0, 2), [3, 2]);
  assert.equal(cloud.profile.credits, 350);
  await api.tick();
  assert.deepEqual(api.calls.map((x) => [x.action, x.rev]), [['save', 1], ['save', 2]]);
  assert.equal(api.rev, 3);
  assert.deepEqual(api.snapshot, cloud.read());
  assert.deepEqual(api.snapshot.profile.owned, ['wheels:2']);
  await api.tick(60000);
  assert.equal(api.calls.length, 2);
});

test('a newer revision cannot change the car or identity in a race, and merges at the menu', async (t) => {
  const api = service(t, saved('Заезд'));
  const view = browser();
  const { cloud } = view;
  await cloud.connect(api.read());
  view.idle = false;
  const remote = saved('Другой');
  remote.profile.model = 2;
  api.advance(remote);
  await cloud.sync(true);
  assert.ok(cloud.deferred);
  assert.equal(cloud.profile.model, 0);
  assert.equal(cloud.profile.name, 'Заезд');
  cloud.profile.school[4] = 3;
  await cloud.sync();
  await api.tick();
  assert.equal(api.calls.length, 1);
  assert.equal(view.redraws, 0);
  view.idle = true;
  cloud.schedule(50);
  await api.tick(60);
  assert.equal(view.redraws, 1);
  assert.equal(cloud.profile.model, 2);
  assert.equal(cloud.profile.name, 'Другой');
  assert.equal(cloud.profile.school[4], 3);
  await api.tick();
  assert.equal(api.snapshot.profile.school[4], 3);
});

test('a failed save leaves progress intact and retries with the latest local changes', async (t) => {
  const api = service(t);
  const { cloud } = browser();
  await cloud.connect(api.read());
  api.offline = true;
  cloud.profile.school[3] = 1;
  await api.tick();
  assert.ok(cloud.active());
  assert.equal(api.rev, 0);
  assert.equal(cloud.profile.school[3], 1);
  cloud.profile.school[3] = 3;
  api.offline = false;
  await api.tick(6000);
  // A failed save may have reached the server. Re-read its revision
  // before submitting changes made while this device was offline.
  assert.equal(api.calls.at(-1).action, 'load');
  await api.tick();
  assert.equal(api.rev, 1);
  assert.equal(api.snapshot.profile.school[3], 3);
  assert.equal(cloud.retry, 0);
});

test('a failed startup load retries the read even with no local edits', async (t) => {
  const api = service(t, saved('Первый'));
  const { cloud, open } = browser();
  await cloud.connect(api.read());
  await api.tick();
  const next = open();
  api.advance(saved('Новое имя'));
  api.offline = true;
  await next.start();
  assert.equal(next.profile.name, 'Первый');
  api.offline = false;
  await api.tick(6000);
  assert.deepEqual(api.calls.map((c) => c.action), ['load', 'load']);
  assert.equal(next.profile.name, 'Новое имя');
});

test('edits made during an in-flight save enqueue one follow-up with the new revision', async (t) => {
  const api = service(t, saved('Север'));
  const { cloud } = browser();
  await cloud.connect(api.read());
  cloud.profile.laps = 3;
  let resume;
  api.wait = new Promise((resolve) => { resume = resolve; });
  const first = cloud.sync(false, true);
  cloud.profile.laps = 4;
  await cloud.sync();
  cloud.profile.laps = 5;
  assert.equal(api.calls.length, 1);
  assert.ok(api.calls[0].keepalive);
  resume();
  await first;
  assert.equal(api.snapshot.profile.laps, 3);
  assert.equal(cloud.profile.laps, 5);
  await api.tick();
  assert.equal(api.snapshot.profile.laps, 5);
  assert.deepEqual(api.calls.map((c) => c.rev), [1, 2]);
});

test('a corrupt or mismatched cloud reply cannot replace local progress or entitlements', async (t) => {
  const api = service(t, saved('Первый'));
  const { cloud, store, sessions } = browser();
  for (const data of [
    { ...api.read(), rev: -1 },
    { ...api.read(), snapshot: null },
    { ...api.read(), token: 'bad' },
    { ...api.read(), id: 'bad' },
  ]) await assert.rejects(cloud.connect(data), /invalid/);
  assert.equal(sessions.size, 0);
  assert.equal(store.getItem(KEY), null);
  const purchases = [{ label: 'Моя машина' }];
  await cloud.connect({ ...api.read(), purchases });
  assert.deepEqual(cloud.account.purchases, purchases);
  assert.doesNotMatch(JSON.stringify(cloud.read()), /Моя машина|purchases|token/);
  api.advance(saved('Другой'));
  const read = api.read.bind(api);
  api.read = () => ({ ...read(), id: 'D'.repeat(16) });
  await cloud.sync(true);
  assert.equal(cloud.account.id, id);
  assert.equal(cloud.profile.name, 'Первый');
  api.read = read;
  api.advance({ v: 42 });
  await cloud.sync(true);
  assert.equal(cloud.account.rev, 1);
  assert.deepEqual(cloud.account.purchases, purchases);
  assert.equal(readProfile(store).name, 'Первый');
  assert.ok(cloud.active());
});

test('an expired device session signs out without deleting the local driver or repeatedly retrying', async (t) => {
  const api = service(t, saved('Дома'));
  const { cloud, store, sessions, open } = browser();
  await cloud.connect(api.read());
  api.reject = token;
  await cloud.sync(true);
  assert.equal(cloud.active(), false);
  assert.equal(sessions.size, 0);
  assert.equal(store.getItem('baltym-cloud-v1'), null);
  assert.equal(readProfile(store).name, 'Дома');
  await open().start();
  await api.tick(60000);
  assert.deepEqual(api.calls.map((c) => c.action), ['load', 'logout']);
});

test('logout ignores a late cloud response and leaves no session or retry behind', async (t) => {
  const api = service(t, saved('Локальный'));
  const { cloud, sessions, store } = browser();
  await cloud.connect(api.read());
  api.advance(saved('Поздний'));
  let resume;
  api.wait = new Promise((resolve) => { resume = resolve; });
  const loading = cloud.sync(true);
  await cloud.leave();
  resume();
  await loading;
  await api.tick(60000);
  assert.equal(cloud.active(), false);
  assert.equal(cloud.account, null);
  assert.equal(cloud.status, '');
  assert.equal(sessions.size, 0);
  assert.equal(readProfile(store).name, 'Локальный');
  assert.deepEqual(api.calls.map((c) => c.action), ['load', 'logout']);
});

test('logout stays effective when a device finishes a write after being disconnected', async (t) => {
  const api = service(t, saved('Север'));
  const { cloud, sessions } = browser();
  await cloud.connect(api.read());
  const write = cloud.device;
  let resume;
  const wait = new Promise((resolve) => { resume = resolve; });
  cloud.device = async (k, value) => {
    await write(k, value);
    if (value) await wait;
  };
  cloud.profile.laps++;
  const saving = cloud.sync();
  await api.tick(1);
  assert.equal(sessions.get(id).rev, 2);
  await cloud.leave();
  resume();
  await saving;
  assert.equal(sessions.size, 0);
  assert.equal(cloud.status, '');
  assert.equal(cloud.active(), false);
});

test('a late 401 cannot sign out a newly connected session for the same account', async (t) => {
  const api = service(t, saved('Север'));
  const { cloud, sessions } = browser();
  await cloud.connect(api.read());
  let resume;
  api.wait = new Promise((resolve) => { resume = resolve; });
  api.reject = token;
  const loading = cloud.sync(true);
  await cloud.leave();
  await cloud.connect(api.read(second));
  resume();
  await loading;
  assert.ok(cloud.active());
  assert.equal(cloud.account.token, second);
  assert.equal(sessions.get(id).token, second);
  assert.equal(api.calls.filter((c) => c.action === 'logout').length, 1);
});
test('paid wardrobe follows the account, cannot be imported from a guest and leaves no paid items on logout',async t=>{
  const api=service(t,saved('Пилот'));
  const {cloud,store}=browser();
  cloud.profile.owned=['vinyl:3'];
  cloud.profile.garage[0].vinyl=3;
  const amount=cloud.profile.credits;
  const wallet={balance:100,grants:['wheels:3'],count:2,pending:[]};
  await cloud.connect({...api.read(),wallet});
  assert.deepEqual(cloud.profile.owned,['wheels:3']);
  assert.equal(cloud.profile.garage[0].vinyl,0);
  assert.equal(cloud.profile.credits,amount);
  cloud.request=async()=>({wallet:{balance:0,grants:['wheels:3','gloves:1'],count:3,pending:[]}});
  await cloud.shop('buyPart',{item:'gloves:1',amount:100});
  assert.equal(cloud.account.wallet.balance,0);
  assert.equal(cloud.profile.credits,amount);
  assert.equal(cloud.read().profile.wallet,undefined);
  assert.deepEqual(cloud.profile.owned,['wheels:3','gloves:1']);
  cloud.profile.garage[0].gloves=1;
  await cloud.leave();
  assert.deepEqual(readProfile(store).owned,['vinyl:3']);
  assert.equal(readProfile(store).garage[0].gloves,0);
  await assert.rejects(cloud.shop('topup',{amount:100}),/login/);
});
test('another account on a shared device never inherits Cup trophies',async t=>{
  const api=service(t,saved('Первый'));
  const {cloud}=browser();
  const wallet={balance:0,grants:[],count:0,pending:[]};
  const first={...api.read(),wallet};
  first.snapshot.cup[0]={wins:4,place:1,best:70};
  first.snapshot.honors[0].victories=4;
  await cloud.connect(first);
  assert.equal(cloud.stats.journal.career.victories,4);
  await cloud.leave();
  await cloud.connect({...api.read(second),wallet,id:'D'.repeat(16)});
  assert.equal(cloud.stats.records.rows[0].wins,0);
  assert.equal(cloud.stats.journal.career.victories,0);
  await cloud.leave();
  await cloud.connect(first);
  assert.equal(cloud.stats.records.rows[0].wins,4);
});
