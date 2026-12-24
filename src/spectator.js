import { iconButton as button } from './icons.js';
import './spectator.css';

// The viewer never constructs a Run. Only remote motion can drive this screen.
export class Spectator {
  constructor(net, world, ui, track, start) {
    this.net = net;
    this.world = world;
    this.start = start;
    this.mode = 0;
    this.root = document.createElement('section');
    this.root.className = 'spectator';
    this.root.innerHTML = `<div class="viewHeader">
      <div><b>ЗРИТЕЛЬ</b><span></span></div>
      ${button('camera', 'watch-camera', 'Сменить камеру')}
      ${button('home', 'watch-exit', 'Выйти из просмотра')}
    </div>
    <div class="viewSelect">
      ${button('prev', 'watch-prev', 'Предыдущий пилот')}
      <div><strong aria-live="polite">Ждём пилотов</strong><small>Подключаемся к заезду…</small></div>
      ${button('next', 'watch-next', 'Следующий пилот')}
    </div>`;
    this.root.querySelector('span').textContent = track.name;
    this.name = this.root.querySelector('strong');
    this.data = this.root.querySelector('small');
    this.buttons = this.root.querySelectorAll('.viewSelect button');
    this.poses = [];
    ui.append(this.root);
    this.keys = (e) => {
      if (e.repeat || ui.inert || !this.root.isConnected) return;
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
        this.step(e.code === 'ArrowLeft' ? -1 : 1);
      }
    };
    document.addEventListener('keydown', this.keys);
  }
  destroy() {
    document.removeEventListener('keydown', this.keys);
    this.root.remove();
  }
  step(delta) {
    const n = this.poses.length;
    if (n < 2) return;
    const index = this.poses.findIndex(p => p.id === this.id);
    this.follow(this.poses[(Math.max(index, 0) + delta + n) % n]);
  }
  follow(pose) {
    const driver = [...this.net.drivers.values()].find(d => d.id === pose.id);
    const row = this.net.roster.find(r => r.slot === driver?.slot);
    if (!row) return;
    this.driver = driver;
    this.id = pose.id;
    this.name.textContent = driver.name;
    this.world.setCar(row.cfg);
    this.world.first = true;
    this.world.traces.clear();
    this.world.spray.reset();
    this.updated = -Infinity;
  }
  render(dt, now) {
    this.poses = this.net.opponents(now);
    for (const btn of this.buttons) btn.disabled = this.poses.length < 2;
    let focus = this.poses.find(p => p.id === this.id);
    if (!focus && this.poses.length && (!this.id || this.driver.done ||
        this.net.finished.has(this.driver.slot) || now - this.lastSeen > 1100)) {
      focus = this.poses[0];
      this.follow(focus);
    }
    if (!focus || this.id !== focus.id) {
      if (this.id) this.data.textContent = 'Ждём данные заезда…';
      return;
    }
    this.lastSeen = now;
    // Supply only local visual defaults. The selected pilot is drawn by the
    // detailed car renderer, never twice or at the player's garage position.
    this.world.render(dt, {impact:0, nudge:0, shift:0, ...focus}, this.poses.filter(p=>p!==focus), this.mode);
    if (now - this.updated < 125) return;
    this.updated = now;
    const countdown = Math.ceil((this.start - now) / 1000);
    this.data.textContent = countdown > 0 ? 'Старт через ' + countdown + ' с' :
      Math.round(focus.speed * 3.6) + ' км/ч  ·  ' + Math.round(Math.abs(focus.beta) * 180 / Math.PI) +
      '°  ·  ' + Math.round(this.driver.score).toLocaleString('ru-RU') + ' очк.';
  }
}
