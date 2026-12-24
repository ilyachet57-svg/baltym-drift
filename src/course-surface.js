import { Batch } from './geometry.js';
import { smooth } from './math.js';

// The timing lines are always samples. Add straight run-in and braking
// strips outside the timed section, without shifting the ice UVs at s = 0.
function* distances(t, density) {
  const before = t.sprint ? Math.ceil(t.runIn * density / t.ds) : 0;
  const after = t.sprint ? Math.ceil(t.runOut * density / t.ds) : 0;
  for (let i = before; i > 0; i--) yield -t.runIn * i / before;
  for (let i = 0; i < t.n * density; i++) yield i * t.ds / density;
  yield t.length;
  for (let i = 1; i <= after; i++) yield t.length + t.runOut * i / after;
}

export function snowEdge(t, side) {
  const row = [];
  for (const s of distances(t, 2)) {
    const p = t.at(s, side * t.half);
    row.push({ ...p, rx: side * Math.cos(p.yaw), rz: side * Math.sin(p.yaw), s });
  }
  return row;
}

export function iceRibbon(t) {
  const ribbon = new Batch();
  let left, right, v;
  for (const s of distances(t, 1)) {
    // At the two open ends the ice merges into the lake's lower surface.
    const edge = t.sprint ? Math.min(s + t.runIn, t.length + t.runOut - s) : Infinity;
    const y = -0.065 * (1 - smooth(0, 5, edge));
    const l = t.at(s, -t.half - 1.72), r = t.at(s, t.half + 1.72);
    const a = [l.x, y, l.z], b = [r.x, y, r.z], next = s / 24;
    if (left) {
      ribbon.quad(left, right, b, a, 0xffffff, [[0, v], [1, v], [1, next], [0, next]]);
    }
    left = a;
    right = b;
    v = next;
  }
  return ribbon.make();
}
