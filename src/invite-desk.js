import { DirectInvite } from './direct-invite.js';
import { PairRelay, pairBrokers } from './pair-relay.js';
import { panel } from './menu.js';
import { courseRules } from './rules.js';
import { COURSE_BY_ID } from './tracks.js';
import { networkReport, clearRoomReport, noteNetwork } from './network-report.js';

const $ = id => document.getElementById(id);
const button = (id, label, cls = 'secondary') =>
  '<button class="' + cls + '" data-action="direct-' + id + '">' + label + '</button>';
const input = (label, prefix = 'ICE1') => '<label>' + label +
  '<textarea id="directIn" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="4112" placeholder="' + prefix + '-…"></textarea></label>';
const output = label => '<textarea aria-label="' + label +
  '" id="directOut" readonly spellcheck="false"></textarea>' + button('copy', label);
const unsupported = 'Браузер не поддерживает прямую связь. Открой игру в Safari или Chrome.';
const lifetime = 240000;

export function startDirect(net, relay = false) {
  net.rememberNick();
  net.leave();
  net.clearHash();
  clearRoomReport();
  net.active = true;
  net.manual = new InviteDesk(net);
  if (relay) net.manual.relayStart();
  else net.manual.start();
}

class InviteDesk {
  constructor(net) {
    this.net = net;
    this.epoch = net.epoch;
  }
  current() {
    return this.net.manual === this && this.epoch === this.net.epoch;
  }
  show(content) {
    this.net.h.openDialog('online', panel(this.relay ? 'Пара через MQTT' : 'Прямая пара',
      '<div class="directSteps">' + content +
      '<div role="status" id="directNote" hidden></div>' +
      button('back', 'Назад к комнатам', 'textButton') + '</div>', 'online directDesk'));
  }
  start() {
    if (typeof RTCPeerConnection !== 'function') return this.error('unsupported');
    this.show('<p>Для двоих без сервера комнат. Чат без микрофона.</p>' +
      button('relay', 'Пара через MQTT · тест', 'directEntry') +
      button('host', 'Создать приглашение', 'primary') +
      input('Или вставь приглашение друга') + button('accept', 'Ответить другу') +
      '<small>Обменяйтесь текстом в личке. Он содержит сетевые адреса. Оставьте игру открытой.</small>');
  }
  relayStart() {
    this.close();
    clearRoomReport();
    this.relay = true;
    if (!globalThis.crypto?.subtle || typeof WebSocket !== 'function') return this.error('unsupported');
    this.show('<p>Тестовый режим для двоих. Работает и без прямой связи. Есть чат, микрофон выключен.</p>' +
      '<small>При создании или входе игра проверит два тестовых сервера, Mosquitto и EMQX. Они увидят IP и объём трафика. Игра шифрует заезд и чат до отправки.</small>' +
      button('host', 'Создать приглашение', 'primary') +
      input('Или вставь приглашение друга', 'PAIR1') + button('accept', 'Войти в пару') +
      '<small>В приглашении ключ пары. Отправляй его только напарнику. Работа тестовых серверов не гарантирована.</small>');
  }
  error(reason) {
    if (!this.current()) return;
    this.close();
    noteNetwork(this.relay ? 'mqtt' : 'invite', reason === 'unsupported' ? (this.relay ? 'unavailable' : 'browser-incompatible') : reason);
    const message = reason === 'unsupported' ? (this.relay ? 'Этот браузер не поддерживает защищённую пару.' : unsupported) :
      reason === 'expired' ? 'Время вышло. Создайте новое приглашение.' :
      this.relay ? 'Нет связи с парой. Проверьте, что у ведущего открыта игра, и создайте новое приглашение.' :
      'Прямая связь не установлена. Сеть может не пропускать соединения между телефонами.';
    this.show('<p class="warning">' + message + '</p>' +
      (this.relay && reason === 'unsupported' ? '' : button('relay', this.relay ? 'Повторить подключение' : 'Пара через MQTT')) +
      (reason === 'unsupported' ? '' : button('invite', 'Начать заново')) + networkReport());
  }
  note(text, warning = false) {
    const node = $('directNote');
    if (!node || !this.current()) return;
    node.className = warning ? 'warning' : 'helpText';
    node.textContent = text;
    node.hidden = false;
  }
  async handle(id) {
    if (id === 'direct-relay' && !this.busy) return this.relayStart();
    if (id === 'direct-back') {
      this.net.leave();
      return this.net.open();
    }
    if (id === 'direct-copy') {
      const field = $('directOut');
      if (!field) return;
      try {
        await navigator.clipboard.writeText(field.value);
        if (field.isConnected) this.note('Скопировано. Отправь другу в личку.');
      } catch {
        if (!field.isConnected) return;
        field.focus();
        field.select();
        field.setSelectionRange(0, field.value.length);
        this.note('Выделено. Нажми «Скопировать» в меню телефона.');
      }
      return;
    }
    if (this.busy || !['direct-host', 'direct-accept', 'direct-finish'].includes(id)) return;
    const finish = id === 'direct-finish';
    const host = id !== 'direct-accept';
    const value = $('directIn')?.value.trim();
    if (finish && Date.now() >= this.until) return this.error('expired');
    this.busy = true;
    const controls = document.querySelectorAll('.directSteps button:not(.textButton)');
    controls.forEach(b => b.disabled = true);
    this.note(finish ? 'Соединяемся…' : 'Проверяем доступные пути связи…');
    try {
      if (finish) {
        await this.session.finish(value);
        return;
      }
      const Transport = this.relay ? PairRelay : DirectInvite;
      const session = this.session = new Transport({
        first: this.first || 0,
        onAttempt: () => this.note('Проверяем оба сервера…'),
        onOpen: conn => this.opened(conn, host),
        onError: reason => this.error(reason),
      });
      const text = host ? await session.offer() : await session.answer(value);
      if (!this.current() || session.phase === 'closed' || session.phase === 'open') return;
      this.until = Date.now() + lifetime;
      this.timer = setTimeout(() => this.error('expired'), lifetime);
      if (this.relay) {
        this.first = (session.broker + 1) % pairBrokers.length;
        this.show(host
          ? '<p>Отправь другу в личку. Он выбирает «Пара через MQTT» и вставляет приглашение. На вход 4 минуты.</p>' +
            output('Скопировать приглашение') + '<strong>Ждём напарника…</strong>' +
            button('relay', 'Создать другое приглашение', 'textButton')
          : '<strong>Ждём ведущего…</strong>');
        if (host) $('directOut').value = text;
        return;
      }
      this.show((host
        ? '<p>Отправь приглашение другу. У него 4 минуты, чтобы вернуть ответ.</p>' +
          output('Скопировать приглашение') + input('Вставь ответ друга') + button('finish', 'Соединиться', 'primary')
        : '<p>Отправь ответ ведущему. Когда он вставит его в игру, вы попадёте в одну комнату.</p>' +
          output('Скопировать ответ') + '<strong>Ждём ведущего…</strong>') +
        '<small>Не закрывай игру. Отправляй текст только напарнику.</small>');
      $('directOut').value = text;
    } catch (e) {
      if (!this.current() || e.message === 'cancelled') return;
      if (e.message === 'invalid') {
        noteNetwork(this.relay ? 'mqtt' : 'invite', 'invalid');
        this.note(this.relay ? 'Вставь приглашение целиком, начиная с PAIR1-.' :
          finish ? 'Нужен ответ именно на это приглашение. Скопируй его целиком.' :
          'Проверь приглашение. Вставь весь текст от друга, начиная с ICE1-.', true);
        controls.forEach(b => b.disabled = false);
        if (!finish) this.close();
      } else this.error(e.message);
    } finally {
      this.busy = false;
    }
  }
  opened(conn, host) {
    if (!this.current()) return conn.close();
    if (!this.until || Date.now() >= this.until) return this.error('expired');
    clearTimeout(this.timer);
    noteNetwork(this.relay ? 'mqtt' : 'invite', 'connected');
    const net = this.net;
    Object.assign(net, {
      isHost: host, slot: host ? 0 : -1, code: this.session.code, peerID: this.session.id,
      track: net.p.track, rules: courseRules(net.p, COURSE_BY_ID[net.p.track]), raceNo: 0, roster: [], live: false,
    });
    if (host) {
      net.enterHost();
      net.accept(conn, this.epoch);
    } else {
      net.hostConn = conn;
      conn.on('data', msg => { if (this.current()) net.fromHost(msg); });
      conn.on('close', () => { if (this.current()) net.fail('closed'); });
      net.timeout = setTimeout(() => {
        if (this.current() && !net.ready) net.fail('waiting');
      }, 10000);
      conn.send({ op: 'hi', ...net.assign(-1), recoverable: false });
    }
  }
  close(depart = false) {
    clearTimeout(this.timer);
    if (depart && this.relay && this.session?.phase === 'open') this.session.depart();
    else this.session?.close();
    this.session = null;
  }
}
