// Run against our own private room only. Local preview and dev need the
// existing HTTPS relay in local development on 127.0.0.1:8796.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { createServer, preview } from 'vite';
import { returning } from './returning.mjs';
const arg = process.argv.slice(2);
const wk = arg.includes('--webkit'),
  shots = arg.includes('--shots');
const publicUrl = arg.find((x) => /^https?:/.test(x));
const dev = !publicUrl && arg.includes('--dev');
const count = arg.includes('--four') ? 4 : 2;
const race = arg.includes('--drive');
const guestForm = arg.includes('--new');
const snooze = arg.includes('--sleep-host') && dev;
let server = null;
if (!publicUrl) {
  const options = { port: wk ? 4293 : 4294, host: '127.0.0.1', open: false };
  if (dev) {
    server = await createServer({ server: { ...options, hmr: false } });
    await server.listen();
  } else server = await preview({ preview: options });
}
const root = publicUrl || server.resolvedUrls.local[0];
if (shots) await mkdir('qa', { recursive: true });
let browser;
const pages = [],
  errors = [];
const names = ['Заезд 01', 'Заезд 02', 'Тестовый пилот', 'Пилот Урала 04', 'Запасной'];
const sizes = [
  [932, 347],
  [390, 844],
  [568, 320],
  [320, 568],
  [667, 375],
];
const tap = (p, id, n) =>
  p
    .locator('[data-action="' + id + '"]' + (n == null ? '' : '[data-value="' + n + '"]') + ':visible')
    .last()
    .tap();
async function shot(p, label) {
  if (!shots) return;
  await p.waitForTimeout(260);
  await p.screenshot({ path: 'qa/live-' + (wk ? 'wk-' : '') + label + '.jpg', quality: 92, scale: 'css' });
}
async function create(index, url) {
  const [width, height] = sizes[index];
  const p = await browser.newPage({
    locale: 'ru-RU',
    isMobile: true,
    hasTouch: true,
    viewport: { width, height },
    deviceScaleFactor: 1,
    serviceWorkers: 'block',
  });
  p.setDefaultTimeout(30000);
  p.setDefaultNavigationTimeout(46000);
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(index, e.message);
  });
  await returning(p);
  await p.addInitScript(
    ({ index, name, guestForm }) => {
      if (window !== top) return;
      localStorage.setItem(
        'baltym-results-v1',
        JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
      );
      const profile = {
        enrolled: !guestForm || index !== 1,
        country: 'RU',
        name,
        model: 0,
        daylight: index ? 3 : 1,
        settings: { sound: false, assist: 2, quality: 'low' },
      };
      localStorage.setItem('baltym-drift-v1', JSON.stringify(profile));
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          async writeText(value) {
            if (index === 1) throw Error('Clipboard disabled');
            window.qualInvite = value;
          },
        },
      });
    },
    { index, name: names[index], guestForm }
  );
  const start = new URL(url);
  if (index >= 2 || arg.includes('--lite')) start.searchParams.set('lite', '1');
  pages[index] = p;
  await p.goto(start.href, { waitUntil: 'domcontentloaded' });
  return p;
}
async function lobby(p) {
  await p.waitForSelector('.qualLobby,.qualSetup .qualNote');
  if (await p.locator('.qualSetup .qualNote').count())
    throw Error(await p.locator('.qualSetup .qualNote').innerText());
}
async function metrics(p) {
  return p.evaluate(() => {
    const el = document.querySelector('.cupSheet');
    if (!el) return null;
    const last = el.querySelector(
      '[data-action="qual-again"],[data-action="qual-ready"],[data-action="qual-go"]'
    );
    return [
      el.scrollWidth - el.clientWidth,
      el.scrollHeight - el.clientHeight,
      last ? Math.ceil(last.getBoundingClientRect().bottom) - innerHeight : 0,
    ];
  });
}
async function drive(p, index, q) {
  await p.waitForSelector('#hud.isCup #kmh');
  if (dev) {
    const init = await p.evaluate(
      async ({ index, q }) => {
        const { run: r } = window.baltym;
        const file = await import(new URL('src/cup-drivers.js', location.origin + location.pathname).href);
        const actions = (q === 1 ? index !== 0 : index === 1) ? file.DEMOS : file.BUTTON_DEMOS;
        const step = r.step.bind(r);
        r.step = () => {
          for (let i = 0; i < 10 && !r.done; i++) {
            let input = actions[r.track.id](r.distance - r.plan.spawn);
            if (index === 2 && q === 1) input = { gas: 1, steer: 0 };
            if (index === 3 && q === 2) input = { gas: 1, steer: 0 };
            step(input, 2, r.opponents);
          }
        };
        return [
          r.track.id,
          r.cup.type,
          r.cup.attempt,
          r.opponents.length,
          window.baltym.qual.room.grid.light,
        ];
      },
      { index, q }
    );
    assert.deepEqual(init, [0, 'live', q, 0, 1]);
  } else {
    await p.waitForSelector('#countdown:visible');
    await p.waitForSelector('#countdown[hidden]', { state: 'attached' });
    if (race && index < 2 && (q === 1 || index === 0)) {
      // Use just the keys and the visible distance/percentage readout.
      // A short release of the wheel on the arc brings the nose to IC4.
      const reach = async (percentage) =>
        p.waitForFunction(
          (n) =>
            parseInt(document.querySelector('#progress').textContent) >= n ||
            document.querySelector('.qualResults'),
          percentage
        );
      await p.keyboard.down('ArrowUp');
      await p.waitForFunction(
        () =>
          parseInt(document.querySelector('#gate').textContent) <= 24 ||
          document.querySelector('.qualResults')
      );
      await p.keyboard.down('ArrowRight');
      if ((index === 0 && q === 2) || index === 1) {
        await reach(63);
        await p.keyboard.up('ArrowRight');
        await reach(69);
        await p.keyboard.down('ArrowRight');
      }
      await p.waitForSelector('.qualResults', { timeout: 44000 });
      await p.keyboard.up('ArrowRight');
      await p.keyboard.up('ArrowUp');
      return;
    }
    if (index === 1 && q === 1) {
      await tap(p, 'pause');
      await p.waitForSelector('[data-action="cup-withdraw"]');
      await tap(p, 'resume');
    }
    await tap(p, 'pause');
    await tap(p, 'cup-withdraw');
  }
  await p.waitForSelector('.qualResults', { timeout: 44000 });
}
try {
  browser = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });
  const host = await create(0, root + '#cup=0');
  await tap(host, 'qual-open');
  await shot(host, 'setup');
  await tap(host, 'qual-host');
  await lobby(host);
  await tap(host, 'qual-copy');
  const link = await host.evaluate(() => window.qualInvite);
  const code = new URL(link).searchParams.get('qual');
  assert.match(code, /^[A-Z2-9]{6}$/);
  assert.equal(link, new URL(root).origin + new URL(root).pathname + '?qual=' + code);
  assert.ok(await host.locator('[data-action=qual-go]').isDisabled());
  if (snooze) {
    await host.evaluate(() => {
      const r = window.baltym.qual.room.radio;
      r.running = false;
      clearTimeout(r.timer);
      r.due = 0;
    });
    await host.waitForTimeout(20200);
    await host.evaluate(() => {
      const r = window.baltym.qual.room.radio;
      r.running = true;
      r.poll();
    });
    await host.waitForFunction(
      () => window.baltym.qual.room?.online && performance.now() - window.baltym.qual.room.radio.last < 2500
    );
    await lobby(host);
    assert.equal(await host.locator('.qualShare strong').innerText(), code);
  }
  const guest = await create(1, link);
  if (guestForm) {
    await guest.waitForSelector('#pilotForm');
    assert.match(await guest.locator('.welcome h2').innerText(), new RegExp(code));
    await guest.fill('#nickname', names[1]);
    await guest.selectOption('#pilotCountry', 'RU');
    await guest.selectOption('#pilotPublish', 'off');
    await guest.locator('#pilotForm button[type=submit]').tap();
  }
  await lobby(guest);
  await tap(guest, 'qual-copy');
  assert.equal(await guest.locator('#qualCopy').inputValue(), link);
  if (count === 4) {
    const third = await create(2, root + '#qual=3');
    await third.fill('#qualCode', link);
    await third.locator('#qualForm button').tap();
    await lobby(third);
    const fourth = await create(3, root + '#qual');
    await fourth.fill('#qualCode', code);
    await fourth.locator('#qualForm button').tap();
    await lobby(fourth);
    if (!publicUrl) {
      const spare = await create(4, link);
      await spare.waitForSelector('.qualSetup .qualNote');
      assert.match(await spare.locator('.qualNote').innerText(), /четыре места заняты/);
      await spare.close();
      pages.pop();
    }
  }
  const all = (fn) => Promise.all(pages.map(fn));
  await all((p) =>
    p.waitForFunction((n) => document.querySelectorAll('.qualSeat.occupied').length === n, count)
  );
  await all((p, i) => shot(p, 'grid' + i));
  console.log('Lobby', await all(metrics));
  await tap(guest, 'qual-ready');
  await guest.waitForSelector('[data-action=qual-ready]:enabled');
  await tap(guest, 'qual-ready');
  await guest.waitForSelector('[data-action=qual-ready]:enabled');
  await tap(guest, 'qual-back');
  await tap(guest, 'qual-stay');
  for (const q of [1, 2]) {
    await all((p, i) => (i ? tap(p, 'qual-ready') : null));
    await host.waitForSelector('[data-action=qual-go]:enabled');
    await tap(host, 'qual-go');
    await all((p, i) => drive(p, i, q));
    if (q === 1) await host.waitForSelector('[data-action=qual-go]');
    else await host.waitForSelector('[data-action=qual-again]');
    await all((p) =>
      p.waitForFunction((q) => {
        const grid = document.querySelector('.qualBoard');
        return (
          grid &&
          !grid.innerText.includes('…') &&
          (q === 2
            ? !document.querySelector('[data-action=qual-ready]')
            : !!document.querySelector('[data-action=qual-ready],[data-action=qual-go]'))
        );
      }, q)
    );
    await all((p, i) => shot(p, 'q' + q + '-' + i));
    console.log('Q' + q, await all(metrics));
    const rows = await all((p) => p.locator('.qualBoard').innerText());
    assert.ok(rows.every((r) => r === rows[0]));
    if (q === 2) {
      console.log(rows[0].replaceAll('\n', ' '));
      if (dev) {
        await tap(host, 'qual-sheet', 2);
        await host.waitForSelector('.qualRead');
        await shot(host, 'compare');
        assert.match(await host.locator('.qualRead').innerText(), /Заезд 02/);
        await tap(host, 'qual-mine');
        assert.equal(await host.locator('.qualRead').count(), 0);
        assert.ok((await host.locator('.qualBoard button').count()) >= 4);
      } else if (race) {
        assert.ok((await host.locator('.qualBoard button').count()) > 0);
        assert.ok((await host.locator('.qualBoard .unrated').count()) > 0);
        assert.ok((await host.locator('.qualBoard button:not(.unrated)').count()) > 0);
      } else assert.match(await host.locator('.qualResults h2').innerText(), /ВСЕ ПОЛУЧИЛИ ЗЕРО/i);
    }
  }
  await tap(host, 'qual-next');
  await tap(host, 'qual-rematch', 3);
  await all((p) => p.waitForSelector('.qualLobby'));
  await all(async (p) => assert.match(await p.locator('.cupLegend').first().innerText(), /Техничка/));
  assert.ok(await host.locator('[data-action=qual-go]').isDisabled());
  if (count === 4) {
    await tap(pages[3], 'qual-back');
    await tap(pages[3], 'qual-leave');
    await pages[3].waitForSelector('.cupBrief');
    await host.waitForFunction(() => document.querySelectorAll('.qualSeat.occupied').length === 3);
  }
  if (dev && count === 4 && arg.includes('--loss')) {
    await tap(guest, 'qual-ready');
    await tap(pages[2], 'qual-ready');
    await host.waitForSelector('[data-action=qual-go]:enabled');
    await tap(host, 'qual-go');
    await Promise.all(pages.slice(0, 3).map((p) => p.waitForSelector('#hud.isCup #kmh')));
    // Leave one driver behind on the grid, then try the same invitation
    // mid-heat. It must not replace an entrant or duplicate a score.
    await pages[2].close();
    const late = await create(4, link);
    await late.waitForSelector('.qualSetup .qualNote');
    assert.match(await late.locator('.qualNote').innerText(), /Квала уже началась/);
    await late.close();
    await guest.waitForSelector('#countdown[hidden]', { state: 'attached' });
    await guest.evaluate(() => {
      window.baltym.run.cup.until = performance.now() + 1450;
    });
    await guest.waitForSelector('.qualResults');
    assert.match(await guest.locator('.cupScore').innerText(), /Время вышло/);
    await tap(host, 'pause');
    await tap(host, 'cup-withdraw');
    await guest.waitForSelector('[data-action=qual-ready]:enabled');
    await tap(guest, 'qual-ready');
    await host.waitForSelector('[data-action=qual-go]:enabled');
    assert.match(await host.locator('.qualBoard').innerText(), /вышел/);
    await tap(host, 'qual-go');
    await Promise.all([host, guest].map((p) => p.waitForSelector('#hud.isCup #kmh')));
    for (const p of [guest, host]) {
      await tap(p, 'pause');
      await tap(p, 'cup-withdraw');
    }
    await host.waitForSelector('[data-action=qual-again]');
    await tap(host, 'qual-back');
    await guest.waitForSelector('.qualResults .qualNote');
    await guest.waitForFunction(() => document.querySelector('.qualNote')?.textContent.includes('закрыта'));
    assert.match(await guest.locator('.qualResults h2').innerText(), /ВСЕ ПОЛУЧИЛИ ЗЕРО/i);
    console.log('Late join, disconnect, running deadline, Q2 and final delivery after owner exit OK');
  } else {
    await tap(host, 'qual-back');
    await tap(host, 'qual-leave');
    await guest.waitForSelector('.qualSetup .qualNote');
  }
  await tap(guest, 'qual-back');
  await guest.waitForSelector('.cupBrief');
  assert.equal(new URL(guest.url()).searchParams.has('qual'), false);
  await tap(guest, 'cup-train');
  await guest.waitForSelector('#hud.isCup #kmh');
  assert.deepEqual(errors, []);
  console.log(
    'OK',
    wk ? 'WebKit' : 'Chromium',
    count,
    'drivers, private room, two attempts, rematch and exit'
  );
} catch (err) {
  for (const [i, p] of pages.entries()) {
    if (!p || p.isClosed()) continue;
    console.log(
      i,
      await p.locator('body').getAttribute('data-screen'),
      (await p.locator('#overlay').innerText()).slice(0, 300).replaceAll('\n', ' ')
    );
    await shot(p, 'error' + i);
  }
  throw err;
} finally {
  await browser?.close();
  if (server) {
    if (dev) await server.close();
    else await new Promise((resolve) => server.httpServer.close(resolve));
  }
}
