// The static dashboard uses the game's own diagrams, badges and colours.
// During development this is served directly. For GitHub Pages release.mjs
// exports just the resulting data, with no simulation or WebGL imports.
import { avatar, avatarLabels } from '../src/avatars.js';
import { icon } from '../src/icons.js';
import { CARS } from '../src/specs.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { HONORS } from '../src/cup-honors.js';
import { CUT, FILL } from '../src/cup-series.js';

function outline(track) {
  const b = track.bounds;
  const k = Math.min(80 / (b.maxX - b.minX), 48 / (b.maxZ - b.minZ));
  const point = (s) => {
    const p = track.at(s);
    return [46 + (p.x - (b.minX + b.maxX) / 2) * k, 30 + (p.z - (b.minZ + b.maxZ) / 2) * k].map(
      (x) => +x.toFixed(1)
    );
  };
  const path = (start, d, n) =>
    'M' + Array.from({ length: n + 1 }, (_, i) => point(start + (i * d) / n).join(',')).join('L');
  const c = track.cup;
  const [x, y] = point(c.start);
  return (
    '<svg viewBox="0 0 92 60" aria-hidden="true" focusable="false" class="outline">' +
    '<path d="' +
    path(0, track.length, 82) +
    'Z" stroke="#587187" stroke-width="3"/>' +
    '<path d="' +
    path(c.start, c.length, 36) +
    '" stroke="currentColor" stroke-width="4"/>' +
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="3" stroke="#09131e" stroke-width="1" fill="#fff"/></svg>'
  );
}
export const kit = {
  tracks: CUP_TRACKS.map((t) => ({
    name: t.name,
    label: t.cup.label,
    metres: t.cup.length,
    angle: t.cup.angle,
    map: outline(t),
  })),
  cars: CARS.map((c) => 'ВАЗ-' + c.id),
  awards: HONORS.map(({ name, detail, key, goal, icon: id }) => ({ name, detail, key, goal, art: icon(id) })),
  avatars: avatarLabels.map((_, n) => avatar(n)),
  cutoff: CUT,
  fill: FILL,
};
