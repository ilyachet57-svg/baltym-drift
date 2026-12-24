// Node 24+. Run with a checkout of the matching game server:
// node scripts/spectator-load51.mjs path/to/.sites-checkout
// Full Multiplayer clients on loopback HTTP and SQLite, no WebGL or WebRTC.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { Worker } from 'node:worker_threads';
import { newProfile } from '../src/profile.js';
import { ROOM_SIZE, SPECTATOR_LIMIT, packet } from '../src/netcode.js';
import { COURSE_BY_ID } from '../src/tracks.js';
import { Run } from '../src/session.js';

assert.ok(process.argv[2], 'Pass the server checkout path');
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.css')) return { format: 'module', shortCircuit: true, source: '' };
    return next(url, context);
  },
});
const { Multiplayer } = await import('../src/multiplayer.js');
const { validListing } = await import('../src/directory.js');
hooks.deregister();
globalThis.window = { addEventListener() {} };
globalThis.document = {
  hidden: false, addEventListener() {}, querySelectorAll: () => [], getElementById: () => null,
  querySelector: () => null,
};
globalThis.location = new URL('http://localhost/');
const worker = new Worker(new URL('./load35-server.mjs', import.meta.url),
  { workerData: { root: resolve(process.argv[2]) }, env: {} });
const [{ origin }] = await once(worker, 'message');
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
const counts = async () => {
  const result = once(worker, 'message');
  worker.postMessage('counts');
  return (await result)[0];
};
const localFetch = globalThis.fetch;
let peak = 0, peakSeats = 0, requests = 0, compact = 0;
const errors = [];
globalThis.fetch = async (url, init) => {
  if (url !== 'http://127.0.0.1:8796/api/radio') {
    errors.push('Unexpected destination');
    throw Error('Loopback only');
  }
  const req = JSON.parse(init.body);
  if (req.seats) {
    const seats = Object.values(req.seats);
    peakSeats = Math.max(peakSeats, seats.length);
    if (!seats.every(n => n > 0 && n < ROOM_SIZE)) errors.push('Viewer in driver seats');
  }
  if (req.poses) compact++;
  requests++;
  peak = Math.max(peak, Buffer.byteLength(init.body));
  const response = await localFetch(origin + '/api/radio',
    { ...init, redirect: 'error', headers: { ...init.headers, Origin: origin } });
  if (!response.ok) errors.push(response.status);
  return response;
};
async function listingRoom() {
  const response = await localFetch(origin + '/api/radio?kind=all',
    { redirect: 'error', headers: { Origin: origin } });
  assert.equal(response.status, 200);
  const { rooms } = await response.json();
  return rooms.find(r => r.code === 'RACER3');
}
const all = [];
function create() {
  const p = newProfile();
  p.track = 8;
  p.lapLimit = 0;
  p.name = 'Балтым Пилот ' + all.length;
  const n = new Multiplayer({
    p, toast() {}, remove() {}, introduce() {}, drawSetup() {}, save() {}, home() { n.racing = false; },
    openDialog(id, html) { n.dialog = id; if (html.includes('class="warning"')) errors.push('warning'); },
    startRace(track, slot) {
      n.prepare();
      n.racing = true;
      if (!n.spectator) n.run = new Run(COURSE_BY_ID[track], {}, slot, 'online');
    },
    leaveRace() { n.racing = false; },
    isLobby: () => n.dialog === 'lobby' && !n.racing,
    isRacing: () => n.racing,
  });
  all.push(n);
  return n;
}
async function wait(condition, stage, timeout = 14500) {
  const deadline = performance.now() + timeout;
  while (!condition() && !errors.length && performance.now() < deadline) await sleep(25);
  assert.ok(condition() && !errors.length, JSON.stringify({stage, errors: errors.slice(0, 5), requests, peak,
    ready: all.filter(n => n.ready).length, live: all.filter(n => n.live).length,
    pilots: all[0].roster.length, viewers: all[0].spectators, slots: all.map(n => n.slot)}));
}
let drive;
try {
  const host = create(), code = 'RACER3';
  await host.connect(true, code, false, false, null, true, 'host', null, { allowSpectators: true });
  assert.ok(host.ready && host.radio.compact);
  const pilots = [host, ...Array.from({ length: ROOM_SIZE - 1 }, () => create())];
  const viewers = Array.from({ length: SPECTATOR_LIMIT }, () => create());
  await Promise.all(pilots.slice(1).map(n => n.connect(false, code, false, false, null, true)));
  await wait(() => pilots.every(n => n.ready && n.roster.length === ROOM_SIZE), 'roster');
  host.launch();
  await wait(() => pilots.every(n => n.live && n.racing), 'launch');
  drive = setInterval(() => {
    for (const n of pilots) {
      n.run.car.vx = 6;
      n.run.car.x += 0.2;
      n.publish(n.run, performance.now());
    }
  }, 33);
  await wait(() => pilots.every(n => n.opponents(performance.now()).length === ROOM_SIZE - 1), 'motion');
  const listing = await listingRoom();
  assert.ok(validListing(listing) && listing.allowSpectators && listing.live && listing.seats === ROOM_SIZE);
  assert.equal(listing.spectators, 0);
  assert.equal(listing.track, 8);
  assert.equal(listing.laps, 1);
  await Promise.all(viewers.map(n => n.watch(listing.code, 'join', !listing.direct)));
  await wait(() => all.every(n => n.ready && n.live && n.racing && n.spectators === SPECTATOR_LIMIT), 'late join');
  await wait(() => viewers.every(n => n.opponents(performance.now()).length === ROOM_SIZE), 'visible');
  assert.ok(all.every(n => n.track === 8 && n.rules.lapLimit === 1 && n.p.lapLimit === 0));
  assert.ok(viewers.every(n => n.roster.length === ROOM_SIZE && !n.roster.some(p => p.voicePeer)));
  assert.deepEqual([...host.connections.keys()].sort((a, b) => a - b), Array.from({ length: 23 }, (_, i) => i + 1));
  assert.equal(peakSeats, ROOM_SIZE - 1);
  const db = await counts();
  assert.equal(db.guests, 23);
  assert.equal(await listingRoom(), undefined, 'hide a full race with a full audience');
  const viewer = viewers[0];
  viewer.hostConn.send({ op: 'ready', race: host.raceNo });
  viewer.hostConn.send({ op: 'talk', text: 'viewer' });
  viewer.hostConn.send({ op: 'motion', race: host.raceNo, slot: 1, state: packet(pilots[1].run, 999999) });
  host.chatSend('пилоты');
  await wait(() => pilots.every(n => n.meeting.log.length === 1), 'chat');
  await sleep(1400);
  assert.equal(host.finished.size, 0);
  assert.ok(viewers.every(n => n.meeting.log.length === 0));
  assert.ok(all.every(n => [...n.drivers.values()].every(d => d.list.at(-1).a[0] < 999999)));
  const visible = all.map(n => n.opponents(performance.now()).length);
  assert.equal(visible.reduce((a, b) => a + b, 0), 8 * 7 + 16 * 8);
  clearInterval(drive);
  for (const n of pilots) n.returnToLobby();
  await wait(() => all.every(n => n.ready && !n.live && !n.racing), 'standings');
  await wait(() => all.every(n => n.finished.size === ROOM_SIZE), 'finished');
  assert.ok(compact > 0);
  assert.ok(peak <= 160 * 1024);
  console.log({ pilots: pilots.length, viewers: viewers.length, db, visible, peak, compact, peakSeats, requests, errors });
} finally {
  clearInterval(drive);
  for (const n of all.reverse()) n.leave();
  await sleep(100);
  await worker.terminate();
}
