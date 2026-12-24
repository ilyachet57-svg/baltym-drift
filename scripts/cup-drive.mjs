import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';
import { returning } from './returning.mjs';

const wk = process.argv.includes('--webkit');
const shots = process.argv.includes('--shots');
const server = await createServer({ server: { port: 4291, host: '127.0.0.1', open: false, hmr: false } });
await server.listen();
const root = server.resolvedUrls.local[0];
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
    // The scripted test player uses the assisted DEMOS inputs. Match their
    // calibration in this isolated browser profile, including the percentage.
    const key = 'baltym-drift-v1';
    const profile = JSON.parse(localStorage.getItem(key) || '{}');
    profile.settings = { ...profile.settings, assist: 2, assistPercent: 100 };
    localStorage.setItem(key, JSON.stringify(profile));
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
  p.on('pageerror', (e) => console.error(e.message));
  const shot = async (label) => {
    if (shots)
      await p.screenshot({ path: 'qa/cup-' + (wk ? 'wk-' : '') + label + '.jpg', quality: 90, scale: 'css' });
  };
  await p.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(value) {
          window.copiedChallenge = value;
        },
      },
    })
  );
  const course = Number(process.argv.find((a) => a.startsWith('--course='))?.split('=')[1] || 0);
  await p.goto(root + '#cup=' + course + '.762.652', { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.cupBrief');
  await p.waitForFunction(() => window.baltym?.run === null);
  const own = await p.evaluate(() => {
    const { p } = window.baltym;
    return [p.credits, p.repairPoints, p.dents, p.track, p.mode];
  });
  await tap('cup-qual');
  const stepCount = process.argv.includes('--fast') ? 9 : 1;
  let index = 0,
    done = false;
  while (index < 10 && !done) {
    await p.waitForSelector('#hud.isCup');
    const config = await p.evaluate(async (count) => {
      const { run: r } = window.baltym;
      const { DEMOS } = await import(new URL('src/cup-drivers.js', location.origin + location.pathname).href);
      const drive = DEMOS[r.track.id];
      const step = r.step.bind(r);
      // Supply test driver controls to real 120 Hz physics in the dev build.
      // No scores, positions, state transitions or judging calls are mocked.
      let tick = 0,
        input = { gas: 1, steer: 0 };
      r.step = function () {
        for (let i = 0; i < count && !r.done; i++) {
          if (r.lead) input = drive(r.distance - r.plan.spawn);
          else if (++tick % 12 === 0) {
            const o = r.foe,
              p = o.car,
              c = r.car;
            const gap = o.dist - r.distance - 5;
            const lateral = o.near.offset - r.near.offset;
            const d = p.yaw - p.beta - o.near.yaw - (c.yaw - c.beta - r.near.yaw);
            const err = Math.atan2(Math.sin(d), Math.cos(d));
            const steer = Math.min(1, Math.max(-1, p.turn + err * 2.7 + lateral * 0.063));
            const ease = Math.min(0.85, Math.max(-0.8, (p.speed - c.speed + gap * 0.56) * 0.42));
            input = {
              gas: Math.min(1, Math.max(0, p.throttle + ease * 0.65)),
              steer,
              brake: Math.min(1, Math.max(0, p.brake - ease * 0.52)),
            };
          }
          step(input, 2, r.opponents);
        }
      };
      return r.cup;
    }, stepCount);
    if (config.type === 'battle' && shots) {
      await p.waitForFunction(
        () => window.baltym.run.fraction > 0.13 || window.baltym.run.done,
        {},
        { timeout: 34000 }
      );
      await shot('battle-' + index);
    }
    await p.waitForSelector('.cupResult', { timeout: 76000 });
    await p.waitForTimeout(260);
    await shot('series-' + index);
    let status = await p.evaluate(() => {
      const view = document.querySelector('.cupSheet');
      const r = window.baltym.run;
      return {
        type: r.cup.type,
        lead: r.lead,
        score: r.total,
        reason: r.judge.zero,
        versus: r.otherJudge?.score,
        next: document.querySelector('[data-action=cup-next]')?.innerText,
        overflow: view.scrollHeight - view.clientHeight,
        record: JSON.parse(localStorage.getItem('baltym-cup-v1'))?.[r.track.id],
      };
    });
    console.log('Round', index, JSON.stringify(status));
    if (index === 1) {
      assert.ok(await p.locator('.cupGridLine.mine').count());
      assert.match(await p.locator('.duel').innerText(), /выиграл дуэль/);
      await tap('cup-grid');
      await p.waitForSelector('.cupHeat');
      await p.waitForTimeout(260);
      await shot('grid');
      await tap('cup-result');
      if (!wk) {
        await tap('cup-link');
        assert.ok(
          (await p.evaluate(() => window.copiedChallenge)).endsWith(
            '#cup=' + course + '.' + Math.round(status.score * 10) + '.' + Math.round(status.score * 10)
          )
        );
      }
    }
    done = !status.next;
    if (done) {
      assert.ok(status.record.place > 0);
      assert.ok(index >= 5);
      await tap('cup-grid');
      await p.waitForTimeout(250);
      await shot('podium');
      await tap('cup-result');
    } else await tap('cup-next');
    index++;
  }
  assert.ok(done);
  const now = await p.evaluate(() => {
    const { p } = window.baltym;
    return [p.credits, p.repairPoints, p.dents, p.track, p.mode];
  });
  assert.deepEqual(now, own);
  await tap('cup-brief');
  await p.waitForSelector('.cupBrief');
  await tap('close');
  await first('.homeButtons [data-action=start]').tap();
  await p.waitForSelector('#hud:not(.isCup)');
  assert.ok(await p.evaluate(() => !window.baltym.run.track.cup));
  assert.deepEqual(errors, []);
  console.log('Bracket, role swap, duel, marks, return to ordinary laps OK');
} finally {
  await browser?.close();
  await server?.close();
}
