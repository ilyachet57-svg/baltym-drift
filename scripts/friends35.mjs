// Run with node scripts/friends35.mjs. Disposable browser storage, no public API,
// no PeerJS, no WebGL. The real lobby talks over RadioRoom to a memory mailbox.
import { createServer } from 'vite';
import { webkit } from '@playwright/test';
import assert from 'node:assert/strict';

const server = await createServer({
  server: { host: '127.0.0.1', port: 5973, strictPort: true, hmr: false, watch: null, open: false },
  cacheDir: 'qa/vite-friends35',
});
const pilot = (name, tag, digit) => ({
  name, tag, id: digit.repeat(16), token: digit.repeat(48), visible: true, joined: false,
  rev: 0, snapshot: null, calls: [],
});
const a = pilot('ПервыйНаЛьду', 'ABCDE12345', '1');
const b = pilot('СеверныйВетер', '98765ZYXWV', '2');
const errors = [], layout = [], admissions = [];
let requested = false, accepted = false, invitation = '', code = '', inbox = null, reply = null;
const guest = 'via-' + 'b'.repeat(24), session = 'a'.repeat(24);
function cloud(me, body) {
  const { action, op, token, to, room } = body;
  if (token !== me.token) return 401;
  if (action === 'save' || action === 'load') {
    if (action === 'save') {
      me.snapshot = body.snapshot;
      me.rev++;
    }
    return { id: me.id, snapshot: me.snapshot, rev: me.rev, updated: Date.now() };
  }
  if (action !== 'friends') return 404;
  const other = me === a ? b : a;
  me.calls.push(op);
  if (op === 'list') me.joined = true;
  if (!me.joined) return op === 'pulse' ? { joined: false } : 409;
  if (op === 'hide' || op === 'show') me.visible = op === 'show';
  if (to && (to !== other.tag || !other.joined)) return 404;
  if (op === 'ask') {
    if (requested) return 409;
    requested = true;
  } else if (op === 'accept') {
    if (!requested || accepted || me !== b) return 409;
    accepted = true;
  } else if (op === 'invite') {
    if (!accepted || me !== a || room !== 'r' + code) return 409;
    invitation = room;
  } else if (op === 'dismiss' && invitation === room && me === b) invitation = '';
  else if (op === 'remove') {
    requested = accepted = false;
    invitation = '';
  }
  const state = accepted ? 'friend' : me === b ? 'in' : 'out';
  const invite = me === b ? invitation : '';
  const row = {
    name: other.name, tag: other.tag, avatar: 2, state,
    online: +(accepted && other.visible), room: invite || null,
  };
  return {
    visible: me.visible, joined: true, tag: me.tag,
    rows: requested && (op !== 'pulse' || state === 'in' || invite) ? [row] : [],
  };
}
function radio(body) {
  const { op, frames } = body;
  if (op === 'open') {
    code = body.code;
    return { session };
  }
  if (body.code !== code) return 404;
  if (op === 'host') {
    reply = frames?.[guest] || null;
    return { peers: inbox ? [[guest, inbox]] : [] };
  }
  if (op === 'join' || op === 'guest') {
    if (op === 'join') admissions.push(body.code);
    inbox = frames;
    return { session, guest, arena: false, frame: reply };
  }
  if (op === 'leave') inbox = null;
  return {};
}
let base;
async function tab(browser, me, linked = true) {
  const ctx = await browser.newContext({
    hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 },
    serviceWorkers: 'block', locale: 'ru-RU',
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(14000);
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message) });
  await ctx.routeWebSocket(/.*/, s => s.close());
  await ctx.route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (url.href === base + 'seed35') return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
    if (url.href.startsWith(base)) return route.continue();
    if (url.origin !== 'http://127.0.0.1:8796') return route.abort();
    const headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
    const body = req.postData() && JSON.parse(req.postData());
    let data;
    if (url.pathname === '/api/cloud') data = cloud(me, body);
    else if (url.pathname === '/api/radio') data = req.method() === 'GET'
      ? { rooms: [], online: 2, available: 0 } : radio(body);
    else return route.abort();
    return typeof data === 'number' ? route.fulfill({ status: data, json: {}, headers }) : route.fulfill({ json: data, headers });
  });
  await page.addInitScript(() => { window.RTCPeerConnection = undefined; });
  await page.goto(base + 'seed35');
  await page.evaluate(async ({ name, id, token, linked }) => {
    localStorage.setItem('baltym-drift-v1', JSON.stringify({ enrolled: true, country: 'RU', name, settings: { sound: false } }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} }));
    if (!linked) return;
    localStorage.setItem('baltym-cloud-v1', id);
    const db = await new Promise((ok, fail) => {
      const req = indexedDB.open('baltym-device', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('session');
      req.onerror = () => fail(req.error);
      req.onsuccess = () => ok(req.result);
    });
    await new Promise((ok, fail) => {
      const tx = db.transaction('session', 'readwrite');
      tx.objectStore('session').put({ id, token, base: null, rev: 0 }, id);
      tx.oncomplete = ok;
      tx.onerror = () => fail(tx.error);
    });
    db.close();
  }, { ...me, linked });
  const boot = linked ? page.waitForResponse(r => r.url().endsWith('/api/cloud') && r.request().postData()?.includes('"load"')) : null;
  await page.goto(base + '?lite=1', { waitUntil: 'domcontentloaded' });
  await boot;
  await page.waitForFunction(() => window.baltym?.world.lite);
  return page;
}
const tap = (p, key) => p.locator('[data-action="' + key + '"]:visible').first().tap();
const act = (p, key) => p.locator('[data-social="' + key + '"]:visible').first().tap();
const text = (p, wanted) => p.locator('.paddock').getByText(wanted, { exact: true }).first().waitFor();
const check = (me, op, n = 1) => assert.equal(me.calls.filter(x => x === op).length, n, me.name + ':' + op);
const touch = async (p, me) => {
  await tap(p, 'friends');
  await text(p, me.tag.slice(0, 5) + ' ' + me.tag.slice(5));
};
async function scan(page, label) {
  for (const [width, height] of [[320,568], [390,844], [568,320], [667,375], [844,390]]) {
    await page.setViewportSize({width, height});
    await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
    const issues = await page.evaluate(() => {
      const modal = document.querySelector('.paddock[open]');
      const box = modal || document.querySelector('.window');
      const failures = [];
      const rect = box.getBoundingClientRect();
      if (rect.left < -1 || rect.right > innerWidth + 1 || box.scrollWidth > box.clientWidth + 1)
        failures.push(['overflow', rect.left, rect.right, box.scrollWidth, box.clientWidth]);
      const nodes = [...box.querySelectorAll('button, input, header h2')].filter(el => el.offsetWidth);
      const short = el => el.dataset.social || el.dataset.action || el.tagName;
      for (let i=0; i<nodes.length; i++) {
        const node=nodes[i], r=node.getBoundingClientRect();
        // The decorative -8° skew extends half a button height times tan(8°)
        // outside the text box on either side. Labels stay untransformed.
        const skew = node.classList.contains('skew') ? Math.ceil(r.height * .071) : 0;
        if (node.tagName==='BUTTON' && node.scrollWidth>node.clientWidth+skew+1)
          failures.push(['cropped',short(node),node.scrollWidth,node.clientWidth]);
        if (node.tagName==='BUTTON' && node.scrollHeight>node.clientHeight+1)
          failures.push(['cropped-y',short(node),node.scrollHeight,node.clientHeight]);
        if (r.left < rect.left-1 || r.right > rect.right+1 || r.left < -1 || r.right > innerWidth+1)
          failures.push([short(node), Math.round(r.left), Math.round(r.right)]);
        for (const other of nodes.slice(i+1)) {
          const s=other.getBoundingClientRect();
          if (r.left<s.right-1 && s.left<r.right-1 && r.top<s.bottom-1 && s.top<r.bottom-1)
            failures.push(['overlap',short(node), short(other)]);
        }
      }
      return failures;
    });
    if (issues.length) {
      layout.push({label, width, issues});
      console.log(JSON.stringify({label, width, issues}));
    }
  }
}
try {
  await server.listen();
  base = server.resolvedUrls.local[0];
  const browser = await webkit.launch({headless:true});
  try {
    const no = await tab(browser, a, false);
    await tap(no, 'online');
    await tap(no, 'friends');
    await text(no, 'Открыть профиль');
    await act(no, 'login');
    await no.locator('#nickname').waitFor();
    assert.equal(a.calls.length, 0);
    await no.context().close();
    console.log('Guest sees cloud sign-in. No friend action sent.');
    const A = await tab(browser, a), B = await tab(browser, b);
    for (const [p, user] of [[A, a], [B, b]]) {
      await tap(p, 'online');
      await p.locator('#roomTotals:visible').waitFor();
      if (p === A) await scan(p, 'directory');
      await touch(p, user);
    }
    await scan(A, 'add');
    const ask = async code => {
      await A.locator('.askFriend input').fill(code);
      await act(A, 'ask');
    };
    await ask(a.tag);
    await text(A, 'Нужны 10 символов из вкладки «Друзья» другого пилота');
    await ask('000-89');
    check(a, 'ask', 0);
    await ask('55555 22222');
    await text(A, 'Пилот с таким кодом не найден');
    await ask('98765-zyxwv');
    await text(A, 'Заявка отправлена');
    check(a, 'ask', 2);
    assert.equal(accepted, false);
    assert.equal(await A.locator('[data-social=invite]').count(), 0);
    await act(B, 'refresh');
    await text(B, 'Хочет дружить');
    await scan(B, 'incoming');
    await act(B, 'accept');
    await text(B, 'В игре');
    check(b, 'accept');
    await act(B, 'visibility');
    await text(B, 'Показывать онлайн');
    await act(A, 'refresh');
    await text(A, 'Не в сети');
    await act(B, 'visibility');
    await text(B, 'Скрыть онлайн');
    await act(A, 'refresh');
    await text(A, 'В игре');
    check(b, 'hide'); check(b, 'show');
    await act(A, 'confirm');
    await text(A, 'Удалить?');
    await act(A, 'no');
    check(a, 'remove', 0);
    console.log('Invalid/self/unknown and valid code, friendship consent, visibility and cancelling removal OK.');
    await act(A, 'close');
    await tap(A, 'online-code');
    await scan(A, 'code');
    await touch(A, a);
    await act(A, 'close');
    await tap(A, 'host');
    await A.waitForFunction(() => window.baltym.network.ready && window.baltym.network.isHost);
    await scan(A, 'lobby');
    await touch(A, a);
    await text(A, 'Позвать');
    await scan(A, 'invite');
    await act(A, 'invite');
    await text(A, 'Приглашение отправлено на 2 минуты');
    check(a, 'invite');
    await act(B, 'refresh');
    await text(B, 'Парный заезд');
    assert.equal(admissions.length, 0);
    await scan(B, 'join');
    await act(B, 'join');
    for (const p of [A, B])
      await p.waitForFunction(() => window.baltym.network.ready && window.baltym.network.roster.length === 2);
    check(b, 'dismiss');
    assert.deepEqual(admissions, [code]);
    assert.equal(invitation, '');
    assert.equal(await B.locator('.friendsEntry:visible').count(), 1);
    await act(A, 'close');
    await scan(B,'guestLobby');
    console.log('Host invites once, guest accepts once. Both real local WebKit lobbies show two members.');
    assert.deepEqual(errors, []);
    assert.equal(layout.length,0);
    console.log('Buttons and text within bounds in all five viewport sizes.');
  } finally { await browser.close(); }
} finally { await server.close(); }
