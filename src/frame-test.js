import { Run, Coach } from './session.js';
import { STEP } from './physics.js';
import { route66, setup66 } from './run66.js';
import { PoseSmoother, Tape } from './motion.js';

export const buddy = { ...setup66, model: 1, number: 96, paint: 2, lights: 2, vinyl: 1 };
export const measure = 12000;
export const warm = 1800;

// Same simulated corner, opponent AI, contacts, wake and HUD load in both
// runs. Advance to wall time at 120 Hz, even when the phone misses a frame.
export function tandemTest() {
  const run = new Run(route66, setup66, 0, 'pair', false, 0);
  const partner = new Coach(route66, 1.15, setup66, false);
  const driver = new Coach(route66, 0);
  const poses = new PoseSmoother();
  const rivals = [partner.car];
  driver.car = run.car;
  partner.car.id = 'coach';
  const tape = new Tape(route66.id, 4, 'pair', setup66);
  tape.join('coach', buddy);
  const offset = Math.round(7.5 / STEP);
  let tick = 0;
  function advance(ms) {
    const target = offset + ms / (1000 * STEP);
    while (tick < Math.floor(target)) {
      if (tick + 2 > target) {
        poses.capture(run.car);
        poses.capture(partner.car);
      }
      if (tick % 6 === 0) {
        driver.near = run.near;
        driver.plan(1.03);
      }
      partner.tandem(run);
      run.step(driver, 2, rivals);
      if (tick >= offset) tape.capture(run.car, rivals, run.metres);
      tick++;
    }
    const f = target - tick;
    return { own: poses.sample(run.car, f), others: [poses.sample(partner.car, f)] };
  }
  advance(0);
  return { run, rivals, advance };
}

const tenth = (n) => Math.round(n * 10) / 10;
export function quantile(data, portion) {
  const sorted = data.slice().sort((a, b) => a - b);
  return tenth(sorted[Math.max(0, Math.ceil(portion * sorted.length) - 1)] || 0);
}
export function frameSummary(intervals) {
  const frames = intervals.length;
  const ms = intervals.reduce((sum, n) => sum + n, 0);
  let start = 0,
    window = 0,
    slowest = Infinity,
    miss = 0,
    late = 0,
    long = 0;
  for (let i = 0; i < frames; i++) {
    const dt = intervals[i];
    late += Number(dt > 25);
    long += Number(dt > 50);
    miss += Math.max(0, Math.round(dt * 0.06) - 1);
    window += dt;
    while (start < i && window - intervals[start] >= 1000) window -= intervals[start++];
    if (window >= 1000) slowest = Math.min(slowest, (1000 * (i - start + 1)) / window);
  }
  const fps = ms ? (1000 * frames) / ms : 0;
  return {
    frames,
    ms: tenth(ms),
    fps: tenth(fps),
    p50: quantile(intervals, 0.5),
    p95: quantile(intervals, 0.95),
    p99: quantile(intervals, 0.99),
    worst: quantile(intervals, 1),
    late,
    long,
    miss,
    slowest: tenth(Number.isFinite(slowest) ? slowest : fps),
  };
}
