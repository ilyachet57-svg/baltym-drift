import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
const flags = process.argv.slice(2);
const remote = flags.find((v) => v.startsWith('https://'));
const live = !!remote || flags.includes('--api'),
  wk = flags.includes('--webkit'),
  shots = flags.includes('--shots');
if (shots) await mkdir('qa', { recursive: true });
const server = remote
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: wk ? 4321 : 4320, open: false } });
const page = remote ?? server.resolvedUrls.local[0] + 'stats/cup.html';
let browser;
function sample(track, mode, skip) {
  const pilots = track === 3 ? 0 : track === 1 ? 2 : 34;
  const rows = Array.from({ length: Math.max(0, Math.min(pilots - skip, 30)) }, (_, i) => {
    const n = skip + i + 1;
    const top = n < 3;
    const score = top ? 825 : 815 - 7 * n;
    const nickname = [
      'Лис Балтыма',
      'Лёд и Пламя',
      '<img src=x onerror=alert(1)>',
      'Пилот B0041',
      'Снежный барс',
      'Ротор',
      'Лиса',
      'Шестёрка',
    ];
    return {
      n,
      tag: (5000 + n).toString(16).padStart(12, '0'),
      nick: nickname[n - 1] || 'Пилот ' + n,
      avatar: n === 4 ? null : (n + 2) % 16,
      place: top ? 1 : n,
      mode: mode === 'all' ? (n % 2 ? 'cup' : 'live') : mode,
      model: (n + 1) % 3,
      q1: score,
      q2: top ? 721 : n === 3 ? null : n === 4 ? 0 : score - 17,
      best: score,
      series: 3,
      wins: n === 1 ? 2 : 0,
      podiums: n === 1 ? 2 : 0,
      tracks: top ? 4 : 1,
      high: score,
      coverage: top ? 65 : 10,
      angle: 295,
      medals: n === 1 ? 2 : 0,
      victories: n === 1 ? 2 : 0,
      live: n === 1 ? 1 : 0,
      gain: 0,
      stable: 0,
    };
  });
  return {
    cup: 1,
    size: 30,
    track,
    mode,
    skip,
    totals: { pilots, series: pilots * 3, attempts: pilots * 5 },
    rows,
  };
}
try {
  browser = await (wk ? webkit : chromium).launch({ headless: true });
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
    viewport: { width: 430, height: 860 },
  });
  p.setDefaultTimeout(22000);
  const errors = [],
    calls = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (req) => calls.push([req.method(), req.url()]));
  let down = false,
    delay = false;
  if (!live)
    await p.route('**/api/v1?view=cup*', async (req) => {
      const u = new URL(req.request().url()),
        q = u.searchParams;
      const track = Number(q.get('track')),
        mode = q.get('mode'),
        skip = Number(q.get('skip'));
      const headers = { 'access-control-allow-origin': '*' };
      if (down) return req.fulfill({ status: 503, headers, json: {} });
      if (delay && track === 2) await new Promise((ok) => setTimeout(ok, 350));
      await req.fulfill({ headers, json: sample(track, mode, skip) }).catch(() => {});
    });
  const idle = () => p.waitForSelector('#refresh[aria-busy=false]');
  const click = async (selector) => {
    await p.locator(selector).tap();
    await idle();
  };
  const check = async (label) => {
    await p.evaluate(() => document.fonts.ready);
    const report = await p.evaluate(() => ({
      spill: document.documentElement.scrollWidth - innerWidth,
      clipped: [
        ...document.querySelectorAll(
          'header a,header button,#courseList button,#filters button,.line strong,.line>.place,#paging button,.cupCounts dd'
        ),
      ]
        .filter((el) => el.offsetWidth && el.scrollWidth - el.clientWidth > 3)
        .map((el) => el.localName + '.' + el.className),
      visible: document.querySelectorAll('.pilot[open]').length,
      buttons: document.querySelectorAll('#courseList button').length,
    }));
    if (shots)
      await p.screenshot({
        path: 'qa/table-' + (live ? 'live-' : '') + (wk ? 'wk-' : 'ch-') + label + '.jpg',
        quality: 92,
        scale: 'css',
      });
    assert.equal(report.buttons, 4);
    assert.ok(report.spill <= 0 && !report.clipped.length, label + ' ' + JSON.stringify(report));
  };
  const response = await p.goto(page, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await idle();
  assert.ok(!(await p.locator('#problem').isVisible()));
  assert.equal(await p.locator('#awards>div').count(), 13);
  const opened = await p.locator('.pilot').count();
  if (opened) await p.locator('summary.line').first().tap();
  if (!live) {
    assert.equal(opened, 30);
    assert.equal(await p.locator('.pilot img').count(), 0);
    assert.equal(await p.locator('.rank1').count(), 2);
    assert.equal(await p.locator('.portrait.alias').count(), 1);
    assert.ok((await p.locator('.pilot[open]').textContent()).includes('Клуб 80'));
  }
  for (const [width, height] of [
    [430, 860],
    [390, 844],
    [375, 760],
    [320, 568],
    [568, 320],
    [765, 530],
    [920, 460],
    [1280, 790],
  ]) {
    await p.setViewportSize({ width, height });
    await check(width);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await click('#refresh');
  if (!live) {
    assert.equal(await p.locator('.pilot[open]').count(), 1);
    await click('#next');
    assert.equal(await p.locator('.pilot').count(), 4);
    assert.match(p.url(), /skip=30/);
    await click('#back');
    assert.equal(await p.locator('.pilot').count(), 30);
    down = true;
    await click('#refresh');
    assert.ok(await p.locator('#problem').isVisible());
    assert.equal(await p.locator('.pilot').count(), 30);
    await click('[data-track="1"]');
    assert.equal(await p.locator('.pilot').count(), 0);
    down = false;
    await click('#retry');
    assert.equal(await p.locator('.pilot').count(), 2);
    delay = true;
    await p.locator('[data-track="2"]').tap();
    await click('[data-track="3"]');
    await p.waitForTimeout(380);
    assert.ok(await p.locator('#empty').isVisible());
    assert.match(await p.locator('#openCup').getAttribute('href'), /#cup=3$/);
    await p.evaluate(() => scrollTo(0, 0));
    await check('empty');
    await click('[data-mode="live"]');
    assert.match(await p.locator('#openCup').getAttribute('href'), /#qual=3$/);
    await click('[data-track="1"]');
    await p.locator('#collection summary').tap();
    await check('badges');
    assert.equal(await p.locator('.pilot').count(), 2);
    await p.goBack();
    await idle();
    assert.ok(await p.locator('#empty').isVisible());
  } else {
    await click('[data-track="1"]');
    await click('[data-mode="live"]');
    assert.ok(!(await p.locator('#problem').isVisible()));
    assert.match(p.url(), /track=1&mode=live/);
  }
  assert.deepEqual(errors, []);
  assert.ok(
    calls.every(
      ([method, url]) =>
        method === 'GET' && !/\/assets\/|\.bin$|\.mp4$|\/api\/(?!v1\?view=cup)|\bme=/.test(url)
    )
  );
  assert.ok(calls.some(([, url]) => /\/api\/v1\?view=cup/.test(url)));
  assert.ok(await p.evaluate(() => localStorage.length === 0));
  console.log(
    wk ? 'WebKit' : 'Chromium',
    live
      ? 'real results'
      : 'fixture: ties, awards, 34 drivers, network failure, paging, empty grid, stale reply and return',
    '· 8 sizes, 4 configs, read-only, no 3D OK'
  );
} finally {
  await browser?.close();
  await server?.close();
}
