// The interval that the page sees includes presentation, compositing and
// garbage collection. Never use physics ticks or a clamped dt as frame rate.
export const isAppleTouch = (ua, touches) =>
  /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touches > 1);

// Keep the 3D shells, mirror target and HUD independent of the screen cost.
// The dense phone profile starts at 1.5 scene pixels per CSS pixel and
// stops at 1.0. Touch controls and instruments are always at display density.
const steps = [1, 0.93, 0.87, 0.8, 0.74, 1 / 1.5];
export class PhoneBudget {
  constructor() {
    this.level = 0;
    this.lock = 0;
    this.failures = 0;
    this.liveMirror = false;
    this.reset();
  }
  reset() {
    this.bestRate = this.bestLevel = this.cooldown = 0;
    this.onTime = this.flatRate = 0;
    this.resetWindow();
  }
  resetWindow() {
    this.seconds = this.frames = this.misses = this.beyond = this.late = 0;
    this.bad = this.good = this.stalls = 0;
  }
  get scale() {
    return steps[this.level];
  }
  // Returns true only for an actual change. A one-off shader compilation
  // or switch back from a background tab cannot lower the quality.
  sample(dt, ceiling = 60, resolutionOnly = false) {
    if (!(dt > 0) || !Number.isFinite(dt) || dt > 0.6) return false;
    const target = ceiling === 30 || ceiling === 90 || ceiling === 120 ? ceiling : 60;
    if (this.target !== target) {
      this.target = target;
      this.reset();
    }
    this.onTime = dt <= 1.035 / target ? (this.onTime || 0) + dt : 0;
    this.stalls = dt >= 0.1 ? this.stalls + 1 : 0;
    this.frames++;
    this.seconds += dt;
    if (dt > 1.5 / target) this.late++;
    if (dt > 1.035 / target) this.misses++;
    if (dt > 1.1 / target) this.beyond++;
    if (this.seconds < 0.92 && this.stalls < 4) return false;
    const rate = this.frames / this.seconds;
    const heavy = this.stalls >= 4 || (rate < target * 0.82 && this.misses >= 4);
    // At 90 FPS on 120 Hz, 8/8/16 ms is correct pacing. Do not penalise
    // intentional long intervals when the overall target rate is met.
    const uneven = this.beyond >= Math.max(3, Math.ceil(this.frames * 0.06)) && rate < target * 0.98;
    const slow = (this.late >= 2 && rate < target * 0.98) || (rate < target * 0.987 && (uneven || this.misses >= 3));
    this.bad = slow ? this.bad + 1 : 0;
    this.cooldown = Math.max(0, this.cooldown - this.seconds);
    this.lock = Math.max(0, this.lock - this.seconds);
    this.good = rate >= target * 0.994 && !uneven ? this.good + this.seconds : 0;
    this.seconds = this.frames = this.misses = this.late = this.beyond = 0;
    const was = this.level;
    // When the compositor presents at a fixed lower rate, two cheaper
    // trials can prove that fewer pixels don't help. Avoid reallocating
    // three framebuffers every 20 seconds until throughput actually changes.
    if (this.flatRate) {
      if (Math.abs(rate / this.flatRate - 1) < 0.08 && !this.stalls) return false;
      this.flatRate = 0;
      if (rate < this.bestRate * .83 || this.stalls) this.cooldown = this.bestRate = 0;
    }
    if (this.liveMirror && (heavy || slow)) {
      // Back off the extra pass before reducing the main view. The mirror
      // still updates on alternate frames, using motion correction in between.
      this.liveMirror = false;
      this.lock = 28;
      this.reset();
      return true;
    }
    if (!resolutionOnly && !was && !this.liveMirror && this.good >= 5.5 && !this.lock && target === 60) {
      this.liveMirror = true;
      this.reset();
      return true;
    }
    // The slow intervals can be at the start of the window. Avoid another
    // resize after a bend that has already settled back to full cadence.
    if (!heavy && this.onTime > 0.45 && slow) {
      this.bad = 0;
      return false;
    }
    if (heavy || this.bad >= 2) {
      // If the compositor is the bottleneck, more aggressive downscaling
      // buys nothing. Return to the sharpest setting within 5% of the best
      // observed throughput. Re-evaluate if load changes significantly.
      if (this.cooldown > 0 && rate >= this.bestRate * 0.83) return false;
      if (rate > this.bestRate * 1.05 || !was) {
        this.bestRate = rate;
        this.bestLevel = was;
      } else if (was - this.bestLevel >= 2 && this.bestRate >= 25 && this.stalls < 4) {
        this.level = this.bestLevel;
        this.cooldown = 20;
        if (Math.abs(rate / this.bestRate - 1) < 0.03) this.flatRate = rate;
        this.resetWindow();
        return true;
      }
      if (this.lastRise) this.failures = Math.min(3, this.failures + 1);
      this.lastRise = false;
      this.level = Math.min(steps.length - 1, was + (heavy ? 2 : 1));
      this.lock = 10 * (1 << this.failures);
    } else if (was > 0 && this.good >= 10 && !this.lock) {
      this.level--;
      this.lock = 10;
      this.lastRise = true;
    } else return false;
    if (this.lastRise) this.bestRate = 0;
    this.resetWindow();
    return was !== this.level;
  }
}
