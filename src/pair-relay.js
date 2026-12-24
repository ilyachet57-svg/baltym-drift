import { MqttLink } from './mqtt-link.js';
import { roomCode } from './netcode.js';
import { PUBLIC_CODE } from './meetnet.js';

// Voluntary test mode only. No account, voice, cloud or directory traffic.
// The digit is a preference, not proof that both networks reach that broker.
// Only an authenticated exchange between these two pilots selects a route.
export const pairBrokers = [
  'wss://test.mosquitto.org:8081/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
];
const ops = new Set(['hi', 'seat', 'leave', 'refuse', 'list', 'car', 'course', 'body',
  'motion', 'ready', 'run', 'standings', 'talk', 'ping', 'pong', 'stop']);
const bytes = new TextEncoder();
const utf8 = new TextDecoder();
const random = size => crypto.getRandomValues(new Uint8Array(size));
const token = buf => btoa(String.fromCharCode(...buf)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const identity = () => 'pair-' + token(random(16));
const invalid = () => Error('invalid');
const isPeer = id => typeof id === 'string' && /^pair-[\w-]{22}$/.test(id);
const privateField = /^(token|wallet|audio|account|session|password|initData|credential|email|phone|telegram|spikes|ticket|auth|secret|signature|accessToken|refreshToken)$/i;
function gameFields(value, depth = 0) {
  if (!value || typeof value !== 'object') return true;
  return depth < 10 && Object.keys(value).every(key =>
    (!privateField.test(key) || value[key] == null) && gameFields(value[key], depth + 1));
}
const gamePacket = data => ops.has(data?.op) && gameFields(data);

export class PairRelay {
  constructor({ onOpen, onError, onAttempt, first = 0 }) {
    Object.assign(this, { onOpen, onError, onAttempt, first });
    this.id = identity();
    this.code = roomCode();
    if (this.code === PUBLIC_CODE) this.code = 'Q' + this.code.slice(1);
    this.phase = 'idle';
    this.sequence = this.received = this.pending = this.outgoing = 0;
    this.inbox = this.outbox = Promise.resolve();
    this.listeners = new Map();
    this.links = new Map();
    this.nextPose = 0;
  }
  async offer() {
    const key = random(32);
    await this.connect(key, true, this.first);
    return 'PAIR1-' + this.broker + '-' + token(key);
  }
  async answer(text) {
    const m = /^PAIR1-(\d)-([\w-]{43})$/.exec(text);
    if (!m || !pairBrokers[+m[1]]) throw invalid();
    const key = Uint8Array.from(atob(m[2].replaceAll('-', '+').replaceAll('_', '/') + '='), c => c.charCodeAt(0));
    if (token(key) !== m[2]) throw invalid();
    await this.connect(key, false, +m[1]);
    // The host subscribed before issuing the invitation.
    this.post({ hello: this.id }, this.link);
    this.hello = setInterval(() => {
      for (const link of this.links.keys()) this.post({ hello: this.id }, link);
    }, 1400);
    this.deadline = setTimeout(() => this.close('timeout'), 13000);
  }
  async connect(secret, host, first) {
    if (this.phase !== 'idle') throw invalid();
    this.phase = 'connecting';
    this.host = host;
    if (!globalThis.crypto?.subtle || typeof WebSocket !== 'function') throw Error('unsupported');
    // Keep the secret out of the MQTT topic, client ID, URL, storage and all logs.
    this.key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt', 'decrypt']);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', secret));
    const prefix = 'baltym/1/' + token(hash.slice(0, 16)) + '/';
    const send = prefix + (host ? 'h' : 'g'), listen = prefix + (host ? 'g' : 'h');
    this.aad = bytes.encode(send);
    this.remoteAAD = bytes.encode(listen);
    if (this.phase === 'closed') { this.key = null; throw Error('cancelled'); }
    await Promise.all(pairBrokers.map(async (_, i) => {
      const broker = (first + i) % pairBrokers.length;
      this.onAttempt?.(broker);
      const link = new MqttLink({
        onData: data => { if (this.links.has(link) && this.phase !== 'connecting') this.receive(data, link); },
        onClose: () => {
          if (!this.links.delete(link) || this.phase === 'connecting') return;
          if (!this.links.size) return this.close('network');
          if (this.link === link) this.link = this.links.keys().next().value;
        },
      });
      this.links.set(link, broker);
      let timer;
      try {
        const timeout = new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error('timeout')), 4700);
        });
        await Promise.race([link.open(pairBrokers[broker], listen, send), timeout]);
      } catch {
        this.links.delete(link);
        link.close();
      } finally { clearTimeout(timer); }
    }));
    if (this.phase === 'closed') throw Error('cancelled');
    if (!this.links.size) throw Error('network');
    this.link = this.links.keys().next().value;
    this.broker = this.links.get(this.link);
    this.phase = 'waiting';
  }
  choose(link) {
    this.link = link;
    this.broker = this.links.get(link);
    for (const other of this.links.keys()) {
      if (other === link) continue;
      this.links.delete(other);
      other.close();
    }
  }
  post(content, link = this.link) {
    if (this.phase === 'closed' || this.closing) return false;
    if (this.outgoing > 20) {
      this.close('network');
      return false;
    }
    const plaintext = bytes.encode(JSON.stringify([++this.sequence, content]));
    this.outgoing++;
    this.outbox = this.outbox.then(async () => {
      if (this.phase === 'closed') return;
      const iv = random(12);
      const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: this.aad }, this.key, plaintext);
      const frame = new Uint8Array(12 + data.byteLength);
      frame.set(iv);
      frame.set(new Uint8Array(data), 12);
      if (!this.links.has(link)) return;
      if (!link.send(frame) && this.links.has(link)) this.close('network');
    }).catch(() => this.close('failed')).finally(() => this.outgoing--);
    return true;
  }
  receive(frame, link) {
    if (this.pending >= 24 || frame.length < 29 || frame.length > 16384 || this.phase === 'closed') return;
    this.pending++;
    this.inbox = this.inbox.then(async () => {
      if (this.phase === 'closed') return;
      let envelope;
      try {
        const data = await crypto.subtle.decrypt({
          name: 'AES-GCM', iv: frame.slice(0, 12), additionalData: this.remoteAAD,
        }, this.key, frame.slice(12));
        envelope = JSON.parse(utf8.decode(data));
      } catch { return; }
      if (!this.links.has(link) || !Array.isArray(envelope)) return;
      const [seq, content] = envelope;
      if (!Number.isSafeInteger(seq) || seq <= this.received || !content) return;
      if (this.host && isPeer(content.hello) && (!this.peer || this.peer === content.hello)) {
        this.choose(link);
        this.received = seq;
        this.post({ accept: content.hello, from: this.id, code: this.code });
        if (this.phase === 'waiting') this.opened(content.hello);
      } else if (!this.host && this.phase === 'waiting' && content.accept === this.id &&
        isPeer(content.from) && /^[A-Z2-9]{6}$/.test(content.code) && content.code !== PUBLIC_CODE) {
        this.choose(link);
        this.received = seq;
        this.code = content.code;
        this.opened(content.from);
      } else if (this.phase === 'open' && content.from === this.peer && content.to === this.id &&
        gamePacket(content.packet)) {
        this.received = seq;
        this.emit('data', content.packet);
      }
    }).catch(() => this.close('failed')).finally(() => this.pending--);
  }
  opened(peer) {
    clearInterval(this.hello);
    clearTimeout(this.deadline);
    this.phase = 'open';
    this.peer = peer;
    const self = this;
    this.onOpen({
      peer, get open() { return self.phase === 'open' && !self.closing; },
      on(event, fn) {
        if (!self.listeners.has(event)) self.listeners.set(event, new Set());
        self.listeners.get(event).add(fn);
        return this;
      },
      send(packet) {
        if (!this.open || !gamePacket(packet)) return false;
        // Bound shared test service traffic. Never throttle the finish packet.
        if (packet.op === 'motion' && !packet.state?.[18]) {
          const now = performance.now();
          if (now < self.nextPose || self.outgoing > 2) return false;
          self.nextPose = now + 110;
        }
        return self.post({ from: self.id, to: peer, packet });
      },
      close: () => this.close('closed'),
    });
  }
  emit(event, data) {
    for (const fn of this.listeners.get(event) || []) fn(data);
  }
  // Give an explicit stop/leave time to finish encrypting before close.
  depart() {
    this.closing = true;
    const timer = setTimeout(() => this.close(), 500);
    this.outbox.finally(() => { clearTimeout(timer); this.close(); });
  }
  close(reason) {
    const previous = this.phase;
    if (previous === 'closed') return;
    this.phase = 'closed';
    clearInterval(this.hello);
    clearTimeout(this.deadline);
    for (const link of this.links.keys()) link.close();
    this.links.clear();
    this.key = null;
    if (previous === 'open') this.emit('close');
    else if (reason) this.onError?.(reason);
    this.listeners.clear();
  }
}
