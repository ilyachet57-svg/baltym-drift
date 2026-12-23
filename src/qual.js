import { qualCode, qualLink, cleanAddress, pastedQual, whenVisible } from './invites.js';
import { qualifyingMark } from './cup-series.js';
import { sheet, finished, podium } from './qualifying.js';
import { QualRoom } from './qual-room.js';
import * as display from './qual-ui.js';

const reasons = {
  running: 'Квала уже началась. Можно присоединиться в следующей серии.',
  full: 'Все четыре места заняты.',
  format: 'Этот код от другого режима. Нужна ссылка на квалу.',
  closed: 'Организатор закрыл комнату.',
  timeout: 'Комната не отвечает. Проверь код и попробуй снова.',
  'unavailable-id': 'Код занят. Создай комнату ещё раз.',
  'peer-unavailable': 'Комната не найдена. Проверь код или попроси новую ссылку.',
};
const reasonText = (reason) =>
  typeof reason === 'string' && Object.prototype.hasOwnProperty.call(reasons, reason)
    ? reasons[reason]
    : 'Потеряна связь. Проверь интернет и попробуй снова.';

export class QualDesk {
  constructor({ open, toast, start, timeout, profile, desk, back }) {
    Object.assign(this, { open, toast, start, timeout, profile, desk, back });
  }
  setup(code = '', error = '') {
    const id = this.desk.id;
    this.dispose();
    this.active = true;
    this.input = code;
    const url = new URL(location.href);
    if (!code) {
      url.hash = '#qual=' + id;
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    this.open('qual', display.setup(id, this.profile.daylight, code, error));
  }
  follow(code, manual) {
    if (manual || window.top !== window) return this.setup(code);
    if (!document.hidden && !document.prerendering) return this.connect(code);
    this.active = true;
    this.cancel = whenVisible(document, () => this.connect(code));
  }
  join(value) {
    const code = pastedQual(value);
    if (!code) return this.toast('Вставь ссылку на квалу или код из шести знаков');
    document.getElementById('qualCode')?.blur();
    this.connect(code);
  }
  connect(code = '', reopen = '') {
    this.dispose(!!code);
    if (code && qualCode(location) !== code) history.replaceState(null, '', qualLink(location, code));
    this.active = true;
    this.input = code;
    this.open('qual', display.linking(!code));
    const room = (this.room = new QualRoom({
      name: this.profile.name,
      avatar: this.profile.avatar,
      code,
      reopen,
      id: this.desk.id,
      light: this.profile.daylight,
      update: () => this.update(),
      start: (id, light, when, cup) => {
        this.dialog = '';
        this.driving = true;
        this.last = null;
        this.view = -1;
        if (cup.attempt === 1) {
          this.round = this.desk.stats?.newCup(id, 'live');
          this.passes = [];
        }
        this.desk.id = id;
        this.desk.zone = 0;
        this.start(id, light, when, cup);
      },
      timeout: () => this.timeout(),
      lost: (reason) => {
        if (this.room !== room) return;
        // A phone can suspend an empty lobby while its owner is pasting
        // the invitation in a messenger. Reclaim only our own unused code,
        // once, before Q1. Never create a new room for an expired guest.
        if (
          room.host &&
          !reopen &&
          !room.grid.attempt &&
          room.grid.drivers.length === 1 &&
          reason === 'closed' &&
          room.radio?.last &&
          performance.now() - room.radio.last > 14500
        ) {
          const recover = () => this.connect('', room.code);
          if (document.hidden) this.cancel = whenVisible(document, recover);
          else recover();
          return;
        }
        this.issue = reasonText(reason);
        this.dialog = '';
        if (finishedRoom(room)) this.issue = 'Серия завершена. Комната закрыта.';
        if (this.driving) this.toast(this.issue + ' Можно закончить проезд.');
        else if (this.last) this.update();
        else this.setup(code, this.issue);
      },
    }));
    room.open().catch(() => room.fail('network'));
  }
  update() {
    const r = this.room;
    if (!r?.grid || this.driving || this.dialog || (!r.online && !this.last)) return;
    if (!r.grid.attempt) {
      if (this.last) {
        this.last = null;
        this.view = -1;
        this.fallback = false;
      }
      this.desk.id = r.grid.id;
      this.desk.zone = 0;
      this.open('qual', display.lobby(r, this.fallback));
      if (this.fallback) this.fillLink(r);
    } else if (this.last) {
      const t=r.grid;
      const top = podium(t);
      if (top && t.seeds.includes(r.slot) && this.awarded !== t.drawId) {
        this.awarded = t.drawId;
        const place = top[0] === r.slot ? 1 : top[1] === r.slot ? 2 : 3;
        window.dispatchEvent(new CustomEvent('baltym:bracket',{
          detail:{id:t.drawId, place, players:t.seeds.length, won:place===1},
        }));
      }
      this.open('qual', display.board(r, this.last, this.view, this.issue));
    }
  }
  result(run) {
    if (this.last?.run === run) return this.update();
    if (!this.room || !this.driving) return;
    const self = run.result().self;
    const qualification = run.cup.attempt <= 2;
    this.last = { run, self, pb: qualification && this.desk.records.save(run.track.id, qualifyingMark(self)) };
    const report = sheet(self);
    this.room.finish(run.cup, report);
    if (qualification && this.round && this.passes.length === run.cup.attempt - 1) {
      this.passes.push(report);
      this.last.earned = this.desk.stats.cupResult(this.round, this.passes);
    }
    this.driving = false;
    this.update();
  }
  fillLink(r) {
    const input = document.getElementById('qualCopy');
    if (input) input.value = qualLink(location, r.code);
    return input;
  }
  async share(native = false) {
    const room = this.room;
    if (!room?.online) return;
    const url = qualLink(location, room.code);
    if (native && navigator.share) {
      try {
        await navigator.share({ title: 'Балтым Дрифт', text: 'Залетай на квалу · ' + room.code, url });
        return;
      } catch (err) {
        if (err.name === 'AbortError' || this.room !== room) return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (this.room === room) this.toast('Ссылка на квалу скопирована');
    } catch {
      if (this.room !== room || this.driving || room.grid.attempt) return;
      this.fallback = true;
      this.update();
      const input = this.fillLink(room);
      input?.focus();
      input?.select();
      input?.setSelectionRange(0, input.value.length);
    }
  }
  leave() {
    const r = this.room;
    if (r?.online && !finishedRoom(r) && (r.grid.attempt || r.grid.drivers.length > 1)) {
      this.dialog = 'leave';
      this.open('qual', display.confirmExit(r.host));
    } else this.back();
  }
  handle(action, n) {
    const room = this.room;
    if (action === 'qual-open') return this.setup();
    if (!this.active || this.driving) return;
    if (action === 'qual-back' || action === 'escape') {
      if (this.dialog) action = 'qual-stay';
      else return this.leave();
    }
    if (action === 'qual-leave') return this.back();
    if (action === 'qual-cancel') return this.setup(this.input);
    if (action === 'qual-host' && !room) return this.connect();
    if (!room) return;
    if (action === 'qual-copy' || action === 'qual-share') return this.share(action === 'qual-share');
    if (action === 'qual-ready') return room.toggle();
    if (action === 'qual-go') return room.go();
    if (action === 'qual-draw') return room.tournament();
    if (action === 'qual-again' || action === 'qual-rematch') {
      this.dialog = '';
      return room.again(action === 'qual-again' ? room.grid.id : n);
    }
    if (action === 'qual-next' && room.host && finishedRoom(room)) {
      this.dialog = 'rematch';
      return this.open('qual', display.rematchMenu(room.grid.id));
    }
    if (action === 'qual-sheet' || action === 'qual-mine') this.view = action === 'qual-mine' ? -1 : n;
    if (action === 'qual-stay') this.dialog = '';
    this.update();
  }
  dispose(keepLink = false) {
    this.cancel?.();
    this.cancel = null;
    this.room?.close(true);
    this.room = null;
    this.round = null;
    this.active = this.driving = this.fallback = false;
    this.last = null;
    this.issue = this.dialog = '';
    this.view = -1;
    if (!keepLink && (qualCode(location) || /^#qual(?:=|$)/.test(location.hash))) {
      const url = new URL(cleanAddress(location), location.href);
      url.hash = '';
      history.replaceState(null, '', url.pathname + url.search);
    }
  }
}
function finishedRoom(room) {
  return room.grid && finished(room.grid);
}
