import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

// Use the build directory with a small deterministic fixture. Passing the
// public address instead runs only read-only checks against the real service.
const flags = process.argv.slice(2);
const remote = flags.find((s) => s.startsWith('https://'));
const wk = flags.includes('--webkit');
const engine = wk ? 'wk' : 'ch';
const server = remote ? null : await preview({ preview: { host: '127.0.0.1', port: 4219, open: false } });
const board = remote ?? server.resolvedUrls.local[0] + 'stats/';
const browser = await (wk ? webkit : chromium).launch({ headless: true });
const live = !!remote;
try {
  const p = await browser.newPage({
    viewport: { width: 430, height: 860 },
    hasTouch: true,
    isMobile: true,
    locale: 'ru-RU',
    timezoneId: 'Asia/Yekaterinburg',
    deviceScaleFactor: 1.75,
    serviceWorkers: 'block',
  });
  p.setDefaultTimeout(22000);
  const calls = [],
    payloads = [],
    errors = [];
  p.on('request', (r) => calls.push([r.method(), r.url()]));
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('Error', e.message);
  });
  p.on('response', async (r) => {
    if (r.ok() && r.url().includes('view=players')) {
      try {
        const d = await r.json();
        payloads.push(d);
      } catch {}
    }
  });
  let pause = false,
    empty = false,
    delay = false;
  if (!live)
    await p.route('https://baltym-drift-results.ilyachet57.chatgpt.site/api/**', async (route) => {
      const req = new URL(route.request().url()),
        headers = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
      if (pause) return route.fulfill({ status: 503, headers, json: {} });
      if (delay) await new Promise((r) => setTimeout(r, 260));
      if (req.pathname.endsWith('v1')) {
        const days = [0, 0, 1, 6, 5, 32, 21].map((n, i) => ({
          date: '2026-12-' + (17 + i),
          riders: empty ? 0 : n,
          runs: empty ? 0 : n * 3,
        }));
        return route.fulfill({
          headers,
          json: {
            at: Date.now(),
            profiles: 60,
            registered: 52,
            joinedToday: 52,
            riders: 56,
            active: empty ? 0 : 6,
            today: 52,
            week: 56,
            days,
            countries: empty
              ? []
              : [
                  { country: 'RU', riders: 44 },
                  { country: 'KZ', riders: 6 },
                  { country: 'AM', riders: 3 },
                ],
          },
        });
      }
      const more = !req.searchParams.has('after');
      return route.fulfill({
        headers,
        json: {
          rooms: empty
            ? []
            : [
                {
                  host: 'Not shown',
                  code: more ? 'AAAAAA' : 'BBBBBB',
                  seats: more ? 2 : 6,
                  track: more ? 3 : 4,
                },
              ],
          more: !empty && more,
        },
      });
    });
  const page = await p.goto(board, { waitUntil: 'domcontentloaded', timeout: 33000 });
  assert.equal(page.status(), 200);
  await p.waitForFunction(() => document.querySelector('#refresh')?.getAttribute('aria-busy') === 'false');
  const read = async (s) => p.locator(s).innerText();
  console.log(
    engine,
    live ? 'live' : 'local',
    (await read('header')).trim().replace(/\n+/g, ' '),
    (await read('.summary')).trim().replace(/\n+/g, ' '),
    'open rooms',
    await read('#rooms')
  );
  assert.equal(await p.locator('#barsChart button').count(), 7);
  assert.equal(await p.locator('#warning').isVisible(), false);
  assert.match(await read('#rooms'), /^\d/);
  const latest = payloads.at(-1);
  assert.ok(latest?.at);
  for (const key of ['riders', 'active', 'profiles', 'registered', 'joinedToday', 'week', 'today'])
    assert.equal(parseInt((await read('#' + key)).replace(/\s/g, '')), latest[key]);
  assert.equal(await p.locator('#countries li').count(), Math.max(1, latest.countries.length));
  assert.ok(!(await read('body')).includes('Not shown'));
  if (!live) {
    assert.equal(await read('#rooms'), '2');
    assert.equal(await read('#meets'), '1');
    assert.equal(await read('#races'), '1');
    assert.match(await read('#occupied'), /^8 /);
  }
  await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState('load');
  const shot = async (label) => {
    if (flags.includes('--shots'))
      await p.screenshot({
        path: 'qa/stats-' + (live ? 'live-' : '') + engine + '-' + label + '.jpg',
        quality: 94,
        scale: 'css',
        fullPage: true,
      });
  };
  for (const [width, height] of [
    [430, 860],
    [390, 844],
    [320, 568],
    [568, 320],
    [693, 363],
    [765, 450],
    [932, 347],
    [1280, 920],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(100);
    const size = await p.evaluate(() => [
      document.documentElement.scrollWidth - innerWidth,
      Array.from(document.querySelectorAll('#barsChart button i')).map((b) =>
        Math.round(b.getBoundingClientRect().height)
      ),
      document.querySelector('.lake').clientHeight,
    ]);
    assert.equal(size[0], 0, width + 'px overflow');
    if (latest.days.some((d) => d.riders > 0)) assert.ok(Math.max(...size[1]) > 60, JSON.stringify(size));
    if ([430, 320, 568, 765, 1280].includes(width)) await shot(width);
  }
  await p.setViewportSize({ width: 430, height: 850 });
  await p.locator('[data-field=runs]').tap();
  await p.locator('#barsChart button').nth(3).tap();
  assert.equal(
    await p.locator('#barsChart button[aria-pressed=true]').getAttribute('data-day'),
    latest.days[3].date
  );
  assert.equal(parseInt(await read('#barsChart button[aria-pressed=true] b')), latest.days[3].runs);
  await p.locator('summary').tap();
  assert.ok(await p.locator('details[open]').isVisible());
  const file = p.waitForEvent('download', { timeout: 15000 });
  await p.locator('#export').tap();
  const exportFile = await file;
  const csv = await readFile(await exportFile.path(), 'utf8');
  assert.ok(csv.includes([latest.days[3].date, latest.days[3].riders, latest.days[3].runs].join(';')));
  assert.equal(csv.trim().split(/\r?\n/).length, 8);
  assert.match(exportFile.suggestedFilename(), /^baltym-[\d_-]+\.csv$/);
  const refresh = async () => {
    await p.locator('#refresh').tap();
    await p.waitForFunction(() => document.querySelector('#refresh')?.getAttribute('aria-busy') === 'false');
  };
  await refresh();
  assert.ok(payloads.at(-1).at > latest.at);
  assert.equal(
    await p.locator('#barsChart button[aria-pressed=true]').getAttribute('data-day'),
    latest.days[3].date
  );
  if (!live) {
    pause = true;
    await refresh();
    assert.equal(await read('#active'), '—');
    assert.equal(await read('#rooms'), '—');
    assert.ok(await p.locator('#warning').isVisible());
    assert.equal(await read('#profiles'), '60');
    pause = false;
    empty = true;
    delay = true;
    await refresh();
    assert.equal(await read('#active'), '0');
    assert.equal(await read('#rooms'), '0');
    assert.equal(await p.locator('#warning').isVisible(), false);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(
    calls.filter(
      ([method, url]) =>
        method !== 'GET' || /\/assets\/|\.bin$|\.mp4$|\/api\/(?!v1\?view=players|radio\?kind=all)/.test(url)
    ),
    []
  );
  console.log(
    engine,
    'Eight screen widths, seven days, both metrics, selection, CSV, refresh, no game requests or writes OK'
  );
  if (flags.includes('--auto')) {
    const auto = await p.waitForResponse((r) => r.url().includes('view=players') && r.ok(), {
      timeout: 82000,
    });
    const { at, profiles, riders, today, active } = await auto.json();
    console.log('Auto refresh', JSON.stringify({ at, profiles, riders, today, active }));
  }
} finally {
  await browser.close();
  await server?.close();
}
