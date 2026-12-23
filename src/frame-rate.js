// Schedule the view only. Keep controls, fixed physics steps and network
// snapshots on every callback, even when waiting for a presentation slot.
export class FramePacer {
  constructor() {
    this.observed = this.target = 60;
    this.start = this.frames = this.validUntil = this.pending = 0;
  }
  // Measure callbacks before the menu or driving render limit. Browsers can
  // cap a 120 Hz screen at 60. Never budget for a rate we have not seen.
  observe(now) {
    if (!this.frames || now < this.start || now - this.start > 1000) {
      this.start = now;
      this.frames = 1;
      return;
    }
    const span = now - this.start;
    const count = this.frames++;
    if (span < 500) return;
    const hz = (count * 1000) / span;
    const measured = hz >= 115 ? 120 : hz >= 86 ? 90 : 60;
    if (measured >= this.observed || now >= this.validUntil) {
      this.observed = measured;
      this.validUntil = now + 12000;
    }
    this.start = now;
    this.frames = 1;
  }
  present(now, raw, screen, limit, force = false) {
    const cap = limit === 'max' ? Infinity : limit === 'auto' ? 120 : limit;
    this.target = Math.min(cap, this.observed);
    const step = 1000 / cap;
    const reset = force || this.screen !== screen || this.limit !== limit || raw < 0 || raw > 0.25;
    if (reset) {
      this.screen = screen;
      this.limit = limit;
      this.pending = 0;
    }
    this.pending += Math.max(0, raw);
    // Keep fractional phase at 90 on a 120 Hz display. Timestamp rounding
    // must not turn a steady 59.94/60 Hz signal into alternating skips.
    if (!reset && step && now + 0.6 < this.next) return false;
    this.next = (reset || now >= this.next + step ? now : this.next) + step;
    this.elapsed = this.pending;
    this.pending = 0;
    return true;
  }
}

// A rolling window of actual presented frame intervals, including slow
// frames. Rendering time excludes menus, waiting at the start and background
// tabs. No per-frame DOM updates, network requests or persistent writes.
export class FrameRate {
  constructor() {
    this.samples = new Float64Array(512);
    this.reset();
  }
  reset() {
    this.first = this.count = this.seconds = 0;
  }
  add(dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    const a = this.samples;
    this.seconds += dt;
    while (this.count && (this.count === a.length || this.seconds - a[this.first] >= 3)) {
      this.seconds -= a[this.first];
      this.first = (this.first + 1) % a.length;
      this.count--;
    }
    a[(this.first + this.count) % a.length] = dt;
    this.count++;
  }
  get fps() {
    return this.seconds >= 0.8 ? Math.round(this.count / this.seconds) : 0;
  }
}

// On a dense display, matching each antialiased drawing-buffer pixel to
// a whole number of display pixels can save an expensive full-screen
// resampling step. Never exceed the pixel budget or significantly increase
// work on a GPU-limited phone.
export function alignedRatio(physical, current, pixels, cap, low = false) {
  if (physical < 1.85 || (!low && current < 1.2)) return 0;
  // A slow scene must not turn the costly filter back on. At low quality
  // keep about one antialiased scene pixel per CSS pixel.
  const divisor = low ? Math.round(physical) : physical > 2.35 ? 2 : 1;
  const candidate = physical / divisor;
  return candidate >= current * 0.70 && candidate <= current * 1.1 && candidate * candidate * pixels <= cap
    ? candidate
    : 0;
}
