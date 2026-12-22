import { GATES, STOP } from './school-track.js';

const dark = 0x14344b,
  mint = 0x00d7b6,
  gold = 0xffc42a,
  white = 0xf5ffff;

// Ribbons stay on the ice even after the driver knocks the cones away.
// Both renderers use exactly the centre and width used by the instructor.
export function markSchool(t, { lit, cone }) {
  const { index, spawn, finish } = t.school;
  const pt = (s, x, y) => {
    const p = t.at(s, x);
    return [p.x, y, p.z];
  };
  const band = (s, e, x, X, col, y = 0.024, skew = 0) => {
    lit.quad(pt(s, x, y), pt(e, x, y), pt(e + skew, X, y), pt(s + skew, X, y), col);
  };
  const post = (s, x, scale = 1.47) => {
    const p = t.at(s, x);
    cone(p.x, p.z, scale);
  };
  const chevron = (s, x, col) => {
    for (const sign of [-1, 1]) {
      band(s - 0.23, s + 0.98, x + sign * 1.27, x, dark, 0.027, 1.28);
      band(s, s + 0.72, x + sign * 1.18, x, col, 0.034, 1.28);
    }
  };
  if (index === 1) {
    const { from, to, mid } = STOP;
    for (const side of [-1, 1]) {
      const k = side * 5.3;
      band(from, to, k - 0.31, k + 0.31, dark);
      band(from, to, k - 0.18, k + 0.18, mint, 0.03);
      for (const v of [from, mid, to]) post(v, k + side * 0.37);
      for (let v = from + 1; v < to - 2; v += 2) band(v, v + 0.45, side * 4.83, side * 4.1, mint, 0.028, 0.7);
    }
    for (const v of [from, to]) {
      band(v - 0.36, v + 0.36, -5, 5, dark);
      band(v - 0.19, v + 0.19, -5.27, 5.27, mint, 0.035);
    }
    for (const sign of [-1, 1])
      for (const x of [-1, 1]) {
        band(mid, mid + sign * 0.53, x * 1.74, 0, dark, 0.03, 1.73 * sign);
        band(mid, mid + sign * 0.32, x * 1.63, 0, mint, 0.036, 1.62 * sign);
      }
    for (const s of [15, 22, 29, 36]) chevron(s, 0, gold);
    return;
  }
  if (index === 2) {
    for (const { s, x } of GATES) {
      for (const sign of [-1, 1]) {
        post(s, x + sign * 3.51, 1.76);
        post(s - 1.11, x + sign * 3.98);
        band(s - 0.46, s + 0.3, x + sign * 3.48, x + sign * 2.35, gold);
      }
      band(s - 0.22, s + 0.19, x - 2.35, x + 2.35, mint);
      for (const j of [4, 9.5, 15]) chevron(s - j, x, j === 4 ? mint : gold);
    }
    return;
  }
  if (index === 0) {
    for (let s = 9; s < finish - 5; s += 7)
      for (const d of [-1, 1]) {
        const x = d * 5;
        band(s, s + 3.1, x - 0.18, x + 0.18, dark);
        band(s + 0.06, s + 3, x - 0.085, x + 0.085, white, 0.032);
        if (s % 14 === 9) post(s, x + 0.53 * d);
      }
    for (const s of [12, 22, 32, 42, 52]) chevron(s, 0, mint);
    return;
  }
  const stop = Math.min(finish - 6, spawn + (index === 4 ? 53 : 65));
  for (let d = spawn + 8; d < stop; d += 7) {
    const side = index === 4 && d > spawn + 17 ? -1 : 1;
    chevron(d, index === 5 ? 0.42 : side * 2, side > 0 ? mint : gold);
  }
}
