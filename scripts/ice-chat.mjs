// Create only our own private ice session. Never post to the public meeting.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { returning } from './returning.mjs';
const arg = process.argv.slice(2);
const wk = arg.includes('--webkit'),
  shots = arg.includes('--shots'),
  relay = arg.includes('--relay');
const remote = arg.find((x) => /^https?:/.test(x));
const server = remote ? null : await preview({ preview: { port: 4289, host: '127.0.0.1', open: false } });
const root = remote || server.resolvedUrls.local[0];
if (shots) await mkdir('qa', { recursive: true });
let b;
const errors = [];
const action = (p, id, n) =>
  p
    .locator('[data-action="' + id + '"]' + (n == null ? '' : '[data-value="' + n + '"]') + ':visible')
    .last()
    .tap();
async function page(hash, index) {
  const p = await b.newPage({
    locale: 'ru-RU',
    isMobile: true,
    hasTouch: true,
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
  });
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => errors.push(e.message));
  await returning(p);
  await p.addInitScript(
    ({ index, relay }) => {
      if (window !== top) return;
      localStorage.setItem(
        'baltym-results-v1',
        JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
      );
      localStorage.setItem(
        'baltym-drift-v1',
        JSON.stringify({
          enrolled: true,
          country: 'RU',
          name: index ? 'Пилот два' : 'Пилот один',
          model: index,
          settings: {
            sound: false,
            quality: 'low',
            clutch: true,
            gasMode: 'smooth',
            layouts: { wide: { preset: index ? 2 : 0 }, tall: { preset: index ? 2 : 0 } },
          },
        })
      );
      if (relay) window.WebSocket = undefined;
    },
    { index, relay }
  );
  await p.goto(root + hash, { waitUntil: 'domcontentloaded' });
  return p;
}
async function shot(p, label) {
  if (shots)
    await p.screenshot({ path: 'qa/chat-' + (wk ? 'wk-' : '') + label + '.jpg', quality: 90, scale: 'css' });
}
async function ready(p) {
  await p.locator('#kmh,.warning').first().waitFor({ timeout: 40000 });
  if (await p.locator('.warning').count()) throw Error(await p.locator('.warning').innerText());
}
async function check(p, label) {
  await p.waitForTimeout(240);
  await shot(p, label);
  const issues = await p.evaluate(() => {
    const q = (s) => document.querySelector(s),
      chat = q('#iceChat'),
      box = chat.getBoundingClientRect();
    const bad = [];
    if (
      box.left < 0 ||
      box.left > window.innerWidth * 0.22 ||
      box.right > window.innerWidth + 1 ||
      box.bottom > innerHeight + 1
    )
      bad.push('off screen');
    if (q('#overlay .shade') || q('#controls').inert) bad.push('modal');
    const touches = (r) =>
      r.top < box.bottom - 1 &&
      r.bottom > box.top + 1 &&
      r.width > 0 &&
      r.left < box.right - 1 &&
      r.right > box.left + 1;
    for (const node of document.querySelectorAll(
      '#controls [data-piece]:not([hidden]),.hudTools,.parkLook,.meter'
    )) {
      if (touches(node.getBoundingClientRect())) bad.push(node.dataset.piece || node.className);
    }
    for (const node of chat.querySelectorAll('.iceChatBar button,#chatText,#chatForm button')) {
      const r = node.getBoundingClientRect();
      if (!r.width) continue;
      if (!node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)))
        bad.push(node.getAttribute('aria-label'));
    }
    if (q('#chatLog').clientHeight < 28) bad.push('no messages visible');
    return bad;
  });
  assert.deepEqual(issues, [], label + ' ' + JSON.stringify(issues));
}
try {
  b = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk
      ? []
      : [
          '--mute-audio',
          '--enable-unsafe-swiftshader',
          '--disable-background-timer-throttling',
          '--disable-renderer-backgrounding',
        ],
  });
  const a = await page('#meet', 0);
  await a.locator('#netName').waitFor();
  await action(a, 'meet-private');
  await ready(a);
  await action(a, 'exit');
  const code = (await a.locator('.meetRoomCode').innerText()).trim();
  assert.match(code, /^[A-Z0-9]{6}$/);
  await action(a, 'continue-online');
  const d = await page('#room=' + code + '&meet=1', 1);
  await ready(d);
  await a.waitForFunction(() => document.querySelector('#progress')?.textContent === '2/20');
  await a.keyboard.down('w');
  await a.waitForFunction(() => +document.getElementById('kmh').textContent >= 15);
  await action(a, 'meet-chat');
  await a.locator('#iceChat').waitFor();
  assert.equal(await a.locator('#chatText').evaluate((n) => n === document.activeElement), false);
  assert.ok(await a.locator('#controls .gas.pressed').count());
  await action(a, 'meet-fast', 1);
  await d.locator('#meetAlert').waitFor();
  assert.equal(await d.locator('#meetAlert').innerText(), '1');
  assert.equal(await d.locator('#iceChat').count(), 0);
  await a.waitForFunction(() => +document.getElementById('kmh').textContent >= 23);
  await a.keyboard.up('w');
  await d.keyboard.press('t');
  await d.locator('#chatLog').getByText('В пару?', { exact: true }).waitFor();
  await d.locator('#chatText').fill('Лёд <b>тест</b>');
  await d.locator('#chatForm button').tap();
  await a.locator('#chatLog').getByText('Лёд <b>тест</b>', { exact: true }).waitFor();
  assert.equal(await a.locator('#chatLog span b').count(), 0);
  await action(a, 'ice-fold');
  await check(a, 'read');
  assert.ok(!(await a.locator('#chatText').isVisible()));
  await action(a, 'ice-fold');
  await a.locator('#chatText').fill('Черновик');
  await a.keyboard.press('Escape');
  assert.equal(await a.locator('#iceChat').count(), 0);
  assert.equal(await a.locator('#overlay .shade').count(), 0);
  await action(a, 'recover');
  await action(a, 'meet-chat');
  assert.equal(await a.locator('#chatText').inputValue(), 'Черновик');
  await a.locator('#chatText').fill('Готов к заезду');
  await a.locator('#chatText').press('Enter');
  await d.locator('#chatLog').getByText('Готов к заезду', { exact: true }).waitFor();
  await action(d, 'continue-online');
  await action(d, 'meet-chat');
  console.log(
    'Private invitation, steering and throttle, plain text, quick replies, unread, compact, Escape and draft OK'
  );
  for (const p of [a, d]) {
    for (const [width, height] of [
      [932, 347],
      [568, 320],
      [320, 568],
      [390, 844],
      [844, 390],
      [1366, 768],
    ]) {
      await p.setViewportSize({ width, height });
      await check(p, (p === a ? 'right' : 'left') + '-' + width);
    }
  }
  await a.setViewportSize({ width: 932, height: 347 });
  await a.locator('#chatText').tap();
  await a.setViewportSize({ width: 932, height: 138 });
  await check(a, 'keyboard');
  await a.locator('#chatText').fill('Еду рядом');
  await a.locator('#chatForm button').tap();
  await d.locator('#chatLog').getByText('Еду рядом', { exact: true }).waitFor();
  await a.setViewportSize({ width: 932, height: 347 });
  await action(a, 'continue-online');
  await action(d, 'continue-online');
  await action(a, 'exit');
  await action(a, 'meet-chat');
  assert.equal(await a.locator('#iceChat').count(), 1);
  assert.equal(await a.locator('#overlay .shade').count(), 0);
  await action(a, 'meet-list');
  await a.locator('#meetPeople').waitFor();
  assert.equal(await a.locator('#iceChat').count(), 0);
  await action(a, 'continue-online');
  assert.deepEqual(errors, []);
  console.log(
    wk ? 'WebKit' : 'Chromium',
    relay ? 'HTTPS backup' : 'normal route',
    'two layouts, 6 viewport sizes + reduced keyboard, list and return to driving OK'
  );
} finally {
  await b?.close();
  await server?.close();
}
