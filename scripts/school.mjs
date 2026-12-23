import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';
import { returning } from './returning.mjs';
const flags = process.argv.slice(2);
const wk = flags.includes('--webkit'),
  shots = flags.includes('--shots');
const publicUrl = flags.find((v) => v.startsWith('https://'));
const lite = flags.includes('--lite');
const server = publicUrl
  ? null
  : await createServer({ server: { port: wk ? 4309 : 4308, host: '127.0.0.1', open: false, hmr: false } });
if (server) await server.listen();
const root = publicUrl || server.resolvedUrls.local[0];
const base = root + (lite ? (root.includes('?') ? '&' : '?') + 'lite=1' : '');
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
  await returning(p);
  await p.addInitScript(() => {
    if (window === top && !localStorage.getItem('baltym-results-v1'))
      localStorage.setItem(
        'baltym-results-v1',
        JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
      );
  });
  await p.route('**/api/v1*', (r) => {
    if (r.request().method() === 'POST') {
      posts.push(1);
      return r.abort();
    }
    return r.continue();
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
        path: 'qa/school-' + (lite ? 'lite-' : '') + (wk ? 'wk-' : '') + label + '.jpg',
        quality: 92,
        scale: 'css',
      });
    assert.ok(report.overflow < 4, label + ' ' + JSON.stringify(report));
    assert.deepEqual(report.bad, [], label + ' ' + JSON.stringify(report));
    return report.height;
  };
  const resize = (w = 932, h = 347) => p.setViewportSize({ width: w, height: h });
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('baltym-drift-v1')));
  await p.goto(base + '#school', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.schoolTiles');
  if (!publicUrl) assert.equal(await p.evaluate(() => !!window.baltym.world.lite), lite);
  assert.equal(await p.locator('.schoolTile').count(), 6);
  const sizes = [
    [932, 347],
    [390, 844],
    [320, 568],
    [640, 320],
    [1180, 720],
    [568, 320],
  ];
  for (const [w, h] of sizes) {
    await resize(w, h);
    await tap('school-choice', 4);
    const scroll = await check('grid' + w);
    if (scroll > 3) console.log('grid vertical scroll', w, h, scroll);
    assert.ok(scroll < 56);
  }
  await tap('close');
  for (const [w, h] of [sizes[1], sizes[0], sizes[2], sizes[5]]) {
    await resize(w, h);
    await check('home' + w, '.home');
  }
  await resize();
  await tap('school');
  await tap('school-choice', 1);
  await tap('school-start', 1);
  await p.waitForSelector('#hud.isSchool #lessonCue');
  await check('ready', '#hud');
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => Number(document.querySelector('#kmh')?.textContent) > 9);
  await p.keyboard.up('ArrowUp');
  await tap('pause');
  await tap('restart');
  await p.waitForSelector('#hud.isSchool #lessonCue');
  assert.equal(await p.locator('#gate').textContent(), '2 / 6');
  await tap('pause');
  await tap('school');
  await tap('school-choice', 0);
  await tap('school-start', 0);
  await p.waitForSelector('#hud.isSchool #lessonCue');
  if (!publicUrl && !flags.includes('--fast')) {
    const before = await p.evaluate(() => window.baltym.p);
    for (let i = 0; i < 6; i++) {
      await p.waitForSelector('#hud.isSchool #lessonCue');
      if (i) await check('task' + i, '#hud');
      await p.evaluate(async (index) => {
        const { run: r } = window.baltym;
        if (!r.school || r.index !== index) throw Error('wrong exercise');
        const { schoolDriver } = await import(
          new URL('scripts/school-driver.js', location.origin + location.pathname).href
        );
        const drive = schoolDriver(r);
        const step = r.step.bind(r);
        let running = false;
        r.step = (input, assist, others) => {
          if (!running && !input.gas) return;
          running = true;
          step(drive(), assist, others);
        };
      }, i);
      await p.keyboard.down('ArrowUp');
      await p.waitForFunction(() => window.baltym.run.started);
      await p.keyboard.up('ArrowUp');
      await p.waitForSelector('.schoolResult');
      const report = await p.locator('.schoolResult').innerText();
      const saved = await state();
      console.log(i + 1, saved.school?.[i], report.split('\n')[0]);
      assert.ok(saved.school?.[i] > 0, report);
      if (i === 1 || i === 5) {
        await check('result' + i);
        await tap('replay');
        await p.waitForSelector('[data-action="replay-close"]');
        assert.equal(await p.evaluate(() => window.baltym.replays.track.school?.index), i);
        await tap('replay-close');
        await p.waitForSelector('.schoolResult');
      }
      if (i === 5) await tap('school');
      else await tap('school-next');
    }
    const after = await state();
    for (const key of ['credits', 'dents', 'repairPoints', 'laps', 'records', 'mode', 'track'])
      assert.deepEqual(after[key], before[key], key);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.home');
    await tap('school');
    assert.equal(
      await p.locator('.schoolTile .earned').count(),
      after.school.reduce((a, b) => a + b, 0)
    );
    await check('complete');
    await tap('close');
  } else {
    await tap('pause');
    await tap('home');
  }
  await tap('tracks');
  await tap('mode', 1);
  await check('tracks');
  await tap('partners');
  assert.equal(await p.locator('.rivalCard').count(), 4);
  for (const [w, h] of sizes) {
    await resize(w, h);
    await check('partners' + w);
  }
  await resize();
  await tap('partner', 0);
  assert.equal((await state()).partner, 0);
  await tap('role', 1);
  await tap('partners');
  await tap('partner', 3);
  assert.equal((await state()).partner, 3);
  assert.match(await p.locator('.chooseRival').innerText(), /Беркут/i);
  await tap('start');
  await p.waitForSelector('#hud #proximity');
  if (!publicUrl) assert.equal(await p.evaluate(() => window.baltym.coach.tactics.number), 96);
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => Number(document.querySelector('#kmh')?.textContent) > 12);
  await p.keyboard.up('ArrowUp');
  await tap('pause');
  assert.match(await p.locator('#overlay .window').innerText(), /Беркут/i);
  await tap('home');
  await p.goto(base + '#partners', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.partnerWindow');
  await tap('partner', 1);
  await tap('close');

  // A shared chase should neither replace the usual partner nor put the
  // leader back on the player's bumper when only the player recovers.
  await p.goto(base + '#berkut', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('#hud #proximity');
  assert.match(await p.locator('#prompt').textContent(), /Беркут не ждёт/);
  await p.waitForFunction(() => document.getElementById('gate')?.textContent.includes('∞'));
  assert.equal((await state()).partner, 1);
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => Number(document.querySelector('#kmh')?.textContent) >= 15);
  await p.keyboard.up('ArrowUp');
  await p.keyboard.down('Space');
  await p.waitForFunction(() => parseInt(document.querySelector('#gap').textContent, 10) > 27);
  await p.keyboard.up('Space');
  await tap('recover');
  await p.waitForTimeout(360);
  assert.ok(parseInt(await p.locator('#gap').textContent(), 10) > 19);
  await tap('pause');
  await tap('restart');
  await p.waitForSelector('#hud #proximity');
  assert.match(await p.locator('#prompt').textContent(), /Беркут не ждёт/);
  await tap('pause');
  await tap('home');
  assert.equal((await state()).partner, 1);
  assert.equal(new URL(p.url()).hash, '');
  await p.goto(base + '#school=2', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.schoolWindow');
  assert.equal(await p.locator('[data-action=school-start]').getAttribute('data-value'), '2');
  assert.deepEqual(posts, []);
  assert.deepEqual(errors, []);
  console.log(
    wk ? 'WebKit' : 'Chromium',
    lite ? '2D' : '3D',
    publicUrl ? 'published' : 'local',
    !publicUrl && !flags.includes('--fast')
      ? 'school, replay, partners OK'
      : 'school menus, restart and partners OK'
  );
} finally {
  if (page && shots) {
    await page
      .screenshot({ path: 'qa/school-end-' + (wk ? 'wk' : 'ch') + '.jpg', quality: 92, scale: 'css' })
      .catch(() => {});
  }
  await browser?.close();
  if (server) await server.close();
}
