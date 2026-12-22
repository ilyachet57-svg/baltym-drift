// Start the local room service on :8796 first. Isolated, private rooms only.
// We record the other car's actual frame-to-frame motion, not just local FPS.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { roomCode } from '../src/netcode.js';
import assert from 'node:assert/strict';
const arg = (flag) => process.argv.includes('--' + flag);
const count = arg('four') ? 4 : 2;
const slow = arg('relay');
const reconnect = arg('reconnect') || arg('silent');
const direct = arg('direct');
const meet = arg('meet');
const server = await createServer({ server: { host: '127.0.0.1', port: 4216, open: false, hmr: false } });
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.BALTYM_CHROMIUM,
  args: [
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--mute-audio',
  ],
});
const urls = server.resolvedUrls.local;
const errors = [],
  pages = [];
const code = roomCode();
async function tab(i) {
  const p = await browser.newPage({
    viewport: { width: 932, height: 347 },
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
    locale: 'ru-RU',
    serviceWorkers: 'block',
  });
  pages.push(p);
  p.setDefaultTimeout(22000);
  p.on('pageerror', (e) => {
    console.log('error', e.message);
    errors.push(e.message);
  });
  p.on('request', (r) => {
    if (/chatgpt\.site/.test(r.url())) errors.push('unexpected public service');
  });
  await p.addInitScript(
    ({ i, slow }) => {
      localStorage.setItem(
        'baltym-drift-v1',
        JSON.stringify({
          name: ['Иней', 'Буря', 'Снег', 'Лёд'][i],
          country: 'RU',
          enrolled: true,
          track: 1,
          settings: { sound: false, assist: 1 },
        })
      );
      localStorage.setItem(
        'baltym-results-v1',
        JSON.stringify({ policy: 'off', key: '', tag: '', lastName: '', pending: [], local: {} })
      );
      if (slow) window.RTCPeerConnection = undefined;
      const request = window.fetch,
        delay = (ms) => new Promise((r) => setTimeout(r, ms));
      let n = i * 36;
      window.fetch = async (url, options) => {
        if (!String(url).includes('/api/radio') || !options?.body) return request(url, options);
        const op = JSON.parse(options.body).op;
        if (op !== 'host' && op !== 'guest') return request(url, options);
        const tick = ++n;
        if (/a=ice-|v=0\\r|candidate:/.test(options.body)) throw Error('plain session description');
        await delay(39 + ((17 * tick) % 26));
        const r = await request(url, options);
        await delay(42 + ((11 * tick) % 23) + (tick % 15 === 0 ? 105 : 0));
        return r;
      };
    },
    { i, slow }
  );
  await p.goto(urls[0] + (arg('lite') ? '?lite=1' : ''));
  await p.waitForFunction(() => window.baltym?.network);
  await p.evaluate(
    ({ i, meet, code, direct }) => {
      const n = window.baltym.network;
      n.connect(!i, code, meet, false, null, !direct);
    },
    { i, meet, code, direct }
  );
  await p.waitForFunction(() => window.baltym.network.ready);
}
const quick = () =>
  Promise.all(
    pages.map((page) =>
      page.evaluate(() => {
        const n = window.baltym.network;
        return {
          live: n.live,
          room: n.roster.length,
          cam: !!window.baltym.run,
          links: (n.isHost ? [...n.connections.values()] : [n.hostConn]).map((c) => {
            const a = c?.drive;
            return {
              co: c?.radio ? 'server' : 'direct',
              up: a?.active,
              channel: a?.channel?.readyState,
              pc: a?.pc?.connectionState,
              sent: a?.sent,
              got: a?.received,
              rtt: a?.rtt,
              handshake: n.voice.bridge.peers.size,
            };
          }),
        };
      })
    )
  );
try {
  for (let i = 0; i < count; i++) await tab(i);
  await Promise.all(
    pages.map((p) => p.waitForFunction((size) => window.baltym.network.roster.length === size, count))
  );
  if (!slow)
    await Promise.all(
      pages.map((p) =>
        p.waitForFunction(() => {
          const n = window.baltym.network;
          return (n.isHost ? [...n.connections.values()] : [n.hostConn]).every((c) => c.drive?.active);
        })
      )
    );
  const ready = await quick();
  console.log(
    'rooms',
    ready.map((r) => r.links.map((l) => [l.co, l.up || false]))
  );
  if (!meet) await pages[0].evaluate(() => window.baltym.network.launch());
  await Promise.all(
    pages.map((p) =>
      p.waitForFunction(() => {
        const n = window.baltym.network;
        return n.live && n.runStart <= performance.now() && window.baltym.run;
      })
    )
  );
  await Promise.all(pages.map((p) => p.keyboard.down('w')));
  const result = await Promise.all(
    pages.map((page, ix) =>
      page.evaluate(
        async ({ ix, breakLink, recover, silent }) => {
          const { network: n, run: r, controls, world } = window.baltym;
          // Measure where the interpolated car is presented to the renderer. A
          // raw pose is quantized to 120 Hz, even when a frame ends mid-step.
          const draw = world.render;
          let shown = [];
          world.render = function (dt, c, others, ...args) {
            shown = others || [];
            return draw.call(this, dt, c, others, ...args);
          };
          const prev = new Map(),
            residual = [],
            age = [],
            seq = new Map(),
            miss = [],
            after = [],
            before = [];
          let last,
            events = 0,
            drops = 0,
            steps = 0,
            maxSpeed = 0,
            cut = false,
            switched = false,
            opened = 0;
          const first = n.isHost ? [...n.connections.values()][0] : n.hostConn;
          const link = first?.drive;
          const originalGeneration = link?.generation;
          await new Promise((resolve) => {
            let start = performance.now();
            function frame(t) {
              const elapsed = t - start;
              if (recover && !cut && elapsed > 3400) {
                cut = true;
                if (n.isHost && link?.channel) {
                  // Emulate both an explicit SCTP shutdown and an unresponsive
                  // mobile path whose channel still reports "open".
                  if (silent) link.channel.onmessage = () => {};
                  else link.channel.close();
                }
              }
              if (recover && cut && !link?.active) switched = true;
              if (recover && switched && link?.active && link.generation > originalGeneration && !opened)
                opened = elapsed;
              if (breakLink && !cut && elapsed > 6100) {
                cut = true;
                if (n.isHost) for (const link of n.connections.values()) link.drive?.close();
              }
              controls.applyPad(
                elapsed < 4650
                  ? 0
                  : elapsed < 5720
                    ? 0.86
                    : elapsed < 7200
                      ? -0.69
                      : elapsed < 8100
                        ? 0.31
                        : 0,
                1,
                0,
                0
              );
              if (last && elapsed > 1400) {
                steps++;
                const dt = (t - last) / 1000;
                for (const [slot, d] of n.drivers) {
                  const s = shown.find((p) => p.id === d.id),
                    packet = d.list.at(-1),
                    old = prev.get(slot);
                  if (!s || !packet || d.pose.stale) {
                    drops++;
                    prev.delete(slot);
                    continue;
                  }
                  if (seq.get(slot) !== packet.a[0]) {
                    events++;
                    seq.set(slot, packet.a[0]);
                    age.push(packet.received - packet.time);
                  }
                  maxSpeed = Math.max(maxSpeed, s.speed);
                  if (old && s.speed > 3 && old.speed > 3 && dt < 0.05) {
                    const err =
                      100 *
                      Math.hypot(
                        s.x - old.x - dt * (old.vx + s.vx) * 0.5,
                        s.z - old.z - dt * (old.vz + s.vz) * 0.5
                      );
                    residual.push(err);
                    if (elapsed < 5900) before.push(err);
                    if (elapsed > 6900) after.push(err);
                  }
                  prev.set(slot, { x: s.x, z: s.z, vx: s.vx, vz: s.vz, speed: s.speed });
                }
              }
              last = t;
              if (elapsed > 10400) return resolve();
              requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
          });
          const q = (v, part = 0.95) =>
            Math.round(v.slice().sort((a, b) => a - b)[Math.floor(v.length * part)] * 100) / 100;
          world.render = draw;
          return {
            ix,
            peers: n.drivers.size,
            steps,
            drops,
            events,
            kmh: Math.round(maxSpeed * 3.6),
            age: q(age, 0.5),
            age95: q(age),
            err95: q(residual),
            err99: q(residual, 0.99),
            before: q(before),
            after: q(after),
            touch: r.touches,
            restoredMs: recover ? (opened ? Math.round(opened - 3400) : 0) : undefined,
          };
        },
        { ix, breakLink: arg('cut'), recover: reconnect, silent: arg('silent') }
      )
    )
  );
  console.log('moving', JSON.stringify(result));
  console.log('links', JSON.stringify((await quick()).map((r) => r.links.map((l) => [l.up, l.sent, l.got]))));
  assert.deepEqual(errors, []);
  for (const row of result) {
    assert.equal(row.peers, count - 1);
    if (reconnect)
      assert.ok(
        row.restoredMs > 0 && row.restoredMs < 6800,
        'A dropped motion path should recover without a new room'
      );
    assert.ok(row.events > (count - 1) * (slow ? 26 : arg('cut') ? 75 : 126));
    assert.ok(row.kmh > 27);
    assert.ok(row.drops < row.steps * (count - 1) * 0.025);
    assert.ok(row.err95 < (slow || arg('cut') ? 6.5 : 3.5));
  }
  if (!slow && !arg('cut'))
    for (const row of await quick())
      for (const link of row.links) assert.ok(link.up && link.sent > 90 && link.got > 90);
  if (arg('menu')) {
    if (arg('shots')) await mkdir('qa', { recursive: true });
    for (const [i, p] of pages.slice(0, 2).entries()) {
      await p.keyboard.up('w');
      await p.locator('#hud [data-action=exit]').click();
      const card = p.locator('#overlay .motionStatus');
      await card.waitFor();
      const note = await card.innerText();
      console.log('motion', i, note.replaceAll('\n', ' '));
      assert.ok(note.includes(i === 0 ? 'Движение' : 'К ведущему'));
      assert.ok(note.includes(slow || arg('cut') ? 'Через сервер' : 'Напрямую'));
      if (arg('shots')) {
        for (const [width, height] of [
          [932, 347],
          [390, 844],
          [568, 320],
        ]) {
          await p.setViewportSize({ width, height });
          await p.waitForTimeout(300);
          await p.screenshot({
            path: 'qa/signal-' + (meet ? 'meet' : 'race') + '-' + i + '-' + width + '.jpg',
            quality: 92,
            scale: 'css',
          });
        }
      }
      await p.locator('#overlay [data-action=continue-online]').first().click();
      await card.waitFor({ state: 'detached' });
    }
    assert.deepEqual(errors, []);
  }
} catch (e) {
  console.log('state', JSON.stringify(await quick().catch(() => null)));
  for (const p of pages) console.log((await p.locator('body').innerText()).slice(-255));
  throw e;
} finally {
  for (const page of pages.reverse())
    await page.evaluate(() => window.baltym?.network.leave()).catch(() => {});
  await browser.close();
  await server.close();
}
