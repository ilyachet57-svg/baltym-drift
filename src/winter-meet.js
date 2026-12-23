// Row zero of the 1024 × 512 flag atlas is cloth. Six rigid prints share
// its remaining texels, lamp shader and draw call. Inset UVs leave a gutter
// for the distant mip levels. No per-frame canvas work.
const prints = [
  ['БОКОМ БЛИЖЕ', '#f34a1b', '#a82514'],
  ['ДВЕРЬ В ДВЕРЬ', '#123853', '#12b8b2'],
  ['СУГРОБ ПОМНИТ', '#16305a', '#296dba'],
  ['ДЕРЖИ УГОЛ', '#f0571c', '#932912'],
  ['В БАЗУ!', '#1a2645', '#e23a1c'],
  ['КУБОК БАЛТЫМА', '#142436', '#92572b'],
];

// Radius 100 in drawing space. Paired leaves pick up alternating highlights
// from the stamped foil. The silhouette stays legible at phone scale.
export function trophy(g, x, y, radius) {
  g.save();
  g.translate(x, y);
  g.scale(radius / 100, radius / 100);
  const gold = '#ffcb5b', bright = '#fff1ab';
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    g.strokeStyle = gold;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 77, -0.75, 1.69);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      g.save();
      g.rotate(1.33 - i * 0.255);
      g.translate(77, 0);
      for (const direction of [-1, 1]) {
        g.fillStyle = direction > 0 ? bright : gold;
        g.beginPath();
        g.moveTo(0, 3);
        g.quadraticCurveTo(0, -13, direction * 19, -25);
        g.quadraticCurveTo(direction * 17, -4, 0, 3);
        g.fill();
      }
      g.restore();
    }
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(29, -33);
    g.lineTo(53, -33);
    g.quadraticCurveTo(53, 1, 20, 1);
    g.stroke();
    g.restore();
  }
  g.fillStyle = gold;
  g.beginPath();
  g.moveTo(-35, -44);
  g.lineTo(35, -44);
  g.quadraticCurveTo(35, 18, 7, 18);
  g.lineTo(7, 35);
  g.lineTo(27, 41);
  g.lineTo(27, 48);
  g.lineTo(-27, 48);
  g.lineTo(-27, 41);
  g.lineTo(-7, 35);
  g.lineTo(-7, 18);
  g.quadraticCurveTo(-35, 18, -35, -44);
  g.fill();
  g.fillStyle = bright;
  g.fillRect(-39, -49, 78, 8);
  g.fillRect(-23, -35, 8, 24);
  g.fillRect(-20, -81, 40, 4);
  g.restore();
}

export function printBoards(g, word) {
  prints.forEach(([text, base, trim], i) => {
    g.save();
    g.translate((i % 2) * 512, (1 + Math.floor(i / 2)) * 128);
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 128);
    const cup = i === prints.length - 1;
    g.fillStyle = trim;
    g.fillRect(0, 116, 512, 12);
    if (cup) {
      trophy(g, 67, 62, 54);
      word(g, text, 305, 66, 54, 337, '#fff0bd');
    } else {
      for (const end of [0, 451]) {
        for (let k = 0; k < 2; k++) {
          const x = end + k * 23;
          g.beginPath();
          g.moveTo(x, 116);
          g.lineTo(x + 24, 0);
          g.lineTo(x + 38, 0);
          g.lineTo(x + 14, 116);
          g.fill();
        }
      }
      word(g, text, 254, 67, 67, 394);
    }
    // Eyelets on the reinforced hem.
    for (const x of [13, 499]) for (const y of [13, 106]) {
      g.fillStyle = '#d1dce3';
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#122534';
      g.fillRect(x - 2, y - 2, 4, 4);
    }
    g.restore();
  });
}

export const plazaPodiumX = 60;
const width = 9.6;
const basis = ({ x, z, angle }) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (u, y, f) => [x + c * u - s * f, y, z + s * u + c * f];
};

// Survey the full board width against *all* arms of a hairpin. Never place
// a stand in front of a numbered gate or across a neighbouring racing line.
export function boardSites(t) {
  if (t.arena) return [
    { x: plazaPodiumX, z: 145.4, angle: Math.PI, print: 5 },
    ...[-1, 1].flatMap((side, i) => [-50, 50].map((z, j) =>
      ({ x: side * 204, z, angle: side * Math.PI / 2, print: i * 2 + j }))),
  ];
  if (t.school) return [];
  const sites = [];
  function place(s, side, print) {
    const cup = print === 5;
    const origin = t.at(s, side * (t.half + (cup ? 6.75 : 4.9)));
    const site = { x: origin.x, z: origin.z, angle: origin.yaw + side * (cup ? 1.07 : 0.92), print };
    const point = basis(site);
    for (const depth of [0, cup ? 2.45 : 0.3]) for (let i = -5; i <= 5; i++) {
      const [x, , z] = point(i, 0, depth);
      const near = t.nearest(x, z);
      if (Math.hypot(x - near.x, z - near.z) < t.half + 0.95) return false;
    }
    sites.push(site);
    return true;
  }
  if (t.cup) {
    for (let d = 8; d <= 44; d += 2) {
      const finish = t.cup.finish + d;
      const gate = Math.round(finish / t.spacing) * t.spacing;
      if (Math.abs(t.delta(finish, gate)) < 9 || Math.abs(t.delta(finish, gate - 6)) < 8) continue;
      if (place(finish, -1, 5) || place(finish, 1, 5)) break;
    }
  }
  const from = (t.cup?.spawn ?? 0) + 35;
  const to = (t.cup?.finish ?? t.length) - 25;
  const step = t.cup ? 61 : 94;
  for (let s = from, i = 0; s < to; i++, s += step) {
    const side = i % 2 ? 1 : -1;
    const print = (i + t.id) % 5;
    for (const d of [0, 12, -9]) {
      const at = s + d;
      if (at < 36 || Math.abs(t.delta(at, Math.round((at + 3) / t.spacing) * t.spacing - 3)) < 12) continue;
      if (t.clips.some(p => Math.abs(p.s - at) < 12)) continue;
      const zone = t.cup?.zones.find(z => at > z.start - 10 && at < z.end + 6);
      if (zone ? place(at, -zone.side, print) : place(at, side, print) || place(at, -side, print)) break;
    }
  }
  return sites;
}

export function winterMeet(track, { plain, lit, flags, shade }, theme = track.theme) {
  for (const site of boardSites(track)) {
    const { print, angle } = site;
    const stage = print === 5, base = stage ? 2.53 : 0.82;
    const top = base + 2.34, p = basis(site);
    const box = (u, y, f, w, h, d, color) =>
      plain.box(...p(u, y, f), w, h, d, color, [0, -angle, 0]);
    const strip = (u, y, f, w, h, color) =>
      lit.quad(p(u, y, f), p(u + w, y, f), p(u + w, y + h, f), p(u, y + h, f), color);
    const dark = 0x182737;
    const left = -width / 2, right = -left;
    for (const s of [-1, 1]) box(s * 3.78, base / 2, 0, 0.13, base + 0.25, 0.16, dark);
    box(0, base + 1.17, 0, width + 0.06, 2.4, 0.19, dark);
    box(0, top + 0.065, 0, width + 0.14, 0.13, 0.34, 0xe9f3ff);
    const u = (print % 2) * 0.5;
    const v = 0.75 - Math.floor(print / 2) * 0.25;
    flags.quad(
      p(left, base, 0.12), p(right, base, 0.12), p(right, top, 0.12), p(left, top, 0.12), 0xffffff,
      [[u + 0.005, v - 0.242], [u + 0.495, v - 0.242], [u + 0.495, v - 0.008], [u + 0.005, v - 0.008]]
    );
    // Reflective print under the spotlights in the dark. Bake the boost
    // into the four corners to avoid another emissive pass.
    if (theme >= 3) {
      for (let i = flags.col.length - 12; i < flags.col.length; i++) flags.col[i] *= 2.6;
    }
    for (const s of [-1, 1]) strip(s * 3.32 - 1.04, top - 0.02, 0.18, 2.08, 0.067, 0xffecc5);
    if (!stage) continue;
    // The three medal plinths double as a backdrop for the open-ice pit.
    shade(site.x, site.z, 10.1, 6.4, -0.053);
    for (const [pos, rank, h, medal] of [
      [-1, 2, 1.83, 0xc0ddff], [0, 1, 2.18, 0xffbc36], [1, 3, 1.54, 0xff8641],
    ]) {
      const x = pos * 2.68;
      box(x, h / 2 - 0.06, 1.22, 2.64, h + 0.12, 2.08, dark);
      box(x, h - 0.02, 1.22, 2.66, 0.12, 2.17, medal);
      strip(x - 1.27, h - 0.22, 2.28, 2.54, 0.08, medal);
      const y = h - 1.06;
      if (rank !== 1)
        for (const j of [0, 1, 2]) strip(x - 0.27, y + j * 0.31, 2.29, 0.54, 0.1, medal);
      strip(x + 0.16, y + 0.31, 2.29, 0.11, 0.41, medal);
      strip(x + (rank === 2 ? -0.27 : 0.16), y, 2.29, 0.11, 0.41, medal);
      if (rank === 1) strip(x - 0.007, y + 0.61, 2.29, 0.2, 0.11, medal);
    }
  }
}
