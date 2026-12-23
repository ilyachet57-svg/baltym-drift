import {
  autoBlip,
  handLimit,
  leverPull,
  leverGas,
  freePosition,
  padSide,
  pedalAt,
  pedalRects,
  smoothPedal,
} from './pad-layout.js';
import { clamp } from './math.js';
import { icon } from './icons.js';
import { TiltSteering, tiltMessages } from './tilt.js';
import { rim, turnWheel, wheelLock } from './touch-wheel.js';

export const driveControlMarkup = (editor = false) => {
  const id = (name) => (editor ? '' : 'id="' + name + '"');
  const key = (name) => 'data-piece="' + name + '" ' + (editor ? '' : 'data-pad="' + name + '"');
  return `<div class="driverArea">
   <div ${id('steer-pad')} class="pad">
    <button ${key('left')} aria-label="Влево">${icon('prev')}</button>
    <button ${key('right')} aria-label="Вправо">${icon('next')}</button>
    <div ${id('slider')} class="slideSteer" data-piece="slider"><i></i>${icon('steer')}</div>
    <div ${id('wheel')} class="touchWheel" data-piece="wheel" aria-label="Руль" hidden>${rim}</div>
   </div>
   <button type="button" ${id('tiltZero')} data-piece="zero" ${editor ? '' : 'data-action="tilt-center"'} hidden>${icon('steer')}<span>Центр</span></button>
   <div class="pedals">
    <button class="handbrake" ${key('hand')} aria-label="Ручник">${icon('hand')}<b class="handPercent">0%</b><span>РУЧНИК</span></button>
    <button class="pedal stop" ${key('brake')} aria-label="Тормоз и задний ход"><i></i><span>ТОРМОЗ</span></button>
    <button class="pedal gas" ${key('gas')} aria-label="Газ"><i></i><b class="gasPercent">0%</b><span>ГАЗ</span></button>
    <button class="clutch" ${key('clutch')} aria-label="Сцепление"><i></i><span>СЦЕПЛ.</span></button>
    <button class="changeGear" ${key('up')} aria-label="Повысить передачу"><b>+</b></button>
    <button class="changeGear" ${key('down')} aria-label="Понизить передачу"><b>−</b></button>
   </div>
  </div>`;
};

export function positionDeck(el, settings, options = {}) {
  const area = el.querySelector('.driverArea');
  const w = area.clientWidth,
    h = area.clientHeight;
  if (!w || !h) return;
  const side = padSide(innerWidth, innerHeight);
  const wheel = area.querySelector('.pad');
  const slider = options.analog ?? wheel.classList.contains('analog');
  const zero = options.tilt ?? !area.querySelector('[data-piece=zero]').hidden;
  const positions = pedalRects(settings, settings.layouts[side], w, h, side === 'wide', slider, zero);
  const steer = positions.wheel ? [positions.wheel] : slider ? [positions.slider] : [positions.left, positions.right];
  const left = Math.min(...steer.map((r) => r.x)),
    top = Math.min(...steer.map((r) => r.y));
  const right = Math.max(...steer.map((r) => r.x + r.w)),
    bottom = Math.max(...steer.map((r) => r.y + r.h));
  const px = (v) => v.toFixed(2) + 'px';
  function place(node, x, y, w, h) {
    Object.assign(node.style, {
      left: px(x),
      top: px(y),
      width: px(w),
      height: px(h),
      bottom: 'auto',
      right: 'auto',
    });
  }
  place(wheel, left, top, right - left, bottom - top);
  wheel.classList.toggle('analog', slider);
  wheel.classList.toggle('roundSteering', !!positions.wheel);
  for (const node of area.querySelectorAll('[data-piece]')) {
    const key = node.dataset.piece,
      r = positions[key];
    node.hidden = !r;
    if (!r) continue;
    const steering = wheel.contains(node);
    place(node, r.x - (steering ? left : 0), r.y - (steering ? top : 0), r.w, r.h);
    node.style.setProperty('--unit', px(r.unit));
  }
  el.classList.toggle('linearGas', smoothPedal(settings));
  if (!options.edit) {
    const meter = document.querySelector('#hud .meter');
    if (meter && document.body.classList.contains('hasTouch')) {
      // Place the instruments clear of the car and all the driver's controls.
      // Only run on layout changes, never during a steering or throttle drag.
      const bounds = area.getBoundingClientRect();
      const mw = meter.offsetWidth,
        mh = meter.offsetHeight;
      if (mw && mh) {
        const tall = side === 'tall';
        const mirrored = settings.layouts[side].preset === 2;
        const center = tall ? w * (mirrored ? 0.767 : 0.233) : w * 0.5;
        const target = {
          x: clamp(center - mw / 2, 0, w - mw),
          y: h - mh - (tall ? Math.max(12, h * 0.042) + positions.gas.unit * 2 : 3),
          w: mw,
          h: mh,
        };
        const spot = freePosition(target, Object.values(positions), w, h);
        // Deck coordinates are always viewport-relative, even in the cockpit.
        // Leave the keyboard/controller layout intact when pedals are hidden.
        meter.style.setProperty('--meter-x', px(bounds.left + spot.x + mw * 0.5));
        meter.style.setProperty('--meter-bottom', px(innerHeight - bounds.top - spot.y - mh));
        meter.classList.add('onDeck');
      }
    }
    area
      .querySelector('[data-piece=brake]')
      .setAttribute('aria-label', settings.manual ? 'Тормоз' : 'Тормоз и задний ход');
  }
  return { positions, side, w, h, area };
}
const driveKeys = [
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'KeyX',
  'KeyQ',
  'KeyE',
  ...Array.from({ length: 9 }, (_, i) => 'Digit' + (i + 1)),
];
const choices = {
  KeyR: 'recover',
  Escape: 'escape',
  KeyC: 'camera',
  KeyP: 'pause',
  KeyM: 'audio',
  KeyF: 'fullscreen',
  KeyT: 'meet-chat',
  KeyO: 'meet-look',
  KeyL: 'meet-list',
  KeyV: 'mic',
  KeyK: 'record',
  KeyB: 'wiper',
};
const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
function contains(rect, x, y) {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

export class Controls {
  constructor(el, settings, action, onTouch) {
    this.el = el;
    this.settings = settings;
    this.active = false;
    this.keys = new Set();
    this.pad = { steer: 0, gas: 0, brake: 0, hand: 0, clutch: 0 };
    this.touches = new Map();
    this.nodes = {};
    this.value = { steer: 0, gas: 0, brake: 0, hand: 0, clutch: 0 };
    this.touchMode = touch;
    this.tilt = new TiltSteering(settings);
    this.tiltTurn = 0;
    this.editing = false;
    el.innerHTML = driveControlMarkup();
    this.left = el.querySelector('#steer-pad');
    this.zero = el.querySelector('#tiltZero');
    this.percent = el.querySelector('.gasPercent');
    this.handPercent = el.querySelector('.handPercent');
    for (const node of el.querySelectorAll('[data-pad]')) this.nodes[node.dataset.pad] = node;
    this.render();
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    // Safari can start a text loupe after a long hold on a button label.
    // The driving controls already use pointer events. Scope the touch
    // default cancellation to those surfaces, leaving chat and menus alone.
    for (const type of ['selectstart', 'dragstart', 'touchstart', 'touchmove']) {
      el.addEventListener(type, (e) => {
        if (this.active && e.cancelable && e.target.closest?.('[data-pad],.slideSteer,.touchWheel')) {
          e.preventDefault();
        }
      }, { passive: false });
    }
    el.addEventListener('pointerdown', (e) => {
      if (!this.active || e.button !== 0) return;
      const start =
        e.target.closest('[data-pad]')?.dataset.pad || (this.left.contains(e.target) ? 'turn' : '');
      if (!start) return;
      e.preventDefault();
      onTouch();
      const wheel = start === 'turn' && this.settings.controls === 'wheel';
      if (wheel && [...this.touches.values()].some(t => t.wheel)) return;
      // Some WebViews can lose capture while changing native overlays.
      // Release listeners on the window still run if capture was denied.
      try { el.setPointerCapture(e.pointerId); } catch {}
      if (start === 'up' || start === 'down') action('gear-' + start);
      this.touches.set(e.pointerId, {
        start,
        pointerType: e.pointerType,
        wheel: wheel ? { value: 0, previous: null } : null,
        x: e.clientX,
        y: e.clientY,
        origin: e.clientY,
        originX: e.clientX,
        time: e.timeStamp,
        // Resizing or changing orientation releases touches. Until then,
        // avoid recalculating layout inside every throttle / steering event.
        area: (this.nodes[start] || this.left).getBoundingClientRect(),
        cross: (start === 'gas'
          ? this.nodes.hand
          : start === 'left'
            ? this.nodes.right
            : this.nodes.left
        ).getBoundingClientRect(),
        travel:
          start === 'gas'
            ? Math.max(22, Math.min(innerHeight - e.clientY - 12, this.nodes.gas.offsetHeight * 0.49))
            : 1,
      });
      if (wheel) turnWheel(this.touches.get(e.pointerId), e.clientX, e.clientY);
      this.read();
    });
    const move = (e) => {
      const p = this.touches.get(e.pointerId);
      if (!p || e.timeStamp < p.time) return;
      if (p.pointerType === 'mouse' && !(e.buttons & 1)) {
        this.touches.delete(e.pointerId);
        this.read();
        return;
      }
      p.time = e.timeStamp;
      if (p.x === e.clientX && p.y === e.clientY) return;
      p.x = e.clientX;
      p.y = e.clientY;
      if (p.wheel) turnWheel(p, p.x, p.y);
      this.read();
    };
    // On supporting browsers, apply the raw position as soon as it arrives.
    // The normal, frame-aligned event also handles Safari and older WebViews.
    if ('onpointerrawupdate' in window) window.addEventListener('pointerrawupdate', move, { passive: true, capture: true });
    window.addEventListener('pointermove', move, true);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      window.addEventListener(type, (e) => {
        if (type === 'lostpointercapture' && e.target !== el && el.hasPointerCapture?.(e.pointerId)) return;
        if (this.touches.delete(e.pointerId)) this.read();
      }, true);
    }
    // A native edge gesture may cancel the entire touch sequence while
    // an embedded browser omits the last pointerup.
    for (const type of ['touchend', 'touchcancel']) {
      window.addEventListener(type, (e) => {
        if (e.touches?.length || !this.touches.size) return;
        let changed = false;
        for (const [id,touch] of this.touches) {
          if (touch.pointerType === 'touch') changed = this.touches.delete(id) || changed;
        }
        if (changed) this.read();
      }, { passive: true, capture: true });
    }
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !this.touchMode) {
        this.touchMode = true;
        this.render();
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && e.code !== 'Escape') return;
      if (!e.repeat && choices[e.code]) {
        e.preventDefault();
        action(choices[e.code]);
        return;
      }
      if (!this.active || !driveKeys.includes(e.code)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'KeyE' || e.code === 'KeyQ') {
        if (this.settings.manual) action(e.code === 'KeyE' ? 'gear-up' : 'gear-down');
        return;
      }
      this.keys.add(e.code);
      onTouch();
      this.read();
    });
    window.addEventListener('keyup', (e) => {
      if (this.keys.delete(e.code)) this.read();
    });
    window.addEventListener('blur', () => this.reset());
    window.addEventListener('pagehide', () => this.reset());
    window.addEventListener('orientationchange', () => this.reset());
    window.addEventListener('resize', () => {
      if (this.active) {
        if (this.touches.size) {
          this.touches.clear();
          this.read();
        }
        this.relayout();
      }
    });
    // On iOS the CSS safe area often settles a frame after rotation,
    // and Telegram's insets can change without window.resize.
    if (typeof ResizeObserver !== 'undefined') {
      this.viewportObserver = new ResizeObserver(() => {
        if (!this.active) return;
        const area = this.el.querySelector('.driverArea');
        if (area.clientWidth === this.deckWidth && area.clientHeight === this.deckHeight) return;
        if (this.touches.size) {
          this.touches.clear();
          this.read();
        }
        this.relayout();
      });
      this.viewportObserver.observe(el.querySelector('.driverArea'));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.reset();
      this.syncTilt();
    });
  }
  render() {
    document.body.classList.toggle('hasTouch', this.touchMode);
    const off = handLimit(this.settings) === 0;
    this.nodes.hand.setAttribute('aria-disabled', String(off));
    this.nodes.hand.querySelector('span').textContent = off ? 'ВЫКЛ' : 'РУЧНИК';
    this.syncTilt();
  }
  relayout() {
    this.el.classList.toggle('linearGas', smoothPedal(this.settings));
    if (this.active) {
      const deck = positionDeck(this.el, this.settings);
      this.deckWidth = deck?.w;
      this.deckHeight = deck?.h;
    }
  }
  setupTilt(editing) {
    this.editing = editing;
    this.gauge = editing ? document.getElementById('tiltGauge') : null;
    this.syncTilt();
  }
  syncTilt() {
    const selected = this.settings.controls === 'tilt';
    this.tilt.enable(selected && (this.active || this.editing) && !document.hidden);
    this.tiltTurn = 0;
    this.previousTiltStatus = '';
    this.tiltStatus();
    this.read();
  }
  tiltStatus() {
    const status = this.tilt.status,
      selected = this.settings.controls === 'tilt';
    if (this.previousTiltStatus === status) return;
    this.previousTiltStatus = status;
    const ready = selected && status === 'ready';
    this.left.classList.toggle('analog', ['slider','wheel'].includes(this.settings.controls) || ready);
    this.zero.hidden = !selected || status === 'unsupported';
    const text = ready
      ? 'Центр'
      : status === 'asking'
        ? 'Доступ…'
        : status === 'waiting'
          ? 'Ожидание…'
          : 'Включить наклон';
    this.zero.querySelector('span').textContent = text;
    this.zero.disabled = status === 'asking';
    this.relayout();
    if (this.gauge) {
      document.getElementById('tiltStatus').textContent = tiltMessages[status];
      const b = document.getElementById('tiltCenter');
      b.textContent = ready
        ? 'Центр'
        : status === 'denied' || status === 'missing'
          ? 'Повторить'
          : 'Включить';
      b.disabled = status === 'asking' || status === 'unsupported';
    }
  }
  tiltFrame(now) {
    if (!this.tilt.enabled) return;
    const v = Math.round(this.tilt.update(now) * 1000) / 1000;
    this.tiltStatus();
    if (v === this.tiltTurn) return;
    this.tiltTurn = v;
    if (this.gauge) this.gauge.style.transform = 'rotate(' + Math.round(v * 100) + 'deg)';
    if (this.active) this.read();
  }
  tiltAction() {
    if (!this.tilt.enabled) return;
    this.tilt.request();
    this.tiltFrame(performance.now());
  }
  enable(on) {
    this.active = on;
    this.reset();
    this.render();
  }
  reset() {
    this.keys.clear();
    this.touches.clear();
    Object.assign(this.pad, { steer: 0, gas: 0, brake: 0, hand: 0, clutch: 0 });
    this.read();
  }
  applyPad(steer = 0, gas = 0, brake = 0, hand = 0, clutch = 0) {
    if (!this.active) return;
    const p = this.pad;
    if (p.steer === steer && p.gas === gas && p.brake === brake && p.hand === hand && p.clutch === clutch)
      return;
    p.steer = steer;
    p.gas = gas;
    p.brake = brake;
    p.hand = hand;
    p.clutch = clutch;
    this.read();
  }
  read() {
    const key = (...codes) => (codes.some((k) => this.keys.has(k)) ? 1 : 0);
    // Overlapping key presses are common in quick transitions. Use the
    // newest held direction, restoring the original on key-up.
    let direction = 0,
      part = 0;
    for (const code of this.keys) {
      if (code.startsWith('Digit')) part = Number(code.slice(-1)) * 0.1;
      if (code === 'ArrowLeft' || code === 'KeyA') direction = -1;
      if (code === 'ArrowRight' || code === 'KeyD') direction = 1;
    }
    let steer = direction || this.pad.steer || (this.active ? this.tiltTurn : 0);
    let analog = !direction && (this.pad.steer !== 0 || this.tilt.status === 'ready');

    let gas = part || key('ArrowUp', 'KeyW') || this.pad.gas,
      clutch = key('KeyX') || this.pad.clutch,
      up = 0,
      down = 0,
      brake = key('ArrowDown', 'KeyS') || this.pad.brake,
      hand = key('Space', 'ShiftLeft', 'ShiftRight') || this.pad.hand;
    const maximum = handLimit(this.settings);
    const handClutch = this.settings.handClutch !== false;
    let rimHeld = false;
    for (const { start, x, y, origin, originX, travel, area, cross, wheel } of this.touches.values()) {
      if (wheel) {
        rimHeld = true;
        steer = wheel.value;
        analog = true;
      } else if (['left', 'right', 'turn'].includes(start)) {
        // In the gap between the two arrow buttons the rack is released,
        // even while another finger keeps the pedal pressed.
        const t = clamp((x - area.left - area.width * 0.5) / (0.38 * area.width), -1, 1);
        analog = this.left.classList.contains('analog');
        // Keep the first millimetres continuous instead of jumping from 0
        // to 7% of the rack as the thumb crosses the centre of the slider.
        steer = analog
          ? Math.sign(t) * clamp((Math.abs(t) - 0.045) / 0.955)
          : (start === 'left' ? -1 : 1) * (contains(cross, x, y) ? -1 : contains(area, x, y) ? 1 : 0);
      } else if (start === 'gas') {
        // Press anywhere for full power, then slide down from that point to
        // feather the pedal. Keep a small dead zone for natural thumb motion.
        const smooth = smoothPedal(this.settings);
        const fraction = smooth ? pedalAt(y, area.top, area.height) : clamp(1 - (y - origin - 7) / travel);
        gas = Math.max(gas, fraction);
        if (!smooth && contains(cross, x, y)) hand = 1;
      } else if (start === 'brake') brake = 1;
      else if (start === 'clutch') clutch = 1;
      else if (start === 'up') up = 1;
      else if (start === 'down') down = 1;
      else if (start === 'hand' && maximum > 0) {
        hand = Math.max(hand, leverPull(this.settings, y - origin, area.height));
        if (handClutch) gas = Math.max(gas, leverGas(x - originX, area.width));
      }
    }
    hand = clamp(hand) * maximum;
    if (!this.settings.clutch) clutch = 0;
    const was = this.value;
    if (was.steer !== steer || !this.styled) {
      this.left.style.setProperty('--turn', steer);
      this.left.style.setProperty('--wheel-turn', (steer * wheelLock).toFixed(2) + 'deg');
    }
    if (this.rimHeld !== rimHeld) this.left.classList.toggle('wheelHeld', (this.rimHeld = rimHeld));
    if (was.gas !== gas || !this.styled) {
      this.nodes.gas.style.setProperty('--pedal', (100 * gas).toFixed(1) + '%');
      this.percent.textContent = Math.round(100 * gas) + '%';
    }
    if (was.hand !== hand || !this.styled) {
      const percent = Math.round(100 * hand) + '%';
      this.nodes.hand.style.setProperty('--pressure', percent);
      this.handPercent.textContent = percent;
    }
    const lights =
      this.styled &&
      was.steer < 0 === steer < 0 &&
      was.steer > 0 === steer > 0 &&
      !!was.gas === !!gas &&
      !!was.brake === !!brake &&
      !!was.hand === !!hand &&
      !!was.clutch === !!clutch &&
      was.up === up &&
      was.down === down;
    Object.assign(this.value, {
      steer,
      gas,
      brake,
      hand,
      handClutch,
      blip: handClutch && autoBlip(this.settings),
      clutch,
      up,
      down,
      manual: this.settings.manual,
      analog,
      response: this.settings.response,
    });
    if (lights) return;
    this.styled = true;
    for (const [key, node] of Object.entries(this.nodes)) {
      const pressed = key === 'left' ? steer < 0 : key === 'right' ? steer > 0 : this.value[key];
      node.classList.toggle('pressed', !!pressed);
      if (key === 'clutch') node.classList.toggle('linked', !clutch && handClutch && hand > 0);
    }
  }
}
