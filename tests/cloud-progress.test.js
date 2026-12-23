import { legacyPurchase } from './legacy-shop.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KEY, newProfile, readProfile, applyBuild, stylePrice } from '../src/profile.js';
import { rememberSetup } from '../src/tuning.js';
import { Statistics } from '../src/stats.js';
import { CupRecords } from '../src/cup-series.js';
import { CupJournal, unlocked } from '../src/cup-honors.js';
import { snapshotProgress, normalizeProgress, mergeProgress, applyProgress } from '../src/cloud-progress.js';

const pilot = (name = 'Север') => ({ ...newProfile(), name, country: 'KZ', avatar: 8, enrolled: true });
function memory() {
  const values = new Map();
  return {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
    values,
  };
}
const good = [300, 350, 150, 0, 75, 75, 75, 75];

test('export only registered drivers, known cosmetics, progress and private Cup results', () => {
  const store = memory();
  const p = pilot();
  assert.equal(snapshotProgress(newProfile(), store), null);
  store.setItem('baltym-results-v1', JSON.stringify({ key: 'secret', pending: ['secret'] }));
  store.setItem('baltym-cup-v1', JSON.stringify([{ best: 65, wins: 3, place: 1, key: 'secret' }]));
  p.settings.device = 'secret';
  p.token = 'secret';
  p.garage[0].customCar = 'secret';
  p.owned.push('wheels:3', 'wheels:3', 'secret', 'wing:1', 'paid:2107', 'wheels:99');
  p.garage[0].wheels = 3;
  p.garage[0].vinyl = 3;
  const save = snapshotProgress(p, store);
  assert.deepEqual(save.profile.owned, ['wheels:3']);
  assert.equal(save.profile.garage[0].wheels, 3);
  assert.equal(save.profile.garage[0].vinyl, 0);
  assert.equal(save.profile.settings, undefined);
  assert.equal(save.profile.partner, undefined);
  assert.equal(save.cup[0].wins, 3);
  assert.equal(save.honors[0].victories, 3);
  assert.equal(save.honors[0].high, 650);
  assert.equal(save.honors[0].coverage, 0);
  assert.doesNotMatch(JSON.stringify(save), /secret|paid:2107/);
  assert.deepEqual(save, normalizeProgress(JSON.parse(JSON.stringify(save))));
  assert.ok(Buffer.byteLength(JSON.stringify(save)) < 24 * 1024);
});

test('restore a whole career on a fresh device without changing controls or publishing results', () => {
  const phone = memory(), tablet = memory();
  const original = pilot('Ночь 74');
  original.credits = 1550;
  original.tech = ['diff'];
  original.laps = 39;
  original.records[0] = { score: 14225, time: 52.3, stars: 2 };
  original.school[3] = 3;
  original.dents[1] = 17;
  original.model = 1;
  original.garage[1].paint = 18;
  original.tuning[1].diff = 60;
  rememberSetup(original);
  assert.ok(legacyPurchase(original, 'wheels', 3));
  applyBuild(original, 1, true);
  assert.ok(legacyPurchase(original, 'vinyl', 3));

  const cup = new CupRecords(phone);
  cup.save(2, 80, 1);
  new CupJournal(phone).record({ race: 'r', track: 2, mode: 'live', passes: [good], place: 1 });
  const save = snapshotProgress(original, phone);

  const driver = newProfile();
  driver.settings.controls = 'tilt';
  driver.partner = 3;
  const settings = driver.settings;
  const stats = new Statistics(driver, { storage: tablet, url: '' });
  const desk = stats.records;
  const privateStats = structuredClone(stats.state);
  assert.ok(applyProgress(save, driver, tablet, stats));
  assert.equal(stats.profile, driver);
  assert.equal(stats.records, desk);
  assert.equal(desk.rows[2].best, 80);
  assert.equal(stats.journal.career.victories, 1);
  assert.equal(stats.journal.career.live, 1);
  assert.equal(stats.journal.career.coverage, 75);
  assert.ok(unlocked(stats.journal.career).length >= 5);
  assert.deepEqual(stats.state, privateStats);
  assert.equal(driver.settings, settings);
  assert.equal(driver.settings.controls, 'tilt');
  assert.equal(driver.partner, 3);
  assert.equal(driver.name, 'Ночь 74');
  assert.equal(driver.country, 'KZ');
  assert.equal(driver.credits, 450);
  assert.deepEqual(driver.tech, ['diff']);
  assert.equal(driver.savedSetups[1].tune.diff, 60);
  assert.equal(driver.customLooks[1].wheels, 3);
  assert.equal(stylePrice(driver, 'wheels', 3), 0);
  assert.deepEqual(snapshotProgress(readProfile(tablet), tablet), save);
  assert.deepEqual(snapshotProgress(driver, tablet, stats), save);
  assert.deepEqual([...tablet.values.keys()].sort(), ['baltym-cup-honors-v1', 'baltym-cup-v1', KEY]);
  save.profile.garage[1].paint = 12;
  assert.equal(driver.garage[1].paint, 18);
});

test('two diverging saves union unlocks once while keeping the account identity and car', () => {
  const phone = memory(), tablet = memory();
  const a = pilot('Аккаунт'), b = pilot('Гость');
  a.credits = b.credits = 1650;
  assert.ok(legacyPurchase(a, 'wheels', 2));
  assert.ok(legacyPurchase(b, 'vinyl', 3));
  assert.ok(legacyPurchase(b, 'wheels', 2));
  a.school[0] = 3;
  b.school[0] = 1;
  b.school[2] = 2;
  b.laps = 79;
  a.laps = 73;
  b.dents[1] = 3;
  // Stale v29 repair reserves must never be cashed in again in a v30 profile.
  a.repairPoints = 440;
  b.repairPoints = 1100;
  a.records[2] = { time: 58, score: 4800, stars: 2 };
  b.records[2] = { time: 49, score: 4421, stars: 1 };
  b.records[1] = { time: 42, score: 9700, stars: 3 };
  rememberSetup(b);
  new CupRecords(phone).save(3, 80, 3);
  new CupRecords(tablet).save(3, 60, 1);
  new CupJournal(phone).record({ race: 'q1', track: 2, mode: 'live', passes: [good] });
  new CupJournal(tablet).record({ race: 'q2', track: 1, mode: 'cup', passes: [good] });
  const remote = snapshotProgress(a, phone), local = snapshotProgress(b, tablet);
  const merged = mergeProgress(local, remote);
  assert.equal(merged.profile.name, 'Аккаунт');
  assert.equal(merged.profile.credits, 850);
  assert.deepEqual(merged.profile.owned, ['vinyl:3', 'wheels:2']);
  assert.equal(merged.profile.laps, 79);
  assert.equal(merged.profile.repairPoints, 0);
  assert.equal(merged.profile.dents[1], 0);
  assert.equal(merged.profile.savedSetups[0].tune.diff, 100);
  assert.deepEqual(merged.profile.school, [3, 0, 2, 0, 0, 0]);
  assert.deepEqual(merged.profile.records[2], { time: 49, score: 4800, stars: 2 });
  assert.deepEqual(merged.profile.records[1], b.records[1]);
  assert.deepEqual(merged.cup[3], { best: 80, place: 1, wins: 1 });
  assert.equal(merged.honors[1].high, 800);
  assert.equal(merged.honors[2].live, 1);
  assert.equal(merged.honors[3].medals, 1);
  assert.deepEqual(mergeProgress(local, merged), merged);
  assert.deepEqual(mergeProgress(merged, merged), merged);
  assert.deepEqual(mergeProgress(null, remote), remote);
  assert.deepEqual(mergeProgress(local, null), local);
  assert.deepEqual(remote, snapshotProgress(a, phone));
  assert.deepEqual(local, snapshotProgress(b, tablet));
});

test('a guest login cannot mint another starting wallet or refund already spent credits', () => {
  const account = pilot(), guest = pilot('Гость');
  assert.ok(legacyPurchase(account, 'vinyl', 3));
  assert.ok(legacyPurchase(guest, 'wheels', 3));
  const remote = snapshotProgress(account, memory());
  const local = snapshotProgress(guest, memory());
  const empty = snapshotProgress(pilot(), memory());
  assert.equal(mergeProgress(empty, remote).profile.credits, 150);
  const merged = mergeProgress(local, remote);
  assert.deepEqual(merged.profile.owned, ['vinyl:3', 'wheels:3']);
  assert.equal(merged.profile.credits, 0);
  assert.deepEqual(mergeProgress(local, merged), merged);
  assert.deepEqual(mergeProgress(empty, merged), merged);
});

test('out-of-range Cup fields cannot award impossible results or bury a valid pre-journal record', () => {
  const save = snapshotProgress(pilot(), memory());
  save.cup[1] = { best: 65, wins: 1, place: 1 };
  save.honors[1] = { high: 1001, medals: -100, victories: 1e15, angle: 401, coverage: 101, gain: 681 };
  const clean = normalizeProgress(save);
  assert.equal(clean.honors[1].high, 650);
  assert.equal(clean.honors[1].victories, 1);
  assert.equal(clean.honors[1].medals, 1);
  assert.equal(clean.honors[1].angle, 0);
  assert.equal(clean.honors[1].coverage, 0);
  assert.equal(clean.honors[1].gain, 0);
});

test('malformed saves never wipe an existing guest career, even on storage failure', () => {
  const store = memory(), driver = pilot('Гость');
  const save = snapshotProgress(pilot('Облако'), store);
  const before = structuredClone(driver);
  for (const bad of [
    null, {}, { ...save, v: 2 }, { ...save, cup: [] },
    { ...save, profile: { enrolled: true } },
    { ...save, profile: { ...save.profile, credits: '500' } },
    { ...save, profile: { ...save.profile, garage: [{}, {}, {}] } },
  ]) {
    assert.equal(normalizeProgress(bad), null);
    if (bad) assert.equal(mergeProgress(save, bad), null);
    assert.equal(applyProgress(bad, driver, store), false);
  }
  assert.equal(store.values.size, 0);
  new CupRecords(store).save(3, 61.3, 1);
  const saved = new Map(store.values);
  const fail = {
    ...store,
    setItem(key, value) {
      if (key === KEY) throw Error('Quota exceeded');
      store.setItem(key, value);
    },
  };
  const stats = new Statistics(driver, { storage: fail, url: '' });
  assert.equal(applyProgress(save, driver, fail, stats), false);
  assert.equal(stats.records.rows[3].best, 61.3);
  assert.deepEqual(store.values, saved);
  assert.deepEqual(driver, before);
});
