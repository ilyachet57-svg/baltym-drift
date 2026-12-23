import { sheet } from './qualifying.js';
import { CUP_TRACKS } from './cup-course.js';
import { cupHash, cupLink, CupRecords, CupSeries } from './cup-series.js';
import { briefing, regulations, cupResult, shareFallback, tournament } from './cup-ui.js';

export class CupDesk {
  constructor(open, start, toast, stats) {
    this.stats = stats;
    this.open = open;
    this.start = start;
    this.toast = toast;
    this.records = stats?.records || new CupRecords();
    this.id = 0;
    this.zone = 0;
  }
  show(link) {
    if (link) {
      this.zone = 0;
      this.id = link.id;
      this.invite = link;
    }
    const t = CUP_TRACKS[this.id];
    this.target = this.invite?.id === this.id ? this.invite.target : null;
    const hash = this.target
      ? cupHash(
          t.id,
          this.target.map((score) => ({ score }))
        )
      : '#cup=' + t.id;
    if (hash !== location.hash) history.replaceState(null, '', location.pathname + location.search + hash);
    this.open('cup', briefing(t, this.zone, this.records.rows[t.id], this.target));
  }
  handle(action, n, run) {
    if (action === 'cup') this.show(cupLink(location.hash) || { id: this.id });
    else if (action === 'cup-track' && CUP_TRACKS[n]) {
      this.id = n;
      this.zone = 0;
      this.show();
    } else if (action === 'cup-mark' && CUP_TRACKS[this.id].cup.zones[n]) {
      this.zone = n;
      this.show();
    } else if (action === 'cup-back') this.show();
    else if (action === 'cup-rules') this.open('cupRules', regulations());
    else if (action === 'cup-grid' && this.series?.parallel) this.open('cupGrid', tournament(this.series));
    else if (action === 'cup-result' && run?.cup) this.result(run);
    else if (action === 'cup-link' && this.series?.attempts.length === 2) this.share();
    else if (action === 'cup-buttons') this.start(this.id, { type: 'demo', buttons: true });
    else if (action === 'cup-demo' || action === 'cup-train')
      this.start(this.id, { type: action === 'cup-demo' ? 'demo' : 'train' });
    else if (action === 'cup-qual') {
      this.series = new CupSeries(this.id, this.target);
      this.round = this.stats?.newCup(this.id, 'cup');
      this.daily?.begin(this.id);
      this.start(this.id, this.series.next);
    } else if (action === 'cup-next' && this.series?.next && run?.done) this.start(this.id, this.series.next);
    else return false;
    return true;
  }
  result(run) {
    if (run.cup.type === 'qual' || run.cup.type === 'battle') {
      const result = this.series.finish(run, this.records);
      if (result && (run.cup.type === 'qual' || this.series.place)) {
        const passes=this.series.attempts.map(sheet);
        if (run.cup.type==='qual') this.daily?.mark(run.cup.attempt,passes[run.cup.attempt-1]);
        else this.daily?.mark(3,null,this.series.place);
        result.earned = this.stats?.cupResult(this.round, passes, this.series.place);
      }
    }
    this.open('result', cupResult(run, this.series));
  }
  async share() {
    const series = this.series;
    const hash = cupHash(series.id, series.attempts);
    if (!hash) return;
    const url = location.origin + location.pathname + hash;
    try {
      await navigator.clipboard.writeText(url);
      this.toast('Ссылка на квалу скопирована');
    } catch {
      if (this.series !== series || !document.querySelector('.cupResult')) return;
      this.open('cupShare', shareFallback());
      const box = document.getElementById('cupShare');
      box.value = url;
      box.select();
    }
  }
}
