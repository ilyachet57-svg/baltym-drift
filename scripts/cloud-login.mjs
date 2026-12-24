// Exercise the SDK boundary without a real Telegram account, bot, popup or
// network traffic. Signature verification has separate tests in the Worker.
import assert from 'node:assert/strict';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const wk = process.argv.includes('--webkit');
const base = 'http://127.0.0.1:4318';
const api = 'http://127.0.0.1:8796/api/cloud';
const server = await createServer({
  server: { host: '127.0.0.1', port: 4318, strictPort: true, open: false, hmr: false },
});
let browser;
try {
  await server.listen();
  browser = await (wk ? webkit : chromium).launch({headless:true});
  const page = await browser.newPage({
    locale:'ru-RU', isMobile:true, hasTouch:true, deviceScaleFactor:1,
    viewport:{width:640,height:320}, serviceWorkers:'block',
  });
  const errors = [], actions = [], sdk = [];
  let snapshot = null;
  let rev = 0;
  let challenge = 0;
  let submitted = 0;
  page.setDefaultTimeout(18000);
  page.on('pageerror', e => errors.push(e.name));
  await page.context().route('**/*', route => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.origin === base) return route.continue();
    if (u.origin === 'https://oauth.telegram.org' && u.pathname === '/js/telegram-login.js') {
      sdk.push(true);
      return route.fulfill({ contentType:'text/javascript', body:
        "window.Telegram={Login:{auth:(opts,cb)=>{(window.attempts??=[]).push(opts);cb(window.attempts.length===1 ? {error:'declined'} : {id_token:'test-response',user:{name:'untrusted'}})}}}" });
    }
    if (req.url() !== api) return route.abort();
    const p = req.postDataJSON();
    actions.push(p.action);
    const ok = json => route.fulfill({ status:200, headers:{'Access-Control-Allow-Origin':base},json });
    const data = () => ({ id:'B'.repeat(16), rev, updated:Date.now(), telegram:true, purchases:[], snapshot });
    if (p.action === 'options') return ok({clientId:'1234'});
    if (p.action === 'challenge') return ok({clientId:'1234', nonce:'Q'.repeat(31) + (++challenge)});
    if (p.action === 'telegram') {
      submitted++;
      assert.equal(p.idToken,'test-response');
      assert.equal(p.nonce,'Q'.repeat(31)+challenge);
      assert.equal(p.user,undefined);
      return ok({...data(),token:'C'.repeat(48)});
    }
    if (p.action === 'save') {
      assert.equal(p.rev,rev++);
      snapshot = p.snapshot;
      return ok(data());
    }
    if (p.action === 'logout') return ok({ok:true});
    if (p.action === 'load') return ok(data());
    return route.abort();
  });
  await page.goto(base + '/?lite=1#profile');
  const el = (id) => page.locator('#' + id);
  await page.locator('#cloudOpen[data-state="guest"]').waitFor();
  assert.equal(sdk.length,0);
  assert.deepEqual(actions,['options']);
  await el('nickname').fill('Лёд');
  await el('pilotCountry').selectOption('RU');
  await el('pilotPublish').selectOption('off');
  await el('cloudOpen').tap();
  await el('cloudTelegram').tap();
  await el('cloudError').waitFor();
  assert.equal(submitted,0);
  await el('cloudTelegram').tap();
  await el('nickname').waitFor();
  assert.equal(await el('nickname').inputValue(),'Лёд');
  assert.equal(submitted,1);
  const auth = await page.evaluate(() => window.attempts);
  assert.equal(auth.length,2);
  assert.notEqual(auth[0].nonce,auth[1].nonce);
  assert.deepEqual(auth[1].scope,['profile']);
  assert.equal(auth[1].client_id,1234);
  const request = page.waitForRequest(r => r.url() === api && r.postDataJSON().action === 'save');
  await page.locator('#pilotForm [type=submit]').tap();
  await (await request).response();
  assert.equal(snapshot.profile.name,'Лёд');
  await page.locator('.home .profile').tap();
  await el('cloudOpen').tap();
  await el('cloudLeave').tap();
  await el('cloudDisconnect').tap();
  await el('nickname').waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem('baltym-cloud-v1')),null);
  assert.equal(await el('nickname').inputValue(),'Лёд');
  assert.deepEqual(errors,[]);
  console.log(wk ? 'WebKit' : 'Chromium','simulated Telegram login, cancellation, retry, save and sign out OK');
} finally {
  await browser?.close();
  await server.close();
}
