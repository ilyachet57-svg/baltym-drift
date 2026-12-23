import { markSchool } from './school-marks.js';
import { laneAt } from './cup-course.js';
import { markOuter } from './clip-guide.js';

const dark = 0x14344b,
  white = 0xf5ffff,
  mint = 0x00d7b6,
  gold = 0xffcb29,
  red = 0xff4c17,
  blue = 0x348bff;
const color = { OZ: mint, IC: red, TG: gold };
const digits = ['', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc'];

// Survey once when building a route. Feed the same marks to the existing
// 3D batches or a cached set of Canvas paths, never a mesh per stripe.
export function markCup(t, { lit, stake, cone }) {
  const plan = t.cup;
  const point = (s, d, y = 0.024) => {
    const p = t.at(s, d);
    return [p.x, y, p.z];
  };
  const band = (s, e, x, X, ink, y = 0.024, skew = 0) => {
    lit.quad(point(s, x, y), point(e, x, y), point(e + skew, X, y), point(s + skew, X, y), ink);
  };
  const post = (s, d, ink, h = 1.38) => {
    const p = t.at(s, d);
    stake(p.x, p.z, h, ink);
  };
  const marker = (s, d, scale) => {
    const p = t.at(s, d);
    cone(p.x, p.z, scale);
  };
  const arrow = (s, d, ink) => {
    for (let i of [-1, 1]) band(s, s + 0.36, d + i * 0.68, d, ink, 0.026, 0.9);
  };
  // Three, two, one: the last cone is the initiation line.
  for (let side of [-1, 1]) {
    for (let n = 1; n <= 3; n++)
      for (let j = 0; j < n; j++) marker(plan.start - (n - 1) * 11 - j * 0.87, side * (t.half - 1.42), 1.72);
    post(plan.start, side * (t.half - 0.8), mint, 2.1);
  }
  band(plan.start - 0.29, plan.start - 0.14, -t.half, t.half, dark);
  band(plan.start - 0.14, plan.start + 0.19, -t.half, t.half, mint);

  // The dots show the centre of the car. Only the coloured boxes measure
  // a bumper. Separate the last dot from each box so it stays legible.
  for (let s = plan.spawn + 7; s < plan.finish - 4; s += 5.5) {
    if (Math.abs(s - plan.start) < 2 || plan.zones.some((z) => s >= z.start - 3 && s <= z.end + 1)) continue;
    const d = laneAt(plan, s);
    if (plan.switches.some((c) => Math.abs(s - c) < 7)) arrow(s, d, blue);
    else {
      band(s, s + 1.6, d - 0.13, d + 0.13, 0x35608a);
      band(s, s + 1.6, d - 0.08, d + 0.08, white, 0.032);
    }
  }
  for (const s of plan.switches) {
    for (let side of [-1, 1]) {
      const x = side * (t.half - 0.4);
      post(s, x, blue, 1.98);
      for (let j = 0; j < 4; j++) band(s - 2 + j, s - 1.49 + j, x, x - 2.85 * side, blue, 0.026, 0.76);
    }
  }
  for (const z of plan.zones) {
    const { side, start, end, kind, edge } = z;
    const ink = color[kind],
      x = edge * side;
    // Numbered boards sit just behind the snowbank, out of the racing line.
    const ref = t.at(start - 0.4, side * (t.half + 0.84));
    const yaw = ref.yaw + side * 0.44,
      cs = Math.cos(yaw),
      sn = Math.sin(yaw);
    const pt = (d, h, f) => [ref.x + d * cs - f * sn, h, ref.z + d * sn + f * cs];
    const rect = (a, b, c, d, shade, f) =>
      lit.quad(pt(a, b, f), pt(c, b, f), pt(c, d, f), pt(a, d, f), shade);
    stake(ref.x, ref.z, 1.35, dark);
    rect(-0.74, 0.9, 0.74, 2.69, ink, 0);
    rect(-0.6, 1.04, 0.6, 2.55, dark, 0.02);
    const led = {
      a: [-0.35, 2.23, 0.35, 2.37],
      b: [0.24, 1.85, 0.38, 2.28],
      c: [0.24, 1.31, 0.38, 1.75],
      d: [-0.35, 1.22, 0.35, 1.36],
      e: [-0.38, 1.31, -0.24, 1.75],
      f: [-0.38, 1.85, -0.24, 2.28],
      g: [-0.35, 1.72, 0.35, 1.86],
    };
    for (let key of digits[z.index + 1]) rect(...led[key], white, 0.047);
    if (kind === 'IC') {
      marker(z.centre, x, 1.7);
      // Short high-contrast arrows bring the driver's eye from the
      // middle of the road to the exact cone, not to the snow bank.
      for (let i = 1; i <= 2; i++) {
        const s = z.centre - 2.7 - 1.48 * i;
        const aim = x - side * (0.65 + 0.39 * i);
        for (const sign of [-1, 1]) {
          band(s - .13, s + .52, aim + sign*.47, aim + side*.24, dark, .024, .67);
          band(s, s + .34, aim + sign*.47, aim + side*.24, red, .032, .67);
        }
      }
      // Concentric corner diamonds with an open centre for the cone.
      for (let sign of [-1, 1])
        for (let dir of [-1, 1]) {
          const d = dir * 1.52;
          band(z.centre, z.centre + sign * 0.45, x + d, x, red, 0.036, sign * 1.56);
          band(z.centre, z.centre + sign * 0.21, x + d * 1.51, x, dark, 0.028, sign * 2.35);
        }
      continue;
    }
    const inner = x - 2.5 * side;
    for (let u = start; u < end; u += 2.5) {
      const v = Math.min(end, u + 2.5);
      band(u, v, x, x - 0.37 * side, ink);
      band(u, v, inner, inner + 0.12 * side, dark);
      band(u, v, inner + 0.12 * side, inner + 0.3 * side, ink);
      const n = Math.round((u - start) / 2.5);
      const edgeA = x + 0.24 * side;
      lit.quad(
        point(u, edgeA, 0.3),
        point(v, edgeA, 0.3),
        point(v, edgeA, 0.57),
        point(u, edgeA, 0.57),
        n % 2 ? dark : ink
      );
      if (u + 2 < end) band(u + 0.1, u + 0.6, x - 0.47 * side, inner - 0.07 * side, ink, 0.025, 1.19);
      post(u, edgeA, ink, n ? 1.12 : 1.75);
    }
    post(end, x + 0.24 * side, ink, 1.75);
    for (const s of [start, end]) {
      band(s - .28, s + .28, x, inner - .4 * side, dark, .03);
      band(s - .14, s + .14, x, inner - .28 * side, ink, .04);
    }
  }
}

export function paintCup(t, markers) {
  if (!t.cup && !t.school && !t.clips?.length) return null;
  const layers = new Map();
  const path = (ink) => {
    if (!layers.has(ink)) layers.set(ink, new Path2D());
    return layers.get(ink);
  };
  const dot = (x, z, r, ink) => {
    const p = path(ink);
    p.moveTo(x + r, z);
    p.arc(x, z, r, 0, Math.PI * 2);
  };
  const draw = t.school ? markSchool : t.cup ? markCup : (track, art) => markOuter(track, art.lit);
  draw(t, {
    stake: (x, z, h, ink) => dot(x, z, 0.25, ink),
    cone: (x, z, scale) => (markers ? markers.push({ x, z, scale }) : dot(x, z, scale * 0.33, red)),
    lit: {
      quad(a, b, c, d, ink) {
        if (a[1] > 0.1) return;
        const p = path(ink);
        p.moveTo(a[0], a[2]);
        for (const q of [b, c, d]) p.lineTo(q[0], q[2]);
        p.closePath();
      },
    },
  });
  return Array.from(layers, ([ink, shape]) => ['#' + ink.toString(16).padStart(6, '0'), shape]);
}
