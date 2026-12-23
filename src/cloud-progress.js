import { techList, techValue } from './hardware.js';
import { KEY, readProfile, setCollection } from './profile.js';
import { CARS, DEFAULT_CONFIG, STYLES } from './specs.js';
import { LESSONS } from './school-track.js';
import { CUP_TRACKS } from './cup-course.js';
import { CupRecords } from './cup-series.js';
import { CupJournal } from './cup-honors.js';

const CUP = 'baltym-cup-v1';
const HONORS = 'baltym-cup-honors-v1';
// Explicit opt-in list. Never transfer control settings, the statistics
// identity, pending runs, login credentials, recordings or room data.
const fields = [
  'name', 'avatar', 'country', 'enrolled', 'credits', 'repairPoints', 'dents',
  'model', 'garage', 'tuning', 'tech', 'savedSetups', 'owned', 'customLooks', 'records', 'laps', 'school', 'library','career',
];
const select = (p) => Object.fromEntries(fields.map((k) => [k, p[k]]));
// Only cosmetic options sold for in-game credits. Real-money entitlements
// must come from the server and cannot be granted by importing a profile.
const prices = new Map();
for (const style of STYLES) {
  style.costs.forEach((cost, i) => {
    if (cost > 0) prices.set(style.key + ':' + i, cost);
  });
}
const spent = (p) => p.owned.reduce((sum, id) => sum + prices.get(id), 0);
const asStore = (data) => ({ getItem: () => JSON.stringify(data) });
const row = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const list = (v, size) => Array.isArray(v) && v.length === size;
const amount = (v) => Number.isSafeInteger(v) && v >= 0;
const caps = {
  high: 1000, coverage: 100, angle: 400, live: 1, gain: 680, stable: 1000,
  victories: 9999999, medals: 9999999, series: 9999999,
};

export function normalizeProgress(input) {
  const p = input?.profile;
  const count=p?.garage?.length;
  if (
    input?.v !== 1 ||
    !row(p) ||
    p.enrolled !== true ||
    typeof p.name !== 'string' ||
    !fields.every((k) => ['tech','library','career'].includes(k) || p[k] !== undefined) ||
    (p.tech !== undefined && !Array.isArray(p.tech)) ||
    !amount(p.credits) ||
    !amount(p.repairPoints) ||
    !amount(p.laps) ||
    !Array.isArray(p.owned) ||
    !row(p.records) ||
    !row(p.customLooks) ||
    !list(p.school, LESSONS.length) ||
    (count!==3 && count!==CARS.length) ||
    !list(p.dents, count) ||
    !list(p.savedSetups, count) ||
    !list(p.tuning, count) ||
    !p.tuning.every(row) ||
    !list(p.garage, count) ||
    !p.garage.every((cfg, i) => row(cfg) && cfg.model === i) ||
    !list(input.cup, CUP_TRACKS.length) ||
    !input.cup.every(row) ||
    !list(input.honors, CUP_TRACKS.length) ||
    !input.honors.every(row)
  )
    return null;

  try {
    // Reuse the game's normal readers to validate nested fields, then
    // filter again so adding a new local preference cannot widen this API.
    const profile = select(readProfile(asStore(select(p))));
    if (!profile.enrolled) return null;
    profile.owned = [...prices.keys()].filter((id) => profile.owned.includes(id));
    for (const cfg of [...profile.garage, ...Object.values(profile.customLooks)]) {
      for (const { key } of STYLES) {
        const id = key + ':' + cfg[key];
        if (prices.has(id) && !profile.owned.includes(id)) cfg[key] = DEFAULT_CONFIG[key];
      }
    }
    const cup = new CupRecords(asStore(input.cup)).rows;
    for (const r of cup) if (r.wins > caps.victories) r.wins = 0;
    const rows = input.honors.map((r) =>
      Object.fromEntries(Object.keys(caps).map((k) => [k, amount(r[k]) && r[k] <= caps[k] ? r[k] : 0]))
    );
    const honors = new CupJournal(asStore(rows), cup).rows;
    return { v: 1, profile, cup, honors };
  } catch {
    return null;
  }
}

function storage(store) {
  if (store) return store;
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

export function snapshotProgress(profile, store, stats) {
  if (!profile?.enrolled) return null;
  store = storage(store || stats?.storage);
  const records = stats?.records || new CupRecords(store);
  const journal = stats?.journal || new CupJournal(store, records.rows);
  return normalizeProgress({ v: 1, profile, cup: records.rows, honors: journal.rows });
}

export function mergeProgress(local, remote, wallet) {
  if (local == null || remote == null) return normalizeProgress(local ?? remote);
  const guest = normalizeProgress(local),
    account = normalizeProgress(remote);
  if (!guest || !account) return null;

  // The account supplies identity, car setup and repair wallet. Best
  // results and unlocks may come from either copy. A second device shares
  // the same starting balance and may have spent it on different parts.
  const a = account.profile,
    g = guest.profile;
  // A second device can have the pre-purchase balance. Compare lifetime
  // earnings, then subtract the unique parts once, never Spike purchases.
  const invested = p => techValue(p.tech) + (wallet ? 0 : spent(p));
  const earned = Math.max(a.credits + invested(a), g.credits + invested(g));
  a.tech = techList([...a.tech,...g.tech]);
  if (!wallet)
    a.owned = [...prices.keys()].filter((id) => a.owned.includes(id) || g.owned.includes(id));
  a.credits = Math.max(0, earned - invested(a));
  a.laps = Math.max(a.laps, g.laps);
  a.school = a.school.map((stars, i) => Math.max(stars, g.school[i]));
  a.savedSetups = a.savedSetups.map((tune, i) => tune ?? g.savedSetups[i]);
  a.customLooks = { ...g.customLooks, ...a.customLooks };
  a.library=a.library.map((item,i)=>item||g.library[i]);
  // Keep the most advanced career. Merging copies never doubles XP.
  if(g.career.xp>a.career.xp)a.career=g.career;
  if (wallet) setCollection(a,wallet.grants);
  for (const [i, best] of Object.entries(g.records)) {
    const current = a.records[i] || best;
    a.records[i] = {
      time: Math.min(best.time, current.time),
      score: Math.max(best.score, current.score),
      stars: Math.max(best.stars, current.stars),
    };
  }
  account.cup.forEach((pb, i) => {
    const other = guest.cup[i];
    pb.best = Math.max(pb.best, other.best);
    pb.wins = Math.max(pb.wins, other.wins);
    if (other.place && (!pb.place || pb.place > other.place)) pb.place = other.place;
    const awards = account.honors[i];
    for (const key of Object.keys(awards)) awards[key] = Math.max(awards[key], guest.honors[i][key]);
  });
  return account;
}

export function applyProgress(snapshot, profile, store, stats) {
  const clean = normalizeProgress(snapshot);
  store = storage(store || stats?.storage);
  if (!clean || !store || !profile) return false;

  // Save all three keys first. A quota error must not leave the live
  // driver with somebody else's Cup history or half a restored garage.
  const previous = [];
  try {
    const writes = [
      [CUP, clean.cup],
      [HONORS, clean.honors],
      [KEY, { ...profile, ...clean.profile }],
    ];
    for (const [key, value] of writes) {
      const was = store.getItem(key);
      store.setItem(key, JSON.stringify(value));
      previous.push([key, was]);
    }
  } catch {
    for (const [key, was] of previous.reverse()) {
      try {
        if (was == null) store.removeItem(key);
        else store.setItem(key, was);
      } catch {}
    }
    return false;
  }
  Object.assign(profile, clean.profile);
  // CupDesk keeps a reference to stats.records. Keep both that object
  // and the live profile/settings references used by the controls intact.
  if (stats?.records) stats.records.rows = clean.cup;
  if (stats?.journal) stats.journal.rows = clean.honors;
  return true;
}
