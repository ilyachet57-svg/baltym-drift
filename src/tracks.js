import { PLAZA } from './plaza.js';
// Only the curve maths belongs in the startup bundle. Both renderers
// sample the exact same centreline, including in a mixed online session.
import { CatmullRomCurve3 } from 'three/src/extras/curves/CatmullRomCurve3.js';
import { Vector3 } from 'three/src/math/Vector3.js';
import { mod, mix, wrap, clamp } from './math.js';

export const ROUTES = [
  {
    name: 'Первый лёд',
    grade: 'Лёгкая',
    width: 23,
    goals: [1100, 2700, 4600],
    theme: 0,
    tip: 'Широкие дуги для первого заноса. Отпусти газ перед долгим правым поворотом.',
    points: [
      [0, 0],
      [0, -35],
      [14, -74],
      [48, -96],
      [93, -97],
      [138, -82],
      [165, -50],
      [168, -10],
      [152, 30],
      [126, 73],
      [87, 98],
      [42, 92],
      [12, 68],
      [1, 37],
    ],
  },
  {
    name: 'Змейка',
    grade: 'Средняя',
    width: 21,
    goals: [1800, 4100, 6700],
    theme: 1,
    tip: 'Чередуй стороны плавно. Входи в следующий поворот до того, как кузов выпрямится.',
    points: [
      [0, 0],
      [0, -48],
      [21, -92],
      [62, -103],
      [94, -82],
      [105, -38],
      [131, -12],
      [164, -24],
      [181, -64],
      [217, -82],
      [253, -69],
      [270, -31],
      [260, 16],
      [213, 58],
      [172, 95],
      [125, 96],
      [87, 66],
      [52, 75],
      [15, 63],
      [0, 33],
    ],
  },
  {
    name: 'Северная петля',
    grade: 'Быстрая',
    width: 22,
    goals: [2100, 4900, 8100],
    theme: 2,
    tip: 'Разгон вдоль берега и затяжные виражи. Тормози до входа в шпильку.',
    points: [
      [0, 0],
      [0, -76],
      [21, -133],
      [78, -163],
      [145, -147],
      [214, -109],
      [263, -56],
      [258, -2],
      [225, 24],
      [176, 5],
      [142, -44],
      [96, -51],
      [70, -15],
      [92, 30],
      [161, 61],
      [199, 106],
      [183, 159],
      [128, 174],
      [86, 147],
      [52, 102],
      [10, 70],
      [0, 38],
    ],
  },
  {
    name: 'Чёрный мыс',
    grade: 'Сложная',
    width: 18,
    goals: [2600, 5400, 9000],
    theme: 3,
    tip: 'Серия тесных шпилек. Используй короткий рывок ручника и дозируй газ.',
    points: [
      [0, 0],
      [0, -43],
      [-10, -85],
      [7, -118],
      [49, -115],
      [68, -76],
      [52, -26],
      [65, 5],
      [94, 2],
      [119, -46],
      [124, -119],
      [150, -153],
      [197, -150],
      [220, -119],
      [205, -73],
      [170, -26],
      [169, 8],
      [197, 37],
      [199, 77],
      [167, 97],
      [129, 75],
      [99, 65],
      [61, 95],
      [20, 92],
      [-6, 62],
      [0, 32],
    ],
  },
];

export class Track {
  constructor(id = 0, route = ROUTES[id]) {
    Object.assign(this, route);
    this.id = id;
    this.half = this.width / 2;
    const curve = new CatmullRomCurve3(
      this.points.map(([x, z]) => new Vector3(x, 0, z)),
      !this.sprint,
      'centripetal'
    );
    curve.arcLengthDivisions = this.points.length > 50 ? 8192 : 2048;
    this.length = curve.getLength();
    this.n = Math.ceil(this.length / 1.6);
    this.ds = this.length / this.n;
    // n counts rideable segments. An open course needs both ends, whereas
    // a lap uses the first point as the end of its final segment.
    const points = curve.getSpacedPoints(this.n);
    if (!this.sprint) points.pop();
    this.path = points.map((v) => ({ x: v.x, z: v.z }));
    this.bounds = { minX: Infinity, minZ: Infinity, maxX: -Infinity, maxZ: -Infinity };
    const b = this.bounds;
    for (let i = 0; i < this.path.length; i++) {
      const p = this.path[i],
        a = this.path[this.sprint ? Math.max(i - 1, 0) : mod(i - 1, this.n)],
        c = this.path[this.sprint ? Math.min(i + 1, this.n) : (i + 1) % this.n];
      p.yaw = Math.atan2(c.x - a.x, a.z - c.z);
      p.dx = c.x - p.x;
      p.dz = c.z - p.z;
      p.d2 = p.dx ** 2 + p.dz ** 2;
      b.minX = Math.min(p.x, b.minX);
      b.minZ = Math.min(p.z, b.minZ);
      b.maxX = Math.max(p.x, b.maxX);
      b.maxZ = Math.max(p.z, b.maxZ);
    }
    this.cx = (b.maxX + b.minX) / 2;
    this.cz = (b.maxZ + b.minZ) / 2;
    if (this.sprint) {
      // Extend only the first and last straight segments. The timed path
      // still contains exactly the distance between the two arches.
      const first = this.path[0], last = this.path[this.n - 1];
      this.startLimit = -this.runIn / Math.sqrt(first.d2);
      this.endLimit = 1 + this.runOut / Math.sqrt(last.d2);
    }
    this.gates = Math.round(this.length / 75);
    this.spacing = this.length / this.gates;
    this.clips = [];
    for (let i = 0; i < this.path.length; i++) {
      const back = this.sprint ? Math.min(i, 5) : 5;
      const ahead = this.sprint ? Math.min(this.n - i, 5) : 5;
      const a = this.path[this.sprint ? i - back : mod(i - back, this.n)];
      const c = this.path[this.sprint ? i + ahead : (i + ahead) % this.n];
      this.path[i].curv = wrap(c.yaw - a.yaw) / ((back + ahead) * this.ds);
    }
    // Separate outside clipping zones on the tightest bends.
    const candidates = this.path
      .map((p, i) => ({ s: i * this.ds, k: p.curv }))
      .sort((a, b) => Math.abs(b.k) - Math.abs(a.k));
    for (const c of candidates) {
      if (Math.abs(c.k) < 0.014 || c.s < 44 || c.s > this.length - 36) continue;
      if (this.clips.every((other) => Math.abs(other.s - c.s) > 89))
        this.clips.push({ ...c, side: -Math.sign(c.k) });
    }
    this.clips.sort((a, b) => a.s - b.s);
  }
  at(s, offset = 0) {
    if (this.sprint && (s <= 0 || s >= this.length)) {
      const begin = s <= 0;
      const { x, z, yaw } = this.path[begin ? 0 : this.n];
      const d = begin ? Math.max(s, -this.runIn) : Math.min(s - this.length, this.runOut);
      return {
        x: x + Math.sin(yaw) * d + Math.cos(yaw) * offset,
        z: z - Math.cos(yaw) * d + Math.sin(yaw) * offset,
        yaw, k: 0,
      };
    }
    const t = this.sprint ? s / this.ds : mod(s / this.ds, this.n),
      i = Math.min(this.n - 1, Math.floor(t)),
      a = this.path[i],
      b = this.path[this.sprint ? i + 1 : (i + 1) % this.n];
    const yaw = a.yaw + wrap(b.yaw - a.yaw) * (t - i);
    return {
      x: a.x + a.dx * (t - i) + Math.cos(yaw) * offset,
      z: a.z + a.dz * (t - i) + Math.sin(yaw) * offset,
      yaw,
      k: mix(a.curv, b.curv, t - i),
    };
  }
  nearest(x, z, hint = -1) {
    let best = Infinity,
      index = 0,
      f = 0;
    const scan = (start, size) => {
      for (let j = 0; j < size; j++) {
        const i = this.sprint ? start + j : (start + j) % this.n,
          p = this.path[i],
          dx = x - p.x,
          dz = z - p.z;
        const q = clamp(
          (dx * p.dx + dz * p.dz) / p.d2,
          this.sprint && i === 0 ? this.startLimit : 0,
          this.sprint && i === this.n - 1 ? this.endLimit : 1
        );
        const d2 = (dx - p.dx * q) ** 2 + (dz - p.dz * q) ** 2;
        if (d2 < best) {
          best = d2;
          index = i;
          f = q;
        }
      }
    };
    if (this.sprint && hint >= 0) {
      const left = Math.max(0, hint - 12);
      scan(left, Math.min(this.n, hint + 13) - left);
    } else if (hint >= 0) scan(hint - 12 + this.n, 25);
    if (best > (this.half + 6) ** 2) scan(0, this.n);
    let s = (index + f) * this.ds;
    if (f < 0) s = f * Math.sqrt(this.path[index].d2);
    if (f > 1) s = this.length + (f - 1) * Math.sqrt(this.path[index].d2);
    const pt = this.at(s),
      rx = Math.cos(pt.yaw),
      rz = Math.sin(pt.yaw);
    return { s, index, rx, rz, offset: (x - pt.x) * rx + (z - pt.z) * rz, ...pt };
  }
  delta(s, last) {
    if (this.sprint) return s - last;
    return mod(s - last + this.length / 2, this.length) - this.length / 2;
  }
}
export const TRACKS = ROUTES.map((r, i) => new Track(i));
// Competitive track selection stays independent of the free-drive venue.
export const PLACES = [...TRACKS, PLAZA];

// Replay coordinates depend on the original circuit geometry. Leave 7
// reserved for those saves and allocate its spline only on demand.
const passCircuit = {
  name: 'Ледовый перевал',
  grade: '3–4 мин',
  width: 22,
  goals: [2400, 6000, 11000],
  theme: 1,
  shoreScale: 1.6,
  replaySeconds: 300,
  compactDebris: true,
  tip: 'Ледовый серпантин. Разгонись вдоль берега и сбрось скорость до входа в связку шпилек.',
  points: [
    // Long start chute into two alternating, opening-radius bends.
    [0, 0], [0, -71], [5, -127], [36, -165],
    [79, -171], [112, -148], [111, -109], [84, -83],
    [60, -52], [57, -17], [85, 8], [122, -1],
    [137, -34], [151, -84], [179, -111], [216, -108],
    [238, -73], [230, -38], [205, -1], [165, 38],
    // Tighten on the east side, then unwind onto the lakeside straight.
    [127, 55], [89, 57], [61, 61], [46, 81],
    [52, 104], [80, 116], [117, 117], [175, 96],
    [214, 64], [237, 60], [254, 74], [256, 101],
    [229, 150], [174, 177], [118, 180], [58, 174],
    [-3, 170], [-56, 174], [-113, 184], [-155, 181],
    // Linked switchbacks on the western bank.
    [-177, 157], [-170, 124], [-140, 108], [-109, 94],
    [-101, 72], [-110, 54], [-135, 48], [-169, 64],
    [-207, 76], [-241, 54], [-254, 7], [-251, -36],
    [-235, -70], [-207, -94], [-180, -98], [-157, -81],
    [-157, -60], [-179, -35], [-183, -15], [-172, 0],
    [-146, 1], [-116, -34], [-105, -81], [-115, -123],
    // A faster outer arc, acceleration and one final hairpin before the line.
    [-147, -145], [-176, -161], [-185, -191], [-161, -216],
    [-125, -220], [-87, -206], [-58, -172], [-50, -118],
    [-53, -54], [-57, 0], [-58, 53], [-50, 75],
    [-28, 84], [-8, 76], [0, 53],
  ],
};
let previousPass;
export function legacyIcePass() {
  return previousPass ??= new Track(7, passCircuit);
}

export const ICE_PASS = new Track(8, {
  ...passCircuit,
  sprint: true,
  runIn: 48,
  runOut: 48,
  shoreScale: 1.95,
  grade: 'Спринт · 3–4 мин',
  tip: 'С южного берега к северо-восточному. Разгонись на прямых, гаси скорость до входа в шпильку.',
  points: [
    // Southern grid and launch lane. Keep the first and last sectors
    // straight beyond the arches for eight starters and a safe run-out.
    [0, 96], [0, 15],
    ...passCircuit.points.slice(1, 32),
    [228, 154], [174, 194], [118, 201], [58, 201],
    [-3, 199], [-56, 198], [-113, 197], [-155, 184],
    ...passCircuit.points.slice(40, 54),
    [-184, -100], [-160, -85], [-158, -61], [-177, -34],
    [-180, -9], [-164, 8], [-139, 4],
    ...passCircuit.points.slice(61, 67),
    // Climb out of the western switchbacks into a fast left-right link.
    [-166, -224], [-121, -236], [-75, -223], [-35, -215],
    [2, -232], [48, -274], [96, -277], [142, -277], [194, -277],
  ],
});

// Iterate COURSES in selectors. Lookup by the persistent ID elsewhere.
export const COURSES = [...TRACKS, ICE_PASS];
export const COURSE_BY_ID = Object.fromEntries(COURSES.map(t => [t.id, t]));
export const PLACE_BY_ID = { ...COURSE_BY_ID, [PLAZA.id]: PLAZA };
