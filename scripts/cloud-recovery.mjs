// Run from the game root: node scripts/cloud-recovery.mjs
// Only the Vite origin reaches the network. All sessions and pilots are disposable.
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const server = await createServer({
  server: { host: '127.0.0.1', port: 5793, strictPort: false, open: false, hmr: false, watch: null },
  cacheDir: join(tmpdir(), 'baltym-cloud-recovery-vite'),
});
const api = 'http://127.0.0.1:8796/api/cloud';
const pilot = { name: 'Снежок', enrolled: true, country: 'RU', avatar: 1, laps: 17, credits: 2370, model: 1 };
const id = 'T'.repeat(16), token = 'D'.repeat(48), code = 'A'.repeat(26);

async function exercise(browser, scenario) {
  const base = new URL(server.resolvedUrls.local[0]).origin;
  const page = await browser.newPage({
    locale: 'ru-RU', isMobile: true, hasTouch: true, serviceWorkers: 'block',
    viewport: { width: 844, height: 390 },
  });
  page.setDefaultTimeout(13000);
  const errors = [], actions = [];
  let rev = 0, snapshot = null, telegram = false, nonce, sdkCalls = 0;
  let rejectSDK = scenario === 'sdk-create';
  let challengeStatus = scenario === 'challenge503' ? 503 : scenario === 'challenge429' ? 429 : 200;
  const count = action => actions.filter(a => a === action).length;
  const tap = selector => page.locator(selector).tap();
  const visible = selector => page.locator(selector).waitFor({ state: 'visible' });
  const online = () => page.evaluate(() => window.dispatchEvent(new Event('online')));
  const assertPilot = profile => {
    for (const [key, value] of Object.entries(pilot)) assert.equal(profile[key], value, key);
  };
  async function checkLocal(saved = false) {
    const data = await page.evaluate(() => ({
      profile: JSON.parse(localStorage.getItem('baltym-drift-v1')),
      marker: localStorage.getItem('baltym-cloud-v1'),
    }));
    assertPilot(data.profile);
    assert.equal(data.profile.settings.sound, false);
    assert.equal(data.marker, saved ? id : null);
    if (saved) {
      assertPilot(snapshot.profile);
      assert.equal(snapshot.profile.settings, undefined);
      assert.equal(rev, 1);
    } else assert.equal(rev, 0);
  }
  page.on('pageerror', err => errors.push(err.message));
  await page.context().routeWebSocket(/.*/, socket => socket.close());
  await page.context().route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin === base) return route.continue();
    if (url.origin === 'https://oauth.telegram.org' && url.pathname === '/js/telegram-login.js') {
      sdkCalls++;
      if (rejectSDK) return route.abort();
      return route.fulfill({ contentType: 'text/javascript', body:
        "window.Telegram={Login:{auth:(opts,cb)=>cb({id_token:'synthetic'})}}" });
    }
    if (req.url() !== api || req.method() !== 'POST') return route.abort();
    const body = req.postDataJSON();
    const { action } = body;
    actions.push(action);
    const reply = (json, status = 200) =>
      route.fulfill({ json, status, headers: { 'Access-Control-Allow-Origin': base } });
    const data = () => ({ id, rev, snapshot, telegram, updated: Date.now(), purchases: [] });
    switch (action) {
      case 'options':
        if (scenario === 'options' && count('options') <= 2) return route.abort();
        return reply({ clientId: '1234' });
      case 'challenge':
        if (challengeStatus !== 200) return reply({}, challengeStatus);
        nonce = 'N'.repeat(31) + count('challenge');
        return reply({ clientId: '1234', nonce });
      case 'telegram':
        if (body.idToken !== 'synthetic' || !nonce || body.nonce !== nonce) errors.push('invalid login');
        telegram = true;
        return reply({ ...data(), token });
      case 'create':
        if (count('create') === 1) return reply({}, 503);
        return reply({ ...data(), token, code });
      case 'save':
        if (body.token !== token || body.rev !== rev) errors.push('invalid save');
        snapshot = body.snapshot;
        rev++;
        return reply(data());
      case 'load': return reply(data());
      case 'friends': return reply({ joined: false });
      case 'mileage': return reply({ done: false, metres: 0 });
      default: errors.push('unexpected action ' + action); return route.abort();
    }
  });
  await page.addInitScript(({ base, pilot }) => {
    if (location.origin !== base || localStorage.getItem('baltym-drift-v1')) return;
    localStorage.setItem('baltym-drift-v1', JSON.stringify({ ...pilot, settings: { sound: false } }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} }));
  }, { base, pilot });
  try {
    await page.goto(base + '/?lite=1#profile', { waitUntil: 'domcontentloaded' });
    await visible('#cloudOpen[data-state="guest"]');
    await page.waitForFunction(() => window.baltym?.world?.lite);
    await tap('#cloudOpen');
    await visible('#cloudTelegramSlot [role="status"]');
    const message = (await page.locator('#cloudTelegramSlot').innerText()).trim();
    assert.doesNotMatch(message, /Safari|Chrome/i);
    await visible('#cloudCreate:enabled');
    await visible('#cloudEnter:enabled');
    await checkLocal();
    if (scenario === 'options') {
      assert.equal(count('options'), 2);
      assert.equal(count('challenge'), 0);
      assert.match(message, /облак|связ|сет/i);
      await tap('#cloudRetry');
      await tap('#cloudTelegram:enabled');
      await visible('#cloudOpen[data-state="saved"]');
      assert.equal(count('options'), 3);
      assert.equal(count('telegram'), 1);
      assert.equal(count('create'), 0);
      await checkLocal(true);
    } else if (scenario === 'sdk-create') {
      assert.match(message, /Telegram/i);
      assert.ok(sdkCalls > 0);
      await tap('#cloudCreate');
      await visible('#cloudError');
      assert.match(await page.locator('#cloudError').innerText(), /облак|связ|сервер/i);
      assert.equal(count('create'), 1);
      await checkLocal();
      rejectSDK = false;
      await online();
      await visible('#cloudTelegram:enabled');
      assert.equal(count('telegram'), 0);
      assert.equal(count('create'), 1, 'reconnection must not create another account');
      await checkLocal();
      await tap('#cloudCreate');
      assert.equal((await page.locator('#cloudKey').inputValue()).replaceAll('-', ''), code);
      assert.equal(count('create'), 2);
      await checkLocal();
      await tap('#cloudDone');
      await visible('#cloudOpen[data-state="saved"]');
      await checkLocal(true);
    } else if (challengeStatus === 429) {
      assert.match(message, /попыток.*минут/i);
      assert.equal(await page.locator('#cloudRetry').count(), 0);
      await online();
      await page.waitForTimeout(700); // longer than the 450 ms network retry delay
      assert.equal(sdkCalls, 0);
      assert.deepEqual(actions.filter(a => a !== 'mileage'), ['options', 'challenge']);
      await checkLocal();
    } else {
      assert.equal(sdkCalls, 0);
      assert.equal(count('challenge'), 2);
      assert.match(message, /503/);
      challengeStatus = 200;
      await tap('#cloudRetry');
      await visible('#cloudTelegram:enabled');
      assert.equal(count('telegram'), 0);
      assert.equal(count('create'), 0);
      await checkLocal();
    }
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), scenario, 'OK', actions.join(' '));
  } catch (error) {
    console.error(browser.browserType().name(), scenario, actions, errors,
      await page.locator('#cloudTelegramSlot, #cloudError').allTextContents());
    throw error;
  } finally {
    await page.context().close();
  }
}

try {
  await server.listen();
  for (const engine of [webkit, chromium]) {
    const browser = await engine.launch();
    try {
      for (const scenario of ['options', 'challenge503', 'challenge429', 'sdk-create']) {
        await exercise(browser, scenario);
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
