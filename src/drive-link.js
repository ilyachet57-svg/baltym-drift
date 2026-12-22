// The reliable room connection remains authoritative for seats, chat, results
// and repairs. A late position has no value after the next one has arrived.
// Reuse the PeerJS association, or try a data-only connection from an HTTPS
// room. No track, capture device or additional participant is involved.
const options = { negotiated: true, id: 42, ordered: false, maxRetransmits: 0 };
export function driveDescription(step, sdp) {
  if (typeof sdp !== 'string' || sdp.length > 2350 || !sdp.startsWith('v=0')) return;
  const media = sdp.match(/^m=.+$/gm);
  if (media?.length !== 1 || !/^m=application \d+ (?:UDP\/)?DTLS\/SCTP /.test(media[0])) return;
  if (step === 'offer' || step === 'answer') return { type: step, sdp };
}
function ice(value) {
  if (
    typeof value?.candidate !== 'string' ||
    value.candidate.length > 1024 ||
    !value.candidate.startsWith('candidate:') ||
    value.sdpMLineIndex !== 0 ||
    typeof value.sdpMid !== 'string' ||
    value.sdpMid.length > 40
  )
    return;
  return { candidate: value.candidate, sdpMLineIndex: 0, sdpMid: value.sdpMid };
}
export class DriveLink {
  constructor({ host, connection, receive, signal }) {
    this.host = host;
    this.receive = receive;
    this.signal = signal;
    this.active = false;
    this.pending = Promise.resolve();
    this.ownsPeer = !connection;
    this.lastPong = -Infinity;
    this.outbox = [];
    this.sent = 0;
    this.received = 0;
    this.startup = setTimeout(() => this.close(), 15500);
    if (connection) {
      try {
        this.bind(connection);
      } catch {
        this.close();
      }
    }
  }
  bind(peer) {
    this.pc = peer;
    const channel = (this.channel = peer.createDataChannel('baltym-motion-1', options));
    channel.onmessage = ({ data }) => this.read(data);
    channel.onclose = () => this.close();
    channel.onerror = () => this.close();
    const open = () => {
      if (this.closed || this.timer) return;
      clearTimeout(this.startup);
      this.pulse();
      this.timer = setInterval(() => this.pulse(), 220);
    };
    channel.onopen = open;
    if (channel.readyState === 'open') open();
  }
  openPeer() {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    this.bind(pc);
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') this.close();
    };
    pc.onicecandidate = ({ candidate: c }) => {
      const v = ice(c);
      if (!v || this.closed) return;
      if (this.described) this.signal({ type: 'drive', step: 'ice', value: v });
      else if (this.outbox.length < 24) this.outbox.push(v);
    };
    return pc;
  }
  async describe(step) {
    const pc = this.pc;
    const description = step === 'offer' ? await pc.createOffer() : await pc.createAnswer();
    if (this.closed || !driveDescription(step, description.sdp)) return this.close();
    await pc.setLocalDescription(description);
    if (this.closed) return;
    this.signal({ type: 'drive', step, value: description.sdp });
    this.described = true;
    for (const value of this.outbox) this.signal({ type: 'drive', step: 'ice', value });
    this.outbox.length = 0;
  }
  start() {
    if (!this.host || this.closed || !this.ownsPeer || this.pc) return;
    try {
      this.openPeer();
      this.pending = this.describe('offer').catch(() => this.close());
    } catch {
      this.close();
    }
  }
  accept(packet) {
    if (this.closed || !this.ownsPeer || packet?.type !== 'drive') return;
    this.pending = this.pending
      .then(async () => {
        if (this.closed) return;
        const { step, value } = packet;
        if (step === 'ice') {
          const candidate = ice(value);
          if (candidate && this.pc?.remoteDescription)
            await this.pc.addIceCandidate(candidate).catch(() => {});
          return;
        }
        const desc = driveDescription(step, value);
        if (!desc) return;
        if (step === 'offer' && !this.host && !this.pc) {
          const pc = this.openPeer();
          await pc.setRemoteDescription(desc);
          if (!this.closed) await this.describe('answer');
        } else if (step === 'answer' && this.host && this.pc?.signalingState === 'have-local-offer') {
          await this.pc.setRemoteDescription(desc);
        }
      })
      .catch(() => this.close());
  }
  write(msg) {
    if (this.closed || this.channel?.readyState !== 'open' || this.channel.bufferedAmount > 8192)
      return false;
    try {
      this.channel.send(JSON.stringify(msg));
      return true;
    } catch {
      return false;
    }
  }
  pulse() {
    const now = performance.now();
    this.active = now - this.lastPong < 490;
    this.write([0, now]);
  }
  read(text) {
    if (this.closed || typeof text !== 'string' || text.length > 6400) return;
    let msg;
    try {
      msg = JSON.parse(text);
    } catch {
      return;
    }
    if (Array.isArray(msg)) {
      if (!Number.isFinite(msg[1])) return;
      if (msg[0] === 0 && msg.length === 2) this.write([1, msg[1], performance.now()]);
      else if (msg[0] === 1 && msg.length === 3 && Number.isFinite(msg[2])) {
        const now = performance.now(),
          rtt = now - msg[1];
        if (rtt >= 0 && rtt < 480) {
          // Synchronise the phones' monotonic clocks independently of the
          // slower lobby. A 20 ms clock skew already costs 33 cm at 60 km/h.
          if (this.bestRtt === undefined || rtt < this.bestRtt || now - this.updated > 20000) {
            this.offset = msg[2] + rtt * 0.5 - now;
            this.bestRtt = rtt;
            this.updated = now;
          }
          this.lastPong = now;
          this.rtt = rtt;
          this.active = true;
        }
      }
      return;
    }
    // Never let an unordered channel issue a reliable lobby command.
    if (msg?.op !== 'motion' && (this.host || msg?.op !== 'fleet')) return;
    this.received++;
    this.receive(msg);
  }
  send(msg) {
    if (
      !this.active ||
      performance.now() - this.lastPong > 490 ||
      msg.state?.[18] ||
      (msg.op !== 'motion' && msg.op !== 'fleet')
    )
      return false;
    if (!this.write(msg)) return false;
    this.sent++;
    return true;
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    this.active = false;
    clearTimeout(this.startup);
    clearInterval(this.timer);
    this.channel?.close();
    if (this.ownsPeer) this.pc?.close();
  }
}
