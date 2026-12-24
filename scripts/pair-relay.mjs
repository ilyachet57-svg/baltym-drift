// From the game root: node scripts/pair-relay.mjs [--webkit] [--fallback]
// Two independent browsers. Both MQTT brokers exist only here, in memory.
// --fallback rejects the advertised broker for the guest only.
// Browser traffic cannot leave localhost. No session, chat or wire data is logged.
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';

const guestEngine = process.argv.includes('--webkit') ? webkit : chromium;
const fallback = process.argv.includes('--fallback');
const expectedPaths = fallback ? 1 : 2;
let unavailable = 0, selected;
const server = await createServer({
  cacheDir: join(tmpdir(), 'baltym-pair-relay-vite'),
  server: { host: '127.0.0.1', port: 5687, strictPort: false, hmr: false, open: false, watch: null },
});
const brokers = ['wss://test.mosquitto.org:8081/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const names = ['Север710', 'Метель923'];
const chat = ['На вторую дугу вместе?', 'Держу дверь справа'];
const pilots = [], clients = [], errors = [], wire = [], hellos = new Map();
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

async function until(predicate) {
  for (let i = 0; i < 80 && !predicate(); i++) await new Promise(resolve => setTimeout(resolve, 50));
  assert.ok(predicate());
}

function deliver(sender, topic, frame) {
  for (const dest of clients) {
    if (dest.closed || dest.url !== sender.url || !dest.topics.has(topic)) continue;
    assert.ok(dest.pilot !== sender.pilot);
    dest.delivered++;
    dest.ws.send(frame);
  }
}

// Hold the first greeting just long enough for both guest subscriptions
// to publish. Deliver the two greetings concurrently to exercise the race.
// The first host reply selects the broker. Keep all payloads opaque.
function publish(c, frame, topic) {
  c.published++;
  if (!selected && c.pilot.guest) {
    // The guest may repeat a greeting on its preferred broker while waiting.
    // There are no game packets until the first acceptance is delivered.
    c.greetings++;
    if (hellos.has(c.url)) return;
    hellos.set(c.url, { c, frame, topic });
    if (hellos.size === expectedPaths) {
      for (const hello of hellos.values()) deliver(hello.c, hello.topic, hello.frame);
    }
    return;
  }
  if (!selected) {
    assert.ok(!c.pilot.guest && hellos.size === expectedPaths && hellos.has(c.url));
    selected = c.url;
  }
  assert.ok(c.url === selected, 'unexpected PUBLISH on the spare socket');
  deliver(c, topic, frame);
}

// Accept MQTT 3.1.1 clean connections, exact subscriptions and QoS 0.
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
    return publish(c, frame, topic);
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
  // Vite may also try its preferred port when the chosen port differs.
  if (url.protocol === 'ws:' && url.hostname === '127.0.0.1' && url.pathname === '/') return ws.close();
  if (!pilot.allowed || !brokers.includes(ws.url())) {
    errors.push(brokers.includes(ws.url()) ? 'early broker request' : 'unexpected socket');
    return ws.close();
  }
  pilot.attempts.push(ws.url());
  if (pilot.guest && fallback && ws.url() === pilot.advertised) {
    unavailable++;
    return ws.close();
  }
  const client = {
    ws, url: ws.url(), pilot, topics: new Set(), pending: Buffer.alloc(0), published: 0, delivered: 0, greetings: 0,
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
  const user = { browser, guest: i === 1, allowed: false, attempts: [] };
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
  assert.equal(clients.length, 2 + expectedPaths);
  assert.ok(clients.every(c => c.connected && c.subscribed && !c.pending.length));
  for (const other of clients.filter(c => c.url !== selected))
    assert.equal(other.published, other.greetings);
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
  guest.advertised = brokers[Number(invite[6])];
  await until(() => clients.length === 2 && clients.every(c => c.subscribed && !c.closed));
  assert.deepEqual([...host.attempts].sort(), [...brokers].sort());
  assert.ok(clients.every(c => c.pilot === host && !c.published));
  phase = 'guest accepts';
  await guest.page.locator('#directIn').fill(invite);
  assert.equal(guest.attempts.length, 0);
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
  phase = 'one shared broker and no spare sockets';
  assert.deepEqual([...guest.attempts].sort(), [...brokers].sort());
  assert.equal(hellos.size, expectedPaths);
  if (fallback) assert.notEqual(selected, guest.advertised);
  await until(() => clients.filter(c => !c.closed).length === 2);
  const playing = clients.filter(c => !c.closed);
  assert.ok(playing.every(c => c.url === selected && c.subscribed && c.published && c.delivered));
  assert.notEqual(playing[0].pilot, playing[1].pilot);
  const before = playing.map(c => c.delivered);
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
  assert.ok(playing.every((c, i) => !c.closed && c.delivered > before[i] + 4));
  phase = 'exit';
  await tap(guest.page, 'exit');
  await tap(guest.page, 'leave');
  for (const page of pages) {
    await page.waitForFunction(() => document.body.dataset.screen === 'home' && !window.baltym.network.active);
    assert.deepEqual(await page.evaluate(() => [window.rtcCalls, window.mediaCalls]), [0, 0]);
  }
  phase = 'check socket shutdown and privacy';
  await until(() => clients.every(c => c.closed));
  assert.equal(unavailable, Number(fallback));
  checkWire(invite, room);
  assert.deepEqual(errors, []);
  console.log('Chromium +', guestEngine.name(), fallback ? 'guest fallback' : 'parallel hello',
    'OK: opt-in, spare sockets closed, one game route, lobby, chat, motion, exit,',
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
