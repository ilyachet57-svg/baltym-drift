import { icon } from './icons.js';
import { panel, action } from './menu.js';
import { ROOM_SIZE, SPECTATOR_LIMIT } from './netcode.js';
import { COURSES, COURSE_BY_ID } from './tracks.js';
import { LIGHTS, LAPS, lapLimit, lapName, themeFor } from './rules.js';
import { mapSVG, distance } from './map.js';
import { networkReport } from './network-report.js';
import { BATTLE_TASKS, DEFAULT_TASK, battleTask } from './battle.js';
import { roomOptions as normalize } from './room-roles.js';
import './room-setup.css';

const $ = id => document.getElementById(id);
const options = (values, selected) => values.map(([value, label]) =>
  `<option value="${value}"${selected === value ? ' selected' : ''}>${label}</option>`).join('');
const sizes = max => Array.from({ length: max - 1 }, (_, i) => [i + 2, i + 2]);
const pairDefault = 10;

export const roomLight = selected => `<label>Время суток<select id="openLight">${
  options(LIGHTS.map((name, i) => [i, name]), selected)}</select></label>`;

function formatField(track, selected, pair = false) {
  if (track.sprint) return 'Формат<output id="openSprint" for="openTrack">Спринт · А → Б</output>';
  if (pair) return 'Формат<output>1 круг</output>';
  return `Круги<select id="openLaps">${options(LAPS.map(n => [n, lapName(n)]), selected)}</select>`;
}

const spectatorId = privateRoom => privateRoom ? 'allowSpectators' : 'openSpectators';
const driverId = privateRoom => privateRoom ? 'driverLimit' : 'openDriverLimit';

export function roomFields(p, privateRoom = false, dedicated = false) {
  const track = COURSE_BY_ID[p.track] || COURSES[0];
  const pairModes = privateRoom && !dedicated;
  return `<div class="raceSetup" id="raceSetup" data-mode="">
    ${pairModes ? `<div class="raceKinds" role="group" aria-label="Режим заезда">
      <button type="button" data-battle="" aria-pressed="true">Заезд</button>
      <button type="button" data-battle="score" aria-pressed="false">Парные на очки</button>
      <button type="button" data-battle="task" aria-pressed="false">Парные по заданию</button>
    </div>` : ''}
    <div class="raceColumns">
      <div class="raceCourses">
        <div class="raceRoute">
          <select id="openTrack" aria-label="Трасса">${options(COURSES.map(t => [t.id, t.name]), track.id)}</select>
          <span id="routeMetres">${distance(track)}</span>
        </div>
        <div class="raceMaps" role="group" aria-label="Выбор трассы">
          ${COURSES.map(t => `<button type="button" aria-pressed="${track.id === t.id}" data-room-route="${t.id}">
            ${mapSVG(t, 172, 118)}<span>${t.name}</span>
          </button>`).join('')}
        </div>
      </div>
      <div class="builderRules">
        <div class="raceConfig">
          ${roomLight(themeFor(track, p.daylight))}
          <label id="openFormat">${formatField(track, p.lapLimit)}</label>
          ${dedicated ? '' : `<label id="driverCount">Пилоты<select id="${driverId(privateRoom)}">${
            options(sizes(ROOM_SIZE), ROOM_SIZE)}</select></label>
          ${pairModes ? `<label id="pairCount" hidden>Всего мест<select id="roomCapacity">${
            options(sizes(2 + SPECTATOR_LIMIT), pairDefault)}</select></label>` : ''}
          <label class="raceViewers"><input type="checkbox" id="${spectatorId(privateRoom)}">
            <span>Зрители<small id="viewerHint">до ${SPECTATOR_LIMIT}</small></span></label>`}
        </div>
        ${pairModes ? `<div id="pairInfo" hidden>
          <div class="pairSeats" id="pairSeats" aria-live="polite"></div>
          <label id="taskField" hidden><span>Задание</span><select id="taskId" aria-label="Задание">${
            options(BATTLE_TASKS.map(t => [t.id, t.title]), DEFAULT_TASK)}</select></label>
        </div>` : ''}
      </div>
    </div>
  </div>`;
}

// A route change only updates its selected button and the format field.
// Keep the player's last circuit lap choice across sprints and battles.
export function bindRoomFields(p, privateRoom = false) {
  const track = $('openTrack'), form = $('raceSetup'), check = $(spectatorId(privateRoom));
  if (!track) return;
  const routes = form?.querySelectorAll('[data-room-route]') ?? [];
  const modes = form?.querySelectorAll('[data-battle]') ?? [];
  let draft = p.lapLimit, normalViewers = false, capacity = pairDefault, lastCapacity = capacity;
  const updateTrack = () => {
    const selected = COURSE_BY_ID[track.value];
    if (!selected) return;
    if ($('openLaps')) draft = lapLimit(Number($('openLaps').value));
    $('openFormat').innerHTML = formatField(selected, draft, !!form?.dataset.mode);
    if ($('routeMetres')) $('routeMetres').textContent = distance(selected);
    for (const b of routes) b.setAttribute('aria-pressed', String(Number(b.dataset.roomRoute) === selected.id));
  };
  track.addEventListener('change', updateTrack);
  for (const b of routes) b.onclick = () => {
    if (track.value === b.dataset.roomRoute) return;
    track.value = b.dataset.roomRoute;
    updateTrack();
  };
  if (!modes.length) return;

  const renderPair = () => {
    const mode = form.dataset.mode;
    const task = mode === 'task' && battleTask($('taskId').value);
    $('driverCount').hidden = !!mode;
    $('pairCount').hidden = $('pairInfo').hidden = !mode;
    $('taskField').hidden = !task;
    check.checked = mode ? capacity > 2 : normalViewers;
    $('roomCapacity').value = String(capacity);
    const count = capacity - 2;
    const label = count === 1 ? 'зритель' : count >= 2 && count <= 4 ? 'зрителя' : 'зрителей';
    const places = count === 1 ? 'место' : count >= 2 && count <= 4 ? 'места' : 'мест';
    $('viewerHint').textContent = mode ? count ? count + ' ' + places : 'Выкл.' : 'до ' + SPECTATOR_LIMIT;
    $('pairSeats').textContent = `2 пилота + ${count} ${label}`;
    $('battleBrief').hidden = !mode;
    $('privateNote').hidden = !!mode;
    $('battleBrief').textContent = task ? task.description : 'Один заезд. Побеждает пилот, набравший больше очков.';
    for (const b of modes) b.setAttribute('aria-pressed', String(b.dataset.battle === mode));
  };
  for (const b of modes) b.onclick = () => {
    if (form.dataset.mode === b.dataset.battle) return;
    if (!form.dataset.mode) normalViewers = check.checked;
    form.dataset.mode = b.dataset.battle;
    updateTrack();
    renderPair();
  };
  $('taskId').onchange = renderPair;
  $('roomCapacity').onchange = e => {
    capacity = Number(e.target.value);
    if (capacity > 2) lastCapacity = capacity;
    renderPair();
  };
  check.onchange = () => {
    if (!form.dataset.mode) return;
    capacity = check.checked ? lastCapacity : 2;
    renderPair();
  };
}

// A battle is always one pass. The network sets its race rules separately,
// so the player's preferred lap count survives the next regular room.
export function roomOptions(net, privateRoom = false) {
  const mode = privateRoom && $('raceSetup')?.dataset.mode;
  const pairBattle = mode === 'task' || mode === 'score' ? mode : '';
  const capacity = Number($('roomCapacity')?.value);
  const viewers = pairBattle ? Math.max(0, capacity - 2) : SPECTATOR_LIMIT;
  const result = normalize({
    driverLimit: Number($(driverId(privateRoom))?.value),
    allowSpectators: viewers > 0 && !!$(spectatorId(privateRoom))?.checked,
    spectatorLimit: viewers || 1,
    pairBattle,
    taskId: $('taskId')?.value,
  }, privateRoom);
  const track = COURSE_BY_ID[$('openTrack')?.value];
  if (track) {
    net.p.track = track.id;
    if (!pairBattle && !track.sprint && $('openLaps')) net.p.lapLimit = lapLimit(Number($('openLaps').value));
    net.p.daylight = Number($('openLight').value);
    net.h.save();
    net.h.drawSetup();
  }
  return result;
}
export const privateOptions = net => roomOptions(net, true);

export function openPrivate(net, code, message, nick, dedicated = false) {
  net.h.openDialog('online', panel('По коду', `
    ${message ? `<p class="warning">${message}</p>` : ''}
    <form class="roomFields roomAccess" id="roomForm">
      ${nick}
      <label>Код комнаты<input type="text" id="roomCode" aria-label="Код комнаты" maxlength="6" autocapitalize="characters"
        spellcheck="false" autocomplete="off" value="${code}" placeholder="6 знаков"></label>
      <div class="codeActions">
        <button type="submit" class="enterCode">Войти${icon('go')}</button>
        ${dedicated ? '' : `<button type="button" class="watchCode" data-action="watch-code">${icon('camera')}Смотреть</button>`}
      </div>
    </form>
    ${code ? net.handoff(code, false) : `
      <div class="raceDivider">Создать закрытую комнату</div>
      ${roomFields(net.p, true, dedicated)}
      <div class="raceSubmit">
        <p id="privateNote">Вход по ссылке или коду.${dedicated ? '' : ' Держи игру открытой.'}</p>
        <p id="battleBrief" aria-live="polite" hidden></p>
        ${action('host', 'Создать закрытую', 'users')}
      </div>`}
    <div class="accessLinks">
      <button data-action="rooms">${icon('users')}Открытые комнаты</button>
      <button data-action="meet">${icon('chat')}Встреча на льду</button>
    </div>
    <button class="directEntry" data-action="direct-invite">Прямая пара · без сервера комнат</button>
    ${message ? networkReport() : ''}
    `, 'online roomBuild' + (code ? ' roomInvite' : '')));
  if (!code) bindRoomFields(net.p, true);
}
