import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium, webkit } from '@playwright/test';
import { returning } from './returning.mjs';

const wk = process.argv.includes('--webkit');
const remote = process.argv.find((s) => /^https?:/.test(s));
const server = remote ? null : await preview({ preview: { port: 4285, host: '127.0.0.1', open: false } });
const root = remote || server.resolvedUrls.local[0];
let browser;
try {
  browser = await (wk ? webkit : chromium).launch({
    headless: true,
    args: wk ? [] : ['--mute-audio', '--enable-unsafe-swiftshader'],
  });
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
    serviceWorkers: 'block',
    viewport: { width: 932, height: 347 },
    deviceScaleFactor: 1.5,
  });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await returning(p);
  await p.addInitScript(() =>
    localStorage.setItem(
      'baltym-results-v1',
      JSON.stringify({ policy: 'off', key: '', tag: '', pending: [], local: {} })
    )
  );
  await p.goto(root + '#controls');
  await p.locator('.mainSettings').waitFor();
  const tap = async (id, value) =>
    p
      .locator('#overlay [data-action="' + id + '"]' + (value != null ? '[data-value="' + value + '"]' : ''))
      .last()
      .tap();
  const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('baltym-drift-v1')));
  const box = async (selector) => {
    const bounds = await p.locator(selector).boundingBox();
    assert.ok(bounds && bounds.width > 0, selector);
    return bounds;
  };
  const drag = async (selector, x, y) => {
    const b = await box(selector);
    await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5);
    await p.mouse.down();
    await p.mouse.move(x, y, { steps: 10 });
    await p.mouse.up();
  };
  const hold = async (selector, value) => {
    await p.locator(selector).click({ trial: true });
    const y = 0.92 - 0.84 * value;
    const b = await box(selector);
    await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * y);
    await p.mouse.down();
  };
  const percent = async (sel, want) =>
    p.waitForFunction(
      ([sel, want]) => Math.abs(parseFloat(document.querySelector(sel)?.textContent) - want) <= 2,
      [sel, want],
      { timeout: 4200 }
    );
  const gear = async (want) =>
    p.waitForFunction((w) => document.querySelector('#gear')?.textContent === w, want, { timeout: 3500 });
  await p.evaluate(() => {
    const key = 'baltym-drift-v1';
    const driver = JSON.parse(localStorage.getItem(key));
    driver.credits = 30600;
    localStorage.setItem(key, JSON.stringify(driver));
  });
  await p.reload();
  assert.equal(await p.locator('[data-action=assist].active').textContent(), 'Сам');
  assert.equal(await p.locator('#overlay [data-action=setup], #overlay [data-action=handbrake]').count(), 0);
  await tap('steering', 0);
  await tap('pedals');
  for (const id of ['gas-mode', 'clutch-mode', 'hand-mode']) {
    assert.equal(await p.locator('[data-action=' + id + '].active').textContent(), 'Кнопка');
  }
  await tap('gas-mode', 1);
  await tap('hand-mode', 1);
  await tap('clutch-mode', 0);
  await tap('close');
  await tap('assist', 2);
  await tap('response', 2);
  await tap('control-standard');
  const standard = (await read()).settings;
  assert.equal(standard.assist, 0);
  assert.equal(standard.gasMode, 'button');
  assert.equal(standard.handMode, 'button');
  assert.equal(standard.clutch, true);
  assert.equal(standard.response, 2);
  await tap('pedals');
  await tap('gas-mode', 1);
  assert.equal(await p.locator('[data-action=gas-mode].active').textContent(), 'Плавный');
  await hold('.testPedal', 0.5);
  await percent('.testPedal b', 50);
  await p.mouse.up();
  await percent('.testPedal b', 0);
  await tap('gas-mode', 0);
  await hold('.testPedal', 0.5);
  await percent('.testPedal b', 100);
  await p.mouse.up();
  await tap('gas-mode', 1);
  await tap('gear-mode', 1);
  await tap('clutch-mode', 1);
  await tap('strict-clutch');
  await tap('layout');
  const hand = '.padPreview [data-piece=hand]';
  const gas = '.padPreview [data-piece=gas]';
  await p.locator(hand).waitFor();
  assert.ok(!(await p.locator('.home').isVisible()));
  await tap('layout-preset', 2);
  assert.ok((await box(gas)).x < 110);
  await tap('layout-preset', 1);
  assert.ok((await box(hand)).x < 200);
  await drag(hand, 310, 175);
  await tap('piece-plus');
  await tap('piece-plus');
  assert.equal(await p.locator('#pieceScale').textContent(), '110%');
  const moved = await box(hand);
  assert.ok(Math.abs(moved.x + moved.width * 0.5 - 310) < 2);
  const pedal = await box(gas);
  await drag(hand, pedal.x + pedal.width * 0.5, pedal.y + pedal.height * 0.5);
  assert.ok(Math.abs((await box(hand)).x - moved.x) < 2, 'stacked buttons rejected');
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForFunction(() => document.querySelector('.padPreview .driverArea')?.clientWidth < 410);
  await tap('layout-preset', 2);
  assert.ok((await box(gas)).x < 95);
  await tap('save-layout');
  await tap('close');
  await p.setViewportSize({ width: 932, height: 347 });
  await tap('layout');
  await tap('layout-reset');
  await tap('cancel-layout');
  const settings = (await read()).settings;
  assert.equal(settings.layouts.wide.preset, 1);
  assert.equal(settings.layouts.tall.preset, 2);
  assert.ok(Math.abs(settings.layouts.wide.buttons.hand[2] - 1.1) < 0.01);
  assert.ok(settings.manual && settings.clutch && settings.strictClutch);
  await tap('close');
  await p.locator('.homeButtons [data-action=garage]').tap();
  await p.locator('.garage [data-action=setup]').tap();
  await tap('build', 1);
  assert.equal((await read()).credits,30600);
  await tap('tech-confirm');
  assert.equal((await read()).credits,8800);
  const rear = p.locator('input[data-tune="4"]');
  await rear.focus();
  await p.keyboard.press('ArrowRight');
  const grip = +(await rear.inputValue());
  assert.equal(grip, -4);
  await tap('part-tab');
  await tap('part-higher', 0);
  await tap('tech-confirm');
  await tap('remember-setup');
  await tap('build', 0);
  assert.equal((await read()).garage[0].tires, 0);
  await tap('build', 4);
  await tap('close');
  await p.locator('.garage [data-action=home]').tap();
  await p.locator('.home').waitFor();
  await p.reload();
  await p.locator('.home').waitFor();
  const saved = await read();
  assert.equal(saved.credits, 0);
  assert.equal(saved.tuning[0].rearGrip, -4);
  assert.equal(saved.garage[0].tires, 3);
  assert.equal(saved.savedSetups[0].tires, 3);
  assert.deepEqual(saved.settings.layouts, settings.layouts);
  console.log(
    'Paid build, per-car save, live pedal, preset, move, overlap guard, resize, cancel and rotation OK'
  );
  await p.evaluate(() => (location.hash = 'ice'));
  await p.locator('#kmh').waitFor();
  const key = (name) => '#controls [data-piece=' + name + ']';
  const liveHand = await box(key('hand'));
  assert.ok(
    Math.abs(liveHand.x - moved.x) < 2 &&
      Math.abs(liveHand.y - moved.y) < 2 &&
      Math.abs(liveHand.width - moved.width) < 2,
    'preview matched race'
  );
  const gasValue = '#controls .gasPercent';
  await p.keyboard.press('KeyE');
  await gear('1');
  await p.keyboard.down('KeyX');
  await p.keyboard.down('Digit5');
  await percent(gasValue, 50);
  await p.waitForFunction(
    () => parseFloat(document.querySelector('#rpm')?.style.transform.split('(')[1]) > 0.45
  );
  assert.ok(Number(await p.locator('#kmh').textContent()) < 1);
  await p.keyboard.press('KeyE');
  await gear('2');
  await p.keyboard.press('KeyQ');
  await gear('1');
  await p.keyboard.up('Digit5');
  await p.keyboard.up('KeyX');
  await percent(gasValue, 0);
  if (!wk) {
    const cdp = await p.context().newCDPSession(p);
    const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const point = async (name, id, frac = 0.5) => {
      const b = await box(key(name));
      return { id, x: b.x + b.width * 0.5, y: b.y + b.height * frac, radiusX: 7, radiusY: 7, force: 1 };
    };
    const gas = await point('gas', 1),
      clutch = await point('clutch', 2),
      right = await point('right', 3),
      up = await point('up', 4);
    await send('touchStart', gas);
    await percent(gasValue, 50);
    await send('touchStart', gas, clutch);
    await p.locator(key('clutch') + '.pressed').waitFor();
    await send('touchStart', gas, clutch, right);
    await p.locator(key('right') + '.pressed').waitFor();
    await send('touchStart', gas, clutch, right, up);
    await gear('2');
    assert.equal(await p.locator('#controls .pressed').count(), 4);
    for (const level of [0.95, 0.23, 0.7, 0.07, 0]) {
      const moved = await point('gas', 1, 0.92 - 0.84 * level);
      await send('touchMove', moved, clutch, right, up);
      await percent(gasValue, 100 * level);
      await gear('2');
    }
    await send('touchCancel');
    await p.waitForFunction(() => !document.querySelector('#controls .pressed'));
    await percent(gasValue, 0);
    console.log(
      'Four real touch contacts, steering, progressive gas, clutch, one shift per press and cancel OK'
    );
  } else {
    const b = await box(key('gas'));
    await hold(key('gas'), 0.3);
    await percent(gasValue, 30);
    await p.mouse.move(b.x + 12, b.y - 8);
    await percent(gasValue, 100);
    await p.mouse.move(b.x + 12, b.y + b.height * 0.6);
    await percent(gasValue, 38);
    await p.mouse.up();
    await percent(gasValue, 0);
  }
  await p.keyboard.down('KeyW');
  await p.waitForFunction(() => Number(document.querySelector('#kmh')?.textContent) > 23);
  await p.keyboard.up('KeyW');
  await p.locator('[data-action=pause]').first().tap();
  await tap('settings');
  await tap('pedals');
  await tap('gear-mode', 0);
  await tap('clutch-mode', 0);
  await tap('gas-mode', 0);
  await tap('close');
  assert.equal(await p.locator('#overlay [data-action=setup], #overlay [data-action=handbrake]').count(), 0);
  await tap('close');
  await tap('resume');
  await p.locator('#kmh').waitFor();
  for (const name of ['clutch', 'up', 'down']) assert.ok(!(await p.locator(key(name)).isVisible()));
  assert.ok(!(await p.locator(gasValue).isVisible()));
  assert.ok(((await p.locator('#controls').getAttribute('class')) || '').indexOf('linearGas') === -1);
  await hold(key('gas'), 0.4);
  await percent(gasValue, 100);
  await p.mouse.up();
  assert.deepEqual(errors, []);
  console.log(
    wk ? 'WebKit' : 'Chromium',
    'clutch disengagement, manual gearbox, free driving, garage tuning and disabling options OK'
  );
} finally {
  await browser?.close();
  await server?.close();
}
