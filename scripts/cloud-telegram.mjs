// Run with node scripts/cloud-telegram.mjs. Only GETs to our own Vite server
// reach the network. All Telegram and cloud responses below are fixtures.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const base = 'http://127.0.0.1:5691';
const endpoint = 'http://127.0.0.1:8796/api/cloud';
const server = await createServer({
  cacheDir: 'qa/vite-cloud-telegram',
  server: { host: '127.0.0.1', port: 5691, strictPort: true, hmr: false, open: false, watch: null },
});
const faults = [
  [401, 'telegram_rejected', 'TG-VERIFY'],
  [503, 'telegram_keys', 'TG-KEYS'],
  [401, 'telegram_challenge', 'TG-RENEW'],
];
const previous = { name: 'Лёд', avatar: 3, country: 'RU', enrolled: true, model: 1, laps: 29, credits: 3570 };
const id = 'B'.repeat(16), token = 'D'.repeat(48);
const sensitive = /fixture-token-|Q{28}|D{48}/;
const sdk = `window.tgAttempts = [];
window.Telegram = { Login: { auth(opts, cb) {
  window.tgAttempts.push(opts);
  cb({ id_token: 'fixture-token-' + window.tgAttempts.length, user: {name: 'Непроверенный'} });
} } };`;

async function exercise(engine) {
  const browser = await engine.launch({ headless: true });
  const page = await browser.newPage({
    locale: 'ru-RU', isMobile: true, hasTouch: true, deviceScaleFactor: 1,
    viewport: { width: 844, height: 390 }, serviceWorkers: 'block',
  });
  page.setDefaultTimeout(15000);
  const violations = [], submitted = new Set();
  let rev = 0, snapshot = null, phase = 'start', challenge = 0, nonce, auth = 0, loaded = 0;
  const button = page.locator('#cloudTelegram:enabled');
  const nextChallenge = () => page.waitForResponse(response => response.url() === endpoint &&
    response.request().postDataJSON().action === 'challenge');
  const checkProfile = async saved => {
    const current = await page.evaluate(() => ({
      p: JSON.parse(localStorage.getItem('baltym-drift-v1')),
      linked: localStorage.getItem('baltym-cloud-v1'),
      exposed: [location.href, document.body.innerText, JSON.stringify(localStorage), JSON.stringify(sessionStorage)],
    }));
    assert.ok(!current.exposed.some(s => sensitive.test(s)));
    assert.ok(current.linked === (saved ? id : null));
    assert.equal(current.p.settings.volume, 17);
    for (const [key, value] of Object.entries(previous)) {
      assert.equal(current.p[key], value, key);
      if (saved) assert.equal(snapshot.profile[key], value, 'cloud ' + key);
    }
    assert.equal(rev, saved ? 1 : 0);
    if (saved) assert.equal(snapshot.profile.settings, undefined);
    assert.deepEqual(violations, []);
  };
  page.on('pageerror', () => violations.push('page error'));
  page.on('popup', () => violations.push('unexpected popup'));
  page.on('console', m => { if (sensitive.test(m.text())) violations.push('credentials logged'); });
  await page.context().routeWebSocket('**/*', ws => ws.close());
  await page.context().route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (sensitive.test(req.url() + JSON.stringify(req.headers()))) violations.push('credential in URL/header');
    if (url.origin === base && req.method() === 'GET') return route.continue();
    if (url.origin === 'https://oauth.telegram.org' && url.pathname === '/js/telegram-login.js' && req.method() === 'GET') {
      loaded++;
      return route.fulfill({ contentType: 'application/javascript', body: sdk });
    }
    if (req.url() !== endpoint || req.method() !== 'POST') return route.abort();
    const p = req.postDataJSON();
    const reply = (json, status = 200, headers = {}) =>
      route.fulfill({ json, status, headers: { 'Access-Control-Allow-Origin': base, ...headers } });
    const data = () => ({ id, rev, snapshot, updated: Date.now(), telegram: true, miniLinked: true,
      wallet: { balance: 0, count: 0, grants: [], pending: [] }, purchases: [] });
    if (p.action === 'options') return reply({ clientId: '1234' });
    if (p.action === 'challenge') {
      nonce = 'Q'.repeat(28) + String(++challenge).padStart(4, '0');
      return reply({ clientId: '1234', nonce });
    }
    if (p.action === 'telegram') {
      const fault = faults[auth++];
      if (p.allowChoice !== true || Object.keys(p).sort().join() !== 'action,allowChoice,idToken,nonce' || p.idToken !== 'fixture-token-' + auth ||
          p.nonce !== nonce || submitted.has(p.nonce)) violations.push('stale or unexpected login request');
      submitted.add(p.nonce);
      return fault ? reply({ ok: false }, fault[0], {
        'X-Baltym-Login': fault[1],
        'Access-Control-Expose-Headers': 'X-Baltym-Login',
      }) : reply({ ...data(), token });
    }
    if (p.action === 'mileage') return reply({ done: false, metres: 0 });
    if (p.action === 'friends' && p.token === token) return reply({ joined: false });
    if (p.action === 'load' && p.token === token) return reply(data());
    if (p.action === 'save' && p.token === token && p.rev === rev) {
      snapshot = p.snapshot;
      rev++;
      return reply(data());
    }
    violations.push('unexpected request');
    return route.abort();
  });
  await page.addInitScript(({ base, pilot }) => {
    if (window !== top || location.origin !== base) return;
    localStorage.setItem('baltym-drift-v1', JSON.stringify({ ...pilot, settings: { volume: 17, sound: false } }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} }));
  }, { base, pilot: previous });
  try {
    await page.goto(base + '/?lite=1#profile');
    await page.locator('#cloudOpen[data-state="guest"]').tap();
    await button.waitFor();
    assert.equal(challenge, 1);
    const stale = nonce;
    phase = 'resume after six hidden minutes';
    // Jump wall time while the page is frozen. No timer callbacks can run
    // between the two events, just like a suspended mobile webview.
    const [renewed] = await Promise.all([nextChallenge(), page.evaluate(() => {
      let hidden = true;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => hidden ? 'hidden' : 'visible' });
      document.dispatchEvent(new Event('visibilitychange'));
      const now = Date.now.bind(Date);
      Date.now = () => now() + 360000;
      hidden = false;
      document.dispatchEvent(new Event('visibilitychange'));
    })]);
    await renewed.finished();
    await button.waitFor();
    assert.equal(auth, 0);
    assert.ok(nonce !== stale);
    await checkProfile(false);

    for (const [index, [, , diagnostic]] of faults.entries()) {
      phase = diagnostic;
      const used = nonce;
      const [next] = await Promise.all([nextChallenge(), button.tap()]);
      await next.finished();
      await page.locator('#cloudError').filter({ hasText: diagnostic }).waitFor();
      await button.waitFor();
      assert.equal(auth, index + 1);
      assert.ok(submitted.has(used) && nonce !== used && !submitted.has(nonce));
      await checkProfile(false);
    }
    phase = 'successful retry and automatic save';
    await button.tap();
    await page.locator('#cloudOpen[data-state="saved"]').waitFor();
    assert.equal(loaded, 1);
    assert.equal(auth, faults.length + 1);
    const attempts = await page.evaluate(() => window.tgAttempts);
    assert.equal(attempts.length, auth);
    assert.ok(!submitted.has(stale) && submitted.size === auth);
    assert.ok(attempts.every(({ client_id, scope, nonce }, i) => client_id === 1234 &&
      JSON.stringify(scope) === '["profile"]' && nonce === [...submitted][i]));
    await checkProfile(true);
    console.log(engine.name(), 'resume, TG-VERIFY, TG-KEYS, TG-RENEW, fresh retries and garage saved OK');
  } catch (e) {
    // No browser trace, login parameters or raw cloud response in test logs.
    console.error(engine.name(), phase, e.name, { challenge, auth, loaded, rev, violations });
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

try {
  await server.listen();
  for (const engine of [webkit, chromium]) await exercise(engine);
} finally {
  await server.close();
}
