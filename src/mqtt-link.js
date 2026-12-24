// MQTT 3.1.1 over a secure WebSocket. The caller supplies two concrete
// topics and opaque bytes. No room discovery, retained state or credentials.
const limit = 16 * 1024;
const maxBody = 2 + 80 + limit;
const maxBuffered = 32 * 1024;
const keepAlive = 30;
const validTopic = value => typeof value === 'string' && /^[A-Za-z0-9_./-]{1,80}$/.test(value);
const invalid = () => new Error('mqtt');

// Only the protocol name, client ID and bounded ASCII topics use this encoding.
function field(s) {
  return Uint8Array.of(0, s.length, ...new TextEncoder().encode(s));
}
function packet(type, prefix, data) {
  let n = prefix.length + (data?.length || 0);
  const header = [type];
  do {
    header.push((n & 127) | (n > 127 ? 128 : 0));
    n >>>= 7;
  } while (n);
  const out = new Uint8Array(header.length + prefix.length + (data?.length || 0));
  out.set(header);
  out.set(prefix, header.length);
  if (data) out.set(data, header.length + prefix.length);
  return out;
}

export class MqttLink {
  constructor({ onData, onClose } = {}) {
    this.onData = onData;
    this.onClose = onClose;
  }
  open(url, listenTopic, sendTopic) {
    return new Promise((resolve, reject) => {
      if (this.ws || typeof url !== 'string' || !/^wss:\/\//i.test(url) ||
          !validTopic(listenTopic) || !validTopic(sendTopic) || listenTopic === sendTopic) throw invalid();
      const endpoint = new URL(url);
      if (endpoint.username || endpoint.password || endpoint.hash || endpoint.search) throw invalid();
      const id = 'baltym' + Array.from(crypto.getRandomValues(new Uint8Array(8)),
        b => b.toString(16).padStart(2, '0')).join('');
      const ws = new WebSocket(endpoint.href, 'mqtt');
      ws.binaryType = 'arraybuffer';
      this.ws = ws;
      this.accept = resolve;
      this.reject = reject;
      this.phase = 'opening';
      this.listen = field(listenTopic);
      this.publish = field(sendTopic);
      this.buf = new Uint8Array(maxBody + 4);
      this.have = this.need = 0;
      const fail = () => { if (this.ws === ws) this.stop(false); };
      ws.onclose = ws.onerror = fail;
      ws.onopen = () => {
        if (this.ws !== ws) return;
        if (ws.protocol !== 'mqtt') return fail();
        this.phase = 'connack';
        // Protocol level 4, clean session, no will, no username or password.
        this.write(packet(0x10, [...field('MQTT'), 4, 2, 0, keepAlive], field(id)));
      };
      ws.onmessage = ({ data }) => {
        if (this.ws !== ws) return;
        try {
          if (!(data instanceof ArrayBuffer || data instanceof Uint8Array)) throw invalid();
          this.read(ws, data instanceof Uint8Array ? data : new Uint8Array(data));
        } catch { fail(); }
      };
    });
  }
  // MQTT and WebSocket boundaries need not align. Reuse one bounded buffer
  // even when a single packet arrives in many tiny fragments.
  read(ws, bytes) {
    let pos = 0;
    while (pos < bytes.length && this.ws === ws) {
      if (!this.need) {
        const octet = bytes[pos++];
        this.buf[this.have++] = octet;
        if (this.have === 1) continue;
        if (octet & 128) {
          if (this.have >= 4) throw invalid();
          continue;
        }
        if (this.have > 2 && !octet) throw invalid();
        let size = 0;
        for (let i = this.have - 1; i > 0; i--) size = size * 128 + (this.buf[i] & 127);
        if (size > maxBody) throw invalid();
        this.head = this.have;
        this.need = this.head + size;
      }
      const n = Math.min(this.need - this.have, bytes.length - pos);
      this.buf.set(bytes.subarray(pos, pos + n), this.have);
      this.have += n;
      pos += n;
      if (this.have === this.need) {
        const body = this.buf.subarray(this.head, this.need);
        this.have = this.need = 0;
        this.receive(ws, this.buf[0], body);
      }
    }
  }
  receive(ws, type, body) {
    if (this.phase === 'connack') {
      if (type !== 0x20 || body.length !== 2 || body[0] || body[1]) throw invalid();
      this.phase = 'suback';
      // SUBSCRIBE packet ID 1, one topic, maximum QoS 0.
      this.write(packet(0x82, [0, 1, ...this.listen, 0]));
      return;
    }
    // A broker can deliver a retained packet before SUBACK. Never replay it.
    if (type === 0x31) return;
    if (this.phase === 'suback') {
      if (type === 0x30) return;
      if (type !== 0x90 || body.length !== 3 || body[0] || body[1] !== 1 || body[2]) throw invalid();
      this.phase = 'ready';
      this.awaiting = false;
      this.timer = setInterval(() => {
        if (this.ws !== ws) return;
        if (this.awaiting || ws.bufferedAmount > maxBuffered) return this.stop(false);
        this.awaiting = true;
        this.write(Uint8Array.of(0xc0, 0));
      }, keepAlive * 500);
      this.accept();
      this.accept = this.reject = null;
      return;
    }
    if (this.phase !== 'ready') throw invalid();
    if (type === 0xd0 && !body.length) {
      this.awaiting = false;
      return;
    }
    if (type !== 0x30 || body.length < 3) throw invalid();
    const length = body[0] * 256 + body[1];
    if (!length || length + 2 > body.length) throw invalid();
    if (body.length - length - 2 > limit || this.listen.length !== length + 2 ||
        !this.listen.every((v, i) => body[i] === v)) return;
    // The next packet overwrites the scratch buffer.
    this.onData?.(body.slice(length + 2));
  }
  write(bytes) {
    try {
      if (this.ws?.readyState !== 1) throw invalid();
      this.ws.send(bytes);
      return true;
    } catch {
      this.stop(false);
      return false;
    }
  }
  send(bytes) {
    if (this.phase !== 'ready' || !(bytes instanceof Uint8Array) || bytes.length > limit ||
        this.ws.bufferedAmount + this.publish.length + bytes.length + 4 > maxBuffered) return false;
    return this.write(packet(0x30, this.publish, bytes));
  }
  close() {
    this.stop(true);
  }
  stop(explicit) {
    const ws = this.ws;
    if (!ws) return;
    const ready = this.phase === 'ready';
    this.phase = 'closed';
    this.ws = this.buf = this.listen = this.publish = null;
    clearInterval(this.timer);
    ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
    if (explicit && ready && ws.readyState === 1) {
      try { ws.send(Uint8Array.of(0xe0, 0)); } catch {}
    }
    try { ws.close(1000); } catch {}
    this.reject?.(invalid());
    this.accept = this.reject = null;
    if (ready && !explicit) this.onClose?.();
  }
}
