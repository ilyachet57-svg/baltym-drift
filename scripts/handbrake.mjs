import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { returning } from './returning.mjs';

const wk = process.argv.includes('--webkit');
const shots = process.argv.includes('--shots');
const remote = process.argv.find((s) => /^https?:/.test(s));
const server = remote ? null : await preview({ preview: { port: 4287, host: '127.0.0.1', open: false } });
const root = remote || server.resolvedUrls.local[0];
if (shots) await mkdir('qa', { recursive: true });
let browser;
try {
  browser = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: 1.5,
  });
  const errors = [];
  p.setDefaultTimeout(16000);
  p.on('pageerror', (e) => errors.push(e.message));
  await returning(p);
  await p.addInitScript(() => {
    if (window !== top) return;
    localStorage.setItem(
      'baltym-results-v1',
      JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
    );
  });
  const first = (s) => p.locator(s).first();
  const tap = async (id, n) =>
    p
      .locator('#overlay [data-action="' + id + '"]' + (n != null ? '[data-value="' + n + '"]' : ''))
      .last()
      .tap();
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('baltym-drift-v1')).settings);
  const point = async (selector, id = 1) => {
    const b = await first(selector).boundingBox();
    assert.ok(b, selector);
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, id };
  };
  const dragStart = async (selector) => {
    await first(selector).click({ trial: true });
    const pos = await point(selector);
    await p.mouse.move(pos.x, pos.y);
    await p.mouse.down();
    return pos;
  };
  const shot = async (label) => {
    if (shots)
      await p.screenshot({
        path: 'qa/lever-' + (wk ? 'wk-' : '') + label + '.jpg',
        quality: 90,
        scale: 'css',
      });
  };
  const sizes = [
    [932, 347],
    [568, 320],
    [320, 568],
    [390, 844],
    [844, 390],
    [1366, 768],
  ];
  const bounds = async (label) => {
    const bad = [];
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(140);
      const issues = await p.evaluate(() => {
        const panel = document.querySelector('.pedalPage'),
          rect = panel.getBoundingClientRect();
        const problems = [];
        if (panel.scrollWidth > panel.clientWidth + 1 || rect.left < 0 || rect.right > innerWidth + 1)
          problems.push('width');
        for (const node of panel.querySelectorAll('button,input')) {
          const r = node.getBoundingClientRect();
          if (!r.width) continue;
          if (
            r.left < 0 ||
            r.right > innerWidth + 1 ||
            r.top < 0 ||
            r.bottom > innerHeight + 1 ||
            node.scrollWidth > node.clientWidth + 3
          )
            problems.push([
              node.dataset.action || node.id || node.className,
              Math.round(r.x),
              Math.round(r.y),
              Math.round(r.bottom),
              node.scrollWidth - node.clientWidth,
            ]);
        }
        return problems;
      });
      if (issues.length) bad.push([width, height, ...issues]);
      await shot(label + '-' + width);
    }
    await p.setViewportSize({ width: 932, height: 347 });
    if (bad.length) console.log('bounds', label, JSON.stringify(bad));
    return bad;
  };
  await p.goto(root, { waitUntil: 'domcontentloaded' });
  await first('.homeButtons [data-action=garage]').tap();
  await first('.garage [data-action=handbrake]').tap();
  await first('.handPage').waitFor();
  await p.waitForTimeout(150);
  assert.equal(await first('.handPage output').textContent(), '70%');
  const blocks = await bounds('settings');
  const pos = await dragStart('.testLever');
  assert.equal(await first('.testLever b').textContent(), '70%');
  await p.mouse.move(pos.x - 90, pos.y);
  assert.equal(await first('.testLever span').textContent(), 'Газ 100%');
  await p.mouse.move(pos.x - 90, pos.y + 95);
  assert.equal(await first('.testLever b').textContent(), '70%');
  await p.mouse.up();
  assert.equal(await first('.testLever b').textContent(), '0%');
  await tap('hand-link', 0);
  assert.equal((await read()).handClutch, false);
  assert.equal(await p.locator('[data-action=hand-blip]').count(), 0);
  await tap('hand-link', 1);
  await tap('hand-blip', 0);
  await first('#handStrength').focus();
  await p.keyboard.press('End');
  assert.equal((await read()).handStrength, 100);
  await p.keyboard.press('Home');
  assert.equal((await read()).handStrength, 0);
  assert.equal(await first('.testLever').isDisabled(), true);
  await tap('hand-reset');
  await first('#handStrength').focus();
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await tap('hand-blip', 1);
  await tap('close');
  await p.goto(root + '#handbrake', { waitUntil: 'domcontentloaded' });
  await first('.handPage').waitFor();
  const s = await read();
  assert.ok(s.handStrength === 72 && s.handClutch && s.handBlip);
  await tap('close');
  await p.evaluate(() => {
    location.hash = 'pedals';
  });
  await first('.pedalGrid').waitFor();
  assert.equal(await first('[data-action=hand-mode].active').textContent(), 'Кнопка');
  await tap('gas-mode', 1);
  await tap('clutch-mode', 1);
  await tap('gear-mode', 1);
  await tap('hand-mode', 1);
  await p.waitForTimeout(150);
  blocks.push(...(await bounds('pedals')));
  const pull = await dragStart('.testLever');
  await p.mouse.move(pull.x - 90, pull.y + 95);
  assert.equal(await first('.testLever b').textContent(), '0%');
  assert.equal(await first('.testLever span').textContent(), 'Газ 100%');
  await p.mouse.up();
  await tap('gear-mode', 0);
  await tap('close');
  await p.goto(root + '#ice');
  await first('#kmh').waitFor();
  const hand = '#controls .handbrake';
  const force = async (min, max = min) => {
    await p.waitForFunction(
      ([lo, hi]) => {
        const v = parseFloat(document.querySelector('#controls .handPercent')?.textContent);
        return v >= lo && v <= hi;
      },
      [min, max],
      { timeout: 3200 }
    );
  };
  const gas = async (want) =>
    p.waitForFunction(
      (v) => parseInt(document.querySelector('#controls .gasPercent')?.textContent) === v,
      want,
      { timeout: 3200 }
    );
  await p.keyboard.down('w');
  await p.waitForFunction(() => +document.getElementById('kmh').textContent > 31);
  await p.keyboard.up('w');
  await p.keyboard.down('Space');
  await force(72);
  await p.waitForFunction(
    () => parseFloat(document.querySelector('#rpm').style.transform.split('(')[1]) > 0.6
  );
  await first('#controls .clutch.linked').waitFor();
  await p.keyboard.up('Space');
  await force(0);
  const h = await dragStart(hand);
  await force(72);
  await p.mouse.move(h.x - 100, h.y + 24);
  await force(21, 62);
  await gas(100);
  await shot('driving');
  await p.mouse.move(h.x - 100, h.y + 95);
  await force(0);
  await gas(100);
  await p.mouse.up();
  await gas(0);
  if (!wk) {
    const cdp = await p.context().newCDPSession(p);
    const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const steer = await point('#controls [data-piece=left]', 1);
    const brake = await point(hand, 2);
    const pedal = await point('#controls .gas', 3);
    await send('touchStart', steer);
    await send('touchStart', steer, brake);
    await force(72);
    await send('touchStart', steer, brake, pedal);
    await first('#controls .gas.pressed').waitFor();
    assert.equal(await p.locator('#controls .pressed').count(), 3);
    await send('touchMove', steer, { ...brake, y: brake.y + 21 }, pedal);
    await force(19, 63);
    await send('touchCancel');
    await force(0);
    await gas(0);
    assert.equal(await p.locator('#controls .pressed').count(), 0);
  }
  await first('[data-action=pause]').tap();
  await tap('settings');
  await tap('pedals');
  assert.equal(await first('[data-action=hand-mode].active').textContent(), 'Плавный');
  await tap('hand-mode', 0);
  await tap('close');
  await tap('close');
  await tap('resume');
  const button = await dragStart(hand);
  await p.mouse.move(button.x - 100, button.y + 90);
  await force(72);
  await gas(100);
  await p.mouse.up();
  await force(0);
  await gas(0);
  await first('[data-action=pause]').tap();
  await tap('home');
  await first('.homeButtons [data-action=garage]').tap();
  await first('.garage [data-action=handbrake]').tap();
  await first('#handStrength').focus();
  await p.keyboard.press('Home');
  await tap('close');
  await p.goto(root + '#ice');
  await first('#kmh').waitFor();
  await p.keyboard.down('Space');
  await force(0);
  assert.equal(await first(hand).getAttribute('aria-disabled'), 'true');
  await p.keyboard.up('Space');
  assert.deepEqual(errors, []);
  assert.deepEqual(blocks, []);
  console.log(
    wk ? 'WebKit' : 'Chromium',
    'garage lever, 6 sizes, linked clutch, blip, fixed and progressive pull, powered exit, disable and save OK'
  );
} finally {
  await browser?.close();
  await server?.close();
}
