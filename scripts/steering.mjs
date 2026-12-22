import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium, webkit } from '@playwright/test';
import { returning } from './returning.mjs';
import { mkdir } from 'node:fs/promises';

const wk = process.argv.includes('--webkit'),
  shots = process.argv.includes('--shots');
const remote = process.argv.find((s) => s.startsWith('https://'));
const server = remote ? null : await preview({ preview: { port: 4251, host: '127.0.0.1', open: false } });
const root = remote || server.resolvedUrls.local[0];
let browser;
try {
  browser = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: 1.5,
  });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await returning(p);
  await p.addInitScript(() =>
    localStorage.setItem(
      'baltym-results-v1',
      JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
    )
  );
  await p.goto(root + '#controls');
  const select = (key, num) =>
    p
      .locator('[data-action=' + key + '][data-value="' + num + '"]')
      .first()
      .tap();
  const check = async (k) =>
    await p.evaluate((k) => JSON.parse(localStorage.getItem('baltym-drift-v1')).settings[k], k);
  if (shots) await mkdir('qa', { recursive: true });
  await p.locator('.mainSettings').waitFor();
  for (const [width, height] of [
    [932, 347],
    [390, 844],
    [667, 375],
    [360, 670],
    [844, 390],
    [320, 568],
  ]) {
    await p.setViewportSize({ width, height });
    await select('assist', 1);
    await select('response', 0);
    await p.waitForTimeout(170);
    const clipped = await p.evaluate(() =>
      Array.from(document.querySelectorAll('.mainSettings .tabs button'))
        .filter((b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > innerWidth)
        .map((b) => b.innerText)
    );
    if (shots)
      await p.screenshot({
        path: 'qa/tuning-' + (wk ? 'wk' : 'ch') + '-' + width + '.jpg',
        quality: 94,
        scale: 'css',
      });
    assert.deepEqual(clipped, [], width + 'px');
  }
  await p.setViewportSize({ width: 932, height: 347 });
  await select('steering', 1);
  await select('assist', 0);
  await select('response', 2);
  await p.reload();
  await p.locator('.mainSettings').waitFor();
  assert.equal(await check('response'), 2);
  assert.equal(await check('assist'), 0);
  assert.equal(await check('controls'), 'slider');
  await p.locator('.mainSettings .options [data-action=close]').tap();
  await p.evaluate(() => (location.hash = 'ice'));
  await p.locator('#controls .analog #slider').waitFor();
  const turn = async (dir) =>
    p.waitForFunction(
      (dir) => Number(document.querySelector('#steer-pad').style.getPropertyValue('--turn')) === dir,
      dir
    );
  await p.keyboard.down('KeyD');
  await turn(1);
  await p.keyboard.down('KeyA');
  await turn(-1);
  await p.keyboard.up('KeyA');
  await turn(1);
  await p.keyboard.up('KeyD');
  await turn(0);
  await p.keyboard.down('KeyW');
  await p.waitForFunction(() => Number(document.querySelector('#kmh')?.textContent) > 38);
  await p.keyboard.down('KeyD');
  await p.waitForFunction(() => parseInt(document.querySelector('#angle').textContent) > 13);
  await p.keyboard.down('KeyA');
  await p.keyboard.up('KeyD');
  await p.waitForTimeout(180);
  await p.keyboard.up('KeyA');
  await p.waitForFunction(() => parseInt(document.querySelector('#angle').textContent) < 5);
  await p.keyboard.up('KeyW');
  assert.ok(Number(await p.locator('#kmh').textContent()) > 20);
  await p.locator('[data-action=pause]').first().tap();
  await p.locator('.window [data-action=settings]').tap();
  await select('assist', 1);
  await select('response', 1);
  await select('steering', 0);
  await p.locator('.mainSettings .options [data-action=close]').tap();
  await p.locator('.window [data-action=resume]').first().tap();
  assert.equal(await check('response'), 1);
  assert.equal(await check('assist'), 1);
  assert.equal(await check('controls'), 'keys');
  assert.deepEqual(errors, []);
  console.log(
    wk ? 'WebKit' : 'Chromium',
    '6 viewports, controls persistence, overlapping keys, live manual drift and catch, sport mode in pause OK'
  );
} finally {
  await browser?.close();
  await server?.close();
}
