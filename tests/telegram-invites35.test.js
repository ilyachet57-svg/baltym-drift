import test from 'node:test';
import assert from 'node:assert/strict';
import { backupLink, pastedInvite, pastedQual } from '../src/invites.js';

test('paste Telegram invites in either client, even before SDK launch', () => {
  for (const kind of ['race', 'meet', 'qual']) {
    const link = 'Заходи на лёд\nhttps://t.me/BaltymDriftLoginBot?startapp=' + kind + '_RACER3&mode=compact';
    assert.deepEqual(pastedInvite(link), { code: kind === 'qual' ? '' : 'RACER3', meet: kind === 'meet' });
    assert.equal(pastedQual(link), kind === 'qual' ? 'RACER3' : '');
  }
  for (const bad of ['AnotherBot?startapp=qual_ABCDEF', 'BaltymDriftLoginBot?startapp=race_000000',
    'BaltymDriftLoginBot?startapp=meet_ABCDEF&startapp=qual_ABCDEF','BaltymDriftLoginBot?startapp=race_ABCDEF0',
    'BaltymDriftLoginBot?startapp=xyz_RACER3', 'BaltymDriftLoginBot?room=ABCDEF']) {
    assert.equal(pastedInvite('https://t.me/' + bad).code, '');
    assert.equal(pastedQual('https://t.me/' + bad), '');
  }
  const link = 'https://ilyachet57-svg.github.io/baltym-drift/#assembly-2101';
  assert.ok(backupLink(new URL(link)).endsWith('#assembly-2101'));
});
