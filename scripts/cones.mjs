import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';
import { returning } from './returning.mjs';
const flags = process.argv.slice(2);
const wk = flags.includes('--webkit'),
  shots = flags.includes('--shots');

const lite = flags.includes('--lite');
const server = await createServer({
  server: { port: wk ? 4311 : 4310, host: '127.0.0.1', open: false, hmr: false },
});
await server.listen();
const base = server.resolvedUrls.local[0] + (lite ? '?lite=1' : '');
let browser, page;
if (shots) await mkdir('qa', { recursive: true });
try {
  browser = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });
  const p = (page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: 1.65,
  }));
  const errors = [],
    posts = [];
  p.setDefaultTimeout(25000);
  p.on('pageerror', (err) => {
    errors.push(err.message);
    console.error(err.message);
  });
  await returning(p);
  await p.addInitScript(() => {
    if (window === top && !localStorage.getItem('baltym-results-v1'))
      localStorage.setItem(
        'baltym-results-v1',
        JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
      );
  });
  await p.route('**/api/v1*', (r) => {
    if (r.request().method() === 'POST') {
      posts.push(1);
      return r.abort();
    }
    return r.continue();
  });
  const tap = (id, n) =>
    p
      .locator('[data-action="' + id + '"]' + (n === undefined ? '' : '[data-value="' + n + '"]'))
      .last()
      .tap();

  const shot = async (label) => {
    if (shots)
      await p.screenshot({
        path: 'qa/cones-' + (lite ? 'lite-' : '') + (wk ? 'wk-' : '') + label + '.jpg',
        quality: 94,
        scale: 'css',
      });
  };
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 480));
  });
  await p.goto(base + '#school=0', { waitUntil: 'domcontentloaded' });
  await tap('school-start', 0);
  await p.waitForSelector('#hud.isSchool');
  assert.equal(await p.evaluate(() => !!window.baltym.world.lite), lite);
  await p.evaluate(() => {
    const r = window.baltym.run;
    const step = r.step.bind(r);
    let tick = 0;
    // A single short right steering pulse will catch the cone on the
    // right of the throttle lane. Drive the rest with the wheel centred.
    r.step = function (input, assist, others) {
      if (!input.gas && !tick) return;
      const steer = tick >= 60 && tick < 84 ? 1 : 0;
      tick++;
      step({ steer, gas: 1 }, assist, others);
    };
  });
  await p.keyboard.down('ArrowUp');
  await p.waitForFunction(() => window.baltym.run.started);
  await p.keyboard.up('ArrowUp');
  await p.waitForFunction(() => window.baltym.run.time > 5.2);
  await shot('approach');
  await p.waitForFunction(() => window.baltym.world.route.userData.cones.hits > 0 || window.baltym.run.done);
  await p.waitForTimeout(178);
  await shot('flying');
  await p.waitForSelector('.schoolResult');
  const data = await p.evaluate(() => {
    const { world, replays } = window.baltym;
    const f = world.route.userData.cones;
    const clips = replays.latest?.pack()?.cones || [];
    return {
      hits: f.hits,
      items: f.items.length,
      rows: clips.map((a) => [a.id, a.data.length, a.data[0], a.data.at(-6)]),
      gl: world.renderer?.getContext().getError() || 0,
    };
  });
  console.log(wk ? 'WebKit' : 'Chromium', lite ? '2D' : '3D', data);
  assert.ok(data.hits >= 1);
  assert.equal(data.gl, 0);
  assert.ok(data.rows.length > 0 && data.rows[0][1] > 30);
  const [id, , first] = data.rows[0];
  const seek = async (time) => {
    await p.locator('#replaySeek').evaluate((input, t) => {
      input.value = t;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, time);
    await p.waitForFunction(() => !window.baltym.replays.dirty);
    return p.evaluate((i) => {
      const q = window.baltym.world.route.userData.cones.items[i];
      return [q.x, q.y, q.z, q.tilt, q.yaw];
    }, id);
  };
  await tap('replay');
  await p.waitForSelector('#replaySeek');
  const initial = await seek(first / 40 - 0.62);
  await shot('before');
  const mid = await seek(first / 40 + 0.36);
  await shot('air');
  const final = await seek(first / 40 + 3);
  await shot('land');
  assert.ok(mid[1] - initial[1] > 0.22);
  assert.ok(Math.hypot(initial[0] - final[0], initial[2] - final[2]) > 2);
  assert.ok(Math.abs(final[3]) > 1);
  const again = await seek(first / 40 + 0.36);
  assert.deepEqual(again, mid);
  await tap('replay-prev');
  await p.waitForTimeout(200);
  await shot('side');
  assert.deepEqual(await seek(first / 40 - 0.62), initial);
  await tap('replay-close');
  await tap('restart');
  await p.waitForSelector('#hud.isSchool');
  const ready = await p.evaluate((i) => {
    const f = window.baltym.world.route.userData.cones,
      q = f.items[i];
    return [f.hits, q.x, q.y, q.z, q.tilt, q.yaw];
  }, id);
  assert.deepEqual(ready, [0, ...initial]);
  assert.deepEqual(posts, []);
  assert.deepEqual(errors, []);
  console.log('Launch, landing, camera, rewind and fresh run verified');
} finally {
  await browser?.close();
  await server.close();
}
