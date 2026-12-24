// An out-of-band invitation exchanges one complete, data-only description
// each way. No lobby service, PeerJS, microphone or persisted signalling.
import { CODE, roomCode } from './netcode.js';
import { PUBLIC_CODE } from './meetnet.js';
import { driveDescription } from './drive-link.js';

const label = 'baltym-v1';
const maxText = 4096;
const peerId = /^direct-[0-9a-f]{24}$/;
const invalid = () => new Error('invalid');
const encode = fields => 'ICE1-' + btoa(JSON.stringify(fields))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// driveDescription bounds the SDP before ICE. Keep that guard intact even
// when the browser bundles candidates into localDescription.
function split(type, sdp) {
  if (typeof sdp !== 'string' || /[^\r\n -~]|\r(?!\n)/.test(sdp)) throw invalid();
  const base = [], candidates = new Set();
  for (const line of sdp.trimEnd().split(/\r?\n/)) {
    if (line.startsWith('a=candidate:')) {
      if (line.length > 1026 || !/ typ (host|srflx|prflx|relay)( |$)/.test(line)) throw invalid();
      candidates.add(line);
    } else if (line !== 'a=end-of-candidates') base.push(line);
  }
  const description = base.join('\r\n') + '\r\n';
  if (!driveDescription(type, description) || base.some(line => !/^[a-z]=/.test(line))) throw invalid();
  return { description, candidates };
}

function pack(code, host, guest, local, gathered) {
  const { description, candidates } = split(local.type, local.sdp);
  for (const candidate of gathered) candidates.add(candidate);
  // Retain public and LAN routes before TCP duplicates on multi-homed phones.
  const rank = s => (/ udp /i.test(s) ? 0 : 2) + (/ typ srflx /.test(s + ' ') ? 0 : 1);
  let sdp = description;
  for (const line of [...candidates].sort((a, b) => rank(a) - rank(b))) {
    const next = sdp + line + '\r\n';
    if (encode([code, host, guest, next]).length <= maxText) sdp = next;
  }
  if (sdp === description) throw new Error('timeout');
  return encode([code, host, guest, sdp]);
}

function unpack(text, type) {
  try {
    if (typeof text !== 'string' || text.length > maxText + 16) throw invalid();
    const raw = text.trim();
    if (raw.length > maxText || !/^ICE1-[\w-]+$/.test(raw)) throw invalid();
    const data = JSON.parse(atob(raw.slice(5).replace(/-/g, '+').replace(/_/g, '/')));
    if (!Array.isArray(data) || data.length !== 4 || data.some(x => typeof x !== 'string') ||
        encode(data) !== raw) throw invalid();
    const [code, host, guest, sdp] = data;
    if (!CODE.test(code) || code === PUBLIC_CODE || !peerId.test(host) || host === guest ||
        (type === 'offer' ? guest !== '' : !peerId.test(guest))) throw invalid();
    if (!split(type, sdp).candidates.size) throw invalid();
    return { code, host, guest, description: { type, sdp } };
  } catch {
    // Browser parser errors can quote the pasted description or IP addresses.
    throw invalid();
  }
}

export class DirectInvite {
  constructor({ onOpen, onError } = {}) {
    this.onOpen = onOpen;
    this.onError = onError;
    this.id = 'direct-' + Array.from(crypto.getRandomValues(new Uint8Array(12)),
      b => b.toString(16).padStart(2, '0')).join('');
    this.code = roomCode();
    if (this.code === PUBLIC_CODE) this.code = 'Q' + this.code.slice(1);
    this.phase = 'idle';
    this.events = new Map();
  }
  async offer() {
    return this.prepare(null);
  }
  async answer(text) {
    const offer = unpack(text, 'offer');
    if (offer.host === this.id) throw invalid();
    return this.prepare(offer);
  }
  async prepare(offer) {
    if (this.phase !== 'idle') throw invalid();
    if (typeof RTCPeerConnection !== 'function') throw new Error('unsupported');
    this.phase = 'preparing';
    try {
      const pc = this.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      // Both ends negotiate the same reliable stream. DriveLink reserves 42.
      const channel = this.channel = pc.createDataChannel(label, { negotiated: true, id: 0, ordered: true });
      channel.onopen = () => this.opened();
      channel.onerror = channel.onclose = () => this.close('failed');
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') this.close('failed');
      };
      if (offer) {
        this.code = offer.code;
        this.remote = offer.host;
        try { await pc.setRemoteDescription(offer.description); }
        catch { throw invalid(); }
      }
      const desc = offer ? await pc.createAnswer() : await pc.createOffer();
      if (!driveDescription(desc.type, desc.sdp)) throw new Error('failed');
      const candidates = new Set();
      const complete = new Promise(resolve => { this.release = resolve; });
      pc.onicecandidate = ({ candidate }) => {
        if (!candidate) this.release();
        else if (candidate.candidate?.startsWith('candidate:') && candidate.candidate.length <= 1024 &&
                 candidates.size < 48) candidates.add('a=' + candidate.candidate);
      };
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') this.release();
      };
      await pc.setLocalDescription(desc);
      if (this.phase === 'closed') throw new Error('cancelled');
      if (pc.iceGatheringState !== 'complete') {
        this.gatherTimer = setTimeout(this.release, 4800);
        await complete;
        clearTimeout(this.gatherTimer);
      }
      if (this.phase === 'closed') throw new Error('cancelled');
      pc.onicecandidate = pc.onicegatheringstatechange = null;
      const text = pack(this.code, offer ? offer.host : this.id, offer ? this.id : '', pc.localDescription, candidates);
      this.phase = offer ? 'joining' : 'offered';
      return text;
    } catch (e) {
      if (this.phase === 'closed') throw new Error('cancelled');
      this.close();
      throw new Error(['invalid', 'timeout'].includes(e?.message) ? e.message : 'failed');
    }
  }
  async finish(text) {
    const answer = unpack(text, 'answer');
    if (this.phase !== 'offered' || answer.host !== this.id || answer.code !== this.code) throw invalid();
    this.remote = answer.guest;
    this.phase = 'joining';
    try {
      await this.pc.setRemoteDescription(answer.description);
    } catch {
      if (this.phase === 'closed') throw new Error('cancelled');
      this.phase = 'offered';
      this.remote = null;
      throw invalid();
    }
    if (this.phase === 'joining') this.openTimer = setTimeout(() => this.close('timeout'), 22000);
  }
  opened() {
    if (this.phase !== 'joining') return;
    this.phase = 'open';
    clearTimeout(this.openTimer);
    const channel = this.channel;
    channel.onmessage = ({ data }) => {
      if (typeof data !== 'string' || data.length > 65536) return;
      let packet;
      try { packet = JSON.parse(data); } catch { return; }
      if (packet && typeof packet === 'object' && !Array.isArray(packet)) this.emit('data', packet);
    };
    const conn = {
      label, peer: this.remote, peerConnection: this.pc, dataChannel: channel,
      get open() { return channel.readyState === 'open'; },
      on: (event, fn) => {
        if (!this.events.has(event)) this.events.set(event, new Set());
        this.events.get(event).add(fn);
        return conn;
      },
      send(packet) {
        if (!this.open || channel.bufferedAmount > 262144) return false;
        const text = JSON.stringify(packet);
        if (!text || text.length > 65536) return false;
        channel.send(text);
        return true;
      },
      close: () => this.close(),
    };
    this.onOpen?.(conn);
  }
  emit(event, data) {
    for (const fn of this.events.get(event) || []) fn(data);
  }
  close(reason) {
    const phase = this.phase;
    if (phase === 'closed') return;
    this.phase = 'closed';
    clearTimeout(this.gatherTimer);
    clearTimeout(this.openTimer);
    this.release?.();
    if (this.channel) {
      this.channel.onopen = this.channel.onmessage = this.channel.onerror = this.channel.onclose = null;
      this.channel.close();
    }
    if (this.pc) {
      this.pc.onicecandidate = this.pc.onicegatheringstatechange = this.pc.onconnectionstatechange = null;
      this.pc.close();
    }
    if (phase === 'open') this.emit('close');
    else if (reason) this.onError?.(reason);
    this.events.clear();
  }
}
