import { clamp, DEG } from './math.js';

// DeviceOrientation angles stay in the device's natural coordinate frame.
// Project gravity onto the right edge of the CURRENT screen. This avoids
// gamma wrapping at +/-90 degrees and works with either end facing left.
export function screenRoll(beta, gamma, rotation = 0) {
  if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return null;
  const b = beta * DEG,
    a = rotation * DEG;
  const side = Math.sin(gamma * DEG) * Math.cos(b) * Math.cos(a) + Math.sin(b) * Math.sin(a);
  return Math.asin(clamp(side, -1, 1)) / DEG;
}
export function tiltInput(degrees, sensitivity = 1, reverse = false) {
  if (!Number.isFinite(degrees)) return 0;
  const span = [38, 27, 18][sensitivity] ?? 27;
  const x = clamp((Math.abs(degrees) - 1.9) / (span - 1.9));
  // Shallow first half for holding a line beside another car.
  return x ? (reverse ? -1 : 1) * Math.sign(degrees) * x * (0.68 + 0.32 * x) : 0;
}
function orientation(host) {
  const angle = host.screen?.orientation?.angle;
  // Some iOS WebViews expose a fixed screen angle of zero after rotation.
  if (angle === 0 && Math.abs(host.orientation) === 90 && host.innerWidth > host.innerHeight)
    return host.orientation;
  if (Number.isFinite(angle)) return angle;
  return Number.isFinite(host.orientation) ? host.orientation : 0;
}
export const tiltMessages = {
  idle: 'Нажми «Включить» и разреши доступ к движению.',
  asking: 'Разреши доступ к движению телефона.',
  waiting: 'Подержи телефон в удобном положении.',
  ready: 'Поверни телефон как руль. «Центр» задаёт прямое положение.',
  denied: 'Доступ к движению закрыт. Проверь разрешения браузера. Пока работают кнопки.',
  missing: 'Нет показаний. Открой игру в Safari или Chrome на телефоне. Кнопки доступны.',
  unsupported: 'В этом браузере наклон недоступен. Используй кнопки или ползунок.',
};

// A user gesture is required on iOS. Only the tilt tab and the in-game
// enable button may request access. No heading, location or network data.
export class TiltSteering {
  constructor(settings, host = window) {
    this.settings = settings;
    this.host = host;
    this.status = 'idle';
    this.enabled = false;
    this.allowed = false;
    this.neutral = null;
    this.value = this.target = 0;
    this.now = () => this.host.performance.now();
    this.receive = this.receive.bind(this);
    this.rotate = this.rotate.bind(this);
    this.at = -Infinity;
    this.generation = 0;
  }
  enable(on) {
    if (this.enabled === on) return;
    const w = this.host;
    this.enabled = on;
    this.generation++;
    this.value = this.target = 0;
    this.at = -Infinity;
    this.prev = 0;
    if (!on) {
      w.removeEventListener('deviceorientation', this.receive);
      w.removeEventListener('orientationchange', this.rotate);
      w.screen?.orientation?.removeEventListener?.('change', this.rotate);
      this.status = 'idle';
      return;
    }
    const api = w.DeviceOrientationEvent;
    if (!api || w.isSecureContext === false) {
      this.status = 'unsupported';
      return;
    }
    const angle = orientation(w);
    if (this.rotation !== angle) this.neutral = null;
    this.rotation = angle;
    w.addEventListener('orientationchange', this.rotate);
    w.screen?.orientation?.addEventListener?.('change', this.rotate);
    if (this.allowed || typeof api.requestPermission !== 'function') this.listen();
  }
  listen() {
    this.status = 'waiting';
    this.started = this.now();
    this.host.addEventListener('deviceorientation', this.receive, { passive: true });
  }
  async request() {
    if (!this.enabled || this.status === 'asking' || this.status === 'unsupported') return;
    if (this.status === 'ready') return this.center();
    const api = this.host.DeviceOrientationEvent,
      id = ++this.generation;
    if (typeof api?.requestPermission === 'function' && !this.allowed) {
      this.status = 'asking';
      let granted = false;
      try {
        granted = (await api.requestPermission()) === 'granted';
      } catch {}
      if (id !== this.generation || !this.enabled) return;
      if (!granted) {
        this.status = 'denied';
        return;
      }
      this.allowed = true;
    }
    this.neutral = null;
    this.listen();
  }
  rotate() {
    this.at = -Infinity;
    this.rotation = orientation(this.host);
    this.neutral = null;
    this.value = this.target = 0;
    if (this.status === 'ready') {
      this.status = 'waiting';
      this.started = this.now();
    }
  }
  receive(e) {
    if (!this.enabled) return;
    if (this.rotation !== orientation(this.host)) this.rotate();
    const current = screenRoll(e.beta, e.gamma, this.rotation);
    if (current === null) return;
    const now = this.now();
    if (now - this.at > 1200 && this.status === 'ready') this.neutral = null;
    this.at = now;
    this.current = current;
    if (this.neutral === null) this.neutral = current;
    this.status = 'ready';
    // Filtering and input sampling run exactly once per animation frame.
  }
  center() {
    this.neutral = this.status === 'ready' ? this.current : null;
    this.value = this.target = 0;
  }
  update(now) {
    if (!this.enabled) return 0;
    if (this.status === 'waiting' && now - this.started > 2300) this.status = 'missing';
    if (this.status === 'ready' && now - this.at > 1200) {
      this.status = 'missing';
      this.neutral = null;
      this.value = this.target = 0;
    }
    const dt = this.prev ? clamp((now - this.prev) * 0.001, 0, 0.08) : 1 / 60;
    this.prev = now;
    if (this.status !== 'ready') return 0;
    this.target = tiltInput(
      this.current - this.neutral,
      this.settings.tiltSensitivity,
      this.settings.tiltReverse
    );
    const rate = Math.abs(this.target - this.value) > 0.32 ? 32 : 22;
    this.value += (this.target - this.value) * (1 - Math.exp(-dt * rate));
    if (Math.abs(this.target - this.value) < 0.002) this.value = this.target;
    return this.value;
  }
}
