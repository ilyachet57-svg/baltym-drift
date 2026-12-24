import { icon, iconButton as btn } from './icons.js';
import { panel, action, tabs } from './menu.js';
import { CODE, ROOM_SIZE, SPECTATOR_LIMIT, roomCode } from './netcode.js';
import { PUBLIC_CODE } from './meetnet.js';
import { nickname } from './profile.js';
import { PLAZA_SIZE, LOT_ID, PLAZA } from './plaza.js';
import { COURSE_BY_ID as TRACKS, COURSES } from './tracks.js';
import { LIGHTS, LAPS, lapLimit, lapName, themeFor } from './rules.js';
import { radioEndpoint } from './radio.js';
import { networkReport, noteNetwork } from './network-report.js';
import './directory.css';

const kinds = ['all', 'race', 'meet'];
const allNames = ['Все', 'Заезды', 'Встречи'];
const $ = (id) => document.getElementById(id);
function reportList(detail, failed) {
  noteNetwork('rooms', detail);
  const box = $('directoryReport');
  // A working list doesn't mean the previous attempt to join a room worked.
  box.hidden = !failed && !box.hasAttribute('data-join-error');
  if (box.hidden) {
    box.replaceChildren();
    return;
  }
  const previous = box.firstElementChild;
  if (previous?.open || box.contains(document.activeElement)) {
    // Keep an expanded report (including a manual copy selection) stable.
    previous.ontoggle = () => {
      if (!previous.open && previous.isConnected) box.innerHTML = networkReport();
    };
  } else box.innerHTML = networkReport();
}
const limit = (meet) => (meet ? PLAZA_SIZE : ROOM_SIZE);
const options = (values, selected) =>
  values
    .map(
      ([key, name]) =>
        '<option value="' + key + '"' + (key === selected ? ' selected' : '') + '>' + name + '</option>'
    )
    .join('');
const formatField = (track, selected) => track.sprint
  ? 'Формат<output id="openSprint" for="openTrack">Спринт · А → Б</output>'
  : `Круги<select id="openLaps">${options(LAPS.map((l) => [l, lapName(l)]), selected)}</select>`;

// The directory is a separate opt-in. An invite URL or successful relay
// connection must never be taken as consent to advertise a private room.
export function invitation(net) {
  const broadcast = !net.meet && net.allowSpectators === true;
  const viewers = net.spectators ?? 0;
  const watching = broadcast && viewers < SPECTATOR_LIMIT;
  if (
    !net.isHost ||
    !net.ready ||
    !net.discoverable ||
    !net.roster.length ||
    ((!net.meet && net.live) || net.roster.length >= limit(net.meet)) && !watching
  )
    return null;
  return {
    host: nickname(net.roster[0].name),
    seats: net.roster.length,
    track: net.track,
    light: themeFor(net.meet ? PLAZA : TRACKS[net.track], net.rules.daylight),
    laps: net.meet ? 0 : lapLimit(net.rules.lapLimit, TRACKS[net.track]),
    direct: !net.radioOnly,
    ...(broadcast ? { allowSpectators: true, spectators: viewers, live: !!net.live } : {}),
  };
}
export function validListing(x) {
  if (
    !x ||
    typeof x.code !== 'string' ||
    !CODE.test(x.code) ||
    typeof x.host !== 'string' ||
    nickname(x.host) !== x.host ||
    !Number.isInteger(x.light) ||
    !LIGHTS[x.light] ||
    typeof x.direct !== 'boolean' ||
    !Number.isInteger(x.track) ||
    !Number.isInteger(x.seats) ||
    x.seats < 1
  )
    return false;
  if (x.allowSpectators === true) {
    if (x.track === LOT_ID || !Number.isInteger(x.spectators) || x.spectators < 0 ||
        x.spectators > SPECTATOR_LIMIT || typeof x.live !== 'boolean') return false;
  } else if (x.allowSpectators !== undefined || x.spectators !== undefined || x.live !== undefined) return false;
  if (x.track === LOT_ID) return x.laps === 0 && x.seats < PLAZA_SIZE;
  return !!TRACKS[x.track] && x.seats <= ROOM_SIZE && lapLimit(x.laps, TRACKS[x.track]) === x.laps &&
    x.code !== PUBLIC_CODE && (canDrive(x) || canWatch(x));
}

const canWatch = (r) => r.allowSpectators && r.spectators < SPECTATOR_LIMIT;
const canDrive = (r) => !r.live && r.seats < limit(r.track === LOT_ID);
function roomRow(r) {
  const meet = r.track === LOT_ID;
  const desc = meet ? (r.code === PUBLIC_CODE ? 'Общий лёд' : 'Встреча') : TRACKS[r.track].name;
  const format = lapName(r.laps, TRACKS[r.track]);
  if (r.allowSpectators) {
    const status = r.live ? (TRACKS[r.track]?.sprint ? 'Спринт · Идёт заезд' : 'Идёт заезд') : format;
    return `<div class="openRow openBroadcast">
      <span><b>${desc}</b><small>${r.host} · ${status} · ${LIGHTS[r.light]}</small></span>
      <em>${icon('users')}${r.seats} / ${ROOM_SIZE}</em>
      <div class="openChoices">
        ${canDrive(r) ? `<button data-action="join-open" data-value="${r.code}">За руль</button>` : ''}
        ${canWatch(r) ? `<button data-action="watch-open" data-value="${r.code}">${icon('camera')} Смотреть · ${r.spectators}/${SPECTATOR_LIMIT}</button>` : ''}
      </div>
    </div>`;
  }
  return `<button class="openRow" data-action="join-open" data-value="${r.code}" aria-label="Войти · ${desc} · ${r.host}">
    <i>${icon(meet ? 'chat' : 'flag')}</i>
    <span><b>${desc}</b><small>${r.host} · ${LIGHTS[r.light]}${meet ? '' : ' · ' + format}</small></span>
    <em>${icon('users')}${r.seats} / ${limit(meet)}</em>${icon('next')}
  </button>`;
}

export class Directory {
  constructor(net) {
    this.net = net;
    this.filter = 0;
    this.pages = [''];
    this.current = [];
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.stop();
      else if ($('openList')) this.load();
    });
    window.addEventListener('online', () => {
      if ($('openList')) this.load();
    });
  }
  stop() {
    clearTimeout(this.timer);
    this.request?.abort();
    this.request = null;
  }
  show(filter = 0, message = '', retry = null) {
    const n = this.net;
    if (n.active || n.h.isRacing()) return;
    if (!message && location.hash === '#rooms' && !this.openedPairTest) {
      const url = new URL(location.href);
      if (url.searchParams.get('pairtest') === '1') {
        this.openedPairTest = true;
        url.searchParams.delete('pairtest');
        try { history.replaceState(history.state, '', url.href); } catch {}
        return n.handle('direct-test');
      }
    }
    this.stop();
    this.filter = kinds[filter] ? filter : 0;
    this.pages = [''];
    this.current = [];
    this.retry = retry;
    n.configuring = false;
    n.h.openDialog(
      'directory',
      panel(
        'Открытые комнаты',
        `
      ${message ? `<p class="warning">${message}${retry ? ` <button class="textButton" data-action="rooms-retry">${retry.host ? 'Создать заново' : 'Повторить вход'}</button>` : ''}</p>` : ''}
      <div class="openFilters">${tabs('room-filter', allNames, this.filter)}${btn('reset', 'rooms-reload', 'Обновить комнаты')}</div>
      <div id="roomTotals" class="roomTotals" hidden><span>В открытых комнатах</span><strong></strong><span></span></div>
      <div id="openList"><p class="helpText" role="status">Ищем свободные места…</p></div>
      <div class="openPages" id="openPages" hidden>${btn('prev', 'rooms-prev', 'Предыдущая страница')}<span></span>${btn('next', 'rooms-next', 'Следующая страница')}</div>
      <div class="openActions">${action('rooms-create', 'Создать', 'users')}${action('online-code', 'По коду', 'share', 'secondary')}</div>
      <div id="directoryReport" ${message ? 'data-join-error' : 'hidden'}>${message ? networkReport() : ''}</div>
      <p class="helpText openFoot">В открытой комнате участники видят твой ник. Для игры с друзьями выбери «По коду».</p>
    `,
        'directory'
      )
    );
    this.load();
  }
  async load(manual = false, attempt = 0) {
    const target = $('openList');
    if (!target || (this.request && !manual) || document.hidden) return;
    this.stop();
    const abort = (this.request = new AbortController());
    const cancel = setTimeout(() => abort.abort(), attempt === 0 ? 4100 : 6500);
    const reload = document.querySelector('[data-action="rooms-reload"]');
    reload?.setAttribute('aria-busy', 'true');
    let failed = false, retry = false, status = 0;
    try {
      const server = radioEndpoint();
      if (!server || navigator.onLine === false) throw Error('offline');
      const q = new URLSearchParams({ kind: kinds[this.filter], after: this.pages[this.pages.length - 1] });
      const res = await fetch(server + '?' + q, {
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: abort.signal,
      });
      status = res.status;
      if (!res.ok) throw Error('offline');
      const data = await res.json();
      if (!Array.isArray(data.rooms)) throw Error('missing rooms');
      if (this.request !== abort || !target.isConnected) return;
      this.lastCheck = { available: true, until: performance.now() + 15000 };
      delete target.dataset.failed;
      reportList(status, false);
      const rooms = data.rooms.slice(0, 24).filter(validListing);
      const totals = $('roomTotals');
      totals.hidden = !Number.isSafeInteger(data.online) || !Number.isSafeInteger(data.available)
        || data.online < data.available || data.available < 0;
      if (!totals.hidden) {
        totals.children[1].textContent = 'Онлайн ' + data.online;
        totals.children[2].textContent = 'Комнат ' + data.available;
      }
      this.more = data.more === true && rooms.length > 0;
      const pages = $('openPages');
      pages.hidden = this.pages.length === 1 && !this.more;
      pages.firstElementChild.disabled = this.pages.length === 1;
      pages.lastElementChild.disabled = !this.more;
      pages.querySelector('span').textContent = 'Страница ' + this.pages.length;
      // Keep scroll position, keyboard focus and pointer targets intact on
      // no-op polling. Only replace a row when its content has changed.
      const keys = JSON.stringify(rooms);
      if (keys !== target.dataset.keys) {
        const focus = target.contains(document.activeElement) ? document.activeElement.dataset.value : '';
        const scroll = target.scrollTop;
        this.current = rooms;
        target.dataset.keys = keys;
        target.innerHTML = rooms.length
          ? rooms.map(roomRow).join('')
          : `<div class="roomsEmpty">${icon('users')}<b>${this.pages.length > 1 ? 'Здесь больше нет комнат' : 'Пока нет свободных комнат'}</b><span>${this.pages.length > 1 ? 'Вернись к предыдущей странице.' : 'Создай свою. Другие пилоты увидят её в списке.'}</span></div>`;
        if (focus)
          Array.from(target.children)
            .find((x) => x.dataset.value === focus)
            ?.focus({ preventScroll: true });
        target.scrollTop = scroll;
      }
      if (manual) this.net.h.toast('Список обновлён');
    } catch {
      if (this.request !== abort || !target.isConnected) return;
      failed = true;
      this.lastCheck = { available: false, until: performance.now() + 15000 };
      const detail = navigator.onLine === false ? 'offline' : abort.signal.aborted ? 'timeout' :
        status >= 200 && status < 300 ? 'format' : status || 'network';
      reportList(detail, true);
      $('roomTotals').hidden = true;
      retry = attempt < 2 && navigator.onLine !== false &&
        (!status || status === 200 || status === 408 || status === 429 || status >= 500);
      this.current = [];
      delete target.dataset.keys;
      if (!target.dataset.failed) {
        target.dataset.failed = '1';
        target.innerHTML = `<div class="roomFallback">
          <b role="status"></b>
          <p>Если «По коду» не сработало, попробуйте вдвоём обменяться приглашением и ответом.</p>
          ${action('direct-invite', 'Прямая пара', 'users')}
          <button type="button" class="textButton" data-action="rooms-reload">Повторить</button>
        </div>`;
      }
      const label = target.querySelector('[role="status"]');
      const title = retry ? 'Восстанавливаем список комнат…' : 'Список временно недоступен';
      if (label.textContent !== title) label.textContent = title;
      $('openPages').hidden = true;
    } finally {
      clearTimeout(cancel);
      if (this.request === abort) {
        this.request = null;
        reload?.removeAttribute('aria-busy');
        if (target.isConnected && !document.hidden) {
          const delay = retry ? (status === 429 ? 2500 : 450 + attempt * 650) : failed ? 12500 : 8400;
          this.timer = setTimeout(() => this.load(false, retry ? attempt + 1 : 0), delay + Math.random() * 450);
        }
      }
    }
  }
  setup(meet = this.filter === 2) {
    const n = this.net,
      p = n.p;
    this.stop();
    this.meet = meet;
    const t = meet ? PLAZA : TRACKS[p.track];
    const light = meet ? (n.meeting.theme ?? themeFor(t, p.daylight)) : themeFor(t, p.daylight);
    n.h.openDialog(
      'roomSetup',
      panel(
        'Создать комнату',
        `
     ${tabs('open-type', ['Заезд · ' + ROOM_SIZE, 'Встреча · ' + PLAZA_SIZE], Number(meet))}
     <div class="openFields">
      ${
        meet
          ? `<div class="roomLot">${icon('chat')}<span><b>Большой лёд</b><small>Свободная езда и общение</small></span></div>`
          : `
        <label>Трасса<select id="openTrack">${options(
          COURSES.map((t) => [t.id, t.name]),
          p.track
        )}</select></label>
        <label id="openFormat">${formatField(t, p.lapLimit)}</label>`
      }
      <label>Время суток<select id="openLight">${options(
        LIGHTS.map((x, i) => [i, x]),
        light
      )}</select></label>
     </div>
     ${meet ? '' : `<label class="admitViewers"><input id="openSpectators" type="checkbox"> Пускать зрителей · до ${SPECTATOR_LIMIT}</label>`}
     <p class="helpText">Все увидят твою комнату и ник <b>${p.name}</b>. Держи игру открытой. ${meet ? 'Пилоты смогут присоединяться прямо на льду.' : 'Когда присоединится второй пилот, можно будет дать старт.'}</p>
     ${action('host-open', 'Открыть для всех', 'go')}
    `,
        'directory setupOpen',
        'rooms-back'
      )
    );
    // Replace just the format field. Changing route must preserve the other
    // controls and the last circuit selection, even before saving the form.
    if (!meet) {
      let draft = p.lapLimit;
      $('openTrack')?.addEventListener('change', (event) => {
        const next = TRACKS[event.target.value];
        if (!next) return;
        const laps = $('openLaps');
        if (laps) draft = lapLimit(Number(laps.value));
        $('openFormat').innerHTML = formatField(next, draft);
      });
    }
  }
  handle(id, value) {
    const n = this.net;
    if (n.active || n.h.isRacing()) return false;
    if (id === 'online' || id === 'rooms' || id === 'rooms-back' || id === 'room-filter') {
      n.rememberNick();
      this.show(id === 'rooms-back' ? this.filter : Number(value) || 0);
    } else if (id === 'online-code') {
      this.stop();
      n.open();
    } else if (id === 'rooms-retry' && this.retry) {
      const { host, code, meet, only, spectator, allowSpectators } = this.retry;
      this.retry = null;
      const available = this.current.find((item) => item.code === code);
      let next = host ? roomCode() : code;
      if (host && next === PUBLIC_CODE) next = 'Q' + next.slice(1);
      n.connect(host, next, meet, false, null, available ? !available.direct : only, host ? 'host' : 'join',
        null, { spectator, allowSpectators });
    } else if (id === 'rooms-reload') this.load(true);
    else if (id === 'rooms-next' || id === 'rooms-prev') {
      this.stop();
      if (id === 'rooms-next' && this.more && this.current.length)
        this.pages.push(this.current[this.current.length - 1].code);
      else if (id === 'rooms-prev' && this.pages.length > 1) this.pages.pop();
      if ($('openList')) $('openList').scrollTop = 0;
      this.load();
    } else if (id === 'rooms-create') this.setup();
    else if (id === 'open-type') this.setup(+value === 1);
    else if (id === 'join-open' || id === 'watch-open') {
      const r = this.current.find((x) => x.code === value);
      if (id === 'watch-open') {
        if (r && canWatch(r)) n.watch(r.code, 'join', !r.direct);
      } else if (r && canDrive(r)) n.connect(false, r.code, r.track === LOT_ID, false, null, !r.direct, 'join');
    } else if (id === 'host-open' && $('openLight')) {
      const light = Number($('openLight').value);
      if (this.meet) n.meeting.theme = light;
      else {
        const track = TRACKS[$('openTrack').value];
        if (!track) return false;
        n.p.track = track.id;
        if (!track.sprint && $('openLaps')) n.p.lapLimit = lapLimit(Number($('openLaps').value));
        n.p.daylight = light;
        n.h.save();
        n.h.drawSetup();
      }
      let code = roomCode();
      if (code === PUBLIC_CODE) code = 'Q' + code.slice(1);
      n.connect(true, code, this.meet, false, null, false, 'host', null,
        { allowSpectators: !this.meet && !!$('openSpectators')?.checked });
    } else return false;
    return true;
  }
}
