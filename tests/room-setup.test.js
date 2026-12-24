import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { newProfile } from '../src/profile.js';
import { ROOM_SIZE, SPECTATOR_LIMIT } from '../src/netcode.js';
import { COURSES } from '../src/tracks.js';
import { BATTLE_TASKS, DEFAULT_TASK } from '../src/battle.js';

const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.css')) return { format: 'module', source: '', shortCircuit: true };
    return next(url, context);
  },
});
const { invitation, validListing, roomRow } = await import('../src/directory.js');
const { roomFields, roomOptions, privateOptions, bindRoomFields } = await import('../src/room-setup.js');
hooks.deregister();

test('open listings show the real grid size and only offer seats with room to join', () => {
  for (let size = 2; size <= ROOM_SIZE; size++) {
    const net = {
      isHost: true, ready: true, discoverable: true, roster: [{ name: 'Беркут' }],
      track: 0, rules: { daylight: 1, lapLimit: 3 }, driverLimit: size,
    };
    const listed = () => ({ code: 'RACER3', ...invitation(net) });
    assert.equal(listed().driverLimit, size === ROOM_SIZE ? undefined : size);
    assert.equal(validListing(listed()), true);
    assert.ok(roomRow(listed()).includes('1 / ' + size));
    assert.match(roomRow(listed()), /data-action="join-open"/);
    for (const n of [1, 0, 2.5, ROOM_SIZE + 1, '4', null]) {
      assert.equal(validListing({ ...listed(), driverLimit: n }), false);
    }
    net.roster = Array.from({ length: size }, (_, i) => ({ name: 'Пилот ' + i }));
    assert.equal(invitation(net), null);
    net.allowSpectators = true;
    assert.equal(validListing(listed()), true);
    assert.equal(validListing({ ...listed(), seats: size + 1 }), false);
    assert.doesNotMatch(roomRow(listed()), /data-action="join-open"/);
    assert.match(roomRow(listed()), /data-action="watch-open"/);
    net.spectators = SPECTATOR_LIMIT;
    assert.equal(invitation(net), null);
    net.roster.pop();
    net.pairBattle = 'score';
    assert.equal(invitation(net), null);
  }
});

test('every route is a map button and unavailable options stay out of dedicated rooms', () => {
  const p = newProfile();
  for (const privateRoom of [true, false]) {
    const html = roomFields(p, privateRoom);
    for (const t of COURSES) assert.ok(html.includes('data-room-route="' + t.id + '"'));
    assert.equal(html.match(/class="map"/g).length, COURSES.length);
    assert.equal(html.includes('data-battle="task"'), privateRoom);
    assert.match(html, /value="8" selected/);
    assert.doesNotMatch(roomFields(p, privateRoom, true), /data-battle=|type="checkbox"|driverLimit|openDriverLimit/);
  }
});

test('private battles retain the regular grid, viewer and lap choices on mode changes', () => {
  const p = newProfile();
  p.lapLimit = 5;
  const net = { p, h: { save() {}, drawSetup() {} } };
  const modes = ['', 'score', 'task'].map(battle => ({
    dataset: { battle }, setAttribute(key, value) { this[key] = value; },
  }));
  const fields = {
    raceSetup: { dataset: { mode: '' }, querySelectorAll: selector => selector === '[data-battle]' ? modes : [] },
    openTrack: { value: '1', addEventListener() {} }, openLight: { value: '3' }, openFormat: {},
    driverLimit: { value: '4' }, openDriverLimit: { value: '6' }, allowSpectators: { checked: false },
    roomCapacity: { value: '10' }, taskId: { value: DEFAULT_TASK }, viewerHint: {}, pairInfo: {},
    driverCount: {}, pairCount: {}, taskField: {}, pairSeats: {}, battleBrief: {}, privateNote: {},
  };
  const previous = globalThis.document;
  try {
    globalThis.document = { getElementById: id => fields[id] ?? null };
    bindRoomFields(p, true);
    modes[1].onclick();
    assert.deepEqual(privateOptions(net), {
      driverLimit: 2, allowSpectators: true, spectatorLimit: 8, pairBattle: 'score', taskId: '',
    });
    assert.match(fields.pairSeats.textContent, /2 пилота \+ 8 зрителей/);
    modes[2].onclick();
    assert.equal(modes[2]['aria-pressed'], 'true');
    assert.equal(modes[1]['aria-pressed'], 'false');
    for (const task of BATTLE_TASKS) {
      fields.taskId.value = task.id;
      fields.taskId.onchange();
      assert.equal(fields.battleBrief.textContent, task.description);
      assert.equal(privateOptions(net).taskId, task.id);
    }
    for (const total of [2, 3, 9, 18]) {
      fields.roomCapacity.onchange({ target: { value: String(total) } });
      const options = privateOptions(net);
      assert.equal(options.driverLimit, 2);
      assert.equal(options.allowSpectators, total > 2);
      assert.equal(options.allowSpectators ? options.spectatorLimit : 0, total - 2);
    }
    fields.allowSpectators.checked = false;
    fields.allowSpectators.onchange();
    assert.equal(fields.roomCapacity.value, '2');
    fields.allowSpectators.checked = true;
    fields.allowSpectators.onchange();
    assert.equal(fields.roomCapacity.value, '18');
    assert.equal(roomOptions(net).driverLimit, 6);
    assert.equal(roomOptions(net).pairBattle, '');
    modes[0].onclick();
    const regular = privateOptions(net);
    assert.equal(regular.driverLimit, 4);
    assert.equal(regular.allowSpectators, false);
    assert.equal(regular.pairBattle, '');
    assert.equal(p.lapLimit, 5);
  } finally {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  }
});
