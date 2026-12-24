import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium, webkit } from '@playwright/test';
import { returning } from './returning.mjs';
import { mkdir } from 'node:fs/promises';

// Browser integration with controlled sensor events. Only a physical-device
// run can establish actual display, permission UI and sensor latency.
const args = process.argv.slice(2);
const wk = args.includes('--webkit');
const base = args.find((s) => s.startsWith('https://'));
const server = base ? null : await preview({ preview: { host: '127.0.0.1', open: false, port: 4188 } });
const url = base || server.resolvedUrls.local[0];
let browser;
try {
  browser = await (wk ? webkit : chromium).launch(
    wk ? {} : { args: ['--mute-audio', '--enable-unsafe-swiftshader'] }
  );
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: args.includes('--dense') ? 3 : 1.5,
    serviceWorkers: 'block',
    locale: 'ru-RU',
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  });
  p.setDefaultTimeout(22000);
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on('console', (e) => {
    if (e.type() === 'error') console.log(e.text().slice(0, 320));
  });
  await returning(p);
  await p.addInitScript(() => {
    if (window !== top) return;
    localStorage.setItem(
      'baltym-results-v1',
      JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
    );
    window.rotation = 90;
    window.angle = 4;
    window.requests = 0;
    window.reply = 'granted';
    const orient = new EventTarget();
    Object.defineProperty(orient, 'angle', { get: () => window.rotation });
    Object.defineProperty(window.screen, 'orientation', { configurable: true, value: orient });
    Object.defineProperty(window, 'orientation', { configurable: true, get: () => window.rotation });
    if (!window.DeviceOrientationEvent) window.DeviceOrientationEvent = class extends Event {};
    Object.defineProperty(DeviceOrientationEvent, 'requestPermission', {
      configurable: true,
      value: async () => {
        window.requests++;
        window.activation = navigator.userActivation?.isActive ?? true;
        return window.reply;
      },
    });
    window.provide = () => {
      const e = new Event('deviceorientation');
      Object.assign(e, { beta: window.angle, gamma: 0 });
      window.dispatchEvent(e);
    };
    setInterval(window.provide, 30);
  });
  const tap = (selector) => p.locator(selector).first().tap();
  const turn = async (angle, sign) => {
    await p.evaluate((input) => {
      window.angle = input;
      window.provide();
    }, angle);
    await p.waitForFunction(
      (dir) => {
        const v = Number(document.querySelector('#steer-pad').style.getPropertyValue('--turn'));
        return dir === 0 ? Math.abs(v) < 0.018 : v * dir > 0.35;
      },
      sign,
      { timeout: 5000 }
    );
  };
  await mkdir('qa', { recursive: true });
  async function shot(id) {
    if (args.includes('--shots'))
      await p.screenshot({
        path: 'qa/tilt-' + (wk ? 'wk' : 'ch') + '-' + id + '.jpg',
        quality: 94,
        scale: 'css',
      });
  }
  await p.goto(url + '#tilt', { waitUntil: 'domcontentloaded' });
  const choice = '[data-action=steering][data-value="2"]';
  await p.locator(choice).waitFor();
  assert.equal(await p.evaluate(() => window.requests), 0);
  await tap(choice);
  await p.waitForFunction(
    () =>
      document.querySelector('#tiltCenter')?.textContent === 'Центр' &&
      document.querySelector('#tiltStatus')?.innerText.includes('руль')
  );
  assert.ok(await p.evaluate(() => window.activation && window.requests === 1));
  await p.waitForTimeout(380);
  await shot('menu');
  await p.evaluate(() => (window.angle = 28));
  await p.waitForTimeout(300);
  console.log(
    'motion',
    await p.evaluate(() => [
      window.rotation,
      window.angle,
      screen.orientation?.angle,
      window.orientation,
      document.getElementById('tiltGauge')?.style.transform,
      document.getElementById('tiltStatus')?.innerText,
    ])
  );
  await p.waitForFunction(() => document.querySelector('#tiltGauge').style.transform.includes('deg'), null, {
    timeout: 3500,
  });
  await tap('#tiltCenter');
  await tap('[data-action=tilt-response][data-value="2"]');
  await tap('[data-action=tilt-reverse]');
  const config = await p.evaluate(() => JSON.parse(localStorage.getItem('baltym-drift-v1')).settings);
  assert.equal(config.controls, 'tilt');
  assert.equal(config.tiltSensitivity, 2);
  assert.equal(config.tiltReverse, true);
  await tap('[data-action=tilt-reverse]');
  await tap('.mainSettings .options [data-action=close]');
  await p.evaluate(() => (location.hash = 'ice'));
  await p.locator('#controls .analog #slider').waitFor();
  await turn(28, 0);
  await turn(45, 1);
  await tap('#tiltZero');
  await turn(45, 0);
  await turn(23, -1);
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(
    () => document.querySelector('#steer-pad').style.getPropertyValue('--turn') === '1'
  );
  await p.keyboard.up('ArrowRight');
  await turn(23, -1);
  await p.keyboard.down('w');
  await p.waitForFunction(() => Number(document.querySelector('#kmh')?.textContent) > 7);
  await shot('drive');
  await p.keyboard.up('w');
  await p.evaluate(() => {
    window.rotation = 270;
    window.angle = 2;
    window.dispatchEvent(new Event('orientationchange'));
    window.provide();
  });
  await turn(2, 0);
  await turn(22, -1);
  await turn(-23, 1);
  await tap('#hud [data-action=pause]:visible');
  await tap('.window [data-action=settings]');
  await tap('[data-action=steering][data-value="0"]');
  await tap('.mainSettings .options [data-action=close]');
  await tap('.window [data-action=resume]');
  await p.locator('[data-pad=right]').waitFor();
  await turn(39, 0);
  await p.goto(url.split('#')[0]);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('.home').waitFor();
  if (await p.locator('.home [data-action=rally-tools]').isVisible()) await tap('[data-action=rally-tools]');
  await p.locator('[data-action=settings]').first().waitFor();
  await tap('[data-action=settings]');
  await p.evaluate(() => (window.reply = 'denied'));
  await tap(choice);
  await p.waitForFunction(() => document.getElementById('tiltStatus')?.innerText.includes('закрыт'));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(450);
  await shot('denied');
  await p.setViewportSize({ width: 667, height: 305 });
  await p.waitForTimeout(360);
  await shot('short');
  await tap('.mainSettings .options [data-action=close]');
  await p.evaluate(() => (location.hash = 'ice'));
  await p.locator('[data-pad=left]').waitFor();
  await turn(20, 0);
  await tap('#tiltZero');
  await p.waitForFunction(() => window.requests === 2);
  await p.evaluate(() => (window.reply = 'granted'));
  await tap('#tiltZero');
  await p.locator('#slider').waitFor();
  assert.deepEqual(errors, []);
  console.log(
    wk ? 'WebKit' : 'Chromium',
    'mock tilt: permission, calibration, steering priority, sensitivity, rotation, pause, denial, retry OK'
  );
} catch (e) {
  const page = browser?.contexts()?.[0]?.pages()?.[0];
  if (page) console.log(page.url().split('#').at(-1), (await page.locator('body').innerText()).slice(0, 460));
  throw e;
} finally {
  await browser?.close();
  await server?.close();
}
