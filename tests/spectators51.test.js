import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import { newProfile } from '../src/profile.js';
import { ROOM_SIZE, SPECTATOR_LIMIT, packet } from '../src/netcode.js';
import { COURSE_BY_ID } from '../src/tracks.js';
import { courseRules } from '../src/rules.js';
import { Run } from '../src/session.js';

// Load the actual protocol without Vite or an external signalling service.
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
    return next(url, context);
  },
});
const { Multiplayer } = await import('../src/multiplayer.js');
hooks.deregister();
globalThis.window = { addEventListener() {} };
globalThis.document = {
  hidden: false,
  addEventListener() {},
  querySelectorAll: () => [],
  querySelector: () => null,
  getElementById: () => null,
};
globalThis.location = new URL('http://localhost/');

function session(t, enabled = true) {
  let seq = 0;
  const clients = [], queue = [];
  function pump() {
    for (let i = 0; queue.length; i++) {
      assert.ok(i < 6000, 'no echo loop');
      queue.shift()();
    }
  }
  function create(spectator = false) {
    const p = newProfile();
    p.name = 'Пилот ' + seq;
    p.track = 7;
    const net = new Multiplayer({
      p, toast() {}, remove() {}, introduce() {}, save() {}, drawSetup() {},
      home() { net.onTrack = false; },
      startRace(track, slot, start) {
        net.onTrack = true;
        net.starts.push({ track, slot, start });
        net.prepare();
      },
      leaveRace() { net.onTrack = false; },
      isRacing: () => net.onTrack,
      isLobby: () => false,
      openDialog(id, html) { net.dialog = { id, html }; },
    });
    Object.assign(net, { active: true, spectator, track: 7, meet: false, rules: courseRules(p),
      code: 'ABCDEF', slot: -1, starts: [], peerID: 'pilot-' + seq++ });
    clients.push(net);
    return net;
  }
  const host = create();
  Object.assign(host, { isHost: true, slot: 0, allowSpectators: enabled });
  host.enterHost();
  t.after(() => { for (const n of clients) n.leave(); });
  function join(spectator, previous) {
    const guest = previous || create(spectator);
    const handlers = {};
    const link = {
      peer: previous ? 'via-0123456789abcdef01234567' : guest.peerID,
      open: true, radio: !!previous,
      on(name, fn) { handlers[name] = fn; },
      close() {
        if (!link.open) return;
        link.open = false;
        handlers.close();
      },
      send(msg) {
        const copy = structuredClone(msg);
        queue.push(() => guest.fromHost(copy));
      },
    };
    guest.hostConn = { open: true, send(msg) { queue.push(() => handlers.data(structuredClone(msg))); } };
    guest.peerID = link.peer;
    const back = previous ? { ticket: guest.ticket, slot: guest.slot, race: guest.raceNo } : undefined;
    host.accept(link, host.epoch);
    const hello = { op: 'hi', ...guest.assign(-1), recoverable: true, back };
    if (spectator) assert.ok(!hello.cfg && !hello.name);
    handlers.data(hello);
    pump();
    return guest;
  }
  return { host, join, pump };
}

test('eight pilots plus sixteen viewers, isolated controls, full room, late join and next heat', async (t) => {
  const { host, join, pump } = session(t);
  assert.equal(ROOM_SIZE, 8);
  assert.equal(SPECTATOR_LIMIT, 16);
  const first = join(true);
  assert.equal(first.dialog.id, 'lobby');
  assert.doesNotMatch(first.dialog.html, /data-action="(lobby-car|race-chat|mic)"/);
  const pilots = [host, ...Array.from({ length: ROOM_SIZE - 1 }, () => join(false))];
  assert.deepEqual(pilots.map(n => n.slot), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.match(join(false).dialog.html, /места пилотов заняты/);
  host.launch();
  pump();
  const runs = pilots.map(n => new Run(COURSE_BY_ID[n.track], {}, n.slot, 'online'));
  for (const [i, n] of pilots.entries()) n.publish(runs[i], performance.now(), true);
  pump();
  const group = [first, ...Array.from({ length: SPECTATOR_LIMIT - 1 }, () => join(true))];
  assert.equal(host.connections.size, 23);
  assert.equal(host.spectators, 16);
  assert.equal(group.at(-1).slot, 23);
  assert.match(join(true).dialog.html, /места зрителей заняты/);
  assert.match(join(false).dialog.html, /Заезд уже идёт/);
  for (const n of [...group, ...pilots]) {
    assert.equal(n.spectators, 16);
    assert.equal(n.roster.length, 8);
    assert.equal(n.starts[0].track, 7);
    assert.equal(n.drivers.size, n.spectator ? 8 : 7);
    assert.equal(n.ranking({ total: 7 }).length, 8);
  }
  for (const n of group) {
    assert.ok(n.roster.every(p => !p.voicePeer && !p.voiceWire && !p.talk));
    assert.ok(n.ranking().every(p => !p.me));
    assert.equal(n.opponents(performance.now()).length, 8);
    n.publish(null, performance.now(), true);
    n.finish(null);
    n.returnToLobby();
    assert.equal(n.chatSend('no'), false);
    assert.equal(n.voice.markup(), '');
    assert.equal(n.onTrack, true);
  }
  const actor = group.at(-1);
  for (const op of ['motion', 'ready', 'body', 'mic', 'talk', 'car', 'audio', 'wire']) {
    actor.hostConn.send({ op, race: host.raceNo, slot: 2, state: packet(runs[2], 90),
      text: 'no', talk: true, cfg: { model: 2 } });
  }
  host.chatSend('чат пилотов');
  pump();
  assert.equal(host.finished.size, 0);
  assert.equal(host.drivers.size, 7);
  assert.equal(host.drivers.get(2).list.at(-1).a[0], 0);
  assert.equal(host.meeting.log.length, 1);
  assert.equal(pilots[1].meeting.log.length, 1);
  assert.equal(actor.meeting.log.length, 0);
  host.publish(runs[0], performance.now(), true);
  await new Promise(resolve => setTimeout(resolve, 65));
  pump();
  assert.equal(actor.drivers.get(0).list.at(-1).a[0], 1);
  actor.leave();
  pump();
  assert.equal(host.spectators, 15);
  const replacement = join(true);
  assert.equal(replacement.slot, 23);
  pilots[7].returnToLobby();
  pump();
  assert.ok(replacement.finished.has(7));
  for (const n of pilots.slice(0, -1)) n.returnToLobby();
  pump();
  assert.equal(host.live, false);
  assert.equal(replacement.dialog.id, 'lobby');
  assert.equal(replacement.onTrack, false);
  host.nextCourse('lobby-course');
  host.launch();
  pump();
  assert.equal(replacement.starts.at(-1).track, 0);
  assert.equal(replacement.starts.length, 2);
  host.leave();
  pump();
  assert.equal(replacement.active, false);
  assert.equal(replacement.onTrack, false);
  assert.match(replacement.dialog.html, /Ведущий закрыл комнату/);
});

test('viewing is opt-in and a reserved viewer cannot block launch or become a driver on resume', (t) => {
  const { host, join, pump } = session(t, false);
  assert.match(join(true).dialog.html, /не открыл просмотр/);
  assert.equal(host.connections.size, 0);
  host.allowSpectators = true;
  const pilot = join(false);
  const viewer = join(true);
  const original = host.connections.get(viewer.slot);
  assert.ok(viewer.ticket);
  original.close();
  assert.ok(original.expireSeat);
  viewer.tryResume = () => {};
  assert.equal(viewer.resumeGuest(), true);
  host.launch();
  pump();
  assert.ok(host.live && pilot.live);
  join(true, viewer);
  assert.equal(viewer.starts.length, 1);
  assert.equal(viewer.drivers.size, 2);
  assert.equal(viewer.ticket, null);
  assert.equal(viewer.live, true);
  assert.equal(host.spectators, 1);
  assert.equal(host.roster.length, 2);
  original.expireSeat();
  assert.equal(host.spectators, 1);
  viewer.leave();
  pump();
  assert.equal(host.spectators, 0);
  assert.ok(host.live && pilot.live);
});
