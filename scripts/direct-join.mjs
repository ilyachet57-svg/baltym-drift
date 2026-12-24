// Run from the game root with node scripts/direct-join.mjs.
// Two isolated users on one computer, no signalling servers, STUN, TURN or microphone.
// The browser creates the actual peer connections and exchanges actual data-channel packets.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const base = 'http://127.0.0.1:5681';
const server = await createServer({
  cacheDir: 'qa/vite-direct-join',
  server: { host: '127.0.0.1', port: 5681, strictPort: true, hmr: false, open: false, watch: null },
});
const pilots = [], errors = [];
let browser, phase = 'start';
const tap = (page, action) => page.locator('[data-action="' + action + '"]:visible').first().tap();

async function pilot(name, width, height) {
  const page = await browser.newPage({
    locale: 'ru-RU', viewport: { width, height }, deviceScaleFactor: 1,
    isMobile: true, hasTouch: true, serviceWorkers: 'block', permissions: [],
  });
  pilots.push(page);
  page.setDefaultTimeout(18000);
  page.on('pageerror', e => errors.push(e.name));
  page.on('popup', () => errors.push('Unexpected popup'));
  await page.context().routeWebSocket('**/*', ws => ws.close());
  await page.context().route('**/*', route => {
    const req = route.request();
    if (new URL(req.url()).origin === base && req.method() === 'GET') return route.continue();
    return route.abort();
  });
  await page.addInitScript(({ base, name }) => {
    if (location.origin !== base || window !== top) return;
    const rtc = window.RTCPeerConnection;
    window.testConnections = [];
    window.mediaRequests = 0;
    window.RTCPeerConnection = class extends rtc {
      constructor(config) {
        super({ ...config, iceServers: [] });
        window.testConnections.push(this);
      }
      setConfiguration(config) {
        super.setConfiguration({ ...config, iceServers: [] });
      }
    };
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => {
      window.mediaRequests++;
      throw new DOMException('Media unavailable', 'NotAllowedError');
    };
    localStorage.setItem('baltym-drift-v1', JSON.stringify({
      name, enrolled: true, country: 'RU', settings: { sound: false, quality: 'low' },
    }));
    localStorage.setItem('baltym-results-v1', JSON.stringify({
      policy: 'off', analysis: false, key: '', tag: '', pending: [], local: {},
    }));
  }, { base, name });
  await page.goto(base + '/?lite=1#rooms', { waitUntil: 'domcontentloaded' });
  await tap(page, 'online-code');
  await tap(page, 'direct-invite');
  return page;
}

async function outgoing(page) {
  await page.waitForFunction(() => document.querySelector('textarea#directOut')?.value?.trim());
  const text = (await page.locator('#directOut').inputValue()).trim();
  assert.ok(/^ICE1-[\w-]+$/.test(text) && text.length <= 4096);
  return text;
}

async function chat(from, to, message) {
  await from.locator('#chatText').fill(message);
  await from.locator('#chatForm button').tap();
  await to.locator('#chatLog').getByText(message, { exact: true }).waitFor();
}

async function closed(page) {
  await page.locator('body[data-screen="home"]').waitFor();
  await page.waitForFunction(() => !window.baltym.network.active &&
    window.testConnections.every(pc => pc.connectionState === 'closed'));
}

try {
  await server.listen();
  browser = await chromium.launch({
    headless: true,
    args: ['--mute-audio', '--disable-background-networking', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
  });
  phase = 'open private lobby screens';
  const host = await pilot('Север', 844, 390);
  const guest = await pilot('Метель', 390, 844);
  phase = 'reject bad invitation';
  await guest.locator('#directIn').fill('Неверное приглашение');
  await tap(guest, 'direct-accept');
  await guest.locator('#directNote.warning').filter({ hasText: /приглашени/i }).waitFor();
  assert.equal(await guest.locator('.lobby').count(), 0);
  assert.equal(await guest.evaluate(() => window.testConnections.length), 0);
  phase = 'manual offer and answer';
  await tap(host, 'direct-host');
  const offer = await outgoing(host);
  phase = 'reject host offer pasted as its own answer';
  await host.locator('#directIn').fill(offer);
  await tap(host, 'direct-finish');
  await host.locator('#directNote.warning').filter({ hasText: /ответ/i }).waitFor();
  assert.ok(await outgoing(host) === offer);
  phase = 'manual offer and answer';
  await guest.locator('#directIn').fill(offer);
  await tap(guest, 'direct-accept');
  const answer = await outgoing(guest);
  assert.ok(answer !== offer);
  await host.locator('#directIn').fill(answer);
  await tap(host, 'direct-finish');
  phase = 'connected lobby';
  await Promise.all(pilots.map(async page => {
    const lobby = page.locator('.lobby');
    await lobby.waitFor();
    await lobby.getByText(page === host ? 'Метель' : 'Север', { exact: false }).first().waitFor();
    assert.ok(await page.evaluate(() => ![location.href, JSON.stringify(localStorage), JSON.stringify(sessionStorage)]
      .some(value => value.includes('ICE1-'))));
    assert.ok(await page.evaluate(() => window.testConnections.some(pc =>
      pc.connectionState === 'connected' && !pc.getConfiguration().iceServers.length)));
  }));
  console.log('Bad invitation rejected, local WebRTC lobby connected at both screen sizes');
  phase = 'two-way lobby chat';
  for (const page of pilots) await tap(page, 'race-chat');
  await chat(host, guest, 'Заходим в пару?');
  await chat(guest, host, 'Готов');
  for (const page of pilots) await tap(page, 'continue-online');
  phase = 'start tandem';
  await tap(host, 'launch');
  await Promise.all(pilots.map(page => page.locator('body[data-screen="drive"]').waitFor()));
  phase = 'drive and exchange remote positions';
  for (const page of pilots) await page.keyboard.down('w');
  await Promise.all(pilots.map(page => page.waitForFunction(() => {
    const n = window.baltym?.network;
    const driver = n?.drivers.values().next().value;
    // The interpolator trims consumed packets. Inspect the sequence and the
    // remote speed from the latest packet rather than the queue length.
    const packet = driver?.list.at(-1)?.a;
    return n?.live && n.ready && n.drivers.size === 1 && packet?.[0] > 4 &&
      Math.hypot(packet[4], packet[5]) > 200 &&
      +document.getElementById('kmh')?.textContent > 8;
  })));
  for (const page of pilots) await page.keyboard.up('w');
  console.log('Two-way lobby chat, host launch and driving with remote position updates OK');
  phase = 'leave and close both peer connections';
  await tap(guest, 'exit');
  await tap(guest, 'leave');
  // With only one other player the direct room also closes for the host.
  await Promise.all(pilots.map(closed));
  for (const page of pilots) assert.equal(await page.evaluate(() => window.mediaRequests), 0);
  assert.deepEqual(errors, []);
  console.log('Both players back in menu, connections closed, no microphone or page errors');
} catch (e) {
  // Do not log SDP descriptions, local addresses, offer or answer codes.
  console.error('Direct test failed:', phase, e.name, errors);
  for (const page of pilots) console.error(await page.evaluate(() => ({
    screen: document.body.dataset.screen,
    panel: document.querySelector('.window h2')?.textContent,
    actions: [...document.querySelectorAll('#overlay [data-action]')].map(button => button.dataset.action),
    peers: window.testConnections?.map(pc => [pc.connectionState, pc.iceGatheringState]),
    roster: window.baltym?.network.roster?.length,
    drivers: [...window.baltym?.network.drivers.values() ?? []].map(d => d.list.length),
    speed: document.getElementById('kmh')?.textContent,
  })).catch(() => null));
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server.close();
}
