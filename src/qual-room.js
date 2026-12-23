import { CODE, roomCode } from './netcode.js';
import { avatarId } from './avatars.js';
import { nickname } from './profile.js';
import { radioEndpoint, RadioRoom } from './radio.js';
import {
  newGrid,
  admit,
  leaveGrid,
  ready,
  launch,
  record,
  rematch,
  readGrid,
  inRun,
  finished,
  draw,
  due,
  roundName,
} from './qualifying.js';

const CUP = 'baltym-q1';
export const TIME = 90000;
const GRACE = 10000;
const SEND = (link, packet) => link.send({ ...packet, cup: CUP });

// Each driver has a clear piece of ice. Only start stamps, readiness and
// judging sheets use the reliable game channel. There is no pose stream.
export class QualRoom {
  constructor({ name, avatar, code, reopen, id, light, update, start, timeout, lost }) {
    this.host = !code;
    this.code = code || reopen || roomCode();
    this.name = nickname(name);
    this.avatar = avatarId(avatar);
    this.slot = this.host ? 0 : -1;
    this.grid = this.host ? newGrid(id, light, this.name, this.avatar) : null;
    this.update = update;
    this.start = start;
    this.timeout = timeout;
    this.lost = lost;
    this.links = new Map();
    this.online = false;
    this.closed = false;
    this.end = 0;
  }
  get me() {
    return this.grid?.drivers.find((p) => p.slot === this.slot);
  }
  async open(url = radioEndpoint()) {
    if (!url || !CODE.test(this.code) || globalThis.navigator?.onLine === false) return this.fail('network');
    const radio = (this.radio = new RadioRoom({
      url,
      code: this.code,
      host: this.host,
      arena: false,
      accept: (link) => this.accept(link),
      lost: (reason) => this.fail(reason),
    }));
    const error = await radio.begin({ op: 'hi', cup: CUP, name: this.name, avatar: this.avatar, bracket: 1 });
    if (this.closed) return;
    if (error) return this.fail(error);
    if (!this.host) {
      this.timer = setTimeout(() => this.fail('timeout'), 15700);
      radio.link.on('data', (msg) => this.receive(msg));
      radio.link.on('close', () => this.fail('closed'));
    } else this.online = true;
    radio.start();
    if (this.host) this.update();
  }
  accept(link) {
    if (this.closed) return;
    let slot;
    link.on('close', () => {
      if (this.closed || !slot) return;
      this.links.delete(slot);
      if (leaveGrid(this.grid, slot)) this.sync();
    });
    link.on('data', (msg) => {
      if (this.closed || slot === -1) return;
      const t = this.grid;
      if (slot === undefined) {
        if (msg.op !== 'hi') return;
        const invited = msg.cup === CUP;
        if (invited) slot = admit(t, msg.name, msg.avatar);
        if (!slot) {
          slot = -1;
          SEND(link, { op: 'refuse', reason: !invited ? 'format' : t.attempt ? 'running' : 'full' });
          return;
        }
        link.bracket = msg.bracket === 1;
        this.links.set(slot, link);
        this.sync('seat', slot);
        return;
      }
      if (msg.op !== 'ready' || msg.cup !== CUP) return;
      if (msg.report !== undefined) {
        if (record(t, slot, msg.series, msg.attempt, msg.report)) this.sync();
      } else if (ready(t, slot, msg.series, msg.attempt, msg.on)) this.sync();
    });
  }
  receive(msg) {
    if (this.closed) return;
    if (msg.op === 'refuse') return this.fail(msg.reason);
    if (!['seat', 'run', 'standings'].includes(msg.op)) return;
    if (msg.cup !== CUP) return this.fail('format');
    if (!this.online && msg.op !== 'seat') return;
    if (this.online && (msg.op === 'seat' || this.slot !== msg.slot)) return;
    if (!Number.isInteger(msg.slot) || msg.slot < 1) return;
    const t = readGrid(msg.grid, msg.slot);
    if (!t) return;
    const old = this.grid;
    if (old?.series === t.series) {
      // Draw once, only after the two-pass board. A same-series update
      // must not replace any immutable marks or rearrange the draw.
      if (old.seeds && (old.drawId !== t.drawId || JSON.stringify(old.seeds) !== JSON.stringify(t.seeds))) return;
      if (!old.seeds && t.seeds && (msg.op !== 'standings' || !finished(old))) return;
      if (old.attempt && (old.drivers.length !== t.drivers.length ||
        old.drivers.some(p=>{
          const next=t.drivers.find(row=>row.slot===p.slot);
          return !next || p.scores.some((v,i)=>v!==null && JSON.stringify(next.scores[i])!==JSON.stringify(v));
        }))) return;
    }
    if (msg.op === 'seat') {
      if (t.attempt || this.online) return;
      this.slot = msg.slot;
      clearTimeout(this.timer);
      this.online = true;
    } else if (msg.op === 'run') {
      if (
        !old ||
        old.series !== t.series ||
        old.attempt + 1 !== t.attempt ||
        t.id !== old.id ||
        t.light !== old.light ||
        (due(old,this.me) && !this.me.ready) ||
        !inRun(t)
      )
        return;
    } else if (
      old.series !== t.series
        ? !finished(old) || t.series !== old.series + 1 || t.attempt
        : old.attempt !== t.attempt || old.id !== t.id || old.light !== t.light
    )
      return;
    this.grid = t;
    if (msg.op === 'run') {
      if (this.me.scores[t.attempt - 1] !== null) {
        this.pending=undefined;
        this.update();
        return;
      }
      const now = performance.now();
      const wait = this.radio.clock.remaining(msg.stamp, now);
      this.drive(now + (wait === undefined ? 3000 : Math.max(1000, wait)));
    } else {
      if (this.me.ready === this.pending || t.series !== old?.series) this.pending = undefined;
      if (this.end && this.me.scores[t.attempt - 1] === 0) this.timedOut();
      this.update();
    }
  }
  sync(op = 'standings', seat, stamp) {
    if (this.closed) return;
    const grid = this.grid;
    if (!inRun(grid)) clearTimeout(this.limit);
    for (const [slot, link] of this.links)
      SEND(link, { op: op === 'seat' && slot !== seat ? 'standings' : op, grid, slot, stamp });
    if (op !== 'run') this.update();
  }
  toggle() {
    if (!this.online || this.host || this.pending !== undefined || inRun(this.grid) || finished(this.grid) || !due(this.grid,this.me))
      return;
    this.pending = !this.me.ready;
    SEND(this.radio.link, {
      op: 'ready',
      series: this.grid.series,
      attempt: this.grid.attempt + 1,
      on: this.pending,
    });
    this.update();
  }
  get supportsDraw() {
    return this.host && [...this.links.values()].every(link=>link.bracket);
  }
  tournament() {
    if (!this.online || !this.supportsDraw || !draw(this.grid)) return;
    this.sync();
  }
  go() {
    if (!this.online || !this.host || !launch(this.grid)) return;
    const when = performance.now() + 3650;
    this.sync('run', undefined, this.radio.clock.stamp(when));
    // Never let an unresponsive tab hold everyone at the finish line.
    this.limit = setTimeout(() => this.expire(), TIME + GRACE + 3650);
    if (this.me.scores[this.grid.attempt - 1] === null) this.drive(when);
    else this.update(); // A spectator host still schedules the final and enforces the timer.
  }
  drive(when) {
    this.pending = undefined;
    this.end = when + TIME;
    this.timer = setTimeout(() => this.timedOut(), Math.max(0, this.end - performance.now()));
    const { series, attempt, id, light } = this.grid;
    const cup = { type: 'live', series, attempt, until: this.end };
    if (this.grid.seeds) cup.roundName = roundName(this.grid,attempt);
    this.start(id, light, when, cup);
  }
  timedOut() {
    if (!this.end) return;
    this.end = 0;
    clearTimeout(this.timer);
    this.timeout();
  }
  expire() {
    if (this.closed || !this.host) return;
    this.timedOut();
    const t = this.grid;
    if (!inRun(t)) return;
    for (const p of t.drivers) record(t, p.slot, t.series, t.attempt, 0);
    this.sync();
  }
  finish(cup, report) {
    const t = this.grid;
    if (
      !this.online ||
      cup.series !== t.series ||
      cup.attempt !== t.attempt ||
      this.me.scores[t.attempt - 1] !== null
    )
      return;
    clearTimeout(this.timer);
    this.end = 0;
    if (this.host) {
      if (record(t, 0, cup.series, cup.attempt, report)) this.sync();
    } else {
      SEND(this.radio.link, { op: 'ready', series: cup.series, attempt: cup.attempt, report });
    }
  }
  again(id) {
    if (this.online && this.host && rematch(this.grid, id)) this.sync();
  }
  fail(reason) {
    if (this.closed) return;
    this.close();
    this.lost(reason);
  }
  close(drain = false) {
    if (this.closed) return;
    this.online = false;
    this.closed = true;
    clearTimeout(this.timer);
    clearTimeout(this.limit);
    const radio = this.radio;
    if (!radio) return;
    // The host can press Back immediately after crossing the line. Give
    // the final standings a bounded window to reach the other phones.
    const awaiting = () =>
      this.host
        ? [...radio.links.values()].some((l) => l.open && l.pending.length)
        : radio.link?.open && radio.link.pending.some((m) => m.report !== undefined);
    if (drain && this.grid && (!this.host || finished(this.grid)) && awaiting()) {
      const until = performance.now() + 4600;
      const flush = () => {
        if (performance.now() < until && awaiting()) {
          setTimeout(flush, 250);
        } else radio.close();
      };
      flush();
    } else radio.close();
    this.links.clear();
  }
}
