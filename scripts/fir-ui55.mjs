// Run from the web checkout after the web (or --mini) release build.
// Only localhost game files are allowed. Exercise the actual menu and GPU path.
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { checkFrame } from './check-frame.mjs';

const mini = process.argv.includes('--mini');
const server = await preview({
  preview: { host: '127.0.0.1', open: false, port: 4255 },
  build: { outDir: resolve(mini ? '../garage-mini46/qa/mini-release' : 'dist') },
});
const root = new URL(server.resolvedUrls.local[0]);
const errors = [];
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.BALTYM_CHROMIUM,
    args: ['--mute-audio', '--enable-unsafe-swiftshader', '--disable-background-networking'],
  });
  const page = await browser.newPage({
    viewport: { width: 960, height: 480 },
    deviceScaleFactor: 1.5,
    hasTouch: true,
    isMobile: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
  });
  page.setDefaultTimeout(18000);
  await page.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    return url.origin === root.origin && req.method() === 'GET' && !url.pathname.startsWith('/api/')
      ? route.continue() : route.abort();
  });
  await page.addInitScript(() => {
    localStorage.setItem('baltym-drift-v1', JSON.stringify({ name: 'Снег', country: 'RU', enrolled: true }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({
      policy: 'off', analysis: false, key: '', tag: '', lastName: '', pending: [], local: {},
    }));
  });
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => {
    if (/shader error|invalid_operation|failed to compile|gl_invalid|feedback loop|webgl.*error|context lost/i.test(msg.text()))
      errors.push(msg.text().slice(-450));
  });
  const tap = (action, value) => page.locator(
    '[data-action="' + action + '"]' + (value == null ? '' : '[data-value="' + value + '"]') + ':visible'
  ).last().tap();
  const timer = setTimeout(() => void browser.close(), 105000);
  timer.unref();
  await mkdir('qa', { recursive: true });
  await page.goto(root.href + '#meet', {waitUntil: 'domcontentloaded'});
  for (const [i, theme] of [3, 4].entries()) {
    if (i) await tap('meet');
    await page.locator('.meetJoin').waitFor();
    await tap('meet-sun', theme);
    await tap('meet-solo');
    await page.locator('body[data-screen=drive] #gate').filter({hasText: 'Стоянка'}).waitFor();
    assert.equal(await page.locator('#gear').innerText(), 'P');
    assert.ok(await page.evaluate(() => {
      const gl = document.getElementById('lake').getContext('webgl2');
      return gl && !gl.isContextLost();
    }), 'Expected a live WebGL 2 scene, not a 2D fallback');
    await checkFrame(page, 'plaza ' + theme);
    await page.screenshot({
      path: 'qa/fir55-' + (mini ? 'mini-' : '') + (i ? 'return' : 'spawn') + '.png',
    });
    if (!i && process.argv.includes('--approach')) {
      // Let the driver clear the start gantry, which blocks part of the
      // view from the parking bays. Use simulation time even on SwiftShader.
      await page.keyboard.down('w');
      try {
        await page.waitForFunction(() => {
          if (document.querySelector('#gate')?.textContent === 'Стоянка') return false;
          const text = document.querySelector('#timer')?.textContent;
          const [, minutes, seconds] = text?.match(/(\d+):(\d+(?:[.,]\d+)?)/) || [];
          if (!seconds) return false;
          const time = Number(minutes) * 60 + Number(seconds.replace(',', '.'));
          window.firExitAt ??= time;
          return time - window.firExitAt > 2.65;
        }, undefined, { timeout: 55000 });
      } finally {
        await page.keyboard.up('w');
      }
      await page.screenshot({ path: 'qa/fir55-' + (mini ? 'mini-' : '') + 'approach.png' });
      console.log('Beyond gantry', await page.locator('#gate').innerText(), await page.locator('#kmh').innerText());
    }
    assert.deepEqual(errors, []);
    console.log('3D plaza / parking / theme', theme, 'OK');
    await tap('pause');
    await tap('home');
    await page.locator('body[data-screen=home]').waitFor();
  }
  clearTimeout(timer);
  assert.deepEqual(errors, []);
  console.log(mini ? 'Mini App' : 'Web', '3D re-entry OK');
} catch (e) {
  console.error(errors);
  throw e;
} finally {
  await browser?.close();
  await server.close();
}
