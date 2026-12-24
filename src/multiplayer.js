import { cleanDents, validDents } from './damage.js';
import { CODE, ROOM_SIZE, roomCode, packet, validRoster, validState, RemoteDriver } from './netcode.js';
import { nickname, current } from './profile.js';
import { cleanConfig, CARS, PAINT } from './specs.js';
import { courseRules, LIGHTS, LIGHT_ICONS, nextLight, LAPS, lapName, themeFor } from './rules.js';
import { COURSES, COURSE_BY_ID, PLACE_BY_ID } from './tracks.js';
import { panel, action } from './menu.js';
import { icon } from './icons.js';
import { number } from './math.js';
import './online.css';
import './network-report.css';
import './invite-desk.css';
import { startDirect } from './invite-desk.js';
import { noteNetwork, clearRoomReport } from './network-report.js';
import { audioPacket } from './meet-voice.js';
import { RoomVoice } from './voice.js';
import { roomOptions, isViewerSlot, validBattleSeats, swapSeats, viewerInfo } from './room-roles.js';
import { validBattleResult } from './battle.js';
import { openPrivate, privateOptions } from './room-setup.js';
import { DriveLink } from './drive-link.js';
import { addressed, bridgeAvailable } from './voice-bridge.js';
import { Directory, invitation } from './directory.js';
import { Meeting } from './meeting.js';
import { LOT_ID, PLAZA_SIZE, VOICES, PARKING } from './plaza.js';
import { PUBLIC_CODE, MeetRelay, lotPacket, lotState, sanitizeTalk } from './meetnet.js';
import { GuestWindow, RadioRoom, radioEndpoint, viaRadio } from './radio.js';
import {
  readInvite,
  inviteLink,
  pastedInvite,
  browserChoice,
  externalLink,
  cleanAddress,
  whenVisible,
} from './invites.js';

export function inviteCode() {
  return readInvite(location).code;
}
const prefix = 'baltym-ice-v4-';
// A room code alone is never permission to rejoin a live race. The one-use
// seat ticket is sent only to that direct guest, never in the public roster,
// invite, storage or console. Both ends forget it on departure.
const validTicket = (v) => typeof v === 'string' && /^[a-f0-9]{32}$/.test(v);
const makeTicket = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
  (n) => n.toString(16).padStart(2, '0')).join('');
const reserveFor = 14500;
const validTrack = (id) => Number.isInteger(id) && !!COURSE_BY_ID[id] && id >= 0;
const watchEvents = new Set(['run', 'standings', 'motion', 'fleet', 'body', 'course', 'stop', 'list', 'ping', 'pong']);
const nickField = (p) =>
  `<label>Твой ник<input id="netName" aria-label="Твой ник" autocomplete="off" type="text" maxlength="14" value="${p.name}"></label>`;
const playerColor = (cfg) => '#' + PAINT[cfg.paint][1].toString(16).padStart(6, '0');
const failText = {
  excluded: 'Ведущий исключил тебя из встречи.',
  meetFull: 'Все места на площадке заняты. Можно создать свою встречу.',
  full: 'Все места пилотов заняты. Можно попробовать войти зрителем.',
  spectatorsOff: 'Ведущий не открыл просмотр этого заезда.',
  spectatorFull: 'Все места зрителей заняты. Попробуй позже.',
  outdated: 'Обнови игру, чтобы участвовать в парном заезде.',
  running: 'Заезд уже идёт. Войди, когда все финишируют.',
  failed: 'Нет ответа от ведущего. Попроси его вернуться в игру и повтори вход.',
  relay: 'Не удалось связаться с сервером комнат. Проверь сеть и повтори вход.',
  create: 'Сервер не подтвердил создание комнаты. Повтори попытку.',
  waiting: 'Комната найдена, но ведущий не ответил. Повтори вход или выбери другую комнату.',
  busy: 'Сервер комнат занят. Повтори попытку через несколько секунд.',
  blocked: 'Сервер отклонил запрос. Обнови страницу игры и попробуй снова.',
  'peer-unavailable': 'Комната не найдена. Проверь код и попроси ведущего оставить игру открытой.',
  'unavailable-id': 'Не получилось занять код. Создай комнату ещё раз.',
  'browser-incompatible': 'В этом браузере нет WebRTC. Открой игру в Chrome или Safari.',
  closed: 'Ведущий закрыл комнату.',
  network: 'Нет связи с сервером комнат. Проверь сеть и повтори попытку.',
};
function send(conn, msg) {
  if (!conn?.open) return false;
  try {
    if (msg.op === 'motion' || msg.op === 'fleet') {
      if (conn.drive?.send(msg)) return true;
      if (!msg.state?.[18] && conn.dataChannel?.bufferedAmount > 12000) return false;
    }
    conn.send(msg);
    return true;
  } catch {
    return false;
  }
}

export class Multiplayer {
  constructor(hooks) {
    this.h = hooks;
    this.meeting = new Meeting(this);
    this.directory = new Directory(this);
    this.voice = new RoomVoice(this);
    this.p = hooks.p;
    this.active = false;
    this.configuring = false;
    this.connections = new Map();
    this.lastMotion = new Map();
    this.viewerFrames = new Map();
    this.drivers = new Map();
    this.roster = [];
    this.finished = new Set();
    this.finals = new Map();
    this.epoch = 0;
    this.raceNo = 0;
    this.code = '';
    this.spectator = this.allowSpectators = false;
    this.spectators = 0;
    this.resetRoles();
    this.live = false;
    const wake = () => {
      if (!this.ready || document.hidden) return;
      this.radio?.online();
      if (this.resuming) {
        this.tryResume();
        return;
      }
      if (!this.isHost) {
        this.lastHost = performance.now();
        if (!this.radioOnly && this.hostConn && !this.hostConn.open && this.resumeGuest()) return;
        this.ping();
      }
    };
    window.addEventListener('online', wake);
    window.addEventListener('pageshow', wake);
    document.addEventListener('visibilitychange', () => {
      // Returning from a messenger may resume clocks before network events.
      if (document.hidden) this.radio?.wake();
      else wake();
    });
  }
  followInvite(manual = false) {
    const { code, meet } = readInvite(location);
    if (!code || this.active || this.h.isRacing()) return;
    if (manual || window.top !== window) return this.open(code);
    if (!document.hidden && !document.prerendering) return this.connect(false, code, meet);
    // A browser may preload the URL before the recipient actually opens it.
    // Do not take a place for a hidden tab.
    this.active = true;
    this.cancelInvite = whenVisible(document, () => {
      this.active = false;
      this.cancelInvite = null;
      this.followInvite();
    });
  }
  clearHash() {
    if (inviteCode()) {
      try {
        history.replaceState(null, '', cleanAddress(location));
      } catch {}
    }
  }
  handoff(code, meet) {
    const platform = browserChoice(navigator.userAgent, navigator.maxTouchPoints);
    const href = externalLink(inviteLink(location, code, meet), platform);
    const ext =
      href && platform.inside
        ? `<a class="textButton" href="${href}">Открыть в ${platform.name} ${icon('next')}</a>`
        : '';
    return `<div class="joinHandoff">${ext}
      <button class="textButton" data-action="copy-invite">Скопировать ссылку ${icon('copy')}</button>
    </div>`;
  }
  open(raw = '', message = '') {
    this.directory.stop();
    if (CODE.test(raw) && readInvite(location).meet) return this.meeting.invite(raw, message);
    this.configuring = true;
    const code = CODE.test(raw) ? raw : '';
    return openPrivate(this, code, message, nickField(this.p));
  }
  rememberNick() {
    const input = document.getElementById('netName');
    if (input) {
      this.p.name = nickname(input.value);
      this.h.save();
    }
  }
  submit(id, watch = false) {
    if (id === 'chatForm') return this.meeting.submit();
    if (id !== 'roomForm') return;
    this.rememberNick();
    const { code, meet } = pastedInvite(document.getElementById('roomCode').value);
    if (!CODE.test(code)) {
      this.h.toast('Введи код из шести латинских букв и цифр');
      return;
    }
    if (watch) return this.watch(code);
    this.connect(false, code, meet || !!document.querySelector('.meetJoin'));
  }
  handle(id, value) {
    if (id === 'direct-invite' || id === 'direct-test') {
      startDirect(this, id === 'direct-test');
      return true;
    }
    if (this.manual && id.startsWith('direct-')) {
      this.manual.handle(id);
      return true;
    }
    if (this.directory.handle(id, value)) return true;
    if (this.meeting.handle(id, value)) return true;
    if (this.voice.action(id)) return true;
    switch (id) {
      case 'race-chat':
        if (this.ready && !this.meet && !this.spectator) this.meeting.chat();
        break;
      case 'race-people':
        if (this.ready && !this.meet) this.meeting.people();
        break;
      case 'pick-online':
        this.rememberNick();
        return false;
      case 'host':
        this.rememberNick();
        this.connect(true, roomCode(), false, false, null, false, '', null, privateOptions(this));
        break;
      case 'watch-code':
        this.submit('roomForm', true);
        break;
      case 'launch':
        this.launch();
        break;
      case 'copy-code':
        this.copy(this.code);
        break;
      case 'copy-invite': {
        const { code } = pastedInvite(document.getElementById('roomCode')?.value);
        if (code) this.copy(inviteLink(location, code, !!document.querySelector('.meetJoin')));
        else this.h.toast('Проверь код комнаты');
        break;
      }
      case 'invite':
        this.invite();
        break;
      case 'exit':
        this.exitPrompt();
        break;
      case 'lobby-course':
      case 'lobby-laps':
      case 'lobby-day':
        this.nextCourse(id);
        break;
      case 'lobby-car':
        this.nextVehicle();
        break;
      case 'continue-online':
        this.resume();
        break;
      case 'leave':
        this.h.home();
        break;
      case 'lobby':
        this.returnToLobby();
        break;
      default:
        return false;
    }
    return true;
  }
  cancel() {
    this.leave();
    this.clearHash();
    if (location.hash === '#meet') history.replaceState(null, '', location.pathname + location.search);
    this.h.openDialog('', '');
    this.h.drawSetup();
  }
  voiceBusy() {
    return this.meet && this.roster.filter((x) => x.talk).length >= VOICES;
  }
  chatSend(text) {
    if (this.spectator) return false;
    if (!this.isHost) return send(this.hostConn, { op: 'talk', text, ...this.turn() });
    this.relayChat(this.slot, text);
    return true;
  }
  relayChat(slot, value) {
    const text = sanitizeTalk(value);
    if (!text || !this.ready) return;
    if (!this.spectator) this.meeting.deliver(slot, text);
    this.broadcast({ op: 'talk', slot, text });
  }
  exclude(slot) {
    if (!this.isHost || !this.connections.has(slot)) return;
    const c = this.connections.get(slot);
    const player = this.roster.find((p) => p.slot === slot);
    if (!player || !confirm('Исключить ' + player.name + ' из комнаты?')) return;
    c.departed = true;
    c.ticket = null;
    if (c.expireSeat) return c.expireSeat();
    send(c, { op: 'refuse', reason: 'excluded' });
    setTimeout(() => c.close(), 420);
  }
  driveFor(slot) {
    return (this.isHost ? this.connections.get(slot) : slot === 0 ? this.hostConn : null)?.drive;
  }
  setupDrive(conn, member, receive) {
    if (this.spectator || conn?.spectator) return;
    if (!conn?.open || !member?.fastPose || !bridgeAvailable() || conn.drive) return;
    const id = member.voicePeer;
    if (conn.radio && (!id || !member.voiceWire)) return;
    if (!conn.radio && !conn.peerConnection) return;
    conn.drive = new DriveLink({
      host: this.isHost,
      connection: conn.radio ? null : conn.peerConnection,
      receive,
      signal: (packet) => this.voice.bridge.send(id, packet),
    });
    if (conn.radio && this.isHost) {
      if (this.voice.bridge.ready(id)) conn.drive.start();
      else this.voice.bridge.request(id, true);
    }
  }
  sendWire(member, kind, data) {
    if (!this.ready || this.spectator) return;
    const m = { op: 'wire', to: member.slot, dest: member.voicePeer, kind, data };
    if (this.isHost) this.forwardWire(this.slot, m);
    else send(this.hostConn, m);
  }
  forwardWire(slot, raw) {
    if (!this.ready || !this.isHost) return;
    const m = addressed(this.roster, slot, raw);
    if (!m || (!viaRadio(m.dest) && !viaRadio(m.source))) return;
    if (m.to === this.slot) this.voice.bridge.receive(m);
    else send(this.connections.get(m.to), m);
  }
  sendAudio(to, signal) {
    if (!this.ready || this.spectator) return;
    if (this.radioOnly || viaRadio(signal.dest)) return this.voice.bridge.send(signal.dest, signal);
    if (!this.meet) return;
    if (this.isHost) this.routeAudio(this.slot, to, signal);
    else send(this.hostConn, { op: 'audio', to, signal });
  }
  routeAudio(from, to, raw) {
    if (!this.meet || !this.isHost) return;
    const signal = audioPacket(this.roster, from, to, raw);
    if (!signal || viaRadio(signal.source) || viaRadio(signal.dest)) return;
    if (to === this.slot) this.voice.signal(from, signal);
    else send(this.connections.get(to), { op: 'audio', from, signal });
  }
  announceMic(talk) {
    if (!this.ready || this.spectator) return;
    if (this.isHost) this.setSpeaker(this.slot, talk);
    else send(this.hostConn, { op: 'mic', talk, ...this.turn() });
  }
  setSpeaker(slot, talk) {
    const player = this.roster.find((q) => q.slot === slot);
    if (!player || typeof talk !== 'boolean' || player.talk === talk) return;
    if (this.isHost && talk && this.voiceBusy()) {
      if (slot === this.slot) this.voice.off(false);
      else send(this.connections.get(slot), { op: 'micBusy' });
      return;
    }
    player.talk = talk;
    if (this.isHost) this.broadcast({ op: 'mic', slot, talk });
    this.voice.sync();
    if (this.meet) this.meeting.refreshPeople();
  }
  assign(slot) {
    if (this.spectator) return { spectator: true, roomRoles: 1, viewerName: this.p.name };
    return {
      ...(slot < 0 ? { roomRoles: 1 } : this.pairBattle ? { roomMemberId: this.roomMemberId } : {}),
      slot,
      name: this.p.name,
      cfg: cleanConfig(current(this.p)),
      dents: this.p.dents[this.p.model],
      bodyEvents: true,
      voicePeer: this.peerID || this.peer?.id || '',
      voiceWire: !this.manual && bridgeAvailable(),
      fastPose: bridgeAvailable(),
      talk: !!this.voice.stream,
    };
  }
  listingLabel() {
    if (!this.discoverable) return '';
    if (!this.isHost) return 'Открытая комната';
    if (!this.meet && this.live) return 'Заезд идёт';
    if (!invitation(this)) return 'Мест нет';
    if (this.listed) return 'В списке комнат';
    return this.waitingListing ? 'Публикуем…' : 'Только по коду · нет связи со списком';
  }
  setListed(on, waiting = false) {
    this.listed = on;
    this.waitingListing = waiting;
    const label = document.getElementById('roomListing');
    if (label) {
      const text = this.listingLabel();
      if (label.textContent !== text) label.textContent = text;
    }
  }
  get common() {
    return this.meet && this.code === PUBLIC_CODE;
  }
  // The first visible guest tries to claim the common code. Each remaining
  // pilot joins normally. If the candidate is unavailable, allow a single
  // election retry. No microphones, chat history or invitations are replayed.
  regroup() {
    const order = Math.max(0, this.roster.findIndex((p) => p.slot === this.slot) - 1);
    const carry = {
      hops: [...this.hops, performance.now()],
      daylight: this.rules.daylight,
      listen: this.voice.listen,
      quiet: this.roster.filter((p) => this.meeting.muted(p)).map((p) => p.name),
    };
    this.leave();
    this.h.home();
    this.active = true;
    this.meet = true;
    this.code = PUBLIC_CODE;
    const epoch = this.epoch;
    this.h.openDialog(
      'online',
      panel(
        'Ведущий вышел',
        '<div class="netWait"><i></i> Собираемся у нового ведущего…</div><p class="helpText">Очки сохранены. Выезд начнётся на стоянке с выключенным микрофоном.</p>' +
          action('close', 'Выйти в меню', 'close', 'secondary'),
        'short regroup'
      )
    );
    this.retry = setTimeout(
      () => {
        if (this.epoch !== epoch) return;
        if (document.hidden || navigator.onLine === false) return this.fail('closed');
        this.connect(order === 0, PUBLIC_CODE, true, false, carry);
      },
      1100 + (order > 0 ? 750 + order * 175 : 0) + Math.random() * 160
    );
  }
  enterHost() {
    if (this.ready) return;
    this.roster = [this.assign(0)];
    if (this.meet) this.bay = this.relay.reserve(0, this.roster[0].cfg);
    this.enter();
    for (const enter of this.awaitingHost?.values() || []) enter();
    this.awaitingHost = null;
  }
  waitLabel(message) {
    const node = document.getElementById('linkStep');
    if (node) node.textContent = message;
  }
  // A direct host also accepts HTTPS visitors. They go through accept()
  // and fromHost() just like an RTC guest, including capacity and kicks.
  async attachRadio(epoch, only, carry = null) {
    const { code, meet, isHost } = this;
    const url = radioEndpoint();
    if (!url || epoch !== this.epoch) return;
    const warm = this.opening;
    this.opening = null;
    const radio = warm?.room || new RadioRoom({ url, code, arena: meet, common: this.common, host: isHost });
    Object.assign(radio, {
      listing: () => invitation(this),
      onListed: (value) => {
        if (this.epoch === epoch && this.radio === radio && this.discoverable) this.setListed(value);
      },
      accept: (conn) => {
        if (this.epoch === epoch && this.radio === radio) this.accept(conn, epoch);
      },
      lost: (reason) => {
        if (this.epoch !== epoch || this.radio !== radio) return;
        if (isHost && this.discoverable) this.setListed(false);
        // A dead tab can leave a public code registered for one final
        // heartbeat window. If no one seated us, elect a host once it expires.
        if (reason === 'closed' && !isHost && this.common && !this.ready && !carry?.elected) {
          return this.connect(true, code, true, false, this.election(carry));
        }
        // A phone may suspend all JS in the share sheet. Restore the
        // same private invitation if the host hasn't admitted anyone yet.
        if (reason === 'closed' && only && isHost && this.ready && !this.connections.size && !this.common) {
          this.radio = null;
          radio.close();
          this.attachRadio(epoch, true);
          return;
        }
        if (only) return this.fail(!isHost && !this.ready && reason === 'closed' ? 'peer-unavailable' : reason);
        this.radio = null;
        radio.close();
        // Do not tear down direct connections because a relay timed out.
        this.renew = setTimeout(() => this.attachRadio(epoch, false), reason === 'closed' ? 120 : 2350);
      },
    });
    this.radio = radio;
    if (isHost) {
      radio.admitted = (frames) => {
        if (!this.live || this.connections.size < 2) return;
        const seats = {};
        for (const [slot, c] of this.connections)
          if (!c.spectator && c.radio && c.open && frames[c.peer]) seats[c.peer] = slot;
        return Object.keys(seats).length > 1 ? seats : undefined;
      };
    } else {
      radio.needsPositions = () =>
        this.live &&
        !this.hostConn?.drive?.active &&
        this.roster.some((p) => p.slot !== 0 && p.slot !== this.slot && viaRadio(p.voicePeer));
      radio.nearby = (rows, now) => {
        if (this.radio !== radio || !this.live || rows.length >= PLAZA_SIZE) return;
        for (const row of rows) {
          if (!Array.isArray(row) || row.length !== 5) continue;
          const [id, slot, race, tick, state] = row;
          // The host and the receiver must still agree about who owns
          // this slot. A late reply cannot resurrect a replaced driver.
          if (
            slot === 0 ||
            slot === this.slot ||
            race !== this.raceNo ||
            !viaRadio(id) ||
            !this.roster.some((p) => p.slot === slot && p.voicePeer === id) ||
            state?.[18] !== 0 ||
            (this.meet && !lotState(state))
          )
            continue;
          this.receiveState(slot, state, now, tick);
        }
      };
    }
    const back = this.resuming ? { ticket: this.ticket, race: this.raceNo, slot: this.slot } : undefined;
    const failure = await (warm?.result ?? radio.begin(isHost ? null : { op: 'hi', ...this.assign(-1), back }, !only));
    if (epoch !== this.epoch || radio !== this.radio) return;
    noteNetwork('relay', failure ? (radio.lastStatus >= 400 ? radio.lastStatus : failure) : 'connected');
    if (failure) {
      if (!isHost && failure === 'network') this.preferDirectUntil = performance.now() + 30000;
      if (isHost && this.discoverable) this.setListed(false);
      this.radio = null;
      radio.close();
      if (failure === 'unavailable-id' && isHost && this.common && !this.ready)
        return this.connect(false, code, true, true, carry, true);
      if (only) {
        if (this.common && !isHost && failure === 'peer-unavailable' && !carry?.elected)
          return this.connect(true, code, true, false, this.election(carry));
        const status = radio.lastStatus;
        const reason = status === 403 || status === 400 ? 'blocked' :
          status === 429 || status >= 500 ? 'busy' : isHost ? 'create' : 'relay';
        this.fail(failure === 'network' ? reason : failure);
      } else {
        if (!this.ready) this.enterHost();
        if (failure === 'network' && (location.protocol === 'https:' || this.discoverable))
          this.renew = setTimeout(() => this.attachRadio(epoch, false), 3800 + Math.random() * 800);
      }
      return;
    }
    if (only) this.peerID = radio.id;
    if (isHost) {
      if (!this.ready) this.enterHost();
      // A host watching from the stands owns the room, but not a grid slot.
      else if (only && !this.spectator) this.roster[0] = this.assign(0);
    } else {
      this.hostConn = radio.link;
      this.waitLabel('Ждём ответ ведущего…');
      // The room exists. Give the host a separate window to see the join
      // and assign a seat even after a slow or interrupted HTTPS handshake.
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        if (epoch === this.epoch && this.radio === radio && (!this.ready || this.resuming)) this.fail('waiting');
      }, this.common ? 20900 : 12500);
      radio.link.on('data', (msg) => {
        if (epoch === this.epoch && this.radio === radio) this.fromHost(msg);
      });
    }
    radio.start();
  }
  election(carry) {
    return {
      hops: this.hops,
      daylight: this.rules.daylight,
      listen: this.voice.listen,
      quiet: [],
      ...carry,
      elected: true,
    };
  }
  watch(code, access = '', only = false) {
    return this.connect(false, code, false, false, null, only, access, null, { spectator: true });
  }
  async connect(isHost, code, meet = false, retried = false, carry = null, only = false, access = '', opening = null, options = {}) {
    if (!retried && !carry) clearRoomReport();
    if (navigator.onLine === false) {
      noteNetwork('signal', 'offline');
      opening?.room.close();
      if (access) return this.directory.show(meet ? 2 : 1, failText.network);
      if (meet && !isHost && !carry && code !== PUBLIC_CODE)
        return this.meeting.invite(code, 'Нет интернета. Проверь сеть и нажми «Войти на лёд».');
      if (meet) return this.meeting.open('Без сети можно выехать на лёд одному.', true);
      this.open(
        isHost ? '' : code,
        'Для сетевой комнаты нужен интернет. Без сети доступны «Соло» и «В паре».'
      );
      return;
    }
    this.leave();
    this.opening = opening;
    this.active = true;
    this.configuring = false;
    this.regrouping = !!carry;
    this.hops = carry?.hops || [];
    if (carry) {
      this.voice.listen = carry.listen;
      this.meeting.quietNames = new Set(carry.quiet);
    }
    this.isHost = isHost;
    this.code = code;
    this.meet = meet;
    if (isHost && !meet) Object.assign(this, roomOptions(options, !access));
    this.spectator = !isHost && !meet && options.spectator === true;
    this.access = access;
    this.discoverable = access === 'host' || this.common;
    this.waitingListing = this.discoverable;
    this.relay = isHost && meet ? new MeetRelay() : null;
    this.slot = isHost ? 0 : -1;
    this.track = meet ? LOT_ID : this.p.track;
    this.rules = meet
      ? { daylight: carry?.daylight ?? this.meeting.theme, lapLimit: 0 }
      : this.raceRules(this.p);
    this.raceNo = 0;
    this.roster = [];
    this.live = false;
    const epoch = this.epoch;
    const backup = !!radioEndpoint();
    const rtc = typeof RTCPeerConnection === 'function' && typeof WebSocket === 'function';
    this.radioOnly = only || (!rtc && backup);
    if (!backup && this.discoverable) this.waitingListing = false;
    this.h.openDialog(
      'online',
      panel(
        isHost ? 'Открываем комнату' : meet ? 'Встреча на льду' : 'Подключаемся',
        (isHost ? '' : `<div class="joiningRoom"><b>${code}</b> <span>${this.p.name}</span></div>`) +
          '<div class="netWait"><i></i><span id="linkStep">' +
          (this.radioOnly ? 'Подключаемся через сервер…' : 'Ищем прямое соединение…') +
          '</span></div>' +
          action('close', 'Отмена', 'close', 'secondary'),
        'short'
      )
    );
    if (this.radioOnly) {
      this.timeout = setTimeout(
        () => {
          if (epoch === this.epoch && !this.ready) this.fail(isHost ? 'create' : 'relay');
        },
        this.common && !isHost ? 20900 : 15400
      );
      return this.attachRadio(epoch, true, carry);
    }
    // The signalling socket can briefly be unavailable while the host and
    // every seated driver still have working peer-to-peer connections.
    const attemptFailed = (reason) => {
      if (epoch !== this.epoch) return;
      noteNetwork(this.peerID ? 'direct' : 'signal', reason === 'failed' ? 'timeout' : reason);
      if (this.ready && !isHost && this.resumeGuest()) return;
      if (!this.ready && backup && reason !== 'unavailable-id' && navigator.onLine !== false) {
        const warm = this.opening;
        this.opening = null;
        return this.connect(isHost, code, meet, true, carry, true, access, warm, options);
      }
      if (
        isHost ||
        this.ready ||
        retried ||
        navigator.onLine === false ||
        !['network', 'peer-unavailable', 'failed', 'socket-error', 'socket-closed'].includes(reason)
      ) {
        this.fail(reason);
        return;
      }
      this.leave();
      this.active = true;
      this.meet = meet;
      const retryEpoch = this.epoch;
      this.h.openDialog(
        'online',
        panel(
          'Подключаемся',
          '<div class="netWait"><i></i> Восстанавливаем связь…</div>' +
            action('close', 'Отмена', 'close', 'secondary'),
          'short'
        )
      );
      this.retry = setTimeout(
        () => {
          if (this.epoch === retryEpoch) {
            const elect = meet && code === PUBLIC_CODE && !!carry;
            this.connect(elect, code, meet, true, carry, false, access, null, options);
          }
        },
        1300 + Math.random() * 550
      );
    };
    // Reserve our private code once while the signalling socket opens. A
    // slow socket can fall back to this same reservation without reopening
    // it. Never race two joins, or claim the shared plaza before election.
    if (backup && isHost && !this.common) {
      const room = new RadioRoom({ url: radioEndpoint(), code, host: true, arena: meet });
      const warm = (this.opening = { room, result: room.begin(null) });
      const until = performance.now() + 1550;
      warm.result.then((error) => {
        if (error || this.opening !== warm || epoch !== this.epoch) return;
        this.grace = setTimeout(() => {
          if (epoch === this.epoch && this.opening === warm && !this.ready) attemptFailed('failed');
        }, Math.max(0, until - performance.now()));
      });
    }
    const embedded = browserChoice(navigator.userAgent, navigator.maxTouchPoints).inside || !!window.Telegram?.WebApp;
    const budget = isHost || this.common ? 6400 : embedded ? 1300 : 2600;
    const expired = () => attemptFailed('failed');
    if (backup && !isHost && !this.common && !access) {
      const now = performance.now(), check = this.directory.lastCheck;
      const available = this.preferDirectUntil > now ? false : check?.until > now ? check.available : undefined;
      this.guestWindow = new GuestWindow(radioEndpoint(), expired, available);
      this.guestWindow.arm(budget);
    } else this.timeout = setTimeout(expired, backup ? budget : isHost ? 15000 : 8500);
    try {
      const { Peer } = await import('peerjs');
      if (epoch !== this.epoch) return;
      // Explicit guest IDs avoid an extra REST lookup which many WebViews block.
      const peer = (this.peer = new Peer(
        isHost ? prefix + code : 'pilot-' + roomCode() + roomCode() + roomCode(),
        { debug: 0 }
      ));
      if (!this.spectator) this.voice.attach(peer);
      peer.on('error', (error) => {
        if (epoch !== this.epoch) return;
        if (!this.ready) {
          if (isHost && meet && code === PUBLIC_CODE && error.type === 'unavailable-id') {
            this.connect(false, code, true, retried, carry);
            return;
          }
          attemptFailed(error.type);
          return;
        }
        if (peer.destroyed) {
          if (isHost && this.radio?.running) return;
          attemptFailed('network');
          return;
        }
        if (error.type === 'network') this.h.toast('Сервер комнат недоступен. Текущие соединения сохранены');
      });
      peer.on('disconnected', () => {
        if (epoch !== this.epoch || peer.destroyed) return;
        clearTimeout(this.retry);
        this.retry = setTimeout(
          () => {
            if (peer.disconnected && !peer.destroyed) peer.reconnect();
          },
          850 + Math.random() * 680
        );
      });
      peer.on('open', (id) => {
        if (epoch !== this.epoch) return;
        this.peerID = id;
        noteNetwork('signal', 'open');
        if (this.ready) {
          this.voice.sync();
          return;
        }
        if (this.hostConn) return;
        if (isHost) {
          clearTimeout(this.timeout);
          // A public plaza already hosted by a relay-only phone wins
          // over a second visitor claiming a fresh PeerJS ID.
          if (!this.common || !backup) this.enterHost();
          if (backup && !this.radio) this.attachRadio(epoch, false, carry);
        } else {
          this.waitLabel('Подключаемся к ведущему…');
          clearTimeout(this.timeout);
          const wait = backup ? (embedded ? 1700 : 3300) : 8500;
          if (this.guestWindow) this.guestWindow.arm(wait);
          else this.timeout = setTimeout(expired, wait);
          const conn = (this.hostConn = peer.connect(prefix + code, {
            reliable: true,
            serialization: 'json',
            label: 'baltym-v1',
          }));
          conn.on('open', () => {
            if (epoch !== this.epoch) return;
            noteNetwork('direct', 'connected');
            send(conn, { op: 'hi', ...this.assign(-1), recoverable: backup });
          });
          conn.on('data', (msg) => {
            if (this.epoch === epoch) this.fromHost(msg);
          });
          conn.on('close', () => {
            attemptFailed(this.ready ? 'closed' : 'failed');
          });
          conn.on('error', () => {
            attemptFailed('failed');
          });
        }
      });
      peer.on('connection', (conn) => {
        if (!isHost || conn.label !== 'baltym-v1' || this.epoch !== epoch) {
          conn.close();
          return;
        }
        this.accept(conn, epoch);
      });
    } catch {
      attemptFailed('network');
    }
  }
  resumeGuest() {
    if (this.manual) return false;
    if (this.resuming) return true;
    if (!this.ready || this.isHost || this.radioOnly || !validTicket(this.ticket) || !radioEndpoint()) return false;
    // Invalidate PeerJS callbacks before closing the dead connection. The
    // local simulation, score, sequence numbers and room clock keep running.
    const epoch = ++this.epoch;
    this.resuming = true;
    this.radioOnly = true;
    this.pendingCar = null;
    clearTimeout(this.retry);
    clearTimeout(this.timeout);
    const listen = this.voice.listen;
    this.voice.close();
    this.voice.listen = listen;
    this.hostConn?.drive?.close();
    this.hostConn = null;
    this.peer?.destroy();
    this.peer = null;
    this.peerID = '';
    this.h.toast('Восстанавливаем соединение…');
    this.timeout = setTimeout(() => {
      if (this.epoch === epoch && this.resuming) this.fail('network');
    }, reserveFor);
    this.tryResume();
    return true;
  }
  tryResume() {
    if (!this.resuming || this.radio || document.hidden || navigator.onLine === false) return;
    this.attachRadio(this.epoch, true);
  }
  resetRoles() {
    Object.assign(this, roomOptions());
    this.viewers = [];
    this.rotation = 0;
    this.roomMemberId = this.memberCounter = 1;
    this.battleDone = new Set();
    this.lastBattle = this.pendingBattle = null;
    this.lastComment = -Infinity;
  }
  raceRules(source) {
    const rules = courseRules(source, COURSE_BY_ID[this.track]);
    if (this.pairBattle) rules.lapLimit = 1;
    return rules;
  }
  gridSlot(slot = this.slot) {
    return this.pairBattle ? this.roster.findIndex(p => p.slot === slot) : slot;
  }
  turn() {
    return this.pairBattle ? { rotation: this.rotation } : {};
  }
  swap(driver, viewer, driverId, viewerId) {
    return swapSeats(this, driver, viewer, driverId, viewerId);
  }
  switchRole(watching, slot) {
    this.spectator = watching;
    this.slot = slot;
    this.pendingCar = this.pendingBattle = this.pendingReady = this.pendingFinish = null;
    this.sentDents = undefined;
    this.meeting.reset();
    this.voice.close();
    if (!watching && this.peer) this.voice.attach(this.peer);
    this.h.viewerClear?.();
  }
  viewerChat(value) {
    const text = sanitizeTalk(value);
    const now = performance.now();
    if (!text || !this.ready || !this.pairBattle || !this.spectator || now - this.lastComment < 500) return false;
    this.lastComment = now;
    if (this.isHost) return this.relayViewer(this.slot, text);
    return send(this.hostConn, { op: 'talk', viewer: true, text, ...this.turn() });
  }
  relayViewer(slot, text) {
    const sender = this.viewers.find(v => v.slot === slot);
    if (!this.pairBattle || !sender || !text) return false;
    const msg = { op: 'talk', viewer: true, slot, text, roomMemberId: sender.roomMemberId, ...this.turn() };
    for (const c of this.connections.values()) if (c.spectator) send(c, msg);
    if (this.spectator) this.h.viewerMessage?.({ ...sender, text });
    return true;
  }
  submitBattle(data) {
    if (!this.pairBattle || !this.live || this.spectator) return false;
    if (this.isHost) return this.recordBattle(this.slot, data);
    const battleInput = validBattleResult(data, this);
    if (!battleInput) return false;
    // Ready and results use the reliable control queue, not disposable poses.
    const msg = { op: 'ready', race: this.raceNo, battleInput, ...this.turn() };
    this.pendingBattle = msg;
    return this.resuming || send(this.hostConn, msg);
  }
  recordBattle(slot, raw) {
    if (!this.isHost || !this.pairBattle || !this.live || this.battleDone.has(slot) ||
        !this.roster.some(p => p.slot === slot)) return false;
    const data = validBattleResult(raw, this);
    if (!data) return false;
    this.battleDone.add(slot);
    this.h.battleInput?.(slot, data);
    return true;
  }
  battleDNF(slot) {
    if (!this.isHost || !this.pairBattle || !this.live || this.battleDone.has(slot)) return;
    this.battleDone.add(slot);
    this.h.battleDNF?.(slot);
  }
  publishBattle(data) {
    if (!this.isHost || !this.ready || !this.pairBattle || !data || data.round !== this.raceNo) return false;
    const msg = { op: 'standings', race: this.raceNo, battle: data };
    this.lastBattle = msg;
    this.broadcast(msg);
    this.h.battleResult?.(data);
    return true;
  }
  spectatorRoster() {
    // A viewer needs car appearance and pilot names, never voice signalling IDs.
    return this.roster.map(({ slot, name, cfg, dents, roomMemberId }) => ({ slot, name, cfg, dents, roomMemberId }));
  }
  audience() {
    if (this.meet || this.manual) return {};
    return {
      driverLimit: this.driverLimit,
      ...(this.allowSpectators ? {
        allowSpectators: true, spectators: this.spectators, spectatorLimit: this.spectatorLimit,
      } : {}),
      ...(this.pairBattle ? {
        pairBattle: this.pairBattle, taskId: this.taskId, viewers: this.viewers, ...this.turn(),
      } : {}),
    };
  }
  readAudience(msg) {
    Object.assign(this, roomOptions(this.meet ? {} : msg, !this.meet && !this.manual && !msg.public));
    this.spectators = this.allowSpectators && Number.isInteger(msg.spectators)
      ? Math.max(0, Math.min(this.spectatorLimit, msg.spectators)) : 0;
  }
  accept(conn, epoch) {
    let slot = -1,
      admitted = false,
      lastUpdate = 0,
      lastChat = -Infinity,
      closed = false;
    // Only the host can move an admitted transport to another role.
    // All callbacks, including delayed close events, use its current slot.
    conn.moveSlot = (next, watching) => {
      slot = next;
      conn.spectator = watching;
      conn.roleSince = this.rotation + 1;
      conn.roleWaiting = !watching;
      conn.bodyEvents = true;
      lastChat = -Infinity;
      lastUpdate = 0;
      conn.drive?.close();
      conn.drive = null;
    };
    const expire = () => {
      if (epoch !== this.epoch || this.connections.get(slot) !== conn) return;
      clearTimeout(conn.reservation);
      conn.ticket = null;
      this.connections.delete(slot);
      if (conn.spectator) {
        this.spectators--;
        if (this.pairBattle) {
          this.viewers = this.viewers.filter(v => v.slot !== slot);
          this.broadcastRoster();
        } else this.checkLobby();
        return;
      }
      this.battleDNF(slot);
      this.lastMotion.delete(slot);
      this.viewerFrames.delete(slot);
      this.relay?.drop(slot);
      this.h.remove('player' + slot);
      this.drivers.delete(slot);
      this.finished.delete(slot);
      this.finals.delete(slot);
      this.roster = this.roster.filter((x) => x.slot !== slot);
      this.broadcastRoster();
      this.refreshLobby();
      if (!this.meet && this.h.isRacing()) this.h.toast('Пилот покинул комнату');
    };
    const close = () => {
      if (epoch !== this.epoch || closed) return;
      closed = true;
      this.awaitingHost?.delete(conn);
      clearTimeout(hold);
      conn.drive?.close();
      if (this.manual) return this.fail('closed');
      if (!admitted || this.connections.get(slot) !== conn) return;
      if (conn.ticket && !conn.departed && this.ready) {
        conn.expireSeat = expire;
        conn.reservation = setTimeout(expire, reserveFor);
        this.setSpeaker(slot, false);
        this.refreshLobby();
        return;
      }
      expire();
    };
    const hold = setTimeout(() => {
      if (!admitted && epoch === this.epoch) conn.close();
    }, 10000);
    const refuse = (reason) => {
      clearTimeout(hold);
      closed = true;
      send(conn, { op: 'refuse', reason });
      setTimeout(() => conn.close(), 650);
    };
    const receive = (msg) => {
      if (epoch !== this.epoch || closed || typeof msg !== 'object' || !msg) return;
      if (admitted && this.connections.get(slot) !== conn) return;
      conn.lastPacket = performance.now();
      if (!admitted) {
        if (msg.op !== 'hi') return;
        // Concurrent public visitors can complete a direct handshake while
        // the host is checking whether a relay-only phone already owns the ice.
        if (!this.ready) {
          this.awaitingHost ??= new Map();
          this.awaitingHost.set(conn, () => receive(msg));
          return;
        }
        if (this.pairBattle && msg.roomRoles !== 1) return refuse('outdated');
        if (this.pairBattle) conn.roleSince = this.rotation;
        const automatic = !msg.back && this.pairBattle && this.allowSpectators &&
          (this.live || this.roster.length >= this.driverLimit);
        // Reserve a separate slot range. A spectator never enters the roster,
        // the relay's admitted driver list, the starting grid or standings.
        if (msg.spectator === true || automatic) {
          if (this.meet || this.manual || !this.allowSpectators) return refuse('spectatorsOff');
          const previous = msg.back ? this.connections.get(msg.back.slot) : null;
          if (msg.back) {
            if (!conn.radio || !previous?.spectator || previous.departed ||
                !validTicket(msg.back.ticket) || msg.back.ticket !== previous.ticket) return refuse('failed');
            slot = msg.back.slot;
            clearTimeout(previous.reservation);
            previous.ticket = null;
            conn.roomMemberId = previous.roomMemberId;
          } else {
            if (this.spectators >= this.spectatorLimit) return refuse('spectatorFull');
            slot = ROOM_SIZE;
            while (this.connections.has(slot)) slot++;
            if (!isViewerSlot(slot)) return refuse('spectatorFull');
            this.spectators++;
            if (this.pairBattle) {
              conn.roomMemberId = ++this.memberCounter;
              this.viewers.push(viewerInfo({ slot, name: msg.viewerName ?? msg.name, roomMemberId: conn.roomMemberId }));
            }
          }
          clearTimeout(hold);
          admitted = conn.spectator = conn.bodyEvents = true;
          if (!conn.radio && msg.recoverable === true && radioEndpoint()) conn.ticket = makeTicket();
          this.connections.set(slot, conn);
          previous?.close();
          send(conn, {
            op: 'seat', spectator: true, ...this.audience(), resumed: !!previous, ticket: conn.ticket,
            roomMemberId: conn.roomMemberId,
            slot, public: this.discoverable, meet: false, track: this.track, rules: this.rules,
            roster: this.spectatorRoster(), race: this.raceNo, live: this.live,
            elapsed: this.live ? Math.round(performance.now() - this.runStart) : 0,
          });
          // A change in audience size does not invalidate the drivers' roster or audio links.
          if (this.pairBattle) this.broadcastRoster();
          else this.checkLobby();
          if (this.lastBattle) send(conn, this.lastBattle);
          // Seed the first frame even for stationary cars or pilots already at the finish.
          if (this.live) for (const pose of this.lastMotion.values()) send(conn, pose);
          return;
        }
        if (msg.back && conn.radio) {
          const previous = this.connections.get(msg.back.slot);
          const user = this.roster.find((p) => p.slot === msg.back.slot);
          if (!previous || !user || previous.departed || !validTicket(msg.back.ticket)
            || msg.back.ticket !== previous.ticket || msg.back.race !== this.raceNo) {
            return refuse('failed');
          }
          clearTimeout(hold);
          clearTimeout(previous.reservation);
          previous.ticket = null;
          slot = user.slot;
          conn.roomMemberId = user.roomMemberId;
          admitted = true;
          conn.bodyEvents = msg.bodyEvents === true;
          // Replace the transport before closing its predecessor. A delayed
          // close event must not remove the recovered pilot or free the bay.
          this.connections.set(slot, conn);
          previous.drive?.close();
          previous.close();
          user.voicePeer = conn.peer;
          user.talk = false;
          user.voiceWire = msg.voiceWire === true;
          user.fastPose = msg.fastPose === true;
          const remote = this.drivers.get(slot);
          if (remote) remote.viaServer = true;
          send(conn, {
            op: 'seat', resumed: true, public: this.discoverable, bodyEvents: true, meet: this.meet, ...this.audience(),
            roomMemberId: conn.roomMemberId,
            slot, track: this.track, rules: this.rules, roster: this.roster, race: this.raceNo,
            plazaTime: this.meet ? this.plazaTime() : undefined,
          });
          this.setupDrive(conn, user, receive);
          if (this.lastBattle) send(conn, this.lastBattle);
          this.broadcastRoster();
          this.refreshLobby();
          return;
        }
        if (this.meet && this.roster.some((p) => p.voicePeer === conn.peer)) {
          conn.close();
          return;
        }
        clearTimeout(hold);
        const capacity = this.meet ? PLAZA_SIZE : this.manual ? 2 : this.driverLimit;
        if (this.roster.length >= capacity || (!this.meet && this.live))
          return refuse(this.meet ? 'meetFull' : this.live ? 'running' : 'full');
        if (this.meet) slot = this.relay.pick(this.connections);
        else {
          slot = 1;
          while (this.connections.has(slot)) slot++;
          if (slot >= capacity + (this.spectator ? 1 : 0)) return refuse('full');
        }
        if (!slot) return;
        admitted = true;
        conn.bodyEvents = msg.bodyEvents === true;
        if (!conn.radio && msg.recoverable === true && radioEndpoint()) conn.ticket = makeTicket();
        this.connections.set(slot, conn);
        if (this.pairBattle) conn.roomMemberId = ++this.memberCounter;
        const user = {
          slot,
          roomMemberId: conn.roomMemberId,
          name: nickname(msg.name),
          cfg: cleanConfig(msg.cfg),
          dents: cleanDents(msg.dents),
          voicePeer: conn.peer,
          voiceWire: msg.voiceWire === true,
          fastPose: msg.fastPose === true,
          talk: false,
        };
        this.roster.push(user);
        if (this.meet) this.addDriver(user);
        this.roster.sort((a, b) => a.slot - b.slot);
        send(conn, {
          op: 'seat',
          ...this.audience(),
          roomMemberId: conn.roomMemberId,
          ticket: conn.ticket,
          plazaTime: this.meet ? this.plazaTime() : undefined,
          public: this.discoverable,
          bodyEvents: true,
          meet: this.meet,
          slot,
          bay: this.relay?.reserve(slot, user.cfg),
          track: this.track,
          rules: this.rules,
          roster: this.roster,
          race: this.raceNo,
        });
        this.setupDrive(conn, user, receive);
        if (this.lastBattle) send(conn, this.lastBattle);
        this.broadcastRoster();
        this.refreshLobby();
        return;
      }
      // A reliable packet from the previous occupant must not apply to a
      // replacement. Poses and body events are separately bound to a heat.
      if (this.pairBattle && ['talk', 'mic', 'car', 'ready'].includes(msg.op) &&
          (!Number.isSafeInteger(msg.rotation) || msg.rotation < (conn.roleSince || 0) || msg.rotation > this.rotation)) return;
      if (conn.spectator && this.pairBattle && msg.op === 'talk' && msg.viewer === true) {
        const now = performance.now();
        if (msg.rotation === this.rotation && now - lastChat >= 500) {
          lastChat = now;
          this.relayViewer(slot, sanitizeTalk(msg.text));
        }
        return;
      }
      if (conn.spectator && msg.op !== 'ping' && msg.op !== 'pong' && msg.op !== 'leave') return;
      if (msg.op === 'body') {
        // Events are reliable but bounded. A guest can change its own
        // appearance only, including during a late-join open session.
        if (
          conn.bodyEvents &&
          this.live &&
          msg.race === this.raceNo &&
          validDents(msg.dents) &&
          performance.now() >= (conn.nextBody || 0)
        ) {
          conn.nextBody = performance.now() + 240;
          this.acceptDents(slot, msg.dents);
        }
        return;
      }
      if (msg.op === 'leave') {
        conn.departed = true;
        close();
        conn.close();
        return;
      }
      if (msg.op === 'wire') {
        // A single speaker may contact nineteen listeners. Bound a burst
        // without ever sharing one participant's setup with the whole room.
        const now = performance.now();
        if (!(conn.wireUntil > now)) {
          conn.wireUntil = now + 6000;
          conn.wireBytes = 0;
        }
        if (typeof msg.data === 'string' && (conn.wireBytes += msg.data.length) <= 148000)
          this.forwardWire(slot, msg);
        return;
      }
      if (msg.op === 'audio') return this.routeAudio(slot, msg.to, msg.signal);
      if (msg.op === 'talk') {
        if (msg.viewer) return;
        const now = performance.now();
        if (now - lastChat > 500) {
          lastChat = now;
          this.relayChat(slot, msg.text);
        }
        return;
      }
      if (msg.op === 'mic') {
        if (conn.radio && !this.roster.find((p) => p.slot === slot)?.voiceWire) return;
        this.setSpeaker(slot, msg.talk);
        return;
      }
      if (msg.op === 'ping') {
        send(conn, { op: 'pong', stamp: msg.stamp, hostTime: Date.now() });
        return;
      }
      if (msg.op === 'pong' && !conn.radio && Number.isFinite(msg.stamp) && msg.stamp === conn.probeAt) {
        conn.pongAt = performance.now();
        conn.pingMs = conn.pongAt - msg.stamp;
        return;
      }
      if (
        msg.op === 'car' &&
        !this.live &&
        msg.race === this.raceNo &&
        msg.cfg &&
        Number.isInteger(msg.cfg.model)
      ) {
        const user = this.roster.find((q) => q.slot === slot);
        if (user) {
          user.cfg = cleanConfig(msg.cfg);
          user.dents = cleanDents(msg.dents);
          if (conn.roleWaiting) {
            user.voiceWire = msg.voiceWire === true;
            user.fastPose = false;
            conn.roleWaiting = false;
          }
          this.broadcastRoster();
        }
        return;
      }
      if (!this.live || msg.race !== this.raceNo) return;
      if (msg.op === 'motion') {
        const time = performance.now();
        if (this.meet) {
          if (
            time - lastUpdate < 12 ||
            !this.relay.put(slot, msg.state, time, this.cleanTick(msg.tick, time))
          )
            return;
          lastUpdate = time;
          this.receiveState(slot, msg.state, time, msg.tick);
          // Do not depend on requestAnimationFrame to relay other guests.
          // A host can briefly switch apps to share an invitation.
          if (document.hidden || time - this.lastBundle > 90) this.forwardFleet(time);
          return;
        }
        if (time - lastUpdate < 12 && !msg.state?.[18]) return;
        if (!validState(msg.state)) return;
        const tick = this.cleanTick(msg.tick, time);
        if (this.receiveState(slot, msg.state, time, tick)) {
          lastUpdate = time;
          this.broadcast({ op: 'motion', race: this.raceNo, slot, state: msg.state, tick }, slot);
        }
      } else if (!this.meet && msg.op === 'ready') {
        if (msg.battleInput !== undefined) {
          this.recordBattle(slot, msg.battleInput);
          return;
        }
        this.battleDNF(slot);
        this.finished.add(slot);
        this.checkLobby();
      }
    };
    conn.on('data', receive);
    conn.on('close', close);
    conn.on('error', close);
  }
  enter() {
    clearTimeout(this.timeout);
    this.guestWindow?.close();
    this.guestWindow = null;
    this.ready = true;
    this.live = false;
    this.voice.sync();
    if (this.meet) {
      this.raceNo = 1;
      this.go(performance.now());
      if (this.regrouping) {
        this.regrouping = false;
        this.h.toast(
          this.isHost ? 'Ты новый ведущий · Микрофон выключен' : 'Снова на льду · Микрофон выключен'
        );
      }
    } else this.h.openDialog('lobby', this.lobby());
    if (!this.isHost) {
      this.lastHost = performance.now();
      this.ping();
    }
    this.interval = setInterval(() => this.heartbeat(), 2200);
    if (this.radioOnly && !this.spectator)
      this.h.toast(
        this.voice.unavailable ? 'Связь через сервер · Без микрофона' : 'Игра через сервер · Голос напрямую'
      );
  }
  ping() {
    send(this.hostConn, { op: 'ping', stamp: Date.now() });
  }
  heartbeat() {
    if (!this.ready) return;
    if (this.resuming) return this.tryResume();
    const now = performance.now();
    // On a hard tab close some mobile RTC implementations never dispatch
    // datachannel.close. Require sustained silence as well as the ICE state.
    const disconnected = (conn, last) => {
      const pc = conn?.peerConnection;
      const state = pc?.connectionState || pc?.iceConnectionState;
      return now - last > 3200 && ['failed', 'disconnected', 'closed'].includes(state);
    };
    if (this.isHost) {
      if (!document.hidden)
        for (const conn of this.connections.values()) {
          if (conn.radio || conn.expireSeat) continue;
          if (disconnected(conn, conn.lastPacket) || now - conn.lastPacket > 16500) conn.close();
          else if (conn.ticket && !conn.drive?.active) {
            conn.probeAt = now;
            send(conn, { op: 'ping', stamp: now });
          }
        }
      return;
    }
    if (
      !this.radioOnly &&
      !document.hidden &&
      (disconnected(this.hostConn, this.lastHost) || now - this.lastHost > (this.ticket ? 7500 : 17000))
    )
      return this.resumeGuest() || this.fail('closed');
    this.ping();
  }
  fromHost(msg) {
    if (!msg || typeof msg !== 'object') return;
    this.lastHost = performance.now();
    if (msg.op === 'refuse') {
      this.fail(['meetFull', 'excluded', 'full', 'failed', 'spectatorFull', 'spectatorsOff', 'outdated'].includes(msg.reason) ? msg.reason : 'running');
      return;
    }
    if (msg.op === 'stop') {
      this.fail('closed');
      return;
    }
    if (msg.op === 'seat' && (!this.ready || this.resuming)) {
      const meetup = msg.meet === true && msg.track === LOT_ID;
      const options = roomOptions(msg, !meetup && !this.manual && !msg.public);
      const roster = validRoster(msg.roster, meetup ? PLAZA_SIZE : ROOM_SIZE, !!options.pairBattle);
      const sameRun = this.live && msg.race === this.raceNo && msg.track === this.track;
      if (this.spectator && msg.spectator !== true) return this.fail('spectatorsOff');
      const roles = roster && options.pairBattle &&
        validBattleSeats(msg, roster, msg.roomMemberId, this.peerID, this.rotation);
      if (options.pairBattle) {
        if (!roles || roles.slot !== msg.slot || roles.spectator !== !!msg.spectator ||
            (this.resuming && this.roomMemberId !== msg.roomMemberId)) return this.fail('failed');
        // Private codes fill the two driver positions first. The rest of the
        // group joins the viewing area, including after the start.
        this.roomMemberId = msg.roomMemberId;
        this.rotation = roles.rotation;
        this.viewers = roles.viewers;
        this.spectator = roles.spectator;
      }
      if (
        !roster ||
        (!meetup && !validTrack(msg.track)) ||
        (!roles && !roster.some((x) => x.slot === 0)) ||
        (!meetup && roster.length > options.driverLimit) ||
        (this.spectator
          ? meetup || msg.allowSpectators !== true || !isViewerSlot(msg.slot) || typeof msg.live !== 'boolean' ||
            (msg.live && (!Number.isSafeInteger(msg.elapsed) || msg.elapsed < -4000 || msg.elapsed > 1e8))
          : msg.spectator === true || !roster.some((x) => x.slot === msg.slot && x.voicePeer === this.peerID)) ||
        msg.slot === 0 ||
        (this.resuming && (msg.resumed !== true || msg.slot !== this.slot ||
          meetup !== this.meet || (!this.spectator && (msg.race !== this.raceNo || (this.live && msg.track !== this.track)))))
      )
        return this.fail('failed');
      this.meet = meetup;
      this.readAudience(msg);
      if (meetup) this.syncPlaza(msg.plazaTime);
      this.discoverable = msg.public === true;
      this.hostConn.bodyEvents = msg.bodyEvents === true;
      this.ticket = !this.radioOnly && validTicket(msg.ticket) ? msg.ticket : null;
      if (meetup && !this.resuming) this.bay = Number.isInteger(msg.bay) && PARKING[msg.bay] ? msg.bay : msg.slot;
      this.slot = msg.slot;
      this.raceNo = Number.isSafeInteger(msg.race) && msg.race >= 0 ? msg.race : 0;
      this.track = msg.track;
      this.rules = this.raceRules(msg.rules);
      if (this.spectator) {
        if (this.resuming) {
          this.resuming = false;
          clearTimeout(this.timeout);
          // The drivers may have finished or started another heat during a reconnect.
          if (this.live && (!msg.live || !sameRun)) this.endViewing();
          for (const d of this.drivers.values()) d.viaServer = true;
          this.fromHost({ op: 'list', roster, ...this.audience() });
          this.ping();
          this.h.toast('Просмотр восстановлен');
        } else {
          this.roster = roster;
          this.enter();
        }
        if (msg.live && !this.live) this.go(performance.now() - msg.elapsed);
        return;
      }
      if (this.resuming) {
        this.resuming = false;
        clearTimeout(this.timeout);
        for (const d of this.drivers.values()) d.viaServer = true;
        this.fromHost({ op: 'list', roster, ...this.audience() });
        this.sentDents = undefined;
        if (this.pendingBattle) send(this.hostConn, this.pendingBattle);
        if (this.pendingFinish) send(this.hostConn, this.pendingFinish);
        if (this.pendingReady) send(this.hostConn, { op: 'ready', race: this.raceNo, ...this.turn() });
        this.pendingFinish = this.pendingReady = null;
        this.ping();
        this.h.toast('Снова на связи · Микрофон выключен');
      } else {
        this.roster = roster;
        this.enter();
      }
      const conn = this.hostConn;
      this.setupDrive(
        conn,
        roster.find((p) => p.slot === 0),
        (data) => {
          if (this.ready && this.hostConn === conn) this.fromHost(data);
        }
      );
      return;
    }
    if (!this.ready || this.resuming) return;
    if (msg.op === 'talk' && msg.viewer === true) {
      if (!this.pairBattle || !this.spectator || msg.rotation !== this.rotation) return;
      const sender = this.viewers.find(v => v.slot === msg.slot && v.roomMemberId === msg.roomMemberId);
      const text = sanitizeTalk(msg.text);
      if (text && sender) this.h.viewerMessage?.({ ...sender, text });
      return;
    }
    if (this.spectator && !watchEvents.has(msg.op)) return;
    if (this.meet && ['motion', 'standings', 'course', 'run'].includes(msg.op)) return;
    switch (msg.op) {
      case 'wire': {
        const m = addressed(this.roster, msg.from, msg);
        if (m && m.source === msg.source && (this.radioOnly || viaRadio(m.source)))
          this.voice.bridge.receive(m);
        break;
      }
      case 'audio':
        this.voice.signal(msg.from, msg.signal);
        break;
      case 'lights':
        if (this.live && this.meet) {
          const now = performance.now();
          const until = this.radio?.clock.remaining(msg.at, now);
          if (until !== undefined) this.meeting.signal.arm(now, until);
          else this.meeting.signal.receive(msg.deadline, this.bestPing ? this.offset : null, now, Date.now());
        }
        break;
      case 'talk':
        this.meeting.deliver(msg.slot, msg.text);
        break;
      case 'micBusy':
        if (!this.meet) return;
        this.voice.off(false);
        this.h.toast('Все микрофоны заняты. Подожди или напиши в чат');
        break;
      case 'fleet': {
        if (this.spectator) {
          if (!this.live || msg.race !== this.raceNo || !Array.isArray(msg.rows) || msg.rows.length > ROOM_SIZE) break;
          const now = performance.now();
          for (const row of msg.rows)
            if (Array.isArray(row)) this.receiveState(row[0], row[1], now, row[2]);
          break;
        }
        if (!this.meet || !this.live || !Array.isArray(msg.rows) || msg.rows.length >= PLAZA_SIZE) break;
        const now = performance.now();
        for (const item of msg.rows)
          if (Array.isArray(item) && lotState(item[1])) this.receiveState(item[0], item[1], now, item[2]);
        break;
      }
      case 'mic':
        this.setSpeaker(msg.slot, msg.talk);
        break;
      case 'course': {
        if (this.live || !validTrack(msg.track)) return;
        this.track = msg.track;
        this.rules = this.raceRules(msg.rules);
        this.finals.clear();
        this.refreshLobby();
        break;
      }
      case 'body':
        if (msg.race === this.raceNo && msg.slot !== this.slot && validDents(msg.dents))
          this.acceptDents(msg.slot, msg.dents);
        break;
      case 'list': {
        const r = validRoster(msg.roster, this.meet ? PLAZA_SIZE : ROOM_SIZE, !!this.pairBattle);
        if (!r || (!this.pairBattle && !r.some((q) => q.slot === 0))) return;
        let promoted = false;
        if (this.pairBattle) {
          if (msg.pairBattle !== this.pairBattle || msg.taskId !== this.taskId) return;
          const roles = validBattleSeats(msg, r, this.roomMemberId, this.peerID, this.rotation);
          if (!roles || (this.live && roles.rotation !== this.rotation)) return;
          if (roles.rotation !== this.rotation) {
            this.finals.clear();
            this.finished.clear();
            this.drivers.clear();
          }
          if (roles.spectator !== this.spectator || roles.slot !== this.slot) {
            if (roles.rotation === this.rotation) return;
            this.hostConn.drive?.close();
            this.hostConn.drive = null;
            this.hostConn.bodyEvents = true;
            this.switchRole(roles.spectator, roles.slot);
            promoted = !this.spectator;
          }
          this.rotation = roles.rotation;
          this.viewers = roles.viewers;
        } else if (msg.pairBattle || (!this.meet && r.length > this.driverLimit)) return;
        if (this.spectator ? msg.allowSpectators !== true :
          !r.some((q) => q.slot === this.slot && q.voicePeer === this.peerID)) return;
        this.readAudience(msg);
        for (const q of this.roster)
          if (q.slot !== this.slot && !r.some((x) => x.slot === q.slot && x.voicePeer === q.voicePeer)) {
            this.drivers.delete(q.slot);
            this.finals.delete(q.slot);
            this.h.remove('player' + q.slot);
          }
        this.roster = r;
        if (promoted) {
          const { cfg, dents, voiceWire } = this.assign(this.slot);
          send(this.hostConn, { op: 'car', race: this.raceNo, cfg, dents, voiceWire, ...this.turn() });
        }
        for (const q of r) {
          const d = this.drivers.get(q.slot);
          if (d) d.pose.dents = q.dents;
        }
        if (this.meet || (this.live && this.h.isRacing())) this.prepare();
        this.meeting.refreshPeople();
        this.voice.sync();
        const me = r.find((q) => q.slot === this.slot);
        if (me && this.pendingCar === me.cfg.model) {
          this.p.model = this.pendingCar;
          this.pendingCar = null;
          this.h.save();
        }
        this.refreshLobby();
        break;
      }
      case 'ping':
        if (!this.radioOnly && Number.isFinite(msg.stamp)) send(this.hostConn, { op: 'pong', stamp: msg.stamp });
        break;
      case 'pong': {
        const rtt = Date.now() - msg.stamp;
        if (rtt > 0 && rtt < 3000) {
          this.hostConn.pongAt = performance.now();
          this.hostConn.pingMs = rtt;
        }
        if (
          Number.isFinite(msg.hostTime) &&
          rtt >= 0 &&
          rtt < 3000 &&
          (!this.bestPing || rtt < this.bestPing)
        ) {
          this.bestPing = Math.max(0.01, rtt);
          this.offset = msg.hostTime + rtt * 0.5 - Date.now();
          if (this.meet && this.plazaAnchor && !this.serverEpoch) this.alignPlaza();
        }
        break;
      }
      case 'run': {
        if (
          !Number.isInteger(msg.race) ||
          msg.race <= this.raceNo ||
          !validTrack(msg.track) ||
          !Number.isFinite(msg.time)
        )
          return;
        this.raceNo = msg.race;
        this.track = msg.track;
        this.rules = this.raceRules(msg.rules);
        const start = performance.now();
        const delay =
          this.radio?.clock.remaining(msg.at, start) ??
          (this.bestPing ? msg.time - Date.now() - this.offset : 3200);
        this.hostStart = msg.startMono;
        const green = start + Math.max(0, Math.min(4000, delay));
        this.go(this.alignedStart(green));
        break;
      }
      case 'motion':
        if (msg.race === this.raceNo && this.live)
          this.receiveState(msg.slot, msg.state, performance.now(), msg.tick);
        break;
      case 'standings':
        if (msg.battle !== undefined) {
          if (this.pairBattle && Number.isSafeInteger(msg.race) && msg.race > 0 &&
              msg.race <= this.raceNo && msg.battle?.round === msg.race)
            this.h.battleResult?.(msg.battle);
          return;
        }
        if (msg.race !== this.raceNo || !Array.isArray(msg.done)) return;
        if (msg.allowSpectators === true) this.readAudience(msg);
        this.finished = new Set(msg.done.filter((i) => Number.isInteger(i) && i >= 0 && i < ROOM_SIZE));
        if (this.spectator && this.live && !msg.live) return this.endViewing();
        this.live = !!msg.live;
        this.refreshLobby();
        break;
    }
  }
  alignedStart(local) {
    if (this.isHost || !Number.isFinite(local)) return local;
    const clock = this.hostConn?.drive;
    const host = this.meet ? this.plazaAnchor?.local : this.hostStart;
    if (!Number.isFinite(host) || !Number.isFinite(clock?.offset)) return local;
    const direct = host - clock.offset;
    // Keep the last good mapping when a lane closes. Switching the motion
    // path must not also move the race clock back to the mailbox estimate.
    return Math.abs(direct - local) < 600 ? direct : local;
  }
  poseStart() {
    return this.alignedStart(this.meet ? this.plazaStart : this.runStart);
  }
  // A plaza has no green light. Pass its epoch to late joiners. Use the
  // shared mailbox clock if available, otherwise the direct minimum-RTT ping.
  plazaTime() {
    const now = performance.now(),
      age = Math.round(now - this.runStart);
    const server = this.radio?.clock.stamp(now);
    return { age, local: this.runStart, host: Date.now() - age, at: server && server - age };
  }
  syncPlaza(anchor) {
    if (
      !anchor ||
      !Number.isSafeInteger(anchor.age) ||
      anchor.age < 0 ||
      anchor.age > 1e8 ||
      !Number.isSafeInteger(anchor.host)
    )
      return;
    this.plazaAnchor = anchor;
    const now = performance.now(),
      server = this.radio?.clock.stamp(now);
    if (server && Number.isSafeInteger(anchor.at) && Math.abs(server - anchor.at - anchor.age) < 5000) {
      this.serverEpoch = true;
      this.plazaStart = now - (server - anchor.at);
    } else this.plazaStart = now - anchor.age;
  }
  alignPlaza() {
    const elapsed = Date.now() + this.offset - this.plazaAnchor.host;
    if (Math.abs(elapsed - (performance.now() - this.plazaStart)) < 5000)
      this.plazaStart = performance.now() - elapsed;
  }
  cleanTick(tick, now) {
    if (!Number.isSafeInteger(tick)) return;
    const start = this.poseStart();
    if (this.meet && (!(tick > 0) || !Number.isFinite(start))) return;
    const dt = now - start - tick;
    if (dt >= -120 && dt < 2000) return tick;
  }
  receiveState(slot, state, now, tick) {
    const driver = this.drivers.get(slot);
    if (!driver) return false;
    const safe = this.cleanTick(tick, now);
    const stamp = safe === undefined ? undefined : this.poseStart() + safe;
    if (!driver.receive(state, now, stamp)) return false;
    if (driver.done) this.finals.set(slot, driver.score);
    return true;
  }
  clearViewers() {
    clearTimeout(this.viewerTimer);
    this.viewerTimer = null;
    this.viewerFrames.clear();
    this.lastMotion.clear();
  }
  queueView(msg) {
    // Keep the drivers' 32 Hz lane independent. The HTTPS relay already
    // coalesces poses. For a crowd on RTC use one datagram per whole grid
    // instead of sending up to 8 x 16 individual messages every frame.
    this.viewerFrames.set(msg.slot, [msg.slot, msg.state, msg.tick]);
    if (this.viewerTimer) return;
    this.viewerTimer = setTimeout(() => {
      this.viewerTimer = null;
      const fleet = { op: 'fleet', race: this.raceNo, rows: [...this.viewerFrames.values()] };
      this.viewerFrames.clear();
      if (!this.live || !fleet.rows.length) return;
      for (const c of this.connections.values()) if (c.spectator && !c.radio) send(c, fleet);
    }, 40);
  }
  broadcast(msg, except = -1) {
    if (this.allowSpectators && msg.op === 'motion') this.lastMotion.set(msg.slot, msg);
    let publicList;
    let queued = false;
    if (msg.op === 'motion' && msg.state[18]) this.viewerFrames.delete(msg.slot);
    for (const [slot, c] of this.connections) {
      if (slot === except) continue;
      if (!c.spectator) send(c, msg);
      else if (msg.op === 'list') send(c, publicList ??= { ...msg, roster: this.spectatorRoster() });
      else if (msg.op === 'motion' && this.spectators > 4 && !c.radio && !msg.state[18]) {
        if (!queued) this.queueView(msg);
        queued = true;
      }
      else if (watchEvents.has(msg.op)) send(c, msg);
    }
  }
  broadcastRoster() {
    this.broadcast({ op: 'list', roster: this.roster, ...this.audience() });
    if (this.discoverable) this.radio?.wake();
    if (!this.meet) this.meeting.refreshPeople();
    this.voice.sync();
    if (this.meet) this.meeting.refreshPeople();
    else this.checkLobby();
  }
  checkLobby() {
    if (!this.isHost) return;
    const wasLive = this.live;
    this.live = this.live && !this.roster.every((q) => this.finished.has(q.slot));
    this.broadcast({ op: 'standings', race: this.raceNo, done: [...this.finished], live: this.live, ...this.audience() });
    if (wasLive && !this.live && this.spectator) this.endViewing();
    else this.refreshLobby();
    if (this.discoverable) this.radio?.wake();
  }
  nextCourse(id) {
    if (!this.isHost || this.live || !this.ready) return;
    if (id === 'lobby-laps' && (this.pairBattle || COURSE_BY_ID[this.track].sprint)) return;
    if (id === 'lobby-day') this.p.daylight = nextLight(themeFor(COURSE_BY_ID[this.track], this.rules.daylight));
    else if (id === 'lobby-laps')
      this.p.lapLimit = LAPS[(LAPS.indexOf(this.rules.lapLimit) + 1) % LAPS.length];
    else this.track = COURSES[(COURSES.findIndex((course) => course.id === this.track) + 1) % COURSES.length].id;
    this.p.track = this.track;
    this.rules = this.raceRules(this.p);
    this.h.save();
    this.finals.clear();
    this.broadcast({ op: 'course', track: this.track, rules: this.rules });
    if (this.discoverable) this.radio?.wake();
    this.refreshLobby();
  }
  nextVehicle() {
    if (this.spectator || this.live || !this.ready || this.pendingCar != null) return;
    const model = (this.p.model + 1) % CARS.length;
    if (this.isHost) {
      this.p.model = model;
      this.h.save();
      this.roster[0] = this.assign(0);
      this.broadcastRoster();
    } else {
      if (
        send(this.hostConn, {
          op: 'car',
          ...this.turn(),
          race: this.raceNo,
          cfg: cleanConfig(this.p.garage[model]),
          dents: this.p.dents[model],
        })
      ) {
        this.pendingCar = model;
      }
    }
  }
  lobby() {
    const t = COURSE_BY_ID[this.track],
      rows = [];
    const recovering = this.isHost && [...this.connections.values()].some(c => !c.spectator && (c.expireSeat || c.roleWaiting));
    const capacity = this.manual ? 2 : this.driverLimit;
    for (let rowIndex = 0; rowIndex < capacity; rowIndex++) {
      const user = this.pairBattle ? this.roster[rowIndex] : this.roster.find((q) => q.slot === rowIndex);
      const i = user?.slot ?? rowIndex;
      const row = user
        ? `<i style="background:${playerColor(user.cfg)}"></i>
         <b>${user.name}${this.slot === i ? ' · ты' : ''}</b><em data-voice-slot="${i}" ${user.talk ? '' : 'hidden'}>${icon('mic')}</em>
         <span>${this.connections.get(i)?.expireSeat ? 'Ждём сеть…' : this.connections.get(i)?.roleWaiting ? 'Ждём авто…' : !this.pairBattle && this.finals.has(i) ? number(this.finals.get(i)) + ' очк.' : 'ВАЗ-' + CARS[user.cfg.model].id}</span>`
        : '<i></i><span>Свободно</span>';
      rows.push('<div class="roomRow">' + row + '</div>');
    }
    const enable = this.isHost && this.roster.length >= 2 && !this.live && !recovering;
    const best = Math.max(...this.finals.values());
    const leaders = this.roster.filter((p) => this.finals.get(p.slot) === best);
    const next = this.spectator ? 'Ты зритель. Просмотр начнётся вместе с заездом.' : this.isHost
      ? (t.sprint ? 'Спринт от старта до финиша. Выбери время суток.' : 'Выбери трассу, круги и время суток для всей комнаты.')
      : 'Выбери машину. Заезд запустит ведущий.';
    const hint = this.pairBattle ? (this.live ? 'Ждём второго пилота на финише.' :
      this.roster.length < 2 ? 'Для старта нужны два пилота.' :
        this.isHost ? 'Состав можно менять между заездами.' : 'Заезд запустит ведущий.') : this.live
      ? 'Ждём остальных на финише.'
      : this.finals.size > 0
        ? (leaders.length > 1 ? 'Ничья' : 'Победитель — ' + leaders[0]?.name) + ' · ' + number(best) + ' очк.'
        : this.roster.length > 1 || this.spectator
          ? next
          : this.discoverable
            ? 'Ждём второго пилота для старта.'
            : 'Пригласи друзей. Для старта нужны хотя бы два пилота.';
    return panel(
      'Комната',
      `
      <div class="codeBar">
       ${this.manual ? (this.manual.relay ? '<b>Пара · MQTT</b>' : '<b>Прямая пара</b>') : `<button data-action="copy-code" aria-label="Скопировать код" class="bigCode">${this.code} ${icon('copy')}</button>`}
       ${this.spectator ? '<b class="watchBadge">Зритель</b>' : `<button class="textButton roomChatBtn" data-action="race-chat" aria-label="Чат комнаты">${icon('chat')}<span id="roomUnread">${this.meeting.unread || ''}</span></button>`}
       ${this.manual || (this.spectator && !this.isHost) ? '' : `<button class="textButton" data-action="invite">Пригласить ${icon('users')}</button>`}
      </div>
      <div class="line roomSetup">
        ${this.isHost && !this.live ? '<button data-action="lobby-course" aria-label="Сменить трассу">' + t.name + icon('next') + '</button>' : '<b>' + t.name + '</b>'}
        ${this.spectator ? '' : `<button data-action="lobby-car" aria-label="Сменить мою машину" ${this.live ? 'disabled' : ''}>ВАЗ-${CARS[this.p.model].id}${icon('next')}</button>`}
        <span>${this.roster.length} / ${capacity}</span>
      </div>
      <div class="line roomSetup roomRules">
        ${t.sprint
          ? `<b class="sprintRule">${icon('flag')} Спринт · А → Б</b>`
          : this.pairBattle ? `<b class="sprintRule">${icon('flag')} 1 круг</b>`
          : `<button data-action="lobby-laps" aria-label="Сменить число кругов" ${!this.isHost || this.live ? 'disabled' : ''}>${icon('flag')}${lapName(this.rules.lapLimit)}${this.isHost && !this.live ? icon('next') : ''}</button>`}
        <button data-action="lobby-day" aria-label="Сменить время суток" ${!this.isHost || this.live ? 'disabled' : ''}>${icon(LIGHT_ICONS[themeFor(t, this.rules.daylight)])}${LIGHTS[themeFor(t, this.rules.daylight)]}${this.isHost && !this.live ? icon('next') : ''}</button>
      </div>
      <div class="drivers${this.manual ? '' : ' raceGrid'}">${rows.join('')}</div>
      ${this.pairBattle ? this.h.battleLobby?.() || '' : ''}
      ${this.voice.markup()}
      <p class="helpText lobbyNote">${this.discoverable ? '<b id="roomListing">' + this.listingLabel() + '</b> · ' : ''}${this.allowSpectators ? `<b class="watchBadge">Зрители ${this.spectators}/${this.spectatorLimit}</b> · ` : ''}${hint}</p>
      ${this.isHost ? action('launch', 'Старт', 'go').replace('<button ', '<button ' + (enable ? '' : 'disabled ')) : ''}
      <button class="leaveBtn" data-action="leave">${this.isHost ? 'Закрыть комнату' : 'Выйти из комнаты'}</button>`,
      'online lobby',
      'leave'
    );
  }
  refreshLobby() {
    if (this.h.isLobby()) this.h.openDialog('lobby', this.lobby());
  }
  launch() {
    if (!this.isHost || !this.ready || this.live || this.roster.length < 2) return;
    for (const link of this.connections.values()) if (!link.spectator && (link.expireSeat || link.roleWaiting)) return;
    this.raceNo++;
    const start = performance.now() + 3200;
    this.broadcast({
      op: 'run',
      startMono: start,
      at: this.radio?.clock.stamp(start),
      time: Date.now() + 3200,
      track: this.track,
      rules: this.rules,
      race: this.raceNo,
    });
    this.go(start);
  }
  go(start) {
    this.pendingCar = null;
    this.finished.clear();
    this.finals.clear();
    this.drivers.clear();
    this.clearViewers();
    this.live = true;
    if (this.discoverable && this.isHost) this.radio?.wake();
    this.runStart = start;
    if (this.meet && this.isHost) this.plazaStart = start;
    this.lastSent = -100;
    this.seq = 0;
    this.sentDents = undefined;
    this.battleDone.clear();
    // Keep the series for late spectators until this heat has a result.
    this.pendingBattle = null;
    if (this.pairBattle) this.h.battleStart?.();
    this.h.startRace(this.track, this.slot, start);
  }
  place(run) {
    if (!this.meet || !PARKING[this.bay]) return;
    run.car.reset(PARKING[this.bay]);
    run.car.parked = true;
    run.near = run.track.nearest(run.car.x, run.car.z);
  }
  prepare() {
    for (const q of this.roster) if (q.slot !== this.slot && !this.drivers.has(q.slot)) this.addDriver(q);
  }
  addDriver(q) {
    const d = new RemoteDriver(q, PLACE_BY_ID[this.track]);
    d.meet = this.meet;
    d.viaServer = !!this.manual?.relay || this.radioOnly || viaRadio(q.voicePeer);
    this.drivers.set(q.slot, d);
    this.h.introduce(d.id, q.cfg);
  }
  opponents(now) {
    const r = [];
    for (const driver of this.drivers.values()) {
      if (driver.done || this.finished.has(driver.slot)) continue;
      const s = driver.sample(now, true);
      if (s && (!s.stale || s.holdVisible)) r.push(s);
    }
    return r;
  }
  forwardFleet(now) {
    if (!this.relay || !this.live || (this.lastBundle && now - this.lastBundle < 31)) return;
    this.lastBundle = now;
    for (const [slot, c] of this.connections) {
      if (!c.open || c.dataChannel?.bufferedAmount > 32000) continue;
      const rows = this.relay.frame(slot, now);
      if (rows.length) send(c, { op: 'fleet', rows });
    }
  }
  // Negotiate this separately from motion. Older clients require exactly
  // 21 values in a pose and cannot acknowledge unknown radio controls.
  acceptDents(slot, dents) {
    const p = this.roster.find((x) => x.slot === slot);
    if (!p || p.dents === dents) return;
    p.dents = dents;
    const remote = this.drivers.get(slot);
    if (remote) remote.pose.dents = dents;
    const event = { op: 'body', race: this.raceNo, slot, dents };
    if (this.isHost) {
      for (const [i, link] of this.connections) if (i !== slot && link.bodyEvents) send(link, event);
    } else if (slot === this.slot && this.hostConn?.bodyEvents) send(this.hostConn, event);
  }
  publish(run, now, force = false, simulated = now) {
    if (this.spectator) return;
    if (this.resuming) {
      if (force && !this.meet)
        this.pendingFinish = { op: 'motion', race: this.raceNo, slot: this.slot,
          tick: Math.round(simulated - this.poseStart()), state: packet(run, this.seq++) };
      return;
    }
    if (this.live && this.sentDents !== run.car.dents) {
      this.sentDents = run.car.dents;
      this.acceptDents(this.slot, run.car.dents);
    }
    if (this.meet) {
      if (!this.live) return;
      const idle = run.car.parked;
      const interval = idle && this.wasParked ? 215 : 31;
      if (now - this.lastSent >= interval || idle !== this.wasParked) {
        this.lastSent = now;
        this.wasParked = idle;
        const state = lotPacket(run, this.seq++);
        const tick = Number.isFinite(this.plazaStart)
          ? Math.max(1, Math.round(simulated - this.poseStart()))
          : 0;
        if (this.isHost) this.relay.put(0, state, now, tick);
        else if (!(this.hostConn?.dataChannel?.bufferedAmount > 32000))
          send(this.hostConn, { op: 'motion', state, race: 1, tick });
      }
      if (this.isHost) this.forwardFleet(now);
      return;
    }
    if (!this.live || (!force && now - this.lastSent < 31)) return;
    this.lastSent = now;
    const msg = {
      op: 'motion',
      race: this.raceNo,
      slot: this.slot,
      tick: Math.round(simulated - this.poseStart()),
      state: packet(run, this.seq++),
    };
    if (this.isHost) this.broadcast(msg);
    else send(this.hostConn, msg);
  }
  ranking(run) {
    const rows = this.spectator ? [] : [{ slot: this.slot, name: this.p.name, score: run.total, me: true }];
    for (const d of this.drivers.values()) rows.push({ slot: d.slot, name: d.name, score: d.score });
    // Keep names in grid order. Only the rank number changes during a pass.
    for (const row of rows) row.place = 1 + rows.filter((other) => other.score > row.score).length;
    return rows.sort((a, b) => a.slot - b.slot);
  }
  finish(run) {
    if (this.spectator) return;
    this.publish(run, performance.now(), true);
    this.finals.set(this.slot, run.total);
  }
  endViewing() {
    this.live = false;
    this.h.leaveRace();
    this.drivers.clear();
    this.h.openDialog('lobby', this.lobby());
  }
  returnToLobby() {
    if (!this.active) return this.h.home();
    if (this.spectator) return;
    this.h.leaveRace();
    if (this.isHost) {
      this.battleDNF(0);
      this.finished.add(0);
      this.checkLobby();
    } else if (this.resuming) this.pendingReady = true;
    else send(this.hostConn, { op: 'ready', race: this.raceNo, ...this.turn() });
    this.h.openDialog('lobby', this.lobby());
  }
  exitPrompt() {
    if (this.meet) return this.meeting.pause();
    if (this.spectator) return this.h.openDialog(
      'exit',
      panel('Просмотр заезда',
        (this.isHost ? '<p class="helpText">Ты ведущий. Если закроешь комнату, заезд завершится для всех участников.</p>' : '') +
        action('continue-online', 'Продолжить просмотр', 'play') +
        '<button class="leaveBtn" data-action="leave">' + (this.isHost ? 'Закрыть комнату для всех' : 'Выйти в меню') + '</button>',
        'short', 'continue-online')
    );
    this.h.openDialog(
      'exit',
      panel(
        'Сетевой заезд',
        `<p class="helpText">Заезд продолжается. ${this.isHost ? 'Если закроешь комнату, остальные выйдут из неё.' : ''}</p>
      ${this.voice.markup()}
      <div class="actions">${action('race-chat', 'Чат', 'chat', 'secondary')}${action('music', 'Музыка', 'music', 'secondary')}</div>
      ${action('continue-online', 'Продолжить', 'play')}
      ${this.rules.lapLimit !== 1 ? action('finish', 'Завершить заезд', 'flag', 'secondary') : ''}
      ${action('lobby', 'В комнату', 'users', 'secondary')}
      <button class="leaveBtn" data-action="leave">Выйти в меню</button>`,
        'short',
        'continue-online'
      )
    );
  }
  resume() {
    if (this.ready && !this.meet && !this.h.isRacing()) return this.h.openDialog('lobby', this.lobby());
    this.h.openDialog('', '');
  }
  async copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.h.toast(text === this.code ? 'Код скопирован' : 'Ссылка скопирована');
    } catch {
      const parent = document.querySelector('#overlay .window');
      if (!parent) return;
      const field = parent.querySelector('.copyManually') || document.createElement('input');
      field.className = 'copyManually';
      field.readOnly = true;
      field.setAttribute('aria-label', 'Скопируй выделенный текст');
      field.value = text;
      parent.append(field);
      field.onclick = () => field.select();
      field.focus();
      field.select();
      field.setSelectionRange(0, text.length);
      this.h.toast('Скопируй выделенный текст');
    }
  }
  async invite() {
    const url = inviteLink(location, this.code, this.meet);
    if (navigator.share) {
      try {
        const label = this.meet ? 'Встреча на льду' : 'Заезд на Балтыме';
        await navigator.share({
          url,
          title: 'Балтым Дрифт',
          text: label + ' · ' + this.code + '\nОткрой ссылку, чтобы присоединиться.',
        });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    await this.copy(url);
  }
  fail(reason) {
    if (this.manual) {
      noteNetwork(this.manual.relay ? 'mqtt' : 'invite', reason);
      this.leave();
      this.h.home();
      return this.open('', 'Связь с напарником прервалась. Создайте новое приглашение для пары.');
    }
    this.hops = (this.hops || []).filter((t) => performance.now() - t < 60000);
    if (
      this.ready &&
      this.live &&
      this.common &&
      !this.isHost &&
      ['closed', 'failed', 'network'].includes(reason) &&
      !document.hidden &&
      navigator.onLine !== false &&
      this.hops.length < 3
    )
      return this.regroup();
    const meet = this.meet || reason === 'meetFull' || reason === 'excluded';
    const code = this.isHost ? '' : this.code;
    const browse = this.access && !this.common;
    const retry = browse && !this.ready && ['network', 'relay', 'create', 'waiting', 'busy', 'failed'].includes(reason)
      ? { host: this.isHost, code: this.code, meet, only: this.radioOnly && !this.isHost,
          spectator: this.spectator, allowSpectators: this.allowSpectators,
          driverLimit: this.driverLimit, spectatorLimit: this.spectatorLimit }
      : null;
    const filter = this.meet ? 2 : 1;
    this.leave();
    this.h.home();
    if (browse) return this.directory.show(filter, failText[reason] || failText.failed, retry);
    if (meet && code && code !== PUBLIC_CODE && !['excluded', 'closed'].includes(reason))
      this.meeting.invite(code, failText[reason] || failText.failed);
    else if (meet) this.meeting.open(failText[reason] || failText.failed, true);
    else this.open(code, failText[reason] || failText.failed);
  }
  leave() {
    this.directory.stop();
    this.h.battleClear?.();
    this.resetRoles();
    this.discoverable = this.listed = this.waitingListing = false;
    this.access = '';
    this.cancelInvite?.();
    this.cancelInvite = null;
    this.voice.close();
    this.meeting.reset();
    this.awaitingHost = null;
    this.meet = false;
    this.spectator = this.allowSpectators = false;
    this.spectators = 0;
    this.regrouping = false;
    this.bay = undefined;
    this.relay = null;
    this.wasParked = undefined;
    this.lastBundle = 0;
    this.plazaStart = this.plazaAnchor = this.hostStart = undefined;
    this.serverEpoch = false;
    this.epoch++;
    const manual = this.manual;
    this.manual = null;
    clearTimeout(this.grace);
    this.guestWindow?.close();
    this.guestWindow = null;
    this.opening?.room.close();
    this.opening = null;
    clearTimeout(this.renew);
    clearTimeout(this.timeout);
    clearTimeout(this.retry);
    clearInterval(this.interval);
    if (this.isHost) this.broadcast({ op: 'stop' });
    else send(this.hostConn, { op: 'leave' });
    manual?.close(true);
    this.hostConn?.drive?.close();
    for (const conn of this.connections.values()) {
      clearTimeout(conn.reservation);
      conn.ticket = null;
      conn.drive?.close();
    }
    this.resuming = false;
    this.ticket = this.pendingFinish = this.pendingReady = null;
    this.peer?.destroy();
    this.peer = null;
    this.radio?.close();
    this.radio = null;
    this.radioOnly = false;
    this.peerID = '';
    this.hostConn = null;
    this.pendingCar = null;
    this.finished.clear();
    this.finals.clear();
    this.connections.clear();
    this.drivers.clear();
    this.clearViewers();
    this.active = false;
    this.ready = false;
    this.live = false;
    this.configuring = false;
    this.bestPing = 0;
    this.offset = 0;
  }
}
