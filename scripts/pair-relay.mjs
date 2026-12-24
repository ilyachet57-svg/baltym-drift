// From the game root: node scripts/pair-relay.mjs [--webkit] [--fallback]
// Two independent browsers. The MQTT broker only exists here, in memory.
// Browser traffic cannot leave localhost. No session, chat or wire data is logged.
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const guestEngine = process.argv.includes('--webkit') ? webkit : chromium;
const fallback = process.argv.includes('--fallback');
let unavailable = 0;
const server = await createServer({
  cacheDir: join(tmpdir(), 'baltym-pair-relay-vite'),
  server: { host: '127.0.0.1', port: 5687, strictPort: false, hmr: false, open: false, watch: null },
});
const brokers = ['wss://test.mosquitto.org:8081/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const names = ['Север710', 'Метель923'];
const chat = ['На вторую дугу вместе?', 'Держу дверь справа'];
const pilots = [], clients = [], errors = [], wire = [];
let base, phase = 'start';
const tap = (page, action) => page.locator('[data-action="' + action + '"]:visible').first().tap();

function readTopic(data, pos) {
  const size = data.readUInt16BE(pos);
  const end = pos + 2 + size;
  assert.ok(end <= data.length);
  const topic = data.toString('utf8', pos + 2, end);
  assert.ok(/^baltym\/1\/[\w-]{22}\/[hg]$/.test(topic));
  return { topic, end };
}

// Accept MQTT 3.1.1 clean connections, exact subscriptions and QoS 0.
// Forward the original PUBLISH packet without unpacking the game payload.
function packet(c, frame, data) {
  const op = frame[0];
  if (op === 0x10) {
    assert.ok(!c.connected && data.subarray(0, 7).equals(Buffer.from([0, 4, 77, 81, 84, 84, 4])));
    c.connected = true;
    return c.ws.send(Buffer.from([0x20, 2, 0, 0]));
  }
  assert.ok(c.connected);
  if (op === 0x82 || op === 0xa2) {
    const { topic, end } = readTopic(data, 2);
    assert.ok(data.readUInt16BE(0) > 0);
    if (op === 0xa2) {
      c.topics.delete(topic);
      return c.ws.send(Buffer.from([0xb0, 2, data[0], data[1]]));
    }
    assert.ok(end + 1 === data.length && data[end] === 0);
    c.topics.add(topic);
    c.subscribed = true;
    return c.ws.send(Buffer.from([0x90, 3, data[0], data[1], 0]));
  }
  if (op === 0x30) {
    const { topic, end } = readTopic(data, 0);
    assert.ok(data.length > end);
    c.published++;
    for (const dest of clients) {
      if (!dest.closed && dest.url === c.url && dest.topics.has(topic)) dest.ws.send(frame);
    }
    return;
  }
  if (op === 0xc0 && !data.length) return c.ws.send(Buffer.from([0xd0, 0]));
  assert.ok(op === 0xe0 && !data.length);
}

// MQTT frame boundaries need not match WebSocket message boundaries.
function consume(c, bytes) {
  assert.ok(Buffer.isBuffer(bytes));
  c.pending = Buffer.concat([c.pending, bytes]);
  assert.ok(c.pending.length <= 512 * 1024);
  while (c.pending.length) {
    let n = 0, pos = 1, byte;
    do {
      assert.ok(pos <= 4);
      if (pos >= c.pending.length) return;
      byte = c.pending[pos++];
      n += (byte & 127) * 128 ** (pos - 2);
    } while (byte & 128);
    if (pos + n > c.pending.length) return;
    const frame = c.pending.subarray(0, pos + n);
    c.pending = c.pending.subarray(pos + n);
    wire.push(frame);
    packet(c, frame, frame.subarray(pos));
  }
}

function mockSocket(ws, pilot) {
  const url = new URL(ws.url());
  if (url.origin === base.replace('http:', 'ws:')) return ws.close(); // Vite development socket
  if (!pilot.allowed || !brokers.includes(ws.url())) {
    errors.push(brokers.includes(ws.url()) ? 'early broker request' : 'unexpected socket');
    return ws.close();
  }
  if (fallback && ws.url() === brokers[0]) {
    unavailable++;
    return ws.close();
  }
  const client = {
    ws, url: ws.url(), pilot, topics: new Set(), pending: Buffer.alloc(0), published: 0,
  };
  clients.push(client);
  ws.onClose(() => { client.closed = true; return ws.close(); });
  ws.onMessage(bytes => {
    try { consume(client, bytes); }
    catch {
      errors.push('unexpected MQTT packet');
      return ws.close();
    }
  });
}

async function pilot(engine, i) {
  const browser = await engine.launch(engine === chromium ? {
    args: ['--mute-audio', '--disable-background-networking', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
  } : {});
  const user = { browser, allowed: false };
  pilots.push(user);
  const page = user.page = await browser.newPage({
    locale: 'ru-RU', viewport: i ? { width: 390, height: 844 } : { width: 844, height: 390 },
    isMobile: true, hasTouch: true, serviceWorkers: 'block', permissions: [],
  });
  page.setDefaultTimeout(20000);
  page.on('pageerror', e => errors.push(e.name));
  page.on('popup', () => errors.push('unexpected popup'));
  await page.context().routeWebSocket(/.*/, ws => mockSocket(ws, user));
  await page.context().route('**/*', route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin === base && req.method() === 'GET') return route.continue();
    if (url.pathname === '/api/radio' && req.method() === 'POST') errors.push('unexpected room POST');
    return route.abort();
  });
  await page.addInitScript(({ base, name }) => {
    if (location.origin !== base || window !== top) return;
    window.rtcCalls = window.mediaCalls = 0;
    const noMedia = async () => {
      window.mediaCalls++;
      throw new DOMException('Disabled in test', 'NotAllowedError');
    };
    const disabled = class {
      constructor() {
        window.rtcCalls++;
        throw new Error('WebRTC is disabled in this test');
      }
    };
    for (const prop of ['RTCPeerConnection', 'webkitRTCPeerConnection']) {
      if (typeof window[prop] === 'function') window[prop] = disabled;
    }
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = noMedia;
    navigator.getUserMedia = navigator.webkitGetUserMedia = noMedia;
    localStorage.setItem('baltym-drift-v1', JSON.stringify({
      name, enrolled: true, country: 'RU', settings: { sound: false, quality: 'low' },
    }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({
      policy: 'off', analysis: false, key: '', tag: '', pending: [], local: {},
    }));
  }, { base, name: names[i] });
  await page.goto(base + '/?lite=1#rooms', { waitUntil: 'domcontentloaded' });
  await tap(page, 'online-code');
  await tap(page, 'direct-invite');
  await tap(page, 'direct-relay');
  await page.locator('[data-action="direct-host"]').waitFor();
  return user;
}

async function say(from, to, message) {
  await from.locator('#chatText').fill(message);
  await from.locator('#chatForm button').tap();
  await to.locator('#chatLog').getByText(message, { exact: true }).waitFor();
}

function checkWire(code, room) {
  const secret = code.slice('PAIR1-0-'.length);
  const forbidden = [...names, ...chat, room, 'PAIR1-', code, secret,
    Buffer.from(secret, 'base64url'), Buffer.from(secret, 'base64url').toString('base64')];
  assert.ok(wire.length > 0);
  for (const frame of wire) {
    for (const marker of forbidden) assert.ok(!frame.includes(marker), 'private data in MQTT');
  }
  assert.equal(clients.length, 2);
  assert.ok(clients.every(c => c.connected && c.subscribed && c.published && !c.pending.length));
}

try {
  await server.listen();
  base = new URL(server.resolvedUrls.local[0]).origin;
  phase = 'opt-in screen';
  const host = await pilot(chromium, 0);
  const guest = await pilot(guestEngine, 1);
  phase = 'invalid invitation stays local';
  await guest.page.locator('#directIn').fill('PAIR1-0-incomplete');
  await tap(guest.page, 'direct-accept');
  await guest.page.locator('#directNote.warning').waitFor();
  assert.equal(clients.length, 0);
  phase = 'host creates invitation';
  host.allowed = true;
  await tap(host.page, 'direct-host');
  await host.page.waitForFunction(() => document.querySelector('#directOut')?.value?.trim());
  const invite = (await host.page.locator('#directOut').inputValue()).trim();
  assert.ok(/^PAIR1-[01]-[\w-]{43}$/.test(invite));
  assert.equal(Number(invite[6]), Number(fallback));
  phase = 'guest accepts';
  await guest.page.locator('#directIn').fill(invite);
  assert.equal(clients.length, 1);
  assert.ok(clients[0].pilot === host && clients[0].url === brokers[Number(invite[6])]);
  guest.allowed = true;
  await tap(guest.page, 'direct-accept');
  const pages = [host.page, guest.page];
  phase = 'two-player lobby';
  for (const [i, page] of pages.entries()) {
    await page.locator('.lobby').getByText(names[1-i], { exact: false }).first().waitFor();
    assert.equal(await page.locator('[data-action="mic"]').count(), 0);
    assert.ok(await page.evaluate(() => ![location.href, JSON.stringify(localStorage), JSON.stringify(sessionStorage)]
      .some(value => value.includes('PAIR1-'))));
  }
  const room = await host.page.evaluate(() => window.baltym.network.code);
  assert.ok(/^[A-Z2-9]{6}$/.test(room) && room === await guest.page.evaluate(() => window.baltym.network.code));
  phase = 'encrypted chat';
  for (const page of pages) await tap(page, 'race-chat');
  await say(host.page, guest.page, chat[0]);
  await say(guest.page, host.page, chat[1]);
  for (const page of pages) await tap(page, 'continue-online');
  phase = 'launch and exchange positions';
  await tap(host.page, 'launch');
  await Promise.all(pages.map(page => page.locator('body[data-screen="drive"]').waitFor()));
  for (const page of pages) await page.keyboard.down('w');
  await Promise.all(pages.map(page => page.waitForFunction(() => {
    const n = window.baltym?.network;
    const state = n?.drivers.values().next().value?.list.at(-1)?.a;
    return n?.live && n.ready && n.drivers.size === 1 && state?.[0] > 4 &&
      Math.hypot(state[4], state[5]) > 200 && +document.getElementById('kmh')?.textContent > 8;
  })));
  for (const page of pages) await page.keyboard.up('w');
  phase = 'exit';
  await tap(guest.page, 'exit');
  await tap(guest.page, 'leave');
  for (const page of pages) {
    await page.waitForFunction(() => document.body.dataset.screen === 'home' && !window.baltym.network.active);
    assert.deepEqual(await page.evaluate(() => [window.rtcCalls, window.mediaCalls]), [0, 0]);
  }
  phase = 'check socket shutdown and privacy';
  for (let i = 0; i < 30 && clients.some(c => !c.closed); i++) await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(clients.every(c => c.closed));
  assert.equal(unavailable, Number(fallback));
  checkWire(invite, room);
  assert.deepEqual(errors, []);
  console.log('Chromium +', guestEngine.name(), 'OK: opt-in, lobby, chat, motion, exit,',
    wire.length, 'local MQTT packets, no plain nicknames, chat or invitation secret, no WebRTC or mic');
} catch (e) {
  // Avoid Playwright traces, application text, MQTT payloads or invite material in logs.
  console.error('Local relay test failed', phase, e.name, errors,
    clients.map(c => ({ connected: !!c.connected, subscribed: !!c.subscribed, sent: c.published, closed: !!c.closed })));
  process.exitCode = 1;
} finally {
  await Promise.all(pilots.map(user => user.browser.close()));
  await server.close();
}
