import { icon, iconButton as btn } from './icons.js';
import { smoothPedal } from './pad-layout.js';
import { PLAZA_SIZE, areaName } from './plaza.js';
import { heatName, callout, turnName } from './cup-guide.js';
import { MiniMap } from './map.js';
import { bodyGap } from './tandem.js';
import { clipCall } from './clip-guide.js';
import { formatTime, number, clamp, damp } from './math.js';

const decimal = (n) => n.toFixed(1).replace('.', ',');
const boost = (n) => '×' + decimal(n);
const spacing = (m) =>
  !Number.isFinite(m) ? '— м' : (m < 10 ? decimal(m) : Math.min(999, Math.round(m))) + ' м';
const cues = {
  ready: ['Зажми газ и вправо', 'Старт с хода · 45 км/ч'],
  build: ['Держи газ и вправо', 'Набери угол 26°'],
  release: ['Отпусти руль', 'Газ держи'],
  swing: ['Только газ', 'Дай машине переложиться'],
  caught: ['Получилось!', 'Выход влево'],
};
const gasCues = {
  ready: ['Газ и вправо', 'Старт со второй · 45 км/ч'],
  build: ['Газ и вправо', 'Готовься поймать занос'],
  release: ['Коротко влево', 'Оставь 60% газа'],
  swing: ['Держи 15–45°', 'Меняй угол газом · 0,8 с'],
  caught: ['Угол удержан!', 'Средний газ'],
};
const setText = (el, str) => {
  const value = String(str);
  const node = el.firstChild;
  // Keep the text node of a rapidly changing instrument. Replacing it
  // for every tick leaves hundreds of detached nodes between collections.
  if (node?.nodeType === 3 && !node.nextSibling && value) {
    if (node.data !== value) node.data = value;
  } else if (el.textContent !== value) el.textContent = value;
};
export class Hud {
  constructor(root, onView) {
    this.root = root;
    this.onView = onView;
  }
  start(run, assist, settings = {}) {
    const t = run.track,
      online = run.mode === 'online',
      meet = t.arena && online;
    this.root.classList.toggle('isCup', !!run.cup);
    this.lastCup = -1;
    this.clipInk = '';
    this.previousInput = null;
    this.root.classList.toggle('isMeet', !!t.arena);
    this.root.classList.toggle('venueLive', !!meet);
    this.lampStep = this.lastRange = 0;
    this.root.hidden = false;
    this.view = -1;
    this.sweeping = false;
    this.root.innerHTML = `
      <div class="raceColumn">
        <div class="readout">
          <div class="raceInfo">
            <div class="trackTop"><b>${run.cup ? heatName(run.cup) : meet ? icon('chat') + ' Чат' : run.convoy ? 'Колонна' : t.name}</b><span id="driveFps" hidden></span><span id="progress">0%</span></div>
            ${meet ? '<button class="meetHit" data-action="meet-chat" aria-expanded="false" aria-label="Общий чат · T" title="Открыть чат · T"><i id="meetAlert" hidden></i></button>' : ''}
            <div class="lapBar"><i id="lapFill"></i></div>
            <div class="lapInfo">${icon('timer')} <span id="timer">0:00.00</span><span id="gate"></span></div>
          </div>
          <div class="points">
            <div class="scoreLine"><span id="total">0</span><small>${run.cup ? '/ 100' : 'очк.'}</small><b id="combo">×1,0</b></div>
            ${
              online || run.mode === 'pair'
                ? `<div id="proximity" aria-label="Зазор, серия рядом и парный множитель">
              ${icon('users')}<span id="gap">— м</span><span id="close">0,0 с</span><b id="pairBonus">×1,0</b>
              <i id="closeFill"></i></div>`
                : ''
            }
            ${run.battleText ? '<small id="battleStatus"></small>' : ''}
          </div>
        </div>
        <div class="mapBox"><canvas id="map" width="240" height="194"></canvas>${meet ? '<button class="openRadar" data-action="meet-list" aria-label="Карта и участники"></button>' : ''}</div>
        <div class="meter">
          <div class="digits"><span id="kmh">0</span><div><b id="gear">1</b><small>КМ/Ч</small></div></div>
          <div class="tach"><i id="rpm"></i></div>
          <div class="angle">${icon('steer')}<span>Угол</span><b id="angle">0°</b></div>
        </div>
      </div>
      <div class="hudTools">${btn('wiper', 'wiper', 'Взмах дворников · B')}${btn('record', 'record', 'Записать заезд')}${online ? btn('micOff', 'mic', 'Включить микрофон') : ''}${btn('camera', 'camera', 'Сменить камеру')}${run.cup && !run.demo && run.cup.type !== 'train' ? '' : btn('reset', 'recover', run.convoy ? 'Собрать колонну на стоянке' : t.arena ? 'На стоянку' : 'Вернуть машину')}${btn(online ? 'home' : 'pause', online ? 'exit' : 'pause', online ? 'Выйти из заезда' : 'Пауза')}</div>
      ${t.arena ? `<button class="parkLook" id="parkLook" data-action="meet-look" aria-label="Обзор стоянки · O">${icon('orbit')}<span id="lookText">Обзор</span></button>` : ''}
      ${meet ? '<div id="goLights" role="img" aria-label="Сигнал старта" hidden><i></i><i></i><i></i><i></i></div>' : ''}
      ${
        run.demo
          ? `<div class="demoBar"><div id="demoInput" aria-label="Действия пилота"><b>←</b><b>→</b><b>Тормоз</b><b>Газ</b></div>
        <div><button data-action="${run.cup.buttons ? 'cup-demo' : 'cup-buttons'}" class="demoToggle" aria-label="Другой показ с начала">${run.cup.buttons ? 'Линия' : 'Кнопки'}</button>
        <button data-action="cup-speed" class="demoToggle" aria-label="Замедлить показ вдвое" aria-pressed="false" id="demoSpeed">×1</button>
        <button data-action="cup-train">${icon('steer')} За руль</button></div></div>`
          : ''
      }

      <div id="raceHint">
        <span id="prompt"></span>
        <div class="keyGuide"><b>W A S D</b> управление <b>Пробел</b> ручник ${settings.manual ? '<b>Q / E</b> передачи' : '<b>C</b> камера'}${settings.clutch ? ' <b>X</b> сцепление' : ''}</div>
        <span class="padGuide">RT / R2 — газ · LT / L2 — тормоз · А / × — ручник</span>
        <span class="touchGuide">${t.arena ? 'Проведи пальцем для обзора · газ для выезда' : smoothPedal(settings) ? 'Газ выше — больше тяги · середина — 50%' : 'Удерживай газ, чтобы начать'}</span>
      </div>
      <div id="rank"></div><div id="myCar" hidden aria-hidden="true"></div>
      <div id="countdown" hidden></div>`;
    this.nodes = Object.fromEntries([...this.root.querySelectorAll('[id]')].map((el) => [el.id, el]));
    this.map = new MiniMap(this.nodes.map, t);
    this.root.classList.toggle('practice', run.mode === 'practice');
    this.root.classList.toggle('isSchool', !!run.school);
    this.gap = Infinity;
    this.lastProximity = this.lastRank = -1;
    this.lastForward = 0;
    this.scorePanel = this.root.querySelector('.points');
    this.lastDraw = -1;
    this.ranking = '';
    this.steeringWheel = this.root.querySelector('.angle .icon');
    if (run.mode === 'practice') {
      this.root.querySelector('.trackTop b').textContent = run.school?.short || 'Тренировка';
      if (run.school) {
        this.root.querySelector('.readout').append(this.nodes.raceHint);
        this.scorePanel.hidden = true;
        this.nodes.gate.textContent = run.index + 1 + ' / 6';
        this.nextCue = -1;
        this.cueSince = -1;
      }
      this.root.querySelector('.mapBox').hidden = true;
      this.nodes.raceHint.innerHTML = '<b id="lessonCue"></b><span id="lessonHint"></span>';
      this.cue = this.root.querySelector('#lessonCue');
      this.cueText = this.root.querySelector('#lessonHint');
      return;
    }
    // Match the driver's input only while the turn is held. On the exit
    // and in manual modes the driver needs a different steering angle.
    if (run.practice66 && assist === 2 && run.car.turn > 0.9) {
      const hint = this.nodes.raceHint;
      hint.querySelector('.touchGuide').textContent = 'Держи газ и поворот вправо';
      hint.querySelector('.keyGuide').innerHTML = '<b>W + D</b> Удерживай газ и поворот вправо';
      hint.querySelector('.padGuide').textContent = 'RT / R2 и стик вправо по дуге';
    }
    if (run.cup) {
      this.nodes.prompt.textContent = run.lead
        ? 'Постановка ' + turnName(run.plan.first) + ' у последнего конуса'
        : 'Погоня · держись у двери лидера';
      return;
    }
    this.nodes.prompt.textContent = run.practice66
      ? 'Тренировка №66 · без наград'
      : run.convoy
        ? 'Ты ведёшь · на 50 км/ч задай угол'
        : run.track.arena
          ? ''
          : run.mode === 'pair'
            ? run.lead
              ? 'Задавай темп · до ×8 в паре'
              : run.bot?.leadPace && !run.bot.lift
                ? run.bot.name + ' не ждёт · держи темп'
                : 'Догоняй · 4 с рядом для ×8'
            : run.mode === 'online'
              ? 'Заезд с друзьями'
              : '';
  }
  hide() {
    this.root.hidden = true;
  }
  update(run, others, world, clock = 0, rank = [], fps = 0) {
    const el = this.nodes,
      c = run.car;
    if (this.view !== world.lastMode) {
      this.view = world.lastMode;
      this.root.classList.toggle('inCabin', this.view === 3);
      this.onView?.();
    }
    const sweeping = this.view === 3 && world.driver.windscreen.motor.phase >= 0;
    if (this.sweeping !== sweeping) {
      this.sweeping = sweeping;
      this.root.querySelector('[data-action=wiper]').classList.toggle('sweeping', sweeping);
    }
    const pct = Math.floor(100 * run.fraction);
    if (el.driveFps.hidden === !!fps) el.driveFps.hidden = !fps;
    if (fps && (!(this.nextFps > run.time) || this.nextFps - run.time > 0.55)) {
      setText(el.driveFps, fps + ' FPS');
      this.nextFps = run.time + 0.5;
    }
    if (!run.cup) setText(el.timer, formatTime(run.track.sprint ? run.time : run.time - run.lapStart));
    if (!run.wrong) this.lastForward = run.time;
    const wrong = run.time - this.lastForward > 0.8;
    if (run.track.arena) {
      const marked = run.focusId && others.find((p) => p.id === run.focusId);
      const label = marked
        ? run.focusName + ' · ' + Math.round(Math.hypot(marked.x - c.x, marked.z - c.z)) + ' м'
        : areaName(c.x, c.z);
      if (!marked || !this.lastRange || run.time - this.lastRange > 0.25) {
        this.lastRange = marked ? run.time : 0;
        setText(el.gate, label);
        el.gate.classList.toggle('following', !!marked);
      }
      setText(
        el.progress,
        run.mode === 'online' ? (run.visitors || 1) + '/' + PLAZA_SIZE : run.convoy ? '5 ботов' : ''
      );
      el.parkLook.hidden = !c.parked;
      setText(el.lookText, run.view === 7 ? 'К машине' : 'Обзор');
      if (el.meetAlert) {
        const lamps = c.signal && c.parked && c.z > 94 && Math.abs(c.x) < 63 ? c.signal : 0;
        if (this.lampStep !== lamps) {
          this.lampStep = lamps;
          el.goLights.dataset.step = lamps;
          el.goLights.hidden = !lamps;
          el.goLights.ariaLabel = lamps === 5 ? 'Старт' : 'До старта ' + (5 - lamps) + ' с';
          for (let i = 0; i < 4; i++) el.goLights.children[i].classList.toggle('on', i < lamps);
        }
        el.meetAlert.hidden = !run.unread;
        setText(el.meetAlert, run.unread || '');
      }
    } else if (run.cup) {
      const remaining = run.cup.until ? Math.ceil((run.cup.until - performance.now()) / 1000) : Infinity;
      const warn = remaining <= 15;
      if (warn) setText(el.progress, Math.max(0, remaining) + ' с');
      if (run.time - this.lastCup >= 0.075 || run.done) {
        this.lastCup = run.time;
        const [cue, detail, ink] = callout(run);
        if (el.timer.textContent !== cue) el.timer.style.color = ink;
        setText(el.timer, cue);
        setText(el.gate, !run.lead ? spacing(run.chaseJudge.gap) : detail);
        if (!warn) setText(el.progress, pct + '%');
        setText(el.total, decimal(run.total));
        setText(
          el.combo,
          run.lead ? 'цель ' + run.plan.angle + '°' : 'у двери ' + decimal(run.chaseJudge.streak) + ' с'
        );
        if (el.demoInput) {
          const drive = run.demonstration;
          if (drive && drive !== this.previousInput) {
            this.previousInput = drive;
            const amounts = [-drive.steer, drive.steer, drive.brake || 0, drive.gas];
            for (let i = 0; i < 4; i++) {
              const key = el.demoInput.children[i];
              const value = clamp(amounts[i]);
              key.classList.toggle('on', value > 0);
              key.style.setProperty('--level', Math.round(100 * value) + '%');
            }
          }
        }
        el.lapFill.style.transform = 'scaleX(' + run.fraction + ')';
      }
    } else if (!run.school) {
      const clip = !wrong && clipCall(run);
      const stage = run.track.sprint
        ? run.done ? 'Финиш' : Math.max(1, Math.ceil(run.track.length - Math.max(0, run.distance))) + ' м'
        : 'Круг ' + (run.completed + 1) + '/' + (run.lapLimit || '∞');
      setText(el.gate, wrong ? '↶ Назад' : clip ? clip.label : stage);
      const ink = clip?.ink || '';
      if (this.clipInk !== ink) {
        el.gate.style.color = ink;
        this.clipInk = ink;
      }
      el.gate.classList.toggle('wrong', wrong);
      setText(el.progress, pct + '%');
      el.lapFill.style.transform = 'scaleX(' + run.fraction + ')';
    }
    if (el.battleStatus) setText(el.battleStatus, run.battleText);
    if (!run.cup) setText(el.total, number(run.total));
    el.total.classList.toggle('large', run.total >= 1000000);
    setText(el.kmh, Math.round(c.speed * 3.6));
    setText(el.gear, c.parked && !c.manual ? 'P' : c.gear === -1 ? 'R' : c.gear === 0 ? 'N' : c.gear);
    el.rpm.style.transform = 'scaleX(' + clamp(c.rpm / 7400) + ')';
    setText(el.angle, (c.u < 0 && !run.catching ? 0 : Math.round(run.angle)) + '°');
    el.angle.classList.toggle('drifting', !!run.drifting);
    this.steeringWheel.style.transform = 'rotate(' + Math.round(c.steer * 110) + 'deg)';
    if (run.school) {
      const critical = run.index === 1 && run.commandTime >= 0 && this.cueSince < run.commandTime;
      if (critical || run.time >= this.nextCue) {
        const [command, help, positive] = run.guide;
        if (critical || this.cue.textContent === command || run.time - this.cueSince >= 0.24) {
          if (command !== this.cue.textContent) this.cueSince = run.started ? run.time : -1;
          setText(this.cue, command);
          setText(this.cueText, help);
          const status = positive ? 'caught' : 'ready';
          if (el.raceHint.dataset.cue !== status) el.raceHint.dataset.cue = status;
        }
        this.nextCue = run.started ? run.time + 0.072 : 0.001;
      }
      setText(el.progress, pct + '%');
      el.lapFill.style.transform = 'scaleX(' + run.fraction + ')';
      return;
    }
    if (run.mode === 'practice') {
      const cue = run.cue,
        n = cue === 'ready' || cue === 'build' ? 1 : cue === 'release' ? 2 : 3;
      const [headline, hint] = (run.gasLesson ? gasCues : cues)[cue];
      setText(this.cue, headline);
      let help = hint;
      if (cue === 'caught')
        help += run.gasLesson
          ? ' · ' + Math.round(run.meanGas * 100) + '%'
          : ' · ' + Math.round(run.exit) + '°';
      setText(this.cueText, help);
      if (el.raceHint.dataset.cue !== cue) el.raceHint.dataset.cue = cue;
      setText(
        el.progress,
        run.gasLesson
          ? decimal(run.success ? run.longest : Math.floor(run.holding * 10) / 10) + ' с'
          : n + ' / 3'
      );
      setText(el.gate, run.modeLabel);
      el.lapFill.style.transform = 'scaleX(' + (run.gasLesson ? clamp(run.longest / 0.8) : n / 3) + ')';
      this.scorePanel.hidden = true;
      return;
    }
    if (!run.cup) setText(el.combo, boost(run.combo));
    if (el.proximity && run.time - this.lastProximity > 0.095) {
      let distance = run.pairGap;
      if (!run.partner) for (const o of others) distance = Math.min(distance, bodyGap(c, o));
      const dt = run.time - this.lastProximity;
      this.lastProximity = run.time;
      this.gap = Math.abs(this.gap - distance) < 1.5 ? damp(this.gap, distance, 17, dt) : distance;
      setText(el.gap, spacing(this.gap));
      setText(el.close, decimal(run.closeTime) + ' с');
      setText(el.pairBonus, boost(run.pairBoost));
      el.closeFill.style.transform = 'scaleX(' + Math.min(1, run.closeTime / 4) + ')';
      el.proximity.classList.toggle('active', run.closeTime > 0);
    }
    el.raceHint.hidden = run.started || clock > 0 || run.view === 7;
    this.scorePanel.hidden = !!(run.track.arena && c.parked);
    el.countdown.hidden = clock <= 0;
    if (clock > 0) setText(el.countdown, Math.ceil(clock));
    if (this.lastDraw < 0 || run.time - this.lastDraw > 1 / 28 || !run.started) {
      this.map.draw(run, others);
      this.lastDraw = run.time;
    }
    // The only world-space marker is a small cue on your own car when
    // the camera pulls back. Hysteresis keeps it steady in close tandems.
    const mark = el.myCar;
    const pos =
      others.length && world.lastMode < 2 && world.behind > (mark.hidden ? 0.48 : 0.16) && world.project(c);
    mark.hidden = !pos;
    if (pos) mark.style.transform = 'translate(' + pos.x + 'px,' + pos.y + 'px) translate(-50%, -65%)';
    if (rank.length > 0 && run.time - this.lastRank > 0.26) {
      this.lastRank = run.time;
      // Keep the wheel and pedals clear on shorter screens. Place numbers
      // still refer to the whole grid, even when only four rows fit.
      if (rank.length > 4 && (innerHeight < 640 || innerWidth < 620)) {
        const leaders = rank.filter(p => !p.me).sort((a,b) => b.score - a.score).slice(0, 3);
        rank = rank.filter(p => p.me || leaders.includes(p));
      }
      const roster = rank.map((p) => p.slot).join();
      if (roster !== this.ranking) {
        this.ranking = roster;
        el.rank.replaceChildren(
          ...rank.map((p) => {
            const line = document.createElement('div');
            line.append(document.createElement('span'), document.createElement('b'));
            line.classList.toggle('mine', !!p.me);
            return line;
          })
        );
      }
      rank.forEach((p, i) => {
        const line = el.rank.children[i];
        setText(line.firstChild, p.place + '. ' + p.name);
        setText(line.lastChild, number(p.score));
      });
    }
  }
}
