import test from 'node:test';
import assert from 'node:assert/strict';
import { accessProblem, prepareAccess } from '../src/cloud-access.js';
import { checkIssuedCode, cloudRequest } from '../src/cloud.js';
import { GITHUB } from '../src/hosts.js';

const challenge = { clientId: '1234', nonce: 'X'.repeat(32) };
const offline = () => { throw new TypeError('network'); };
const status = code => Object.assign(new Error('cloud'), { status: code });

test('retry only public preparation, never a login, recovery, write or code issuance', async () => {
  let calls = 0;
  for (const action of ['create', 'telegram', 'miniapp', 'restore', 'save', 'logout']) {
    await assert.rejects(prepareAccess(() => calls++, action), /action/);
  }
  assert.equal(calls, 0);
});

test('retry once after a short outage and stop after a second failure', async () => {
  let calls = 0;
  assert.equal(await prepareAccess(() => ++calls === 1 ? offline() : challenge, 'challenge'), challenge);
  assert.equal(calls, 2);
  calls = 0;
  await assert.rejects(prepareAccess(() => { calls++; throw status(503); }, 'options'), { status:503 });
  assert.equal(calls, 2);
});

test('do not retry after navigating away, rate limit or permission errors', async () => {
  let count = 0;
  for (const code of [403, 429, 401]) {
    await assert.rejects(prepareAccess(() => { count++; throw status(code); }, 'challenge'), { status:code });
  }
  await assert.rejects(prepareAccess(() => { count++; offline(); }, 'challenge', () => false));
  assert.equal(count, 4);
  assert.match(accessProblem(status(403)), /403/);
  assert.match(accessProblem(status(429)), /пять минут/);
  assert.doesNotMatch(accessProblem(new TypeError()), /Telegram|Safari|Chrome/);
});

test('unreadable responses and incomplete sign-in challenges do not reach the SDK', async t => {
  const prev = globalThis.location;
  globalThis.location = { origin: GITHUB };
  t.after(() => { if (prev === undefined) delete globalThis.location; else globalThis.location = prev; });
  const spy = t.mock.method(globalThis, 'fetch', async () => new Response('<html>error</html>'));
  await assert.rejects(prepareAccess(cloudRequest, 'options'), /format/);
  assert.equal(spy.mock.callCount(), 1);
  assert.equal((await prepareAccess(() => ({clientId:''}), 'options')).clientId, '');
  for (const response of [null, {}, {clientId:'1234'}, {...challenge, clientId:'oops'}, {...challenge, nonce:123}])
    await assert.rejects(prepareAccess(() => response, 'challenge'), /format/);
});

test('only display a recovery code with its complete new device session', () => {
  const data = {id:'A'.repeat(16), token:'B'.repeat(48), rev:0, snapshot:null, code:'C'.repeat(26)};
  assert.doesNotThrow(() => checkIssuedCode(data));
  for (const code of [undefined, '', 'D'.repeat(25), 'D'.repeat(27), 'I'.repeat(26), ['D'.repeat(26)]])
    assert.throws(() => checkIssuedCode({...data, code}), /format/);
  assert.throws(() => checkIssuedCode({...data, token:null}), /invalid/);
});
