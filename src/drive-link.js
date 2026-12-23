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
    // A generation identifies a single data-only connection. A description
    // left in the reliable room queue cannot reconfigure a newer attempt.
    this.generation = 0;
    this.failures = 0;
    this.lastAttempt = -Infinity;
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
    this.startup = setTimeout(() => this.lost(peer), 15500);
    channel.onmessage = ({ data }) => {
      if (this.channel === channel) this.read(data);
    };
    channel.onclose = channel.onerror = () => this.lost(peer);
    const open = () => {
      if (this.closed || this.timer || this.channel !== channel) return;
      clearTimeout(this.startup);
      this.openTime = performance.now();
      this.timer = setInterval(() => this.pulse(), 220);
      this.pulse();
    };
    channel.onopen = open;
    if (channel.readyState === 'open') open();
  }
  emit(step, value) {
    if (!this.closed) this.signal({ type: 'drive', step, value, generation: this.generation });
  }
  openPeer() {
    this.lastAttempt = performance.now();
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    this.bind(pc);
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') this.lost(pc);
    };
    pc.onicecandidate = ({ candidate: c }) => {
      const v = ice(c);
      if (!v || this.closed || pc !== this.pc) return;
      if (this.described) this.emit('ice', v);
      else if (this.outbox.length < 24) this.outbox.push(v);
    };
    return pc;
  }
  async describe(step) {
    const pc = this.pc;
    const description = step === 'offer' ? await pc.createOffer() : await pc.createAnswer();
    if (this.closed || this.pc !== pc) return;
    if (!driveDescription(step, description.sdp)) return this.lost(pc);
    await pc.setLocalDescription(description);
    if (this.closed || this.pc !== pc) return;
    this.emit(step, description.sdp);
    this.described = true;
    for (const value of this.outbox) this.emit('ice', value);
    this.outbox.length = 0;
  }
  start() {
    if (!this.host || this.closed || !this.ownsPeer || this.pc || this.retryTimer) return;
    this.generation++;
    try {
      const pc = this.openPeer();
      this.pending = this.describe('offer').catch(() => this.lost(pc));
    } catch {
      this.lost(this.pc);
    }
  }
  // The host alone starts a new offer. Keep the existing clock offset,
  // membership and HTTPS updates throughout a drop. Never reopen on leave.
  lost(peer) {
    if (this.closed || this.retryTimer || peer !== this.pc) return;
    if (!this.ownsPeer) return this.close();
    this.release();
    if (!this.host) return;
    if (++this.failures > 2) return;
    this.retryTimer = setTimeout(
      () => {
        this.retryTimer = null;
        this.start();
      },
      this.failures === 1 ? 850 : 6000
    );
  }
  get canRetry() {
    return (
      this.ownsPeer &&
      !this.closed &&
      !this.pc &&
      !this.retryTimer &&
      this.generation > 0 &&
      performance.now() - this.lastAttempt >= 4000
    );
  }
  retry() {
    if (!this.canRetry) return false;
    this.failures = 0;
    this.lastAttempt = performance.now();
    if (this.host) this.start();
    else this.emit('retry');
    return true;
  }
  accept(packet) {
    if (this.closed || !this.ownsPeer || packet?.type !== 'drive') return;
    // The initial handshake remains compatible with untagged peers.
    const generation = packet.generation ?? 1;
    if (!Number.isSafeInteger(generation) || generation < 1) return;
    this.pending = this.pending
      .then(async () => {
        if (this.closed) return;
        const { step, value } = packet;
        if (step === 'offer' && !this.host) {
          const desc = driveDescription(step, value);
          if (!desc || generation <= this.generation || performance.now() - this.lastAttempt < 450) return;
          this.release();
          this.generation = generation;
          const pc = this.openPeer();
          await pc.setRemoteDescription(desc);
          if (!this.closed && this.pc === pc) await this.describe('answer');
          return;
        }
        if (generation !== this.generation) return;
        if (step === 'retry' && this.host) {
          this.retry();
          return;
        }
        const pc = this.pc;
        if (!pc) return;
        if (step === 'ice') {
          const candidate = ice(value);
          if (candidate && pc.remoteDescription) await pc.addIceCandidate(candidate).catch(() => {});
        } else if (step === 'answer' && this.host && pc.signalingState === 'have-local-offer') {
          const desc = driveDescription(step, value);
          if (desc) await pc.setRemoteDescription(desc);
        }
      })
      .catch(() => {
        if (this.generation === generation) this.lost(this.pc);
      });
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
  fresh(now) {
    // Leave enough time for two normal round trips on slower networks.
    // On fast links, start using the relay before a missing half-second
    // of movement can freeze a closely following car.
    const expiry = this.ownsPeer ? Math.max(175, Math.min(490, 128 + 2.35 * (this.rtt || 0))) : 490;
    return now - this.lastPong < expiry;
  }
  probe(now) {
    this.probedAt = now;
    this.write([0, now]);
  }
  pulse() {
    const now = performance.now();
    this.active = this.fresh(now);
    // A mobile handover can leave a data channel reporting "open" but silent.
    // A throttled tab may have skipped heartbeats entirely. Give the
    // existing connection a chance to respond to a fresh probe on return.
    if (now - this.probedAt > 1250) this.probeAfter = now + 650;
    if (this.ownsPeer && now - Math.max(this.openTime, this.lastPong) > 2200 && !(now < this.probeAfter))
      return this.lost(this.pc);
    if (!this.active || now - this.probedAt > 70) this.probe(now);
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
          if (now - this.openTime > 2500) this.failures = 0;
          this.meanRtt = this.meanRtt === undefined ? rtt : this.meanRtt * 0.72 + rtt * 0.28;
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
    if (!this.active || msg.state?.[18] || (msg.op !== 'motion' && msg.op !== 'fleet')) return false;
    const now = performance.now();
    if (!this.fresh(now)) {
      this.active = false;
      return false;
    }
    // Only active data-only links need more frequent acknowledgements.
    // Keep lobby heartbeats and the number of HTTP requests unchanged.
    if (this.ownsPeer && now - this.probedAt >= 78 && now - this.lastPong > 60) this.probe(now);
    if (!this.write(msg)) return false;
    this.sent++;
    return true;
  }
  release() {
    this.active = false;
    clearTimeout(this.startup);
    clearInterval(this.timer);
    this.timer = undefined;
    this.lastPong = -Infinity;
    this.bestRtt = undefined;
    this.meanRtt = undefined;
    this.probedAt = undefined;
    this.probeAfter = 0;
    this.described = false;
    this.outbox.length = 0;
    const channel = this.channel,
      pc = this.pc;
    this.channel = this.pc = null;
    if (channel) {
      channel.onclose = channel.onerror = channel.onmessage = channel.onopen = null;
      channel.close();
    }
    if (pc && this.ownsPeer) {
      pc.onconnectionstatechange = pc.onicecandidate = null;
      pc.close();
    }
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    clearTimeout(this.retryTimer);
    this.release();
  }
}
