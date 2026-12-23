// The race has a separate server odometer. Never upload the profile's lifetime
// total, track position (can jump on recovery) or distance travelled by rivals.
const GOAL = 10_000_000;
const PERIOD = 20_000;

export class Mileage {
  constructor(cloud, redraw, toast, now = () => performance.now()) {
    Object.assign(this, { cloud, redraw, toast, now });
    this.queue = Promise.resolve();
  }
  user() {
    return this.cloud.active() && !this.cloud.joining ? this.cloud.account.token : null;
  }
  view() {
    const user = this.user();
    return { linked: !!user, data: this.owner === user ? this.data : null, error: this.owner === user && this.error };
  }
  read(user, result) {
    if (user !== this.user()) return;
    if (!result?.ok || result.goal !== GOAL || result.prize !== 1000 ||
      ![result.metres, result.leader].every(n => Number.isSafeInteger(n) && n >= 0 && n <= GOAL))
      throw new Error('mileage');
    this.owner = user;
    const { metres, leader, won, done } = result;
    this.data = { metres, leader, won, done };
    this.error = '';
    this.checked = this.now();
    this.redraw();
  }
  async refresh(force = false) {
    const user = this.user();
    if (this.checking === user || (this.owner === user && !force && this.now() - this.checked < 60_000)) return;
    this.checking = user;
    const generation = this.generation;
    try {
      const result = await (user ? this.cloud.accountCall('mileage') : this.cloud.request('mileage'));
      if (this.generation === generation) this.read(user, result);
    } catch {
      if (user === this.user() && this.generation === generation) {
        if (this.owner !== user) this.data = null;
        this.owner = user;
        this.error = 'Нет связи с зачётом. Проверь подключение.';
        this.checked = this.now();
        this.redraw();
      }
    } finally {
      if (this.checking === user) this.checking = undefined;
    }
  }
  begin(run) {
    if (this.live?.run === run) return;
    this.stop();
    const user = this.user();
    if (!user || !run || run.done || run.demo || run.practice66 || run.cup?.type === 'train' ||
        !['solo','pair','online','cup'].includes(run.mode) || this.view().data?.done) return;
    this.generation = (this.generation || 0) + 1;
    this.live = { user, run, next: Infinity };
    this.send(this.live);
  }
  step(now) {
    const s = this.live;
    if (!s || s.next === Infinity) return;
    if (now >= s.next || s.run.metres >= s.finish) {
      // If the device slept past the ticket timeout, obtain a fresh baseline.
      if (now - s.last > 115_000) s.ticket = null;
      this.send(s);
    }
  }
  stop() {
    const s = this.live;
    this.live = null;
    if (s?.ticket && Math.floor(s.run.metres - s.base) > s.sent) this.send(s, true);
  }
  send(s, final = false) {
    const { user, ticket, run } = s;
    const metres = ticket ? Math.max(0, Math.floor(run.metres - s.base)) : 0;
    s.next = Infinity;
    s.finish = Infinity;
    // Finish the old run before a restart can invalidate its ticket. Re-send
    // cumulative metres on transient failures, never an additive delta.
    this.queue = this.queue.then(async () => {
      if (user !== this.user() || (!final && this.live !== s) || s.closed || (this.data?.done && this.owner === user)) return;
      try {
        const res = ticket
          ? await this.cloud.accountCall('mileageMark', { ticket, metres }, final)
          : await this.cloud.accountCall('mileageStart');
        if (user !== this.user()) return;
        this.generation++;
        this.read(user, res);
        if (res.done) {
          if (res.won && res.wallet) this.toast('Ты первым проехал 10 000 км! +1 000 Шипов');
          return;
        }
        if (!ticket) {
          if (!res.ticket) throw new Error('ticket');
          s.ticket = res.ticket;
          s.base = run.metres;
        }
        s.sent = metres;
        s.last = this.now();
        s.finish = s.base + metres + (GOAL - res.metres);
      } catch (e) {
        if (user !== this.user()) return;
        if (e.status === 409 || e.status === 401) {
          s.closed = true;
          this.toast('Пробег на паузе. Проверь вход и начни новый заезд.');
          return;
        }
        if (!ticket || final) this.toast('Нет связи с зачётом. Пробег пока не записан.');
      }
      s.next = this.now() + PERIOD;
    });
  }
}
