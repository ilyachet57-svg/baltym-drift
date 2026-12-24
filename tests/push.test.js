import test from 'node:test';
import assert from 'node:assert/strict';
import { PushClient, pushContext } from '../src/push.js';

// Synthetic values, no browser services, users or outbound HTTP.
const publicKey = Buffer.from([4, ...Array(64).fill(255)]).toString('base64url');
function fixture(permission = 'default', subscribed = false) {
  const events = [], storage = new Map();
  const sub = {
    toJSON: () => ({ endpoint: 'https://push.invalid/test', keys: { auth: 'fixture' } }),
    async unsubscribe() { events.push('local-off'); manager.sub = null; return true; },
  };
  const manager = {
    sub: subscribed ? sub : null,
    async getSubscription() { return this.sub; },
    async subscribe(options) {
      events.push('prompt');
      assert.equal(options.userVisibleOnly, true);
      assert.equal(Buffer.from(options.applicationServerKey).toString('base64url'), publicKey);
      env.Notification.permission = 'granted';
      return this.sub = sub;
    },
  };
  const env = {
    isSecureContext: true, location: new URL('https://game.invalid/'),
    navigator: { userAgent: 'Desktop', standalone: true, serviceWorker: {
      ready: Promise.resolve({ pushManager: manager }),
    } },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    PushManager: class {}, Notification: { permission },
  };
  env.top = env;
  const server = {
    active: subscribed,
    async send(action, json) {
      events.push(action || 'key');
      if (!action) return { publicKey };
      assert.deepEqual(json, sub.toJSON());
      if (action === 'subscribe') this.active = true;
      if (action === 'unsubscribe') this.active = false;
      return { subscribed: this.active };
    },
  };
  const make = () => new PushClient(env, () => {}, (action, json) => server.send(action, json));
  return { client: make(), make, env, manager, server, events, storage };
}

test('standalone suggestion, explicit prompt in the same click, persisted status, test and local removal', async () => {
  const { client, make, events, storage } = fixture();
  await client.check(false);
  assert.equal(client.suggest, true);
  assert.deepEqual(events, []);
  await client.check();
  assert.equal(make().suggest, false);
  assert.deepEqual(events, ['key']);
  await client.test();
  const pending = client.enable();
  assert.deepEqual(events, ['key', 'prompt']);
  await Promise.all([pending, client.enable()]);
  assert.equal(client.state, 'on');
  const next = make();
  await next.check(false);
  assert.equal(next.state, 'on');
  await next.test();
  await next.disable();
  assert.equal(next.state, 'off');
  assert.deepEqual(events.slice(2, 7), ['subscribe', 'status', 'test', 'unsubscribe', 'local-off']);
  assert.deepEqual([...storage.values()], ['off']);
  const before = events.length;
  await make().check(false);
  assert.equal(events.length, before);
});

test('granted alone never subscribes, a saved subscription can be reconciled without a new prompt', async () => {
  const first = fixture('granted');
  await first.client.check(false);
  assert.deepEqual(first.events, []);
  const existing = fixture('granted', true);
  existing.server.active = false;
  await existing.client.check(false);
  assert.deepEqual(existing.events, ['status', 'subscribe']);
  assert.equal(existing.client.state, 'on');
});

test('denial and revoked permission do not lead to silent registration', async () => {
  const { client, env, manager, events } = fixture();
  await client.check();
  manager.subscribe = async () => { env.Notification.permission = 'denied'; throw Error('denied'); };
  await client.enable();
  assert.equal(client.state, 'denied');
  await client.check(false);
  await client.enable();
  assert.deepEqual(events, ['key']);
  const revoked = fixture('denied', true);
  await revoked.client.check();
  assert.equal(revoked.client.state, 'denied');
  assert.deepEqual(revoked.events, []);
});

test('HTTPS, iPhone, iPad and Telegram are distinguished from an ordinary site with SDK loaded', () => {
  const { env } = fixture();
  env.Telegram = { WebApp: {} };
  env.baltymMiniLaunch = true;
  assert.equal(pushContext(env).reason, '');
  env.location.hash = '#tgWebAppData=example';
  assert.equal(pushContext(env).reason, 'telegram');
  env.location.hash = '';
  env.navigator.standalone = false;
  for (const ua of ['iPhone', 'Macintosh']) {
    env.navigator.userAgent = ua;
    env.navigator.maxTouchPoints = 5;
    assert.equal(pushContext(env).reason, 'install');
  }
  env.navigator.standalone = true;
  assert.equal(pushContext(env).reason, '');
  env.location = new URL('http://game.invalid/');
  assert.equal(pushContext(env).reason, 'https');
  env.location.protocol = 'https:';
  delete env.PushManager;
  assert.equal(pushContext(env).reason, 'unsupported');
});

test('test throttling and temporary failure leave unsubscribe available, expiry requires another click', async () => {
  const { client, server, manager, events } = fixture('granted', true);
  await client.check();
  const original = server.send;
  for (const error of ['limit', 'delivery', 'expired']) {
    server.send = async (action, data) => {
      if (action === 'test') throw Error(error);
      return original.call(server, action, data);
    };
    await client.test();
    assert.equal(client.state, error === 'expired' ? 'off' : 'on');
    if (error === 'limit') assert.match(client.note, /30 секунд/);
  }
  assert.equal(manager.sub, null);
  assert.ok(client.key);
  assert.ok(!events.includes('prompt'));
});

test('a failed removal may be retried on launch but never silently converted back to an opt-in', async () => {
  const { client, manager, make, events } = fixture('granted', true);
  await client.check(false);
  manager.sub.unsubscribe = async () => { throw Error('offline'); };
  await client.disable();
  assert.equal(client.state, 'error');
  await make().check(false);
  assert.deepEqual(events, ['status', 'unsubscribe', 'unsubscribe']);
});

test('bad server key and unconfirmed server registration never enable test sends', async () => {
  const { client, server, events } = fixture();
  server.send = async () => ({ publicKey: 'not-a-key' });
  await client.check();
  await client.enable();
  assert.equal(client.state, 'error');
  assert.deepEqual(events, []);
  server.send = async action => !action ? { publicKey } : { subscribed: false };
  await client.check();
  await client.enable();
  assert.equal(client.state, 'error');
  assert.deepEqual(events, ['prompt']);
});
