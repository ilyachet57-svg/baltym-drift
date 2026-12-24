// node scripts/cloud-popup.mjs. Only GETs to our own Vite server are allowed.
// No browser popup, real identity, signature, SDK or cloud service is used.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const base = 'http://127.0.0.1:5692';
const api = 'http://127.0.0.1:8796/api/cloud';
const origin = 'https://oauth.telegram.org';
const server = await createServer({
  cacheDir: 'qa/vite-cloud-popup',
  server: { host: '127.0.0.1', port: 5692, strictPort: true, hmr: false, open: false, watch: null },
});
const pilot = { name:'Лавина', enrolled:true, country:'RU', avatar:3, model:1, credits:4321, laps:37 };
const id = 'B'.repeat(16), session = 'D'.repeat(48);
const sensitive = /eyJhbGci|Q{28}|D{48}/;
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
function fixture(nonce) {
  const iat = Math.floor(Date.now() / 1000);
  return [encode({ alg:'RS256', typ:'JWT', kid:'mock' }),
    encode({ iss:origin, aud:'1234', sub:'test', nonce, iat, exp:iat + 300 }),
    Buffer.from('fake-signature-for-local-test-only').toString('base64url')].join('.');
}

const sdk = `window.Telegram = { Login: { auth(opts, cb) {
  const s = window.testPopup;
  s.called++;
  s.popup = window.open('https://oauth.telegram.org/auth?response_type=post_message&client_id=' +
    opts.client_id + '&nonce=' + opts.nonce, 'telegram_oidc_login', 'width=500,height=600');
  if (s.scenario === 'hidden') s.hide(true);
  setTimeout(() => {
    s.closedAt = performance.now();
    cb({error:'popup_closed'});
  }, 200);
} } };`;

async function exercise(browser, scenario) {
  const page = await browser.newPage({
    locale:'ru-RU', isMobile:true, hasTouch:true, deviceScaleFactor:1,
    viewport:{ width:844, height:390 }, serviceWorkers:'block',
  });
  const errors = [];
  let phase = 'start', nonce, expected, challenge = 0, auth = 0, rev = 0, snapshot = null;
  page.setDefaultTimeout(15000);
  page.on('pageerror', () => errors.push('client error'));
  page.on('popup', () => errors.push('real popup attempted'));
  page.on('console', m => { if (sensitive.test(m.text())) errors.push('credential logged'); });
  await page.context().routeWebSocket('**/*', ws => ws.close());
  await page.context().route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (sensitive.test(req.url() + JSON.stringify(req.headers()))) errors.push('credential in URL/header');
    if (req.method() === 'GET' && url.origin === base) return route.continue();
    if (req.method() === 'GET' && url.origin === origin && url.pathname === '/js/telegram-login.js')
      return route.fulfill({ contentType:'application/javascript', body:sdk });
    if (req.url() !== api || req.method() !== 'POST') return route.abort();
    const p = req.postDataJSON();
    const reply = (json, status = 200) =>
      route.fulfill({ json, status, headers:{ 'Access-Control-Allow-Origin':base } });
    const data = () => ({ id, rev, snapshot, updated:Date.now(), telegram:true, miniLinked:true,
      wallet:{ balance:0, count:0, grants:[], pending:[] }, purchases:[] });
    if (p.action === 'options') return reply({ clientId:'1234' });
    if (p.action === 'challenge') {
      nonce = 'Q'.repeat(28) + String(++challenge).padStart(4, '0');
      return reply({ clientId:'1234', nonce });
    }
    if (p.action === 'telegram') {
      auth++;
      if (auth !== 1 || !expected || p.nonce !== nonce || p.idToken !== expected ||
          p.allowChoice !== true || Object.keys(p).sort().join() !== 'action,allowChoice,idToken,nonce') {
        errors.push('untrusted or duplicate result');
        return reply({ok:false}, 401);
      }
      return reply({ ...data(), token:session });
    }
    if (p.action === 'mileage') return reply({done:false, metres:0});
    if (p.action === 'friends' && p.token === session) return reply({ joined:false });
    if (p.action === 'load' && p.token === session) return reply(data());
    if (p.action === 'save' && p.token === session && p.rev === rev) {
      snapshot = p.snapshot;
      rev++;
      return reply(data());
    }
    errors.push('unexpected cloud operation');
    return route.abort();
  });
  await page.addInitScript(({ base, pilot, scenario, origin }) => {
    if (window !== top || location.origin !== base) return;
    localStorage.setItem('baltym-drift-v1', JSON.stringify({ ...pilot, settings:{ sound:false, volume:17 } }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({ policy:'off', key:'', tag:'', pending:[], local:{} }));
    const proxy = () => {
      const frame = document.createElement('iframe');
      frame.hidden = true;
      document.body.append(frame);
      return frame.contentWindow;
    };
    const s = window.testPopup = { scenario, called:0, opened:0, closedAt:0 };
    s.stub = window.open = () => {
      s.opened++;
      return scenario === 'blocked' ? null : proxy();
    };
    let hidden = false;
    Object.defineProperty(document, 'hidden', { configurable:true, get:() => hidden });
    Object.defineProperty(document, 'visibilityState', { configurable:true, get:() => hidden ? 'hidden' : 'visible' });
    s.hide = state => {
      hidden = state;
      document.dispatchEvent(new Event('visibilitychange'));
    };
    // SDK v6 posts a compact token in result, not a parsed identity.
    s.emit = (result, mode) => window.dispatchEvent(new MessageEvent('message', {
      source:mode === 'other-window' ? proxy() : s.popup,
      origin:mode === 'other-origin' ? origin + '.invalid' : origin,
      data:JSON.stringify({ event:'auth_result', result }),
    }));
  }, { base, pilot, scenario, origin });

  const checkProfile = async saved => {
    const state = await page.evaluate(() => ({
      profile:JSON.parse(localStorage.getItem('baltym-drift-v1')),
      linked:localStorage.getItem('baltym-cloud-v1'),
      exposed:[location.href, document.body.innerText, JSON.stringify(localStorage), JSON.stringify(sessionStorage)],
      restored:window.open === window.testPopup.stub,
      attempts:[window.testPopup.called, window.testPopup.opened],
    }));
    assert.ok(!state.exposed.some(s => sensitive.test(s)));
    assert.equal(state.restored, true);
    assert.deepEqual(state.attempts, [1, 1]);
    assert.ok(state.linked === (saved ? id : null));
    assert.equal(state.profile.settings.volume, 17);
    for (const [field, value] of Object.entries(pilot)) {
      assert.equal(state.profile[field], value, field);
      if (saved) assert.equal(snapshot.profile[field], value, 'saved ' + field);
    }
    assert.equal(auth, Number(saved));
    assert.equal(rev, Number(saved));
    assert.deepEqual(errors, []);
  };
  try {
    await page.goto(base + '/?lite=1#profile');
    await page.locator('#cloudOpen[data-state="guest"]').tap();
    const button = page.locator('#cloudTelegram:enabled');
    await button.waitFor();
    assert.equal(challenge, 1);
    const valid = fixture(nonce);
    phase = 'popup_closed';
    await button.tap();
    await page.waitForFunction(() => window.testPopup.closedAt > 0);
    if (scenario === 'blocked' || scenario === 'missing') {
      phase = scenario === 'blocked' ? 'TG-POPUP' : 'TG-RETURN';
      await page.locator('#cloudError').filter({ hasText:phase }).waitFor();
      const elapsed = await page.evaluate(() => performance.now() - window.testPopup.closedAt);
      assert.ok(scenario === 'blocked' ? elapsed < 3500 : elapsed >= 4500 && elapsed < 10000);
      await button.waitFor();
      await checkProfile(false);
    } else {
      if (scenario === 'hidden') {
        phase = 'background grace';
        await page.waitForTimeout(7100);
        assert.equal(await page.locator('#cloudError').isVisible(), false);
        assert.equal(challenge, 1);
      } else {
        phase = 'reject other origin, other window and stale nonce';
        await page.evaluate(({ valid, stale }) => {
          const s = window.testPopup;
          s.emit(valid, 'other-origin');
          s.emit(valid, 'other-window');
          s.emit(stale);
        }, { valid, stale:fixture('X'.repeat(32)) });
        await page.waitForTimeout(350);
        assert.equal(challenge, 1);
        assert.equal(await page.locator('#cloudError').isVisible(), false);
      }
      await checkProfile(false);
      phase = 'late reply and duplicate';
      expected = valid;
      await page.evaluate(async ({ valid, hidden }) => {
        const s = window.testPopup;
        if (hidden) {
          s.hide(false);
          await new Promise(r => setTimeout(r, 200));
        }
        s.emit(valid);
        s.emit(valid);
      }, { valid, hidden:scenario === 'hidden' });
      await page.locator('#cloudOpen[data-state="saved"]').waitFor();
      await page.evaluate(valid => window.testPopup.emit(valid), valid);
      await page.waitForTimeout(250);
      assert.equal(challenge, 1);
      await checkProfile(true);
    }
    console.log(browser.browserType().name(), scenario, 'OK');
  } catch (e) {
    // Omit raw assertion details, trace and browser data from diagnostics.
    console.error(browser.browserType().name(), scenario, phase, e.name, { challenge, auth, rev, errors });
    process.exitCode = 1;
  } finally { await page.context().close(); }
}

try {
  await server.listen();
  for (const engine of [webkit, chromium]) {
    const browser = await engine.launch({ headless:true });
    try {
      for (const scenario of ['delayed', 'blocked', 'missing', 'hidden']) await exercise(browser, scenario);
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
