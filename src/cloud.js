import { setCollection, saveProfile } from './profile.js';
import { ownedList } from './spikes.js';
import { RESULTS_SITE, sameService } from './hosts.js';
import { noteNetwork, telegramIssue } from './network-report.js';
import { applyProgress, mergeProgress, normalizeProgress, snapshotProgress } from './cloud-progress.js';

const marker = 'baltym-cloud-v1';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function cloudUrl() {
  if (import.meta.env?.DEV) return 'http://127.0.0.1:8796/api/cloud';
  return sameService(location.origin) ? RESULTS_SITE + '/api/cloud' : '';
}

// Capture only the kind of failure, never account data or the error text.
export function cloudFailure(e) {
  if (Number.isInteger(e?.status) && e.status >= 400 && e.status <= 599) return e.status;
  if (e?.message === 'format' || e?.message === 'invalid') return 'format';
  if (globalThis.navigator?.onLine === false) return 'offline';
  if (e?.name === 'AbortError' || e?.name === 'TimeoutError') return 'timeout';
  if (e?.name === 'SecurityError') return 'security';
  if (e?.message === 'offline') return 'unavailable';
  return 'network';
}

export async function cloudRequest(action, data = {}, keepalive = false) {
  const url = cloudUrl();
  // Background tasks such as friends, mileage and sign-out must not
  // overwrite the result of the last sign-in or sync.
  const report = ['options', 'challenge', 'telegram', 'miniapp', 'create', 'issueCode', 'restore', 'load', 'save'].includes(action);
  if (!url) {
    if (report) noteNetwork('cloud', 'unavailable');
    throw new Error('offline');
  }
  const controller = new AbortController();
  const preparing = action === 'options' || action === 'challenge';
  const timer = setTimeout(() => controller.abort(), preparing ? 6000 : 12000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ action, ...data }),
      keepalive,
    });
    if (!response.ok && !(action === 'save' && response.status === 409)) {
      const error = Object.assign(new Error('cloud'), { status: response.status });
      if (action === 'telegram' || action === 'challenge') {
        const reason = response.headers?.get?.('X-Baltym-Login');
        if (telegramIssue(reason)) error.loginReason = reason;
        else if (action === 'telegram' && response.status === 401) error.loginReason = 'telegram_rejected';
      }
      throw error;
    }
    try {
      const result = await response.json();
      if (report) noteNetwork('cloud', response.status);
      return result;
    } catch (e) {
      if (e?.name === 'SyntaxError') throw new Error('format');
      throw e;
    }
  } catch (e) {
    if (report) noteNetwork('cloud', cloudFailure(e));
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// Never store the recovery code or Telegram token. A revocable device
// session lives outside the profile, replays, invite URLs and telemetry.
async function device(id, value) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('baltym-device', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('session');
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () => reject(new Error('storage'));
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('session', value === undefined ? 'readonly' : 'readwrite');
      const s = tx.objectStore('session');
      const op = value === undefined ? s.get(id) : value ? s.put(value, id) : s.delete(id);
      tx.oncomplete = () => resolve(op.result);
      tx.onabort = tx.onerror = () => reject(new Error('storage'));
    });
  } finally {
    db.close();
  }
}

function readWallet(w) {
  if (!w || !Number.isSafeInteger(w.balance) || w.balance < 0 ||
    !Number.isSafeInteger(w.count) || w.count < 0 || !Array.isArray(w.grants) ||
    !Array.isArray(w.pending) || w.pending.length>3 ||
    w.pending.some(o=>!o || !/^[0-9A-HJKMNP-TV-Z]{16}$/.test(o.id) || ![100,200,300].includes(o.amount)))
    throw new Error('invalid');
  return {balance:w.balance,count:w.count,grants:ownedList(w.grants),pending:w.pending.map(({id,amount})=>({id,amount}))};
}
const wallOwner='baltym-cup-profile-v1';
const guestItems='baltym-guest-parts-v25';
const beforeSwitch='baltym-local-before-switch-v1';
function unpack(data, token) {
  const base = normalizeProgress(data?.snapshot);
  if (!data || !/^[0-9A-Z]{16}$/.test(data.id) || !/^[0-9A-Z]{48}$/.test(token) ||
      !Number.isSafeInteger(data.rev) || data.rev < 0 || (data.rev ? !base : data.snapshot !== null))
    throw new Error('invalid');
  return {
    wallet:data.wallet ? readWallet(data.wallet) : undefined,
    id: data.id, token, base, rev: data.rev, updated: data.updated,
    telegram: data.telegram === true, purchases: Array.isArray(data.purchases) ? data.purchases : [],
    canIssueCode: data.canIssueCode === true && data.telegram === true && data.rev > 0,
  };
}

export function checkIssuedCode(data) {
  if (typeof data?.code !== 'string' || !/^[0-9A-HJKMNP-TV-Z]{26}$/.test(data.code))
    throw new Error('format');
  unpack(data, data.token);
}

export class Cloud {
  constructor(profile, stats, idle, redraw, request = cloudRequest, storage = device) {
    this.profile = profile;
    this.stats = stats;
    this.store = stats.storage;
    this.idle = idle;
    this.redraw = redraw;
    this.request = request;
    this.device = storage;
    this.account = null;
    this.verifiedAt = 0;
    this.status = '';
    this.listener = () => {};
  }
  read() {
    return snapshotProgress(this.profile, this.store, this.stats);
  }
  active() {
    try {
      return !!this.account && (this.joining || this.store.getItem(marker) === this.account.id);
    } catch {
      return false;
    }
  }
  setStatus(message) {
    this.status = message;
    this.listener();
  }
  async start() {
    if (!this.profile.enrolled) return;
    try {
      const id = this.store?.getItem(marker);
      if (!id) return;
      this.setStatus('Проверяем сохранение…');
      const item = await this.device(id);
      if (!this.account && item && item.id === id && this.store.getItem(marker) === id) {
        this.account = item;
        if(item.wallet)this.store.setItem(wallOwner,item.id);
        await this.sync(true);
      } else if (!this.account) this.setStatus(this.store.getItem(marker) === id ? 'Войди снова' : '');
    } catch {
      this.setStatus('Нет доступа к памяти устройства');
    }
  }
  localCopy() {
    try { return normalizeProgress(JSON.parse(this.store.getItem(beforeSwitch))); }
    catch { return null; }
  }
  restoreLocal() {
    const backup = this.localCopy();
    if (!backup || this.account || this.store.getItem(marker)) throw Error('invalid');
    if (!applyProgress(backup, this.profile, this.store, this.stats)) throw Error('storage');
    this.store.removeItem(beforeSwitch);
    this.store.removeItem(wallOwner);
    this.store.removeItem(guestItems);
    this.setStatus('');
    return backup.profile;
  }
  // A conflict is a switch, never a merge. Require the previous garage to
  // have reached the cloud first. Preserve a local guest for later recovery.
  switchReady() {
    const a = this.account;
    if (!a) return !this.store?.getItem(marker);
    return this.active() && !this.busy && !this.joining && !this.deferred &&
      !!this.verifiedAt && !!a.rev && same(a.base, this.read());
  }
  async openLinked(data) {
    const target = unpack(data, data.token);
    if (!target.telegram || !this.store) throw Error('invalid');
    if (!this.switchReady()) throw Error('pending-switch');
    if (!target.base) {
      if (this.account || this.store.getItem(wallOwner)) throw Error('empty-switch');
      return this.connect(data);
    }
    const previous = this.account, local = this.read();
    const oldMarker = this.store.getItem(marker), oldOwner = this.store.getItem(wallOwner);
    const rollback = (key,value) => value == null ? this.store.removeItem(key) : this.store.setItem(key,value);
    try {
      if (local && !previous && !oldOwner && !this.localCopy())
        this.store.setItem(beforeSwitch,JSON.stringify(local));
      await this.device(target.id,target);
      if (!this.switchReady() || this.account !== previous || !same(local,this.read()) ||
          this.store.getItem(marker) !== oldMarker) throw Error('pending-switch');
      if (this.profile.enrolled) {
        try {
          this.store.setItem(marker,target.id);
          this.store.setItem(wallOwner,target.id);
          if (!applyProgress(target.base,this.profile,this.store,this.stats)) throw Error('storage');
        } catch (e) {
          rollback(marker,oldMarker);
          rollback(wallOwner,oldOwner);
          throw e;
        }
      }
    } catch (e) {
      if (e.message === 'pending-switch') throw e;
      throw Error('storage');
    }
    clearTimeout(this.timer);
    this.account = target;
    this.joining = !this.profile.enrolled;
    this.pending = this.joining ? target.base : null;
    this.verifiedAt = Date.now();
    this.again = this.pull = this.deferred = false;
    this.syncFailure = null;
    this.retry = 0;
    if (previous && previous.id !== target.id) {
      this.device(previous.id,null).catch(() => {});
      this.request('logout',{token:previous.token}).catch(() => {});
    }
    this.setStatus(this.joining ? 'Подключено' : 'Сохранено в облаке');
    return target.base.profile;
  }
  async connect(data) {
    const a = unpack(data, data.token);
    const local=this.read();
    const previous=this.store?.getItem(wallOwner);
    // Keep an unlinked pilot's first restore. Never grant another cloud
    // account the trophies of the previous driver on a shared device.
    if(a.wallet && local && previous && previous!==a.id) {
      local.cup=local.cup.map(()=>({best:0,place:0,wins:0}));
      local.honors=local.honors.map(r=>Object.fromEntries(Object.keys(r).map(k=>[k,0])));
      setCollection(local.profile,a.wallet.grants);
    }
    const merged = a.base ? mergeProgress(local, a.base, a.wallet) :
      a.wallet && previous && previous!==a.id ? local : null;
    if (a.base && !merged) throw new Error('invalid');
    if (!this.store) throw new Error('storage');
    // Keep an unfinished registration out of the public leaderboard.
    try {
      if (a.wallet && !this.store.getItem(marker) && !this.store.getItem(guestItems))
        this.store.setItem(guestItems,JSON.stringify(ownedList(this.profile.owned)));
      await this.device(a.id, a);
      if (this.profile.enrolled) this.store.setItem(marker, a.id);
    } catch {
      throw new Error('storage');
    }
    this.account = a;
    this.verifiedAt = Date.now();
    this.joining = !this.profile.enrolled;
    if (merged && this.profile.enrolled) {
      if (!applyProgress(merged, this.profile, this.store, this.stats)) {
        await this.leave();
        throw new Error('storage');
      }
    } else {
      this.pending = merged;
      if(a.wallet && this.profile.enrolled) this.applyWallet(a.wallet);
    }
    if(a.wallet && this.profile.enrolled)this.store.setItem(wallOwner,a.id);
    this.setStatus(this.profile.enrolled ? 'Синхронизация…' : 'Подключено');
    if (this.profile.enrolled) this.schedule();
    return merged?.profile;
  }
  register() {
    if (!this.joining) return true;
    try {
      this.store.setItem(marker, this.account.id);
    } catch {
      return false;
    }
    if (this.pending && this.active()) {
      if (!applyProgress(this.pending, this.profile, this.store, this.stats)) {
        this.store.removeItem(marker);
        return false;
      }
      this.pending = null;
    }
    if(this.account.wallet) {
      this.applyWallet(this.account.wallet);
      this.store.setItem(wallOwner,this.account.id);
    }
    this.joining = false;
    return true;
  }
  async leave() {
    const a = this.account;
    if (!a) return;
    clearTimeout(this.timer);
    if (this.active() && !this.joining) {
      this.store.removeItem(marker);
      if (a.wallet) {
        let grants=[];
        try { const list=JSON.parse(this.store.getItem(guestItems)); if(Array.isArray(list)) grants=list; } catch {}
        setCollection(this.profile,grants);
        saveProfile(this.profile,this.store);
      }
    }
    this.joining = this.again = this.pull = false;
    this.syncFailure = null;
    this.verifiedAt = 0;
    this.account = this.pending = null;
    this.deferred = false;
    this.setStatus('');
    await this.device(a.id, null).catch(() => {});
    this.request('logout', { token: a.token }).catch(() => {});
  }
  applyWallet(wallet) {
    this.account.wallet=wallet;
    setCollection(this.profile,wallet.grants);
    saveProfile(this.profile,this.store);
  }
  async shop(action,fields={}) {
    const res=await this.accountCall(action,fields);
    return res.wallet;
  }
  async issueCode() {
    if (!this.active() || !this.account.canIssueCode || this.joining) throw new Error('login');
    const { token, id } = this.account;
    const data = await this.request('issueCode', { token, id });
    if (!this.active() || this.account.token !== token) throw new Error('login');
    if (typeof data?.code !== 'string' || !/^[0-9A-HJKMNP-TV-Z]{26}$/.test(data.code))
      throw new Error('format');
    this.account.canIssueCode = false;
    return data.code;
  }
  async accountCall(action,fields={},keepalive=false) {
    if(!this.active() || this.joining) throw new Error('login');
    const {token}=this.account;
    if(!this.account.rev) await this.sync();
    if(!this.active() || this.account.token!==token) throw new Error('login');
    const res=await this.request(action,{...fields,token},keepalive);
    if(!this.active() || this.account.token!==token) throw new Error('login');
    if(action==='dailyStart'||action==='dailyMark')return res;
    if(['mileage','mileageStart','mileageMark'].includes(action) && !res.wallet)return res;
    const w=readWallet(res.wallet);
    if(w.count >= (this.account.wallet?.count ?? 0)) {
      this.applyWallet(w);
      await this.device(this.account.id,this.account).catch(()=>{});
    }
    if(!this.active() || this.account.token!==token) throw new Error('login');
    return {...res,wallet:this.account.wallet};
  }
  schedule(delay = 800) {
    if (!this.active() || !this.profile.enrolled) return;
    // Drop the green indicator immediately, even during the save debounce.
    if (this.status === 'Сохранено в облаке' && !same(this.account.base, this.read()))
      this.setStatus('Синхронизация…');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.sync(), delay);
  }
  async sync(pull = false, keepalive = false) {
    if (!this.active() || !this.profile.enrolled) return;
    if (pull) this.pull = true;
    if (this.busy) {
      this.again = true;
      return;
    }
    const a = this.account;
    if (this.deferred && !this.idle()) return;
    const local = this.read();
    if (!local) {
      this.syncFailure = null;
      this.setStatus('На устройстве · повторим позже');
      return;
    }
    if (!this.pull && !this.deferred && this.verifiedAt && same(a.base, local)) {
      this.syncFailure = null;
      this.setStatus('Сохранено в облаке');
      return;
    }
    this.busy = true;
    this.setStatus('Синхронизация…');
    const load = this.pull || this.deferred;
    this.pull = false;
    try {
      const result = await this.request(load ? 'load' : 'save',
        load ? { token: a.token } : { token: a.token, rev: a.rev, snapshot: local }, keepalive);
      if (this.account !== a || !this.active()) return;
      const remote = unpack(result, a.token);
      if (remote.id !== a.id || remote.rev < a.rev) throw new Error('invalid');
      if (a.wallet && !remote.wallet) throw new Error('invalid');
      this.syncFailure = null;
      this.verifiedAt = Date.now();
      if (a.wallet && a.wallet.count>remote.wallet.count) {
        this.pull=this.again=true;
        return;
      }
      const now = this.read();
      // Reconcile independent device changes only in the menu. Never change
      // the active chassis, balance or driver's name during a run.
      if (remote.rev !== a.rev && (load || !same(remote.base, local))) {
        if (!this.idle()) {
          this.deferred = true;
          this.setStatus('Обновим в меню');
          return;
        }
        const next = same(now, a.base) ? remote.base : mergeProgress(now, remote.base, remote.wallet);
        if (!next || !applyProgress(next, this.profile, this.store, this.stats))
          throw new Error('storage');
        this.redraw();
      }
      this.deferred = false;
      this.account = remote;
      if(remote.wallet && !same(ownedList(this.profile.owned), remote.wallet.grants))
        this.applyWallet(remote.wallet);
      await this.device(remote.id, remote);
      if (this.account !== remote || !this.active()) return;
      this.again ||= !same(this.read(), remote.base);
      this.setStatus(this.again ? 'Синхронизация…' : 'Сохранено в облаке');
      this.retry = 0;
    } catch (e) {
      if (a.token !== this.account?.token || !this.active()) return;
      if (e.status === 401) {
        await this.leave();
        this.setStatus('Войди снова');
      } else {
        this.syncFailure = this.account !== a || e.message === 'storage' ? null : cloudFailure(e);
        this.setStatus('На устройстве · повторим позже');
        this.pull = true;
        this.retry = Math.min(120000, (this.retry || 2500) * 2);
        this.schedule(this.retry);
      }
    } finally {
      this.busy = false;
      if (this.again) {
        this.again = false;
        this.schedule(150);
      }
    }
  }
}
