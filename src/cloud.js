import { RESULTS_SITE, sameService } from './hosts.js';
import { applyProgress, mergeProgress, normalizeProgress, snapshotProgress } from './cloud-progress.js';

const marker = 'baltym-cloud-v1';
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function cloudUrl() {
  if (import.meta.env?.DEV) return 'http://127.0.0.1:8796/api/cloud';
  return sameService(location.origin) ? RESULTS_SITE + '/api/cloud' : '';
}

export async function cloudRequest(action, data = {}, keepalive = false) {
  const url = cloudUrl();
  if (!url) throw new Error('offline');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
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
    if (!response.ok && !(action === 'save' && response.status === 409))
      throw Object.assign(new Error('cloud'), { status: response.status });
    return await response.json();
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

function unpack(data, token) {
  const base = normalizeProgress(data?.snapshot);
  if (!data || !/^[0-9A-Z]{16}$/.test(data.id) || !/^[0-9A-Z]{48}$/.test(token) ||
      !Number.isSafeInteger(data.rev) || data.rev < 0 || (data.rev ? !base : data.snapshot !== null))
    throw new Error('invalid');
  return {
    id: data.id, token, base, rev: data.rev, updated: data.updated,
    telegram: data.telegram === true, purchases: Array.isArray(data.purchases) ? data.purchases : [],
  };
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
      const item = await this.device(id);
      if (!this.account && item && item.id === id && this.store.getItem(marker) === id) {
        this.account = item;
        this.setStatus('Проверяем сохранение…');
        await this.sync(true);
      }
    } catch {
      this.setStatus('Нет доступа к памяти устройства');
    }
  }
  async connect(data) {
    const a = unpack(data, data.token);
    const merged = a.base ? mergeProgress(this.read(), a.base) : null;
    if (a.base && !merged) throw new Error('invalid');
    if (!this.store) throw new Error('storage');
    // Keep an unfinished registration out of the public leaderboard.
    try {
      await this.device(a.id, a);
      if (this.profile.enrolled) this.store.setItem(marker, a.id);
    } catch {
      throw new Error('storage');
    }
    this.account = a;
    this.joining = !this.profile.enrolled;
    if (merged && this.profile.enrolled) {
      if (!applyProgress(merged, this.profile, this.store, this.stats)) {
        await this.leave();
        throw new Error('storage');
      }
    } else this.pending = merged;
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
    this.joining = false;
    return true;
  }
  async leave() {
    const a = this.account;
    if (!a) return;
    clearTimeout(this.timer);
    if (this.active() && !this.joining) this.store.removeItem(marker);
    this.joining = this.again = this.pull = false;
    this.account = this.pending = null;
    this.deferred = false;
    this.setStatus('');
    await this.device(a.id, null).catch(() => {});
    this.request('logout', { token: a.token }).catch(() => {});
  }
  schedule(delay = 800) {
    if (!this.active() || !this.profile.enrolled) return;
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
    if (!local) return;
    if (!this.pull && !this.deferred && same(a.base, local)) {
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
      const now = this.read();
      // Reconcile independent device changes only in the menu. Never change
      // the active chassis, balance or driver's name during a run.
      if (remote.rev !== a.rev && (load || !same(remote.base, local))) {
        if (!this.idle()) {
          this.deferred = true;
          this.setStatus('Обновим в меню');
          return;
        }
        const next = same(now, a.base) ? remote.base : mergeProgress(now, remote.base);
        if (!next || !applyProgress(next, this.profile, this.store, this.stats))
          throw new Error('storage');
        this.redraw();
      }
      this.deferred = false;
      this.account = remote;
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
