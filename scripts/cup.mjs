import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { returning } from './returning.mjs';

const wk = process.argv.includes('--webkit');
const shots = process.argv.includes('--shots');
const remote = process.argv.find((s) => /^https?:/.test(s));
const server = remote
  ? null
  : await preview({ preview: { port: wk ? 4290 : 4289, host: '127.0.0.1', open: false } });
const root =
  (remote || server.resolvedUrls.local[0]) +
  (process.argv.includes('--lite') ? (remote?.includes('?') ? '&' : '?') + 'lite=1' : '');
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
    deviceScaleFactor: 1.25,
  });
  const errors = [];
  p.setDefaultTimeout(27000);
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
  const shot = async (label) => {
    if (shots)
      await p.screenshot({
        path:
          'qa/cup-' + (wk ? 'wk-' : '') + (process.argv.includes('--lite') ? 'lite-' : '') + label + '.jpg',
        quality: 92,
        scale: 'css',
      });
  };
  p.on('pageerror', (err) => console.error(err.message));
  const open = async (hash) => {
    await p.goto(root + hash, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.cupBrief');
    await p.waitForTimeout(300);
  };
  const result = async () => {
    await p.waitForSelector('.cupResult', { timeout: 66000 });
    await p.waitForTimeout(270);
  };
  const check = async (label) => {
    const report = await p.evaluate(() => {
      const view = document.querySelector('.cupSheet');
      const outside = [
        ...view.querySelectorAll(
          'button,.cupHint,.cupLegend,.cupChart,.cupScore,.cupVersus,.cupGridLine,.cupScales,.cupRows>div'
        ),
      ]
        .filter(
          (el) =>
            el.clientWidth > 0 && el.scrollWidth > el.clientWidth + (el.classList.contains('skew') ? 7 : 2)
        )
        .map((el) => el.dataset.action || el.className);
      return { x: view.scrollWidth - view.clientWidth, y: view.scrollHeight - view.clientHeight, outside };
    });
    if (report.x > 1 || report.y > 2 || report.outside.length) console.log(label, report);
    await shot(label);
    return report;
  };
  const size = async (width, height) => {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(150);
  };
  const race = async () => {
    await p.waitForSelector('#hud.isCup');
    await p.waitForTimeout(260);
  };
  await open('#cup');
  await p.waitForSelector('.cupTracks');
  for (const [w, h, index, zone] of [
    [932, 347, 0, 0],
    [568, 320, 3, 6],
    [320, 568, 2, 1],
    [390, 844, 1, 3],
    [844, 390, 2, 5],
    [1366, 800, 3, 4],
  ]) {
    await size(w, h);
    await tap('cup-track', index);
    await tap('cup-mark', zone);
    assert.ok((await p.locator('.cupMarks [aria-pressed=true]').count()) === 1);
    const report = await check('brief' + w);
    assert.ok(
      report.x <= 1 && report.y <= 2 && !report.outside.length,
      'Layout ' + w + ': ' + JSON.stringify(report)
    );
  }
  await tap('cup-rules');
  await p.waitForSelector('.cupRules');
  await tap('cup-back');
  await tap('close');
  await p.waitForSelector('.homeEvents');
  await p.waitForTimeout(270);
  await shot('home');
  await size(932, 347);
  await shot('home932');
  await first('.homeEvents [data-action=cup]').tap();
  await tap('cup-track', 0);
  await tap('cup-demo');
  await race();
  await shot('demo0');
  if (process.argv.includes('--fast')) {
    await first('#demoSpeed').tap();
    assert.equal(await first('#demoSpeed').getAttribute('aria-pressed'), 'true');
    await first('.demoBar [data-action=cup-buttons]').tap();
    await race();
    assert.ok(await first('.demoBar [data-action=cup-demo]').isVisible());
    await first('.demoBar [data-action=cup-train]').tap();
  } else {
    await p.waitForFunction(() => parseInt(document.querySelector('#progress')?.textContent) > 4);
    await shot('demo1');
    await p.waitForFunction(() => parseInt(document.querySelector('#progress')?.textContent) > 29);
    await shot('demo2');
    await result();
    const demo = await first('.cupScore').innerText();
    console.log('Demo', demo.replace(/\s+/g, ' '));
    assert.match(demo, /8[01],/);
    await check('demo-result');
    assert.equal(await p.evaluate(() => localStorage.getItem('baltym-cup-v1')), null);
    await tap('cup-train');
  }
  await race();
  assert.ok((await first('.demoBar').count()) === 0);
  await shot('train');
  await p.keyboard.down('w');
  await result();
  await p.keyboard.up('w');
  await check('train-result');
  assert.match(await first('.cupScore').innerText(), /ЗЕРО/);
  await tap('cup-qual');
  await race();
  for (let i = 1; i <= 2; i++) {
    assert.match(await first('.trackTop b').innerText(), new RegExp(i + '/2'));
    assert.equal(await p.locator('#hud [data-action=recover]').count(), 0);
    await first('#hud [data-action=pause]').tap();
    await tap('cup-withdraw');
    await result();
    await check('zero' + i);
    if (i === 1) {
      await tap('cup-next');
      await race();
    }
  }
  assert.equal(await p.locator('[data-action=cup-next]').count(), 0);
  await tap('cup-brief');
  await p.waitForSelector('.cupBrief');
  await tap('close');
  await size(844, 390);
  await p.goto(root + '#cup=2.651.452', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.cupChallenge');
  assert.match(await first('.cupChallenge').innerText(), /65,1.*45,2/);
  await p.waitForTimeout(250);
  await check('friend');
  await tap('close');
  assert.deepEqual(errors, []);
  console.log(wk ? 'WebKit' : 'Chromium', 'Cup, 4 layouts, demo, training, two attempts, challenge OK');
} finally {
  await browser?.close();
  await server?.close();
}
