import { spikePrices, ownedList } from './spikes.js';
import { schoolStars } from './school-track.js';
import { DEFAULT_PARTNER, partnerId } from './partners.js';
import { avatarId } from './avatars.js';
import { drivingSettings, STANDARD_CONTROLS } from './pad-layout.js';
import { QUALITIES, videoSettings } from './graphics.js';
import { CARS, STYLES, PARTS, cleanConfig, DEFAULT_CONFIG } from './specs.js';
import { cleanDents, recordBody } from './damage.js';
import { countryCode } from './countries.js';
import { padConfig } from './pad-input.js';
import { courseRules } from './rules.js';
import { clamp } from './math.js';
import { readTech, partCost, enforceTech } from './hardware.js';
import { mechanicalSetup, tuneValues } from './tuning.js';
import { library } from './tune-code.js';
import { career } from './career.js';

export function nickname(value) {
  return (
    String(value || '')
      .normalize('NFKC')
      .replace(/[^a-zA-Zа-яА-ЯёЁ0-9 _.-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 14) || 'Пилот'
  );
}
export const KEY = 'baltym-drift-v1';
const int = (v, max, fallback = 0) => (Number.isInteger(v) ? clamp(v, 0, max) : fallback);
export const newProfile = () => ({
  name: 'Пилот',
  avatar: 0,
  enrolled: false,
  country: '',
  credits: 650,
  dents: CARS.map(() => 0),
  repairPoints: 0,
  model: 0,
  track: 0,
  ...courseRules(),
  mode: 'solo',
  lead: false,
  partner: DEFAULT_PARTNER,
  school: schoolStars(),
  garage: CARS.map((car, model) => ({ ...DEFAULT_CONFIG, paint: car.color, number: car.number, model })),
  tuning: CARS.map(() => tuneValues()),
  savedSetups: CARS.map(() => null),
  library:library(),
  career:career(),
  owned: [],
  tech: [],
  customLooks: {},
  records: {},
  laps: 0,
  settings: {
    ...drivingSettings(),
    sound: true,
    pad: padConfig(),
    camera: 0,
    pairZoom: false,
    hands: true,
    wipers: true,
    motion: true,
    tint: 0,
    seat: 1,
    assist: STANDARD_CONTROLS.assist,
    assistPercent: 0,
    response: 1,
    controls: 'keys',
    tiltSensitivity: 1,
    tiltReverse: false,
    quality: 'auto',
    video: videoSettings(),
    vibration: true,
    volume: 64,
  },
});
export function readProfile(store) {
  const init = newProfile();
  try {
    const data = JSON.parse((store || localStorage).getItem(KEY));
    if (!data) return init;
    const raw = data.settings || {};
    const p = {
      ...init,
      name: nickname(data.name),
      library:library(data.library),
      career:career(data.career),
      avatar: avatarId(data.avatar),
      enrolled: data.enrolled === true,
      country: countryCode(data.country),
      credits: int(data.credits, 999999999, 650),
      dents: CARS.map((_, i) => cleanDents(data.dents?.[i])),
      model: int(data.model, CARS.length-1),
      // The old Ice Pass loop (7) is replay-only. Never merge its times
      // with sprint records or alter the pilot's lap setting for circuits.
      track: data.track === 7 || data.track === 8 ? 8 : int(data.track, 3),
      ...courseRules(data),
      mode: data.mode === 'pair' ? 'pair' : 'solo',
      lead: data.lead === true,
      partner: partnerId(data.partner),
      school: schoolStars(data.school),
      laps: int(data.laps, 9999999),
    };
    p.garage = p.garage.map((cfg, i) => cleanConfig({ ...cfg, ...data.garage?.[i], model: i }));
    for (const [idx] of CARS.entries()) {
      p.tuning[idx] = tuneValues(data.tuning?.[idx]);
      const saved = data.savedSetups?.[idx];
      if (saved && typeof saved === 'object' && saved.tune)
        p.savedSetups[idx] = mechanicalSetup(saved, saved.tune);
      const prev = data.customLooks?.[idx];
      if (prev && typeof prev === 'object') {
        const cfg = cleanConfig(prev);
        p.customLooks[idx] = Object.fromEntries(Object.keys(classicParts).map((key) => [key, cfg[key]]));
      }
    }
    p.owned = Array.isArray(data.owned)
      ? data.owned.filter((v) => typeof v === 'string' && v.length < 16)
      : [];
    p.tech = readTech(data.tech,p);
    enforceTech(p);
    if (data.tech === undefined) {
      // Only already fitted accessories survive in a pre-store guest garage.
      // An account replaces this list with the grants in its server ledger.
      for (const cfg of [...p.garage,...Object.values(p.customLooks)]) {
        for (const key of ['tow','strip']) {
          const id=key+':'+cfg[key];
          if (cfg[key] && !p.owned.includes(id)) p.owned.push(id);
        }
      }
    }
    for (const cfg of [...p.garage,...Object.values(p.customLooks)])
      for (const key of ['tow','strip','leverSkin','shiftSkin'])
        if (cfg[key] && !p.owned.includes(key+':'+cfg[key])) cfg[key]=0;
    p.settings = {
      ...drivingSettings(raw),
      sound: raw.sound !== false,
      pad: padConfig(raw.pad),
      camera: int(raw.camera, 3),
      pairZoom: raw.pairZoom === true,
      hands: raw.hands !== false,
      wipers: raw.wipers !== false,
      motion: raw.motion !== false,
      tint: int(raw.tint, 2),
      seat: int(raw.seat, 2, 1),
      assist: int(raw.assist, 2, STANDARD_CONTROLS.assist),
      assistPercent: int(raw.assistPercent,100,int(raw.assist,2,STANDARD_CONTROLS.assist)*50),
      response: int(raw.response, 2, 1),
      controls: ['tilt', 'slider', 'wheel'].includes(raw.controls) ? raw.controls : 'keys',
      tiltSensitivity: int(raw.tiltSensitivity, 2, 1),
      tiltReverse: raw.tiltReverse === true,
      vibration: raw.vibration !== false,
      volume: int(raw.volume, 100, 64),
      quality: QUALITIES.includes(raw.quality) ? raw.quality : 'auto',
      video: videoSettings(raw.video),
    };
    for (const t of [0, 1, 2, 3, 7, 8]) {
      const prev = data.records?.[t];
      if (prev && Number.isFinite(prev.time) && prev.time > 0)
        p.records[t] = { time: prev.time, score: int(prev.score, 1e9), stars: int(prev.stars, 3) };
    }
    // The old repair-only reserve used raw drift score. Convert it once
    // at the same 10:1 rate as laps, and keep the old schema field at zero.
    if (data.tech === undefined)
      p.credits = Math.min(999999999,p.credits + Math.floor(int(data.repairPoints,1e12)/10));
    return p;
  } catch {
    return init;
  }
}
export function saveProfile(p, store) {
  try {
    (store || localStorage).setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
export const current = (p) => p.garage[p.model];
export function upgrade(p, key, step = 1) {
  const part = PARTS.find((x) => x.key === key);
  if (!part || ![-1, 1].includes(step)) return false;
  const cfg = current(p);
  const level = (cfg[key] + step + part.levels.length) % part.levels.length;
  if (partCost(p,key,level)) return false;
  cfg[key] = level;
  return true;
}
export function stylePrice(p, key, value) {
  const style = STYLES.find((s) => s.key === key);
  if (!style || !Number.isInteger(value) || value < 0 || value >= style.costs.length) return undefined;
  return p.owned.includes(key + ':' + value) ? 0 : spikePrices[key][value];
}
export function buyStyle(p, key, value) {
  if (stylePrice(p, key, value) !== 0) return false;
  current(p)[key] = value;
  return true;
}
export function setCollection(p,grants) {
  p.owned = ownedList(grants);
  for (const cfg of [...p.garage,...Object.values(p.customLooks)]) {
    for(const {key} of STYLES)
      if (key in cfg && stylePrice(p,key,cfg[key]) !== 0) cfg[key]=DEFAULT_CONFIG[key];
  }
}
export function reward(p, run) {
  if (run.mode === 'practice' || run.practice66 || run.cup) return 0;
  recordBody(p, run);
  const laps = run.completed || (run.done && !run.stopEarly ? 1 : 0);
  const pay = run.done ? run.reward : run.earned || 0;
  const gain = Math.max(0, pay - (run.paidCredits || 0));
  run.paidCredits = pay;
  p.credits = Math.min(999999999,p.credits + gain);
  if (laps > (run.paidLaps || 0)) {
    p.laps += laps - (run.paidLaps || 0);
    run.paidLaps = laps;
    // Local reverse exhibitions pay normal lap earnings, but cannot take
    // a record slot from a circuit in the standard direction.
    if (run.track.localPair) return gain;
    const id = run.track.id,
      record = p.records[id];
    const score = run.completed ? run.bestLapScore : run.total,
      time = run.completed ? run.bestLapTime : run.time;
    run.newBest = run.newBest || !record || score > record.score;
    const stars = run.track.goals.filter((g) => score >= g).length;
    p.records[id] = {
      score: Math.max(record?.score || 0, score),
      time: Math.min(record?.time ?? Infinity, time),
      stars: Math.max(record?.stars || 0, stars),
    };
  }
  return gain;
}

// The showroom only swaps the four visible parts. Keep each car's paint,
// race number, upgrades and previous custom build independent.
const classicParts = { vinyl: 2, wheels: 4, wing: 1, lights: 0, kit: 0, shell: 0, strip: 0, tow: 0 };
export function isClassic(cfg) {
  return Object.keys(classicParts).every((key) => cfg[key] === classicParts[key]);
}
export function displayBuild(p, model, classic) {
  const cfg = p.garage[model];
  if (classic) return { ...cfg, ...classicParts };
  if (!isClassic(cfg)) return { ...cfg };
  const previous = cleanConfig(p.customLooks?.[model]);
  const custom = { ...cfg };
  for (const key of Object.keys(classicParts)) {
    const v = previous[key];
    custom[key] = stylePrice(p, key, v) === 0 ? v : DEFAULT_CONFIG[key];
  }
  return custom;
}
export function applyBuild(p, model, classic) {
  const cfg = p.garage[model];
  const look = displayBuild(p, model, classic);
  if (classic && !isClassic(cfg)) {
    p.customLooks ??= {};
    p.customLooks[model] = Object.fromEntries(Object.keys(classicParts).map((key) => [key, cfg[key]]));
  }
  Object.assign(cfg, look);
  p.model = model;
}
