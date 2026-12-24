// node scripts/cloud-choice.mjs. Only the local Vite origin is reachable.
// Two synthetic Telegram profiles, no real login, cloud writes or public traffic.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';
import { newProfile } from '../src/profile.js';
import { snapshotProgress } from '../src/cloud-progress.js';

const base = 'http://127.0.0.1:5751';
const api = 'http://127.0.0.1:8796/api/cloud';
const server = await createServer({
  cacheDir: 'qa/vite-cloud-choice',
  server: { host: '127.0.0.1', port: 5751, strictPort: true, hmr: false, open: false, watch: null },
});
const pick = 'Q'.repeat(48), token = 'D'.repeat(48);
const profiles = [
  { id: 'A'.repeat(16), source: 'web', name: 'Первый', laps: 23, updated: Date.now(), rev: 1 },
  { id: 'B'.repeat(16), source: 'mini', name: 'Второй', laps: 41, updated: Date.now(), rev: 1 },
];
const selected = profiles[1];
const guest = { name:'Гость', enrolled:true, country:'RU', avatar:3, model:0, credits:650, laps:7 };
const pilot = { ...newProfile(), name:selected.name, enrolled:true, country:'KZ', avatar:8, model:1,
  credits:4321, laps:selected.laps };
const sensitive = /eyJhbGci|Q{48}|D{48}/;
const sdk = `window.Telegram = { Login: { auth(opts, cb) {
  const part = s => btoa(JSON.stringify(s)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  const iat = Math.floor(Date.now()/1000);
  const claims = {iss:'https://oauth.telegram.org',aud:'1234',sub:'test',nonce:opts.nonce,iat,exp:iat+300};
  cb({id_token:[part({alg:'RS256',typ:'JWT',kid:'mock'}),part(claims),part('mock-signature')].join('.')});
} } };`;

async function exercise(engine, viewport, single = false) {
  const options = single ? [selected] : profiles;
  const browser = await engine.launch({ headless: true });
  const page = await browser.newPage({ viewport, locale:'ru-RU', isMobile:true,
    hasTouch:true, deviceScaleFactor:1, serviceWorkers:'block' });
  page.setDefaultTimeout(15000);
  const errors = [], nonces = new Set();
  let phase = 'start', challenge = 0, nonce, auth = 0, choices = 0, saves = 0;
  let rev = selected.rev, snapshot = snapshotProgress(pilot, { getItem: () => null });
  assert.ok(snapshot);
  const el = key => page.locator('#' + key);
  const check = async linked => {
    const current = await page.evaluate(() => ({
      local: JSON.parse(localStorage.getItem('baltym-drift-v1')),
      marker: localStorage.getItem('baltym-cloud-v1'),
      owner: localStorage.getItem('baltym-cup-profile-v1'),
      leaked: window.fixtureLeak || [location.href, document.body.innerText, JSON.stringify(localStorage),
        JSON.stringify(sessionStorage)].some(value => /eyJhbGci|Q{48}|D{48}/.test(value)),
    }));
    assert.equal(current.leaked, false);
    assert.equal(current.marker, linked ? selected.id : null);
    assert.equal(current.owner, linked ? selected.id : null);
    for (const key of ['name','laps','model','avatar','country','credits'])
      assert.equal(current.local[key], (linked ? pilot : guest)[key], key);
    assert.equal(current.local.settings.volume, 17);
    assert.equal(current.local.settings.sound, false);
    assert.equal(choices, Number(linked));
    if (!linked) assert.equal(saves, 0);
    assert.deepEqual(errors, []);
  };
  page.on('pageerror', () => errors.push('client error'));
  page.on('popup', () => errors.push('unexpected popup'));
  page.on('console', m => { if (sensitive.test(m.text())) errors.push('credentials logged'); });
  await page.context().routeWebSocket('**/*', ws => ws.close());
  await page.context().route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (sensitive.test(req.url() + JSON.stringify(req.headers()))) errors.push('credential in URL/header');
    if (req.method() === 'GET' && url.origin === base) return route.continue();
    if (req.method() === 'GET' && url.origin === 'https://oauth.telegram.org' && url.pathname === '/js/telegram-login.js')
      return route.fulfill({ contentType:'application/javascript', body:sdk });
    if (req.url() !== api || req.method() !== 'POST') return route.abort();
    const p = req.postDataJSON();
    const reply = (json, status = 200) =>
      route.fulfill({ json, status, headers:{ 'Access-Control-Allow-Origin':base } });
    const data = () => ({ id:selected.id, rev, snapshot, updated:Date.now(), telegram:true, miniLinked:true,
      wallet:{ balance:51, count:1, grants:[], pending:[] }, purchases:[] });
    if (p.action === 'options') return reply({ clientId:'1234' });
    if (p.action === 'challenge') {
      nonce = 'N'.repeat(28) + String(++challenge).padStart(4, '0');
      return reply({ clientId:'1234', nonce });
    }
    if (p.action === 'telegram') {
      auth++;
      let claims;
      try { claims = JSON.parse(Buffer.from(p.idToken.split('.')[1], 'base64url')); } catch {}
      if (p.allowChoice !== true || claims?.nonce !== nonce || p.nonce !== nonce ||
          nonces.has(nonce) || p.token || p.pick || auth > 2) {
        errors.push('invalid login attempt');
        return reply({ok:false}, 401);
      }
      nonces.add(nonce);
      return reply({ pick, profiles:options });
    }
    if (p.action === 'chooseTelegram') {
      choices++;
      if (phase !== 'choose second' || auth !== 2 || choices !== 1 || p.pick !== pick ||
          p.id !== selected.id || Object.keys(p).sort().join() !== 'action,id,pick') {
        errors.push('unexpected choice');
        return reply({ok:false}, 409);
      }
      return reply({ ...data(), token });
    }
    if (p.action === 'mileage') return reply({ done:false, metres:0 });
    if (p.action === 'friends' && p.token === token) return reply({ joined:false });
    if (p.action === 'load' && choices === 1 && p.token === token) return reply(data());
    if (p.action === 'save') {
      saves++;
      if (choices !== 1 || p.token !== token || p.rev !== rev || p.snapshot?.profile?.name !== selected.name ||
          p.snapshot.profile.laps !== selected.laps || p.snapshot.profile.settings || p.pick ||
          (p.id && p.id !== selected.id)) {
        errors.push('save without selected profile');
        return reply({ok:false}, 401);
      }
      snapshot = p.snapshot;
      rev++;
      return reply(data());
    }
    errors.push('unexpected cloud operation');
    return route.abort();
  });
  await page.addInitScript(({ base, guest }) => {
    if (window !== top || location.origin !== base) return;
    localStorage.setItem('baltym-drift-v1', JSON.stringify({ ...guest, settings:{ sound:false, volume:17 } }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({ policy:'off', key:'', tag:'', pending:[], local:{} }));
    // A revocable session belongs in IndexedDB. A pick ticket and login JWT do not.
    window.fixtureLeak = false;
    for (const [proto, names] of [[IDBObjectStore.prototype, ['put','add']], [Storage.prototype, ['setItem']]]) {
      for (const name of names) {
        const original = proto[name];
        proto[name] = function (...args) {
          if (/eyJhbGci|Q{48}/.test(JSON.stringify(args))) window.fixtureLeak = true;
          return original.apply(this, args);
        };
      }
    }
  }, { base, guest });
  async function login() {
    if (await el('cloudOpen').isVisible()) await el('cloudOpen').tap();
    await page.locator('#cloudTelegram:enabled').tap();
    for (const key of ['cloudPick0', 'cloudCancelPick']) await el(key).waitFor();
    if (single) assert.equal(await el('cloudPick0').innerText(),'Войти в привязанный профиль');
    else await el('cloudPick1').waitFor();
    const text = await el('cloudPanel').innerText();
    for (const p of options) assert.ok(text.includes(p.name) && text.includes(String(p.laps)));
    await check(false);
  }
  try {
    await page.goto(base + '/?lite=1#profile');
    await page.locator('#cloudOpen[data-state="guest"]').waitFor();
    phase = 'cancel';
    await login();
    await el('cloudCancelPick').tap();
    await el('cloudPick0').waitFor({ state:'hidden' });
    await page.waitForTimeout(1000); // exceeds the normal 800 ms save debounce
    assert.equal(auth, 1);
    await check(false);
    phase = 'retry';
    await login();
    assert.equal(auth, 2);
    phase = 'choose second';
    await el(single ? 'cloudPick0' : 'cloudPick1').tap();
    await page.locator('#cloudOpen[data-state="saved"]').waitFor();
    assert.equal(await el('cloudConfirm').count(), 0);
    assert.equal(await el('nickname').inputValue(), selected.name);
    assert.match(await el('cloudTitle').innerText(), /Telegram/);
    await el('cloudOpen').tap();
    await el('cloudStatus').waitFor();
    assert.equal(await page.locator('.cloudRef b').innerText(), selected.id);
    assert.ok((await el('cloudPanel').innerText()).includes('51'));
    await check(true);
    console.log(engine.name(), single ? 'linked garage' : 'second garage', 'cancel, retry and local settings OK');
  } catch (e) {
    // No browser trace, ticket or raw request in diagnostics.
    console.error(engine.name(), phase, e.name, { challenge, auth, choices, saves, errors });
    process.exitCode = 1;
  } finally { await browser.close(); }
}

try {
  await server.listen();
  await exercise(webkit, { width:390, height:844 });
  await exercise(chromium, { width:844, height:390 });
  await exercise(webkit, { width:844, height:390 }, true);
  await exercise(chromium, { width:390, height:844 }, true);
} finally { await server.close(); }
