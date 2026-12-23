import { nickname } from './profile.js';
import { avatarId } from './avatars.js';
import { CupRecords } from './cup-series.js';
import { CupJournal } from './cup-honors.js';
import { DriveAnalysis } from './drive-analysis.js';

import { RESULTS_SITE, sameService } from './hosts.js';
export { RESULTS_SITE };
const STORAGE = 'baltym-results-v1';
const zeros = () => ({
  runs: 0,
  laps: 0,
  metres: 0,
  time: 0,
  drift: 0,
  pair: 0,
  close: 0,
  points: 0,
  best: 0,
  lap: 0,
});
const fresh = () => ({ policy: 'alias', analysis: false, key: '', tag: '', lastName: '', pending: [], local: {} });
function nonce(n) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
function total(row, prev, delta) {
  const next = { ...row };
  for (const k of ['runs', 'laps', 'metres', 'time', 'drift', 'pair', 'points'])
    next[k] += delta[k] - (prev?.[k] || 0);
  next.best = Math.max(next.best, delta.best);
  next.close = Math.max(next.close, delta.close);
  if (delta.lap) next.lap = next.lap ? Math.min(next.lap, delta.lap) : delta.lap;
  return next;
}
const ms = (n) => Math.round(n * 1000);
const raceSeconds = (r) => (r.track.arena ? r.drivingTime : r.time);
function qualifies(r) {
  return r.started && raceSeconds(r) >= 1 && (!r.track.arena || r.metres >= 4);
}
export function snapshot(r, id, model, finished) {
  return {
    race: id,
    track: r.track.id,
    mode: r.mode,
    model,
    laps: r.completed,
    time: ms(raceSeconds(r)),
    metres: Math.round(r.metres),
    drift: ms(r.driftTime),
    pair: ms(r.pairTime),
    close: ms(r.closeBest),
    points: r.score,
    best: r.bestLapScore,
    lap: r.completed ? ms(r.bestLapTime) : 0,
    finished: finished ? 1 : 0,
  };
}
export function endpoint() {
  if (import.meta.env?.DEV) return import.meta.env.VITE_RESULTS_URL || 'http://127.0.0.1:8796/api/v1';
  if (sameService(location.origin)) return RESULTS_SITE + '/api/v1';
  return import.meta.env?.VITE_RESULTS_URL || '';
}
async function api(url, body, keepalive = false) {
  const request = new AbortController(),
    timer = setTimeout(() => request.abort(), 11000);
  try {
    const res = await fetch(url, {
      signal: request.signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'origin',
      ...(body
        ? {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: JSON.stringify(body),
            keepalive,
          }
        : {}),
    });
    if (!res.ok) throw Object.assign(Error('Сервер занят'), { status: res.status });
    const json = await res.json();
    if (body && !json.ok) throw Error('Нет ответа');
    return json;
  } finally {
    clearTimeout(timer);
  }
}
export class Statistics {
  constructor(profile, { storage, url = endpoint(), send = api } = {}) {
    this.profile = profile;
    this.url = url;
    this.send = send;
    this.state = fresh();
    try {
      this.storage = storage || localStorage;
      const saved = JSON.parse(this.storage.getItem(STORAGE));
      if (
        saved &&
        ['off', 'alias', 'name'].includes(saved.policy) &&
        Array.isArray(saved.pending) &&
        saved.local &&
        typeof saved.local === 'object'
      )
        this.state = saved;
    } catch {}
    this.records = new CupRecords(this.storage);
    this.journal = new CupJournal(this.storage, this.records.rows);
    if (!Array.isArray(this.state.cups) || this.state.policy === 'off') this.state.cups = [];
    const t = this.state;
    if (t.policy === 'off') t.pending = [];
    if (t.analysisChoice !== 0 && t.analysisChoice !== 1) delete t.analysisChoice;
    if (t.analysis !== true || t.policy === 'off') this.stopAnalysis();
    else if (!t.key) t.analysisChoice = 1;
    this.cupTrack = 0;
    this.cupMode = 'all';
    this.scope = 0;
    this.track = 'all';
    this.sort = 'best';
    this.mode = 'all';
    this.offset = 0;
    this.serial = 0;
    this.retryAt = 0;
    this.confirm = false;
  }
  get name() {
    return this.state.policy === 'name' ? nickname(this.profile.name) : '';
  }
  persist() {
    try {
      this.storage?.setItem(STORAGE, JSON.stringify(this.state));
    } catch {}
  }
  begin(r) {
    this.end();
    if (!r || r.mode === 'practice' || r.cup || r.mode === 'cup') return;
    this.current = { r, id: nonce(12), model: this.profile.model, last: null };
    if (this.state.analysis && this.state.policy !== 'off' && this.profile.enrolled && this.url &&
        !r.demo && !r.practice66 && !r.school && ['solo','pair','online'].includes(r.mode))
      this.current.analysis = new DriveAnalysis();
  }
  sample(r, input, controls, dt) {
    const entry = this.current;
    if (entry?.analysis && entry.r === r && !this.erasing)
      entry.analysis.sample(r, input, controls, dt, this.profile.settings.assist);
  }
  stopAnalysis() {
    const t = this.state;
    if (t.key && (t.analysis === true || t.analysisChoice === 1)) t.analysisChoice = 0;
    else if (t.analysisChoice !== 0) delete t.analysisChoice;
    t.analysis = false;
    if (this.current) delete this.current.analysis;
    for (const run of t.pending) if (run && typeof run === 'object') delete run.analysis;
  }
  async setAnalysis(enabled) {
    const t = this.state;
    if (this.erasing || typeof enabled !== 'boolean') return;
    if (enabled && this.profile.enrolled && t.policy !== 'off') {
      if (!t.analysis) {
        t.analysis = true;
        // Never skip an offline deletion on a subsequent opt-in.
        if (t.analysisChoice !== 0) t.analysisChoice = 1;
      }
    } else this.stopAnalysis();
    this.persist();
    // A just-completed profile save may still hold the queue's resolved
    // promise until the next microtask. Always drain the new preference.
    if (this.inflight) await this.inflight;
    await this.flush(true);
  }
  step(r) {
    const entry = this.current;
    if (!entry || r !== entry.r || !qualifies(r) || r.done) return;
    if (!entry.last || entry.last.laps !== r.completed || ms(raceSeconds(r)) - entry.last.time >= 30000)
      this.checkpoint();
  }
  checkpoint(finish = false) {
    const e = this.current;
    if (!e || !qualifies(e.r)) return;
    const s = snapshot(e.r, e.id, e.model, finish),
      t = this.state;
    if (!finish && e.last?.time === s.time && e.last?.points === s.points) return;
    const key = s.track + '-' + s.mode;
    const values = { ...s, runs: 1 };
    t.local[key] = total(t.local[key] || zeros(), e.last, values);
    e.last = values;
    if (t.policy !== 'off' && this.url) {
      if (!t.key) t.key = nonce(32);
      if (t.analysis && e.analysis) {
        const summary = e.analysis.summary(e.r, s);
        if (summary) s.analysis = summary;
      }
      const i = t.pending.findIndex((p) => p.race === s.race);
      if (i >= 0) t.pending[i] = s;
      else t.pending.push(s);
      if (t.pending.length > 128) t.pending.shift();
    }
    this.persist();
    this.flush();
  }
  end() {
    this.checkpoint(true);
    this.current = null;
  }
  newCup(track, mode) {
    return { race: nonce(12), track, mode, model: this.profile.model, passes: [], place: 0 };
  }
  cupResult(series, passes, place = 0) {
    if (!series) return [];
    const cup = { ...series, passes: passes.slice(), place };
    const earned = this.journal.record(cup);
    if (!earned) return [];
    const t = this.state;
    if (t.policy !== 'off' && this.url) {
      if (!t.key) t.key = nonce(32);
      const i = t.cups.findIndex((v) => v.race === cup.race);
      // Replace the object, so a Q1 acknowledgement arriving late cannot
      // remove an unsent Q2 or final. Only this device's own sheets travel.
      if (i < 0) t.cups.push(cup);
      else t.cups[i] = cup;
      if (t.cups.length > 96) t.cups.shift();
      this.persist();
      this.flush();
    }
    return earned;
  }
  // A registration has its own idempotent checkpoint. It should work
  // offline and it must never create a race or a public ranking row.
  ensureKey() {
    if (this.profile.enrolled && this.url && !this.state.key && this.state.policy !== 'off') {
      this.state.key = nonce(32);
      this.persist();
    }
  }
  async flush(force = false) {
    this.ensureKey();
    if (this.inflight) return this.inflight;
    if (!this.url || !this.state.key || this.erasing || (!force && Date.now() < this.retryAt)) return;
    const t = this.state;
    this.inflight = (async () => {
      while (t === this.state && !this.erasing) {
        // Acknowledge the preference before sending a race. A withdrawal
        // takes priority over all offline results, including unfinished ones.
        const choice = t.analysisChoice,
          run = choice === undefined ? t.pending[0] : undefined,
          cup = choice === undefined && !run ? t.cups?.[0] : undefined,
          nick = this.name,
          avatar = nick ? avatarId(this.profile.avatar) : undefined,
          off = t.policy === 'off',
          country = !off && this.profile.enrolled ? this.profile.country || '' : undefined;
        if (
          !run &&
          !cup &&
          choice === undefined &&
          t.lastName === nick &&
          t.lastCountry === country &&
          t.lastAvatar === avatar &&
          !t.withdrawal
        )
          break;
        try {
          const data = await this.send(
            this.url,
            {
              key: t.key,
              action: run ? 'score' : cup ? 'cup' : 'profile',
              nick,
              ...(nick ? { avatar } : {}),
              ...(cup ? { cup } : { run }),
              country,
              ...(choice === undefined ? {} : { analysisChoice: choice }),
              ...(off ? { withdraw: true } : {}),
            },
            true
          );
          if (t !== this.state) break;
          if (typeof data.tag === 'string' && /^[0-9a-f]{12}$/.test(data.tag)) t.tag = data.tag;
          if (run && t.pending[0] === run) t.pending.shift();
          if (cup && t.cups[0] === cup) t.cups.shift();
          if (choice !== undefined && t.analysisChoice === choice) {
            if (choice === 0 && t.analysis) t.analysisChoice = 1;
            else delete t.analysisChoice;
          }
          t.lastAvatar = avatar;
          t.lastName = nick;
          t.lastCountry = country;
          if (off) delete t.withdrawal;
          this.retryAt = 0;
          this.offline = false;
          this.persist();
        } catch (e) {
          if (e.status === 400 && run && t.pending[0] === run) {
            t.pending.shift();
            this.persist();
            continue;
          }
          this.offline = true;
          this.retryAt = Date.now() + 15000;
          break;
        }
      }
    })();
    try {
      await this.inflight;
    } finally {
      this.inflight = null;
    }
  }
  async policy(value, analysis) {
    if (!['off', 'alias', 'name'].includes(value) || this.erasing) return;
    if (value === 'off') {
      this.stopAnalysis();
      this.state.pending = [];
      this.state.cups = [];
      if (this.state.key && this.state.policy !== 'off') this.state.withdrawal = true;
    } else delete this.state.withdrawal;
    this.state.policy = value;
    if (typeof analysis === 'boolean') return this.setAnalysis(analysis);
    this.persist();
    await this.flush(true);
  }
  async erase() {
    const t = this.state;
    this.stopAnalysis();
    this.persist();
    this.erasing = true;
    this.confirm = false;
    try {
      await this.inflight;
      if (t.key && this.url) await this.send(this.url, { action: 'erase', key: t.key });
      this.state = { ...fresh(), policy: 'off', cups: [], local: t.local };
      this.persist();
      this.offline = false;
      return true;
    } catch {
      return false;
    } finally {
      this.erasing = false;
    }
  }
  local(track = 'all', mode = 'all') {
    let all = zeros();
    for (const [key, data] of Object.entries(this.state.local)) {
      const [id, type] = key.split('-');
      if ((track === 'all' || id === String(track)) && (mode === 'all' || mode === type))
        all = total(all, null, data);
    }
    return all;
  }
  async cupBoard() {
    if (!this.url) throw Error('local');
    const q = new URLSearchParams({
      view: 'cup',
      track: this.cupTrack,
      mode: this.cupMode,
      skip: this.offset,
      me: this.state.tag || '',
    });
    const data = await this.send(this.url + '?' + q);
    if (data?.cup !== 1 || !data.totals || !Array.isArray(data.rows)) throw Error('unavailable');
    return data;
  }
  async board() {
    if (!this.url) throw Error('local');
    const { track, mode, sort, offset: skip } = this;
    const q = new URLSearchParams({ track, mode, sort, skip, me: this.state.tag || '' });
    const data = await this.send(this.url + '?' + q);
    if (!data.totals || !Array.isArray(data.rows)) throw Error('unavailable');
    return data;
  }
}
