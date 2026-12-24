// Exercise the real service worker entirely in memory. No permission prompts,
// subscriptions, network traffic or OS notifications.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const template = readFileSync(new URL('../scripts/worker.js', import.meta.url), 'utf8');
const game = 'https://game.test/baltym-drift/';
const mini = 'https://game.test/mini/';

function setup(scope = game, windows = []) {
  const handlers = {}, calls = [];
  runInNewContext(template, {
    URL,
    self: {
      addEventListener(name, fn) { handlers[name] = fn; },
      registration: {
        scope,
        async showNotification(title, options) { calls.push({ title, ...options }); },
      },
      clients: {
        async matchAll(options) {
          calls.push({ ...options });
          return windows;
        },
        async openWindow(url) { calls.push({ open: url }); },
      },
    },
  });
  async function dispatch(name, event) {
    const pending = [];
    handlers[name]({ ...event, waitUntil: p => pending.push(p) });
    assert.equal(pending.length, 1);
    assert.equal(typeof pending[0].then, 'function');
    await pending[0];
    return calls;
  }
  return {
    push: text => dispatch('push', { data: text == null ? null : { json: () => JSON.parse(text) } }),
    click: () => dispatch('notificationclick', {
      notification: { close: () => calls.push('close'), data: { url: 'https://elsewhere.test/' } },
    }),
  };
}

test('push displays only scoped icon and text, ignoring arbitrary navigation and image fields', async () => {
  for (const scope of [game, mini, 'https://game.test/play/']) {
    const message = {
      title: '  Новый Кубок  ', body: 'Два\nзаезда', tag: 'cup',
      url: 'https://elsewhere.test/', icon: '/other.png', image: '/banner', actions: [{ action: 'open' }],
    };
    assert.deepEqual(await setup(scope).push(JSON.stringify(message)), [{
      title: 'Новый Кубок', body: 'Два заезда', tag: 'baltym-drift:' + scope + ':cup', icon: scope + 'icon-192.png',
    }]);
  }
});

test('missing, malformed and empty push payloads still show one game notification', async () => {
  for (const message of [null, '', 'not json', 'null', '[]', '{}', '{"title":3,"tag":[],"body":"  "}']) {
    assert.deepEqual(await setup().push(message), [{
      title: 'Балтым Дрифт', body: 'Открой игру, чтобы посмотреть новости.',
      tag: 'baltym-drift:' + game + ':news', icon: game + 'icon-192.png',
    }]);
  }
});

test('fields are bounded independently without splitting emoji', async () => {
  const text = '🏁'.repeat(250);
  const [notice] = await setup().push(JSON.stringify({ title: text, body: text, tag: text }));
  assert.equal(notice.title, '🏁'.repeat(80));
  assert.equal(notice.body, '🏁'.repeat(240));
  assert.equal(notice.tag, 'baltym-drift:' + game + ':' + '🏁'.repeat(64));
});

const match = { type: 'window', includeUncontrolled: true };

test('click focuses the existing game without navigating, reloading or replacing an invitation', async () => {
  for (const url of [game + '?room=RACER3&meet=1', game + 'index.html?lite=1#cup', game]) {
    const events = [];
    const current = {
      url,
      async focus() { events.push('focus'); },
      navigate() { events.push('navigate'); },
    };
    const calls = await setup(game, [current, { url: game, focus: () => events.push('duplicate') }]).click();
    assert.deepEqual(calls, ['close', match]);
    assert.deepEqual(events, ['focus']);
  }
});

test('click ignores other sites, apps, subpages and embedded games and opens only the registered scope', async () => {
  const focused = [];
  const windows = [
    { url: game }, { url: 'https://elsewhere.test/mini/' }, { url: mini + 'stats/' },
    { url: mini + 'index.html.bak' }, { url: mini, frameType: 'nested' },
  ].map(item => ({ ...item, focus: () => focused.push(item.url) }));
  assert.deepEqual(await setup(mini, windows).click(), ['close', match, { open: mini }]);
  assert.deepEqual(focused, []);
});

test('a stale window does not prevent focusing the next game or opening the app', async () => {
  const stale = { url: game, async focus() { throw Error('closed'); } };
  let focused = false;
  const next = { url: game + '#garage', focus: () => { focused = true; } };
  assert.deepEqual(await setup(game, [stale, next]).click(), ['close', match]);
  assert.ok(focused);
  assert.deepEqual(await setup(game, [stale]).click(), ['close', match, { open: game }]);
  assert.deepEqual(await setup(game).click(), ['close', match, { open: game }]);
});
