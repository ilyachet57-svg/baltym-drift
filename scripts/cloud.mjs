// Local-only end-to-end account test. Run with the isolated D1 preview on
// port 8796. Never send cloud data to the real service or log a recovery key.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const wk = process.argv.includes('--webkit');
const base = 'http://127.0.0.1:4317';
const cloud = 'http://127.0.0.1:8796/api/cloud';
const server = await createServer({
  server: { host: '127.0.0.1', port: 4317, strictPort: true, open: false, hmr: false },
});
const url = base + (wk || process.argv.includes('--lite') ? '/?lite=1' : '/');
const isCloud = (request) => {
  const u = new URL(request.url());
  return u.origin + u.pathname === cloud && !u.search;
};
const isSave = (request) =>
  isCloud(request) && request.method() === 'POST' && request.postDataJSON()?.action === 'save';

let browser, phase = 'launch';
let pageErrors = 0, statsPosts = 0;
async function device(width, height, seed = false) {
  // newPage creates an independent browser context, including storage.
  const page = await browser.newPage({
    locale: 'ru-RU', isMobile: true, hasTouch: true, deviceScaleFactor: 1,
    viewport: { width, height }, serviceWorkers: 'block',
  });
  page.setDefaultTimeout(20000);
  page.on('pageerror', () => pageErrors++);
  await page.context().route('**/*', (route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.pathname === '/api/v1' && req.method() === 'POST') statsPosts++;
    if (u.origin === base || isCloud(req)) return route.continue();
    return route.abort();
  });
  if (seed) {
    await page.addInitScript(() => {
      if (window !== top || localStorage.getItem('baltym-drift-v1')) return;
      const put = (k, data) => localStorage.setItem(k, JSON.stringify(data));
      put('baltym-drift-v1', {
        enrolled: false, avatar: 4, credits: 350, owned: ['wheels:2'],
        garage: [{ wheels: 2, paint: 19 }], school: [3, 2, 1, 0, 0, 0],
        settings: { volume: 17 },
      });
      put('baltym-cup-v1', [{ best: 83.7, wins: 3, place: 1 }]);
      put('baltym-cup-honors-v1', [{ high: 837, coverage: 82, victories: 3, medals: 4, series: 6 }]);
    });
  }
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.locator('.welcome #pilotForm #cloudOpen').waitFor();
  return page;
}

async function openCloud(page) {
  await page.locator('#pilotForm #cloudOpen').tap();
  await page.locator('#cloudPanel').waitFor();
}
async function create(page) {
  await openCloud(page);
  await page.locator('#cloudCreate').tap();
  const field = page.locator('#cloudKey');
  await field.waitFor();
  await page.waitForFunction(() => !!document.getElementById('cloudKey')?.value);
  const key = await field.inputValue();
  assert.ok(key.trim().length > 15);
  await page.locator('#cloudDone').tap();
  await page.locator('#pilotForm #nickname').waitFor();
  return key;
}
async function submit(page) {
  await page.locator('#pilotPublish').selectOption('off');
  await page.locator('#pilotForm [type=submit]').tap();
  await page.locator('#pilotForm').waitFor({ state: 'hidden' });
  await page.locator('.home .profile').waitFor();
}
async function expectSave(page, action) {
  const [request] = await Promise.all([page.waitForRequest(isSave), action()]);
  const response = await request.response();
  assert.ok(response?.ok());
  assert.ok(!(await response.finished()));
}
const read = (page) => page.evaluate(() => {
  const get = (k) => JSON.parse(localStorage.getItem(k));
  const p = get('baltym-drift-v1');
  return {
    name: p.name, country: p.country, avatar: p.avatar, owned: p.owned, credits: p.credits,
    wheels: p.garage[0].wheels, paint: p.garage[0].paint, school: p.school,
    cup: get('baltym-cup-v1')?.[0], honors: get('baltym-cup-honors-v1')?.[0],
  };
});

try {
  await server.listen();
  browser = await (wk ? webkit : chromium).launch({
    headless: true, args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });

  phase = 'create cloud save before registration';
  const first = await device(844, 390, true);
  const key = await create(first);
  await first.locator('#nickname').fill('Север');
  await first.locator('#pilotCountry').selectOption('RU');
  phase = 'save on initial submission';
  await expectSave(first, () => submit(first));
  phase = 'save updated nickname';
  await first.locator('.home .profile').tap();
  await first.locator('#nickname').fill('Север 17');
  await expectSave(first, () => submit(first));
  phase = 'reload first device';
  await first.reload();
  await first.locator('.home .profile').waitFor();
  assert.equal((await read(first)).name, 'Север 17');

  phase = 'reject malformed code';
  const second = await device(390, 844);
  await openCloud(second);
  await second.locator('#cloudEnter').tap();
  const input = second.locator('#cloudInput');
  await input.fill('bad');
  await second.locator('#cloudRestore').tap();
  await second.locator('#cloudError').filter({ hasText: /\S/ }).waitFor();
  assert.ok(!(await second.locator('#cloudConfirm').isVisible()));

  phase = 'restore on second device';
  await input.fill(key);
  await second.locator('#cloudRestore').tap();
  await second.locator('#cloudConfirm').tap();
  await second.locator('#pilotForm #nickname').waitFor();
  assert.equal(await second.locator('#nickname').inputValue(), 'Север 17');
  assert.equal(await second.locator('#pilotCountry').inputValue(), 'RU');
  assert.equal(await second.locator('#pilotAvatar').inputValue(), '4');
  await submit(second);
  phase = 'verify purchased cosmetics, garage, school and Cup';
  const restored = await read(second);
  assert.deepEqual(restored.owned, ['wheels:2']);
  assert.equal(restored.credits, 350);
  assert.equal(restored.wheels, 2);
  assert.equal(restored.paint, 19);
  assert.deepEqual(restored.school, [3, 2, 1, 0, 0, 0]);
  assert.deepEqual(restored.cup, { best: 83.7, wins: 3, place: 1 });
  assert.equal(restored.honors.coverage, 82);
  assert.equal(restored.honors.medals, 4);
  const volume = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('baltym-drift-v1')).settings.volume);
  assert.equal(await volume(first), 17);
  assert.notEqual(await volume(second), 17);
  // Exercise the current in-memory Cup journal without a page reload.
  await second.evaluate(() => (location.hash = '#awards'));
  await second.locator('.awardCard.won').filter({ hasText: 'Хет-трик' }).waitFor();
  await second.reload();
  await second.locator('.awardCard.won').filter({ hasText: 'Клуб 80' }).waitFor();
  assert.deepEqual(await read(second), restored);

  phase = 'guest registration and late cloud opt-in';
  const guest = await device(640, 320);
  let uploads = 0;
  guest.on('request', (req) => { if (isSave(req)) uploads++; });
  await guest.locator('#nickname').fill('Гость');
  await guest.locator('#pilotCountry').selectOption('KZ');
  await submit(guest);
  await guest.reload();
  await guest.locator('.home .profile').waitFor();
  assert.equal((await read(guest)).name, 'Гость');
  assert.equal(uploads, 0);
  await guest.locator('.home .profile').tap();
  await expectSave(guest, async () => {
    await create(guest);
    await submit(guest);
  });
  assert.equal((await read(guest)).name, 'Гость');
  assert.equal(statsPosts, 0);
  assert.equal(pageErrors, 0);
  console.log(wk ? 'WebKit' : 'Chromium', 'guest, optional save, transfer, purchases and achievements OK');
} catch (error) {
  // A Playwright error can include the value passed to input.fill().
  throw new Error('Local cloud test failed at ' + phase + ' (' + error.name + ')');
} finally {
  await browser?.close();
  await server.close();
}
