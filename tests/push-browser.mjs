// In-memory production build. Every request is fulfilled locally or aborted.
// No real service worker, notification prompt, endpoint or delivery is involved.
import assert from 'node:assert/strict';
import { build } from 'vite';
import { chromium, webkit } from '@playwright/test';

const result = await build({ logLevel: 'error', build: { write: false } });
const files = new Map([result].flat()[0].output.map(asset => ['/' + asset.fileName, asset]));
const types = { js: 'text/javascript', css: 'text/css', html: 'text/html', woff2: 'font/woff2' };
const base = 'https://game.invalid';
const api = 'https://baltym-drift-results.ilyachet57.chatgpt.site/api/push';
const publicKey = Buffer.from([4, ...Array(64).fill(255)]).toString('base64url');

function installFixture() {
  const mock = (target, key, value) => Object.defineProperty(target, key, { configurable: true, value });
  const activated = new URLSearchParams(location.search).get('device');
  localStorage.setItem('baltym-drift-v1', JSON.stringify({
    name: 'Широкий Пилот', credits: 140200, country: 'RU', enrolled: true, settings: { sound: false },
  }));
  localStorage.setItem('baltym-results-v1', JSON.stringify({ policy: 'off', pending: [], local: {} }));
  if (activated === 'telegram') window.TelegramWebviewProxy = {};
  if (activated === 'iphone') mock(navigator, 'userAgent', 'Mozilla/5.0 (iPhone)');
  mock(navigator, 'standalone', activated !== 'iphone');
  mock(window, 'Notification', { permission: localStorage.getItem('saved') ? 'granted' : 'default' });
  mock(window, 'PushManager', class {});
  let click = false;
  window.addEventListener('click', () => { click = true; }, true);
  window.addEventListener('click', () => { click = false; });
  const sub = {
    toJSON: () => ({ endpoint: 'https://push.invalid/demo', keys: { auth: 'only-a-test' } }),
    async unsubscribe() { localStorage.removeItem('saved'); return true; },
  };
  window.subscribeCalls = 0;
  const manager = {
    async getSubscription() { return localStorage.getItem('saved') ? sub : null; },
    async subscribe(opts) {
      window.subscribeCalls++;
      if (!click || !opts.userVisibleOnly || opts.applicationServerKey?.length !== 65) throw Error('gesture');
      localStorage.setItem('saved', '1');
      Notification.permission = 'granted';
      return sub;
    },
  };
  mock(navigator, 'serviceWorker', {
    ready: Promise.resolve({ pushManager: manager }), async register() {},
  });
}

async function run(engine) {
  const browser = await engine.launch({ headless: true });
  const errors = [], sent = [];
  let active = false;
  try {
    const context = await browser.newContext({
      hasTouch: true, isMobile: true, serviceWorkers: 'block', viewport: { width: 360, height: 640 },
    });
    await context.routeWebSocket('**/*', ws => { errors.push('socket'); return ws.close(); });
    await context.route('**/*', route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === base) {
        const path = url.pathname === '/' ? '/index.html' : url.pathname;
        const asset = files.get(path);
        if (!asset) return route.fulfill({ status: 204 });
        return route.fulfill({
          contentType: types[path.split('.').at(-1)] || 'application/octet-stream',
          body: asset.type === 'chunk' ? asset.code : Buffer.from(asset.source),
        });
      }
      if (req.url() === api) {
        const headers = { 'Access-Control-Allow-Origin': base };
        if (req.method() === 'GET') {
          sent.push('key');
          return route.fulfill({ headers, json: { ok: true, publicKey } });
        }
        const data = req.postDataJSON();
        if (req.method() !== 'POST' || data.subscription?.endpoint !== 'https://push.invalid/demo' ||
            Object.keys(data).sort().join() !== 'action,subscription') errors.push('payload');
        sent.push(data.action);
        if (data.action === 'subscribe') active = true;
        if (data.action === 'unsubscribe') active = false;
        return route.fulfill({ headers, json: { ok: true, subscribed: active } });
      }
      errors.push(url.origin);
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(11000);
    page.on('pageerror', err => errors.push(err.name));
    await page.addInitScript(installFixture);
    const tap = selector => page.locator(selector).first().tap();
    const showTools = () => tap('.mainTop [data-action=rally-tools]');
    const settings = async () => {
      if (!await page.locator('.bd-more').isVisible()) await showTools();
      await tap('.bd-more [data-action=settings]');
    };
    const open = () => tap('.mainSettings .pushEntry');
    const close = () => tap('.window [data-action=close]');
    const widths = [[320,568], [360,640], [390,844], [568,320], [844,390], [1024,768]];
    async function fit(width, height, area, selector) {
      const bounds = await page.locator(selector).first().evaluate(el => {
        const r = el.getBoundingClientRect();
        return [r.left, r.right, r.bottom, el.scrollWidth - el.clientWidth];
      });
      const [x, right, bottom, overflow] = bounds;
      if (!(x >= -1 && right <= width + 1 && bottom <= height + 1 && overflow <= 1)) {
        console.log([engine.name(), area, width, height, ...bounds].join(' '),
          await page.locator(selector).first().evaluate(root =>
            [...root.querySelectorAll('h2,button,.money')].map(e=>[e.dataset.action||e.tagName,e.offsetWidth,e.offsetHeight,e.offsetLeft,e.offsetTop])));
        errors.push('overflow');
      }
    }
    await page.goto(base + '/?lite=1');
    await showTools();
    await page.locator('.bd-more [data-action=push-news]').waitFor();
    await close();
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of widths) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(120);
      await fit(width, height, 'tools', '.mainTop');
      await settings();
      await page.locator('.mainSettings .pushEntry').waitFor();
      await fit(width, height, 'settings', '.mainSettings header');
      await close();
    }
    assert.deepEqual(sent, []);
    await showTools();
    await tap('.bd-more [data-action=push-news]');
    await page.locator('[data-push=enable]').waitFor();
    assert.deepEqual(sent, ['key']);
    assert.equal(await page.evaluate(() => window.subscribeCalls), 0);
    for (const [width, height] of widths) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(100);
      await fit(width, height, 'notifications', '.pushWindow');
    }
    await tap('[data-push=enable]');
    await tap('[data-push=test]');
    await page.locator('#pushStatus').filter({ hasText: /Проверка отправлена/ }).waitFor();
    assert.deepEqual(sent, ['key', 'subscribe', 'test']);
    assert.equal(await page.evaluate(() => window.subscribeCalls), 1);
    await page.reload();
    await page.locator('.mainTop').waitFor();
    await showTools();
    assert.equal(await page.locator('.bd-more [data-action=push-news]').count(), 0);
    await settings();
    await page.locator('.mainSettings .pushEntry.subscribed').waitFor();
    assert.equal(sent.at(-1), 'status');
    await open();
    await tap('[data-push=disable]');
    await page.locator('[data-push=enable]').waitFor();
    assert.ok(!active);
    await close();
    await page.locator('.mainSettings').waitFor();
    const before = sent.length;
    for (const device of ['iphone', 'telegram']) {
      await page.goto(base + '/?lite=1&device=' + device);
      await settings();
      await open();
      assert.equal(await page.locator('#pushActions a').getAttribute('href'), 'https://t.me/mnogoii');
      assert.match(await page.locator('#pushStatus').innerText(), device === 'iphone' ? /Safari/ : /канал игры/);
      assert.equal(await page.locator('#pushActions button').count(), 0);
    }
    assert.equal(sent.length, before);
    assert.deepEqual(errors, []);
    console.log(engine.name(), 'OK · six sizes, explicit prompt, test, reload, unsubscribe, iOS and Telegram');
  } finally {
    await browser.close();
  }
}

for (const engine of [chromium, webkit]) await run(engine);
