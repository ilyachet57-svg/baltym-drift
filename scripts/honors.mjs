import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';
const flags = process.argv.slice(2);
const wk = flags.includes('--webkit'),
  shots = flags.includes('--shots');
const publicUrl = flags.find((v) => v.startsWith('https://'));
const db = !publicUrl && flags.includes('--db');
const server = publicUrl
  ? null
  : await createServer({ server: { port: wk ? 4298 : 4297, host: '127.0.0.1', open: false, hmr: false } });
if (server) await server.listen();
const base = publicUrl || server.resolvedUrls.local[0];
let browser, page;
if (shots) await mkdir('qa', { recursive: true });
try {
  browser = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });
  const p = (page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: 1,
  }));
  const errors = [],
    posts = [];
  p.setDefaultTimeout(25000);
  p.on('pageerror', (err) => {
    errors.push(err.message);
    console.error(err.message);
  });
  // The public variant only reads the board. No room traffic or test submissions.
  await p.route('**/api/v1*', async (req) => {
    if (req.request().method() === 'POST') {
      if (!db || new URL(req.request().url()).hostname !== '127.0.0.1') {
        posts.push('unexpected');
        return req.abort();
      }
      posts.push(req.request().postDataJSON?.()?.action);
    }
    return req.continue();
  });
  const tap = (id, n) =>
    p
      .locator('[data-action="' + id + '"]' + (n === undefined ? '' : '[data-value="' + n + '"]'))
      .last()
      .tap();
  const check = async (label, select = '.window') => {
    await p.waitForTimeout(310);
    const report = await p
      .locator(select)
      .first()
      .evaluate((el) => ({
        overflow: el.scrollWidth - el.clientWidth,
        height: el.scrollHeight - el.clientHeight,
        bad: [...el.querySelectorAll('button,a.primary')]
          .filter((e) => e.clientWidth && e.scrollWidth - e.clientWidth > 5)
          .map((e) => e.dataset.action || e.id),
      }));
    if (shots)
      await p.screenshot({
        path: 'qa/honor-' + (wk ? 'wk-' : '') + label + '.jpg',
        quality: 92,
        scale: 'css',
      });
    assert.ok(report.overflow < 4, label + ' ' + JSON.stringify(report));
    assert.deepEqual(report.bad, [], label + ' ' + JSON.stringify(report));
    return report.height;
  };
  await p.goto(base + '#shop', { waitUntil: 'domcontentloaded' });
  await p.locator('.shopWindow').waitFor();
  const link = p.locator('#shopTelegram');
  for (const [w, h] of [
    [932, 347],
    [390, 844],
    [320, 568],
    [568, 320],
    [640, 320],
    [667, 375],
    [1180, 720],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    assert.ok((await check('shop' + w)) < 4, 'shop vertical scroll ' + w);
    const rows = await p.locator('.orderPlan').evaluateAll((plans) => plans.map((el) => el.offsetTop));
    assert.equal(rows.length, 2);
    assert.equal(rows[0], rows[1], 'both shop choices should be side by side');
  }
  await p.locator('#shopCar').selectOption('2106');
  const href = new URL(await link.getAttribute('href'));
  assert.equal(href.origin + href.pathname, 'https://t.me/aicreator014');
  assert.match(href.searchParams.get('text'), /ВАЗ-2106.*только для моего аккаунта за 5 000 ₽/);
  const offer = (value) => p.locator('input[name="shopAccess"][value="' + value + '"]');
  assert.ok(await offer('private').isChecked());
  const draft = async () => new URL(await link.getAttribute('href')).searchParams.get('text');
  await offer('public').tap();
  assert.ok(await offer('public').isChecked());
  assert.match(await draft(), /ВАЗ-2106.*для всех игроков за 15 000 ₽/);
  await p.locator('#shopCar').selectOption('2105');
  assert.match(await draft(), /ВАЗ-2105.*для всех игроков за 15 000 ₽/);
  await offer('private').tap();
  assert.match(await draft(), /ВАЗ-2105.*только для моего аккаунта за 5 000 ₽/);
  await tap('close');
  await p.locator('.welcome').waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await tap('avatars');
  assert.equal(await p.locator('.avatarGrid button').count(), 16);
  await check('avatars390');
  await tap('avatar', 4);
  await p.locator('#nickname').fill('Лис Балтыма');
  await p.locator('#pilotCountry').selectOption('RU');
  await p.locator('#pilotPublish').selectOption(db ? 'name' : 'off');
  await p.locator('#pilotForm [type=submit]').tap();
  await p.locator('.home .profile').waitFor();
  await check('home390', '.home');
  await p.setViewportSize({ width: 932, height: 347 });
  await check('home932', '.home');
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('baltym-drift-v1')));
  assert.equal((await state()).avatar, 4);
  await tap('profile');
  await tap('avatars');
  await check('avatars932');
  await tap('avatar', 14);
  await tap('close');
  assert.equal((await state()).avatar, 4);
  await tap('garage');
  await tap('category', 1);
  const palette = p.locator('.swatches');
  assert.equal(await palette.locator('button').count(), 24);
  await tap('paint', 20);
  await check('garage932', '.garagePanel');
  await p.setViewportSize({ width: 320, height: 568 });
  await tap('paint', 22);
  await check('garage320', '.garagePanel');
  assert.equal((await state()).garage[0].paint, 22);
  assert.match(await p.locator('.shopBanner').textContent(), /от 5 000 ₽/);
  await tap('shop');
  await p.locator('.shopWindow').waitFor();
  assert.ok(await offer('private').isChecked());
  await tap('close');
  await palette.waitFor();
  await tap('home');
  await p.locator('.home .profile').waitFor();
  if (await p.locator('#ui:not([inert]) .home [data-action=rally-tools]').isVisible()) await tap('rally-tools');
  await tap('shop');
  await p.locator('.shopWindow').waitFor();
  await tap('close');
  await p.setViewportSize({ width: 932, height: 347 });
  await tap('cup');
  if (db) {
    await tap('cup-qual');
    for (let pass = 0; pass < 2; pass++) {
      await p.waitForSelector('#hud.isCup');
      await p.evaluate(async () => {
        const r = window.baltym.run;
        const { DEMOS } = await import(
          new URL('src/cup-drivers.js', location.origin + location.pathname).href
        );
        const drive = DEMOS[r.track.id],
          step = r.step.bind(r);
        r.step = function () {
          for (let i = 0; i < 14 && !r.done; i++) step(drive(r.distance - r.plan.spawn), 2, r.opponents);
        };
      });
      await p.waitForSelector('.cupResult', { timeout: 44000 });
      await check('pass' + pass);
      assert.equal(await p.locator('.newAward').count(), 1);
      if (!pass) {
        await tap('cup-awards');
        await check('new');
        assert.ok((await p.locator('.awardCard.won').count()) >= 3);
        await tap('close');
        await tap('cup-next');
      }
    }
    await tap('cup-brief');
    await p.waitForFunction(() => JSON.parse(localStorage.getItem('baltym-results-v1')).cups.length === 0);
  }
  await tap('cup-stats');
  await p.locator('.cupTally').waitFor();
  await check('cup932');
  if (db) {
    const mine = p.locator('.cupPilot.myScore');
    await mine.locator('summary').tap();
    await check('expanded');
    assert.match(await mine.innerText(), /Лис Балтыма/);
    assert.match(await mine.innerText(), /Под копирку/);
    assert.equal(await mine.locator('.pilotArt').count(), 1);
  }
  await p.setViewportSize({ width: 320, height: 568 });
  await check('cup320');
  await p.locator('[data-stats=cupTrack]').selectOption('3');
  await p.locator('.cupTally').waitFor();
  await p.locator('[data-stats=cupMode]').selectOption('live');
  await p.locator('.cupTally').waitFor();
  assert.match(await p.locator('.cupMine').innerText(), /Техничка/);
  await tap('stats-awards');
  assert.equal(await p.locator('.awardCard').count(), 13);
  await check('badges320');
  await p.setViewportSize({ width: 932, height: 347 });
  await check('badges932');
  await tap('close');
  await p.locator('.cupBrief').waitFor();
  await tap('close');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('.home .profile').waitFor();
  assert.equal((await state()).avatar, 4);
  assert.equal((await state()).garage[0].paint, 22);
  if (await p.locator('#ui:not([inert]) .home [data-action=rally-tools]').isVisible()) await tap('rally-tools');
  await tap('stats');
  await tap('stats-scope', 3);
  await p.locator('.cupTally').waitFor();
  await tap('stats-awards');
  assert.equal(await p.locator('.awardCard').count(), 13);
  if (db) assert.ok((await p.locator('.awardCard.won').count()) >= 4);
  assert.deepEqual(errors, []);
  assert.ok(!posts.includes('unexpected'));
  console.log(
    wk ? 'WebKit' : 'Chromium',
    'shop link, profile, paints, Cup ranking, awards and reload OK',
    posts
  );
} finally {
  if (page && db) {
    const key = await page
      .evaluate(() => JSON.parse(localStorage.getItem('baltym-results-v1'))?.key)
      .catch(() => null);
    if (key)
      await fetch('http://127.0.0.1:8796/api/v1', {
        method: 'POST',
        headers: { Origin: 'http://127.0.0.1:4297' },
        body: JSON.stringify({ key, action: 'erase' }),
      });
  }
  await browser?.close();
  if (server) await server.close();
}
