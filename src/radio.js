// Automatic HTTPS backup for a guest who can't establish a PeerJS channel.
// The host still owns the roster, rules, chat, collisions and start times.
// The service sees short-lived game packets and sealed call setup only.
// No audio, plaintext SDP or ICE data is sent through the backup server.
import { RESULTS_SITE, sameService } from './hosts.js';
import { validState } from './netcode.js';

export const viaRadio = (id) => typeof id === 'string' && /^via-[a-f0-9]{24}$/.test(id);
export function radioEndpoint() {
  if (sameService(location.origin)) return RESULTS_SITE + '/api/radio';
  if (import.meta.env?.VITE_RADIO_URL) return import.meta.env.VITE_RADIO_URL;
  return ['127.0.0.1', 'localhost'].includes(location.hostname) ? 'http://127.0.0.1:8796/api/radio' : '';
}
// A guest arriving by code may not have opened the room directory. Do not
// abandon a connecting peer for an unreachable relay. Check the public list
// once, never send a room code or claim a seat while WebRTC is in progress.
export class GuestWindow {
  constructor(url, expired, available) {
    this.expired = expired;
    this.available = available;
    this.controller = new AbortController();
    if (available === undefined) this.check(url);
  }
  async check(url) {
    const { signal } = this.controller;
    try {
      const response = await fetch(url + '?kind=all', {
        signal, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error',
      });
      if (response.ok && Array.isArray((await response.json())?.rooms) && !signal.aborted) {
        this.available = true;
        if (this.waiting) this.finish();
      }
    } catch { /* A slow or blocked relay leaves the full direct window in place. */ }
  }
  arm(ms) {
    clearTimeout(this.timer);
    this.waiting = false;
    this.timer = setTimeout(() => {
      if (this.available) return this.finish();
      this.waiting = true;
      this.timer = setTimeout(() => this.finish(), 8500 - ms);
    }, ms);
  }
  finish() {
    if (this.controller.signal.aborted) return;
    this.close();
    this.expired();
  }
  close() {
    clearTimeout(this.timer);
    this.controller.abort();
  }
}
const random = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => n.toString(16).padStart(2, '0')).join('');
const utf8 = new TextEncoder();
// The worker accepts at most 160 KiB for the entire POST. A full roster
// repeated for 19 recipients can exceed that before a single pose is sent.
// Leave space for admission, listing, the outer request and per-peer keys.
const hostBudget = 152 * 1024;
// In a plaza, MeetRelay shares the *same* state array across many
// recipients. Only intern identical states with the same slot and clock.
// Each recipient keeps its own visibility, control queue and ACK.
export function compactFleet(frames) {
  const entries = Object.entries(frames);
  if (entries.length < 3) return;
  const byState = new Map(), poses = [], mail = {};
  let repeated = 0;
  for (const [peer, [ack, first, controls, rows]] of entries) {
    const refs = [];
    for (const row of rows) {
      const state = row[3];
      let index = byState.get(state);
      const prev = poses[index];
      if (prev && prev[0] === row[0] && prev[1] === row[1] && prev[2] === row[2]) {
        repeated++;
      } else {
        if (poses.length >= 100) return;
        index = poses.push(row) - 1;
        byState.set(state, index);
      }
      refs.push(index);
    }
    mail[peer] = [ack, first, controls, refs];
  }
  if (repeated >= 4 && repeated * 10 >= poses.length) return { frames: mail, poses };
}
const controls = new Set([
  'hi',
  'body',
  'leave',
  'talk',
  'car',
  'ready',
  'ping',
  'seat',
  'list',
  'refuse',
  'stop',
  'mic',
  'wire',
  'micBusy',
  'lights',
  'course',
  'pong',
  'run',
  'standings',
]);

// Reliable controls use a cumulative acknowledgement. Positions are
// disposable and coalesced by slot, even when the local game runs at 120 Hz.
export class RadioLink {
  constructor(owner, peer) {
    this.radio = true;
    this.owner = owner;
    this.peer = peer;
    this.open = true;
    this.callbacks = {};
    this.sent = 0;
    this.offered = 0;
    this.received = 0;
    this.pending = [];
    this.sizes = [];
    this.motion = new Map();
    this.latest = new Map();
  }
  on(name, fn) {
    this.callbacks[name] = fn;
  }
  close() {
    if (!this.open) return;
    this.open = false;
    this.callbacks.close?.();
  }
  send(packet) {
    if (!this.open || !packet) return;
    if (packet.op === 'motion') this.position(packet.slot || 0, packet.race, packet.tick || 0, packet.state);
    else if (packet.op === 'fleet') {
      for (const [slot, state, tick] of packet.rows) this.position(slot, 1, tick || 0, state);
    } else if (controls.has(packet.op)) {
      // Cap bursts of call setup traffic independently. Protect chat,
      // seat offers and a late join from a stalled voice negotiation.
      if (packet.op === 'wire' && this.pending.length >= 68) return;
      if (packet.op === 'list') {
        const ids = new Map(packet.roster.map((p) => [p.slot, p.voicePeer]));
        for (const slot of this.motion.keys())
          if (this.ids?.get(slot) !== ids.get(slot)) this.motion.delete(slot);
        this.ids = ids;
      }
      if (packet.op === 'run') this.motion.clear();
      // Collapse adjacent snapshots only before the first send. Never change
      // the meaning of a command number that may already be in the mailbox.
      const encoded = JSON.stringify(packet);
      const bytes = utf8.encode(encoded).byteLength + 1;
      if (packet.op === 'list' && this.sent > this.offered && this.pending.at(-1)?.op === 'list') {
        this.pending[this.pending.length - 1] = JSON.parse(encoded);
        this.sizes[this.sizes.length - 1] = bytes;
        return;
      }
      // Expired events must not consume unbounded memory on a bad link.
      if (this.pending.length >= 96) {
        this.close();
        return;
      }
      this.pending.push(JSON.parse(encoded));
      // Budget wire bytes, not UTF-16 units. Several simultaneous Russian
      // chat messages must still fit the server limit for a 20-car plaza.
      this.sizes.push(bytes);
      this.sent++;
      this.owner.wake();
    }
  }
  position(slot, race, tick, state) {
    if (!validState(state) || !Number.isInteger(slot) || slot < 0 || slot >= 20) return;
    const now = performance.now();
    // Cars are visible during the countdown. The direct channel uses a
    // negative clock there, but the relay has a non-negative race clock.
    if (!Number.isSafeInteger(race) || race < 0 || !Number.isSafeInteger(tick)) return;
    this.motion.set(slot, { time: now, row: [slot, race, Math.max(0, tick), state] });
    if (Math.abs(state[4]) + Math.abs(state[5]) > 20) this.owner.moving(now);
  }
  frame(now) {
    const rows = [];
    for (const { row, time } of this.motion.values()) if (now - time < 1900) rows.push(row);
    // Restrict one reply even when a number of visitors arrive together.
    let size = 0;
    const pending = [];
    for (const [index, m] of this.pending.entries()) {
      const length = this.sizes[index];
      if (pending.length && (size + length > 4800 || pending.length === 16)) break;
      pending.push(m);
      size += length;
    }
    const first = this.sent - this.pending.length + 1;
    this.offered = Math.max(this.offered, first + pending.length - 1);
    return [this.received, first, pending, rows];
  }
  take(frame, positionsOnly = false) {
    if (!this.open || !Array.isArray(frame) || frame.length !== 4) return;
    const [ack, first, list, rows] = frame;
    if (
      !Number.isSafeInteger(ack) ||
      !Number.isSafeInteger(first) ||
      first < 1 ||
      !Array.isArray(list) ||
      !Array.isArray(rows)
    )
      return;
    // An earlier request can read a newer car at the relay. It must not
    // change the room, acknowledge commands or revive a seat after a swap.
    if (positionsOnly) {
      if (list.length || first !== this.received + 1) return;
      return this.takePositions(rows, true);
    }
    const prior = this.sent - this.pending.length;
    if (ack > prior && ack <= this.offered) {
      this.pending.splice(0, ack - prior);
      this.sizes.splice(0, ack - prior);
    }
    if (first > this.received + 1) return;
    for (const [i, m] of list.entries()) {
      if (first + i <= this.received) continue;
      if (!this.open || !controls.has(m?.op)) return;
      this.received = first + i;
      if (m.op === 'list' && Array.isArray(m.roster)) {
        const ids = new Map(m.roster.filter(Boolean).map((p) => [p.slot, p.voicePeer]));
        for (const slot of this.latest.keys())
          if (this.incoming?.get(slot) !== ids.get(slot)) this.latest.delete(slot);
        this.incoming = ids;
      }
      this.callbacks.data?.(m);
    }
    if (this.open) this.takePositions(rows, false);
  }
  takePositions(rows, late) {
    const fleet = [];
    for (const row of rows) {
      if (!Array.isArray(row)) continue;
      const [slot, race, tick, state] = row;
      if (
        !Number.isInteger(slot) ||
        slot < 0 ||
        slot >= 20 ||
        !Number.isSafeInteger(race) ||
        race < 0 ||
        !Number.isSafeInteger(tick) ||
        tick < 0 ||
        !validState(state)
      )
        continue;
      const last = this.latest.get(slot);
      if (late && (!last || last.race !== race || tick <= last.tick)) continue;
      if (last && (race < last.race || (race === last.race && state[0] <= last.seq))) continue;
      this.latest.set(slot, { race, seq: state[0], tick });
      if (Math.abs(state[4]) + Math.abs(state[5]) > 20) this.owner.moving(performance.now());
      if (this.owner.arena && !this.owner.host) fleet.push(tick ? [slot, state, tick] : [slot, state]);
      else this.callbacks.data?.({ op: 'motion', slot, race, tick, state });
    }
    if (fleet.length) this.callbacks.data?.({ op: 'fleet', rows: fleet });
  }
}

// A ping sent through two mailboxes includes both polling intervals. They
// are independent, so halving that time can skew a start by a few tenths.
// Use timestamps on the HTTP replies already in flight and take out time
// spent processing the request. Never change the phone's clock.
export class RadioClock {
  sample(stamps, start, end) {
    if (!Array.isArray(stamps) || stamps.length !== 2) return;
    const [arrived, sent] = stamps;
    if (!Number.isSafeInteger(arrived) || !Number.isSafeInteger(sent) || arrived < 1 || sent < arrived)
      return;
    const elapsed = end - start;
    const cost = elapsed - (sent - arrived);
    if (!Number.isFinite(cost) || elapsed < 0 || elapsed > 2400 || cost < -3 || cost > 1700) return;
    if (
      this.updated !== undefined &&
      (end < this.updated || (end - this.updated < 20000 && cost >= this.cost))
    )
      return;
    this.updated = end;
    this.cost = Math.max(0, cost);
    this.offset = arrived + (sent - arrived - elapsed) * 0.5 - start;
  }
  stamp(time) {
    if (!Number.isFinite(time) || this.updated === undefined || Math.abs(time - this.updated) > 40000) return;
    return Math.round(time + this.offset);
  }
  remaining(deadline, time) {
    const current = this.stamp(time);
    if (!current || !Number.isSafeInteger(deadline)) return;
    const delta = deadline - current;
    if (delta >= -1000 && delta <= 4900) return delta;
  }
}

export class RadioRoom {
  constructor({ url, code, host, arena, common = false, accept, lost, listing, onListed }) {
    this.listing = listing;
    this.onListed = onListed;
    this.url = url;
    this.code = code;
    this.host = host;
    this.arena = arena;
    this.common = common;
    this.accept = accept;
    this.lost = lost;
    this.secret = random();
    this.clock = new RadioClock();
    this.rev = 0;
    this.links = new Map();
    this.until = 0;
    this.last = 0;
    this.inflight = 0;
    this.roundTrip = 0;
    this.cooldown = 0;
    this.requestNo = 0;
    this.applied = 0;
    this.lastStatus = null;
    this.lastStart = -Infinity;
    this.closed = false;
  }
  async post(op, frames, keep = false, budget = this.session ? 4100 : 5300) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), budget);
    try {
      const request = {
        v: 1,
        op,
        code: this.code,
        secret: this.secret,
        session: this.session,
        arena: this.arena,
        rev: ++this.rev,
        listing: op === 'host' ? this.listing?.() : undefined,
        seats: op === 'host' ? this.admitted?.(frames) : undefined,
        nearby: op === 'guest' && this.needsPositions?.() ? true : undefined,
        frames,
      };
      const compact = op === 'host' && this.compact && compactFleet(frames);
      if (compact) Object.assign(request, compact);
      const sendTime = performance.now();
      const response = await fetch(this.url, {
        method: 'POST',
        credentials: 'omit',
        cache: 'no-store',
        referrerPolicy: 'origin',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(request),
        keepalive: keep,
        signal: controller.signal,
      });
      if (!response.ok) {
        const status = response.status;
        // A server rollback must not invalidate an existing room.
        if (status === 400 && compact) {
          this.compact = false;
          const left = budget - (performance.now() - sendTime);
          if (left < 400) return { status: 0 };
          return this.post(op, frames, keep, left);
        }
        if (status !== 429) return { status };
        // The relay sends an arena flag for a full room. A gateway 429
        // without this flag is a rate limit, not a refusal by the owner.
        const data = await response.json().catch(() => null);
        const header = response.headers.get('Retry-After');
        const retry = Number.isFinite(Number(header)) ? Number(header) : (Date.parse(header) - Date.now()) / 1000;
        return { status, data, retry: retry > 0 ? retry * 1000 : 0 };
      }
      const received = performance.now();
      const data = await response.json().catch(() => null);
      this.clock.sample(data?.clock, sendTime, received);
      return { status: 200, data, advertised: !!request.listing };
    } catch {
      return { status: 0 };
    } finally {
      clearTimeout(timeout);
    }
  }
  begin(hi, optional = false) {
    if (this.closed) return Promise.resolve('cancelled');
    if (this.opening) return this.opening;
    // Let an already sent claim finish so its response can be used to
    // release the seat. The UI can cancel immediately, even during a POST.
    const cancelled = new Promise((resolve) => {
      this.cancelOpen = () => resolve('cancelled');
    });
    this.opening = Promise.race([this.handshake(hi, optional), cancelled]).finally(() => {
      this.cancelOpen = null;
    });
    return this.opening;
  }
  async handshake(hi, optional) {
    if (!this.host) {
      this.link = new RadioLink(this, 'host');
      this.link.send(hi);
    }
    const op = this.host ? 'open' : 'join';
    // A direct host shares the invitation before HTTPS has necessarily
    // registered it. Give early guests time to catch up with a slow open.
    // Reuse the same identity for all attempts. Keep public host election
    // short and leave time for the host's seat reply in the 15.4 s window.
    const waits = this.common ? [530, 950] : [440, 830, 1320, 2080];
    const deadline = performance.now() + 11900;
    let failure = 'network';
    for (let attempt = 0; ; attempt++) {
      const budget = Math.min(optional ? 3200 : 5300, deadline - performance.now());
      if (budget < 400) return failure;
      const { status, data, retry = 0 } = await this.post(op, this.link?.frame(performance.now()), false, budget);
      this.lastStatus = status;
      const valid = status === 200 && typeof data?.session === 'string' && viaRadio('via-' + data.session);
      if (this.closed) {
        if (valid) {
          this.session = data.session;
          this.release();
        }
        return 'cancelled';
      }
      if (valid && (this.host || viaRadio(data.guest))) {
        this.session = data.session;
        this.compact = this.host && this.arena && data.compact === 1;
        if (!this.host) {
          this.arena = data.arena === true;
          this.id = data.guest;
          this.first = data.frame;
        } else this.id = 'via-' + this.session;
        this.last = performance.now();
        return '';
      }
      if (status === 409) return 'unavailable-id';
      if (status === 429 && !this.host && typeof data?.arena === 'boolean')
        return data.arena ? 'meetFull' : 'full';
      const early = !this.host && status === 404;
      failure = early ? 'peer-unavailable' : 'network';
      // Some mobile networks return a 200 HTML interstitial. A successful
      // status alone must never allocate a room or advance the handshake.
      const transient = status === 0 || status === 200 || status === 408 || status === 429 || status >= 500;
      if ((!early && !transient) || (optional && this.common) || attempt >= waits.length) return failure;
      const wait = status === 429 ? Math.max(1500, retry, waits[attempt]) : waits[attempt];
      if (performance.now() + wait + 400 > deadline) return failure;
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, wait);
        this.cancelWait = () => {
          clearTimeout(timer);
          resolve();
        };
      });
      this.cancelWait = null;
      if (this.closed) return 'cancelled';
    }
  }
  start() {
    if (!this.session || this.closed) return;
    this.running = true;
    this.started = performance.now();
    if (this.first) this.link.take(this.first);
    this.schedule(this.host ? 260 : 25);
  }
  schedule(ms) {
    const now = performance.now();
    if (this.closed || !this.running || this.inflight >= this.windowSize(now)) return;
    const due = Math.max(this.cooldown, now + ms);
    if (this.due && this.due <= due) return;
    this.due = due;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.due = 0;
      this.poll();
    }, due - now);
  }
  wake() {
    if (this.running) this.schedule(12);
  }
  online() {
    if (!this.running || this.closed) return;
    if (this.lastStatus !== 429) this.cooldown = 0;
    this.wake();
  }
  hostFrames(now) {
    const frames = {};
    let remaining = hostBudget;
    const entries = Array.from(this.links);
    const n = entries.length;
    const start = (this.nextPeer || 0) % (n || 1);
    this.nextPeer = 0;
    let deferred = false;
    for (let i = 0; i < n; ++i) {
      const index = (start + i) % n;
      const [id, link] = entries[index];
      const frame = link.frame(now);
      // Poses are bounded ASCII integers. Measure the large snapshots, use
      // an inexpensive upper bound for routine motion and small controls.
      const [ack, first, messages, rows] = frame;
      let size = 40 + rows.length * 298;
      for (let k = 0; k < messages.length; k++) size += link.sizes[k];
      if (size > remaining) size = utf8.encode(JSON.stringify(frame)).byteLength;
      if (size > remaining) {
        // Keep the seat and ACK; postpone this recipient's controls and
        // poses together, never deliver a car ahead of the owning roster.
        // The next poll starts with the first deferred recipient.
        frames[id] = [ack, first, [], []];
        if (!deferred) this.nextPeer = index;
        deferred = true;
      } else {
        frames[id] = frame;
        remaining -= size;
      }
    }
    return frames;
  }
  moving(now) {
    const resume = now >= this.until;
    this.until = now + 880;
    if (resume) this.wake();
  }
  motionInterval() {
    // At most the original 12 movement requests/s. Pace a very slow
    // connection instead of filling the browser's connection pool.
    const base = this.arena && this.links.size > 5 ? 119 : 82;
    return Math.max(base, Math.min(230, Math.round(this.roundTrip / 4.7)));
  }
  windowSize(now) {
    // A reply may take several motion intervals. Only moving drivers
    // pipeline poses. Keep room for voice setup, a leave or a rejoin.
    if (now >= this.until || now < this.cooldown) return 2;
    return Math.max(2, Math.min(5, Math.ceil((1.09 * this.roundTrip) / this.motionInterval())));
  }
  async poll() {
    const start = performance.now();
    if (this.closed || this.inflight >= this.windowSize(start)) return;
    const sequence = ++this.requestNo;
    this.inflight++;
    this.lastStart = start;
    // Keep clocks and lobby heartbeats independent from the motion window.
    this.schedule(start < this.until ? this.motionInterval() : 1750);
    const frames = this.host ? this.hostFrames(start) : this.link.frame(start);
    const { status, data, advertised, retry = 0 } = await this.post(this.host ? 'host' : 'guest', frames);
    this.inflight--;
    if (this.closed) return;
    if (sequence <= this.applied) {
      if (status === 200) {
        if (this.host && Array.isArray(data?.peers)) {
          for (const [id, frame] of data.peers) this.links.get(id)?.take(frame, true);
        } else if (!this.host) this.link?.take(data?.frame, true);
      }
      // A newer reply may have closed the motion window while other
      // requests were still pending. Make sure a heartbeat remains scheduled.
      if (!this.due) this.schedule(performance.now() < this.until ? this.motionInterval() : 325);
      return;
    }
    this.lastStatus = status;
    if (status !== 200 || !data || (this.host ? !Array.isArray(data.peers) :
      data.frame !== null && !Array.isArray(data.frame))) {
      if (status === 410 || status === 400 || performance.now() - this.last > 17500) {
        this.running = false;
        clearTimeout(this.timer);
        this.lost(status === 410 ? 'closed' : 'network');
        return;
      }
      // A failed route must not grow the window or retry at driving pace.
      this.roundTrip = 0;
      // Respect the strongest pending rate limit even if an older
      // in-flight poll subsequently times out. Desynchronise the room.
      const wait = status === 429 ? Math.max(1500, retry) : 650;
      this.cooldown = Math.max(this.cooldown, performance.now() + Math.min(wait, 18000) + Math.random() * 200);
      clearTimeout(this.timer);
      this.due = 0;
      this.schedule(650);
      return;
    }
    this.applied = sequence;
    this.last = performance.now();
    const rtt = Math.min(1250, this.last - start);
    this.roundTrip = this.roundTrip ? 0.78 * this.roundTrip + 0.22 * rtt : rtt;
    if (this.host) {
      this.onListed?.(advertised);
      const present = new Map(data.peers || []);
      for (const [id, link] of this.links)
        if (!present.has(id)) {
          this.links.delete(id);
          link.close();
        }
      for (const [id, frame] of present) {
        if (!viaRadio(id)) continue;
        let link = this.links.get(id);
        if (!link) {
          link = new RadioLink(this, id);
          this.links.set(id, link);
          this.accept(link);
        }
        link.take(frame);
      }
    } else {
      this.link.take(data.frame);
      if (!this.closed && Array.isArray(data.nearby)) this.nearby?.(data.nearby, this.last);
    }
    const links = this.host ? Array.from(this.links.values()) : [this.link];
    const delay =
      links.length === 0
        ? this.last - this.started < 9800 ? 530 : 1450
        : links.some((l) => l.pending.length) || this.last < this.until
          ? this.motionInterval()
          : this.host || this.link.received
            ? 325
            : 180;
    this.schedule(Math.max(12, delay - (performance.now() - this.lastStart)));
  }
  release() {
    this.post(this.host ? 'close' : 'leave', undefined, true).catch(() => {});
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    this.cancelOpen?.();
    this.cancelWait?.();
    this.running = false;
    clearTimeout(this.timer);
    if (this.session) this.release();
    this.link?.close();
    for (const link of this.links.values()) link.close();
    this.links.clear();
  }
}
