// Isolated entry. No profile, stats queue, voice, video, room or player key.
import './road-test.css';
import { buddy, frameSummary, measure, quantile, tandemTest, warm } from './frame-test.js';
import { route66, setup66, theme66 } from './run66.js';
import { RESULTS_SITE, sameService } from './hosts.js';
import { Hud } from './hud.js';
import { driveControlMarkup } from './controls.js';

const by = (id) => document.getElementById(id);
const canvas = by('lake'),
  pad = by('controls'),
  hud = new Hud(by('hud'));
const key = /^#fps=([a-f0-9]{32})$/.exec(location.hash)?.[1];
const send = !!key && (sameService(location.origin) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
const endpoint = (sameService(location.origin) ? RESULTS_SITE : location.origin) + '/api/frames';
const screen = by('ui');
const fmt = (n) => n.toFixed(1).replace('.', ',');
const frame = () => new Promise(requestAnimationFrame);
let world,
  lost = false,
  interrupted = false;

function card(body) {
  screen.innerHTML =
    '<div class="test-back"><section class="test-card"><strong>БАЛТЫМ <em>ДРИФТ</em><small>ПАРНЫЙ ЗАЕЗД</small></strong>' +
    body +
    '</section></div>';
}
function retry(reason) {
  card('<h1>Замер прерван</h1><p>' + reason + '</p><button id="fps-retry">Повторить</button>');
  by('fps-retry').onclick = () => location.reload();
}
async function submit(report) {
  const button = by('fps-send'),
    status = by('fps-sent');
  button.hidden = true;
  status.textContent = 'Отправляем показатели…';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'origin',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ op: 'put', key, report }),
    });
    if (!res.ok || !(await res.json()).ok) throw Error();
    status.textContent = 'Показатели отправлены. Можно закрыть вкладку.';
    status.dataset.sent = '1';
  } catch {
    status.textContent = 'Нет связи. Можно отправить ещё раз или сохранить снимок таблицы.';
    button.hidden = false;
  } finally {
    clearTimeout(timer);
  }
}
function results(report) {
  const { idle, before, after } = report;
  const row = (name, a, b) => '<tr><td>' + name + '</td><td>' + a + '</td><td>' + b + '</td></tr>';
  const prop = (label, fn) => row(label, fn(before), fn(after));
  card(
    '<h1>Замер завершён</h1><table><thead>' +
      row('Без нагрузки · ' + fmt(idle.fps) + ' FPS', 'Было', 'Стало') +
      '</thead><tbody>' +
      prop('Средний FPS', (x) => fmt(x.fps)) +
      prop('Время кадра · P95', (x) => fmt(x.p95) + ' мс') +
      prop('Дольше 25 мс', (x) => x.late + ' из ' + x.frames) +
      prop('Две детальные машины', (x) => Math.round((x.both * 100) / x.frames) + '%') +
      prop('Отражения на льду', (x) => fmt((x.updates * 1000) / x.ms) + ' Гц') +
      '</tbody></table><p id="fps-sent" role="status">Замер остался на устройстве.</p><div class="test-choices"><button id="fps-send" hidden>Отправить</button><button id="fps-again">Повторить</button><button id="fps-game">В игру</button></div>'
  );
  by('fps-again').onclick = () => location.reload();
  by('fps-game').onclick = () => {
    history.replaceState(null, '', location.pathname);
    location.reload();
  };
  if (send) {
    by('fps-send').onclick = () => submit(report);
    submit(report);
  }
  if (import.meta.env.DEV) window.baltymReport = report;
}
function ensureActive() {
  if (lost || world.renderer.getContext().isContextLost()) throw Error('gpu');
  if (interrupted || document.hidden) throw Error('pause');
}

async function testScene(tuned, idle) {
  const { run, rivals, advance } = tandemTest();
  const label = tuned ? '2 / 2 · После' : '1 / 2 · До';
  world.opts.frameCard = false;
  world.tuned = tuned;
  world.frameCeiling = idle.fps >= 27 && idle.fps < 32 && idle.p50 > 30 && idle.p95 < 40 ? 30 : 60;
  world.setQuality('auto');
  world.traces.clear();
  world.spray.reset();
  world.first = true;
  world.age = 0;
  world.resize();
  hud.start(run, 2);
  pad.hidden = false;
  const progress = by('fps-stage');
  progress.textContent = label;
  const dts = [],
    submits = [];
  let calls = 0,
    triangles = 0,
    ice = 0,
    updates = 0,
    both = 0,
    changes = 0,
    prevWidth = 0,
    minWidth = Infinity,
    maxWidth = 0;
  let start = 0,
    previous = 0,
    counting = false,
    lastSecond = -1;
  for (;;) {
    const stamp = await frame();
    ensureActive();
    if (!start) start = stamp;
    const t = stamp - start;
    const dt = previous ? stamp - previous : 0;
    previous = stamp;
    if (counting && dt > 0) dts.push(dt);
    if (t >= warm + measure && counting) break;
    counting = t >= warm;
    const begin = performance.now();
    const pose = advance(t);
    const old = world.mirror.captures;
    world.metres = run.metres;
    world.render(Math.min(dt * 0.001, 0.1), pose.own, pose.others, 0);
    hud.update(run, rivals, world);
    if (t > 600) world.adapt(dt * 0.001);
    const second = Math.ceil((warm + measure - t) / 1000);
    if (second !== lastSecond) {
      progress.textContent = label + ' · ' + second + ' с';
      lastSecond = second;
    }
    if (!counting) continue;
    submits.push(performance.now() - begin);
    const draw = world.renderer.info.render;
    calls += draw.calls;
    triangles += draw.triangles;
    both += Number(world.driver.fullDetail && world.foes.get('coach')?.fullDetail);
    ice += Number(world.mirror.enabled && world.ice.uniforms.mirrorPower.value === 1);
    updates += world.mirror.captures - old;
    if (prevWidth && prevWidth !== canvas.width) changes++;
    prevWidth = canvas.width;
    minWidth = Math.min(minWidth, prevWidth);
    maxWidth = Math.max(maxWidth, prevWidth);
  }
  const n = submits.length;
  const rt = world.mirror.rt;
  return {
    ...frameSummary(dts),
    submit95: quantile(submits, 0.95),
    calls: Math.round(calls / n),
    triangles: Math.round(triangles / n),
    both,
    ice,
    updates,
    width: canvas.width,
    height: canvas.height,
    minWidth,
    maxWidth,
    mirrorWidth: rt.width,
    mirrorHeight: rt.height,
    changes,
  };
}
async function runTest() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) interrupted = true;
  });
  const landscape = innerWidth >= innerHeight;
  window.addEventListener('resize', () => {
    if (innerWidth >= innerHeight !== landscape) interrupted = true;
  });
  screen.innerHTML = '<div id="fps-stage">Частота экрана</div>';
  try {
    // Do not compile, fetch or post anything in either timed interval.
    const unloaded = [];
    let first = await frame(),
      last = first;
    while (last - first < 1750) {
      const t = await frame();
      ensureActive();
      if (last - first >= 220 && t > last) unloaded.push(t - last);
      last = t;
    }
    const idle = frameSummary(unloaded);
    const dims = { version: 2, w: innerWidth, h: innerHeight, dpr: Math.round(devicePixelRatio * 100) / 100 };
    const before = await testScene(false, idle);
    const after = await testScene(true, idle);
    ensureActive();
    world.opts.frameCard = true;
    world.first = true;
    const pose = tandemTest().advance(4050);
    world.render(0, pose.own, pose.others, 0);
    results({ screen: dims, idle, before, after });
  } catch (error) {
    console.error(error);
    retry(
      interrupted
        ? 'Оставь вкладку открытой и держи телефон в одном положении.'
        : 'Браузер остановил 3D. Закрой лишние вкладки и повтори замер.'
    );
  } finally {
    pad.hidden = true;
    hud.hide();
  }
}
async function open() {
  const shell = window.baltymArrival;
  const bundle = import('./world.js');
  if (shell && !(await shell.ready)) throw Error('css');
  document.title = 'Балтым Дрифт · Замер FPS';
  document.body.dataset.screen = 'drive';
  document.body.classList.add('hasTouch', 'testing-fps');
  pad.innerHTML = driveControlMarkup();
  shell?.done();
  by('loading').hidden = true;
  card(
    '<h1>Тест плавности</h1><p>Две Жигули на льду. Два проезда по одной траектории. Держи телефон горизонтально около 30 секунд. Рулить не нужно.</p><p class="test-privacy">' +
      (send
        ? 'После старта игра отправит только цифры замера кадров, нагрузки и разрешения. Без ника, звука и записи экрана. Отчёт доступен по ссылке сутки.'
        : 'Результат останется на устройстве.') +
      '</p><button id="fps-start" disabled>Готовим машины…</button>'
  );
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
  });
  const { World } = await bundle;
  world = new World(canvas, 'auto', { frameCard: true });
  await world.init();
  await world.panelsReady;
  world.setLocation(route66, false, theme66);
  world.setCar(setup66);
  world.introduce('coach', buddy);
  const ride = tandemTest();
  function preview() {
    const pose = ride.advance(4050);
    world.render(0, pose.own, pose.others, 0);
  }
  preview();
  if (!world.driver.fullDetail || !world.foes.get('coach')?.fullDetail) throw Error('cars');
  const start = by('fps-start');
  start.disabled = false;
  start.textContent = 'Начать';
  window.addEventListener('resize', preview);
  start.onclick = () => {
    window.removeEventListener('resize', preview);
    start.disabled = true;
    runTest();
  };
}
open().catch((err) => {
  console.error(err);
  window.baltymArrival?.done();
  by('loading').hidden = true;
  retry('Не удалось загрузить обе 3D-модели. Проверь подключение и открой ссылку в Safari или Chrome.');
});
