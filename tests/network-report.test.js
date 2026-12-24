import test from 'node:test';
import assert from 'node:assert/strict';

const fresh = name => import(`../src/network-report.js?test=${name}`);

test('diagnosis renders independently of DOM and does not submit forms', async () => {
  const { networkReport, noteNetwork } = await fresh('html');
  assert.match(networkReport(), /Диагностика связи/);
  noteNetwork('cloud', 401);
  const html = networkReport();
  assert.match(html, /<details class="netReport"><summary>Почему не подключается\?/);
  assert.match(html, /HTTP 401/);
  assert.match(html, /войди в аккаунт/);
  assert.match(html, /<button type="button" data-net-copy>Скопировать/);
  assert.match(html, /href="\.\/connect\.html"/);
  assert.doesNotMatch(html, /data-action|<script|https?:/);
});

test('rejects unknown stages, arbitrary messages, objects and invalid HTTP codes', async () => {
  const { networkReport, noteNetwork } = await fresh('privacy');
  const empty = networkReport();
  for (const stage of ['__proto__', 'constructor', 'player', 'toString', 'nickname']) noteNetwork(stage, 401);
  assert.equal(networkReport(), empty);
  const payloads = ['</textarea><script>alert(1)</script>', 'https://example.test?token=key',
    'Nick 192.0.2.1', 'constructor', '__proto__', 'AB52C0', '404', 1, 200.1, 600, 12345678,
    Infinity, null, new Error('test secret'), { toString() { throw Error('coercion'); } }];
  noteNetwork('direct', undefined);
  const generic = networkReport();
  assert.match(generic, /Прямая связь — ошибка/);
  for (const payload of payloads) {
    noteNetwork('direct', payload);
    assert.equal(networkReport(), generic);
  }
});

test('retains the latest stage only and clears just the room attempt', async () => {
  const { networkReport, noteNetwork, clearRoomReport } = await fresh('lifetime');
  noteNetwork('cloud', 'timeout');
  noteNetwork('rooms', 'network');
  const initial = networkReport();
  assert.match(initial, /Нет ответа от облака и списка комнат/);
  noteNetwork('signal', 'socket-error');
  noteNetwork('invite', 'expired');
  noteNetwork('direct', 'webrtc');
  noteNetwork('relay', 'busy');
  assert.equal(networkReport().match(/<dt>/g).length, 6);
  clearRoomReport();
  assert.equal(networkReport(), initial);
  noteNetwork('rooms', 200);
  noteNetwork('cloud', 'connected');
  assert.doesNotMatch(networkReport(), /нет ответа|ошибка сети|Почему не подключается/);
  noteNetwork('signal', 'peer-unavailable');
  assert.match(networkReport(), /Проверь код комнаты/);
  noteNetwork('signal', 'open');
  noteNetwork('direct', 'webrtc');
  noteNetwork('relay', 'connected');
  assert.match(networkReport(), /Есть связь через сервер/);
  noteNetwork('relay', 503);
  assert.match(networkReport(), /Ошибка на стороне сервера/);
  noteNetwork('relay', 'offline');
  assert.match(networkReport(), /Подключись к интернету/);
});

test('one delegated copy listener uses the selected snapshot, with a manual fallback', async t => {
  const { networkReport, noteNetwork } = await fresh('copy');
  const handlers = [];
  const writes = [];
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  t.after(() => {
    delete globalThis.document;
    if (saved) Object.defineProperty(globalThis, 'navigator', saved);
    else delete globalThis.navigator;
  });
  globalThis.document = { addEventListener(type, cb) { assert.equal(type, 'click'); handlers.push(cb); } };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {
    clipboard: { async writeText(value) { writes.push(value); } },
  } });
  noteNetwork('rooms', 429);
  noteNetwork('signal', 'untrusted-name');
  const snapshot = networkReport().match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)[1];
  noteNetwork('rooms', 200);
  networkReport();
  assert.equal(handlers.length, 1);
  const [click] = handlers;
  await click({ target: { closest() { return null; } } });
  assert.equal(writes.length, 0);
  let selected = false;
  const text = { hidden: true, defaultValue: snapshot, focus() {}, select() { selected = true; } };
  const feedback = {};
  const panel = { querySelector: key => key === 'textarea' ? text : feedback };
  const target = { closest: key => key === '.netReport button[data-net-copy]' ? { closest: () => panel } : null };
  await click({ target });
  assert.deepEqual(writes, [snapshot]);
  assert.match(snapshot, /HTTP 429/);
  assert.doesNotMatch(snapshot, /untrusted-name|HTTP 200/);
  assert.equal(feedback.textContent, 'Скопировано');
  delete navigator.clipboard;
  await click({ target });
  assert.equal(text.hidden, false);
  assert.equal(selected, true);
});
