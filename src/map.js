import { sampleCourse, sectorProjection } from './cup-guide.js';
import { BAYS, RINGS, SLALOM, FESTIVE_FIR } from './plaza.js';
import { firPin } from './fir-symbol.js';
import { number } from './math.js';
import { ZONE_HALF } from './clip-guide.js';

export function projection(track, w = 150, h = 100, pad = 10) {
  const b = track.bounds;
  const scale = Math.min((w - 2 * pad) / (b.maxX - b.minX), (h - 2 * pad) / (b.maxZ - b.minZ));
  return (p) => [(p.x - track.cx) * scale + w / 2, (p.z - track.cz) * scale + h / 2];
}
export function mapSVG(track, cols = 144, rows = 106) {
  const pos = projection(track, cols, rows, 9);
  const path = track.path
    .filter((p, i) => i % 3 === 0 || (track.sprint && i === track.path.length - 1))
    .map((p) =>
      pos(p)
        .map((x) => +x.toFixed(1))
        .join(',')
    )
    .join(' ');
  const [sx, sy] = pos(track.path[0]);
  const [fx, fy] = pos(track.path.at(-1));
  const finish = track.sprint ? `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)})">
    <rect x="-8" y="-8" width="16" height="16" rx="2" fill="#fff" stroke="#0a2135" stroke-width="2"/>
    <path fill="#0a2135" d="M-7 -7H0V0H-7ZM0 0H7V7H0Z"/></g>` : '';
  return (
    '<svg class="map" viewBox="0 0 ' +
    cols +
    ' ' +
    rows +
    '" aria-hidden="true"><' + (track.sprint ? 'polyline' : 'polygon') + ' points="' +
    path +
    '" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="6" stroke-linejoin="round"/><circle cx="' +
    sx +
    '" cy="' +
    sy +
    '" r="8" fill="#ff541f" stroke="#fff" stroke-width="3"/>' + finish + '</svg>'
  );
}
export function distance(track) {
  return number(track.length) + ' м';
}

export class MiniMap {
  constructor(canvas, t) {
    this.track = t;
    const path = t.cup ? sampleCourse(t) : t.path;
    const sector = t.cup && sectorProjection(t, path, 240, 194, 16);
    this.pos = sector ? sector.pos : projection(t, 240, 194, 18);
    this.rotation = sector?.angle || 0;
    this.marks = t.cup?.zones.map((z) => this.pos(t.at(z.centre, z.side * z.edge)));
    if (!t.cup && !t.school && !t.arena)
      this.outside = t.clips?.map(z => this.pos(t.at(z.s, z.side * (t.half - 1))));
    this.g = canvas.getContext('2d');
    this.path = new Path2D();
    this.points = path.map((p) => this.pos(p));
    for (const p of this.points) this.path.lineTo(...p);
    if (!t.cup && !t.sprint) this.path.closePath();
    this.progress = new Path2D();
    this.visited = 0;
  }
  draw(run, others) {
    const g = this.g;
    g.clearRect(0, 0, 240, 194);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.strokeStyle = '#0a1222aa';
    if (this.track.arena) {
      g.fillStyle = '#5386a956';
      g.fill(this.path);
    }
    g.lineWidth = this.track.arena ? 6 : 13;
    g.stroke(this.path);
    g.lineWidth = this.track.arena ? 2.5 : 6;
    g.strokeStyle = '#f6fcffcf';
    g.stroke(this.path);
    const cup = this.track.cup;
    const fraction = cup
      ? Math.max(0, Math.min(1, (run.approach - cup.spawn) / (cup.finish - cup.spawn)))
      : run.fraction;
    const count = Math.round(fraction * this.points.length);
    // Append only newly passed segments. Rebuild at the lap boundary
    // or when scrubbing a replay backwards.
    if (count < this.visited) {
      this.visited = 0;
      this.progress = new Path2D();
    }
    while (this.visited < count) this.progress.lineTo(...this.points[this.visited++]);
    g.lineWidth = 6;
    g.strokeStyle = '#ff5424';
    g.stroke(this.progress);
    const dot = (pt, c, r) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(...pt, r, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = '#182234';
      g.stroke();
    };
    if (this.track.arena) {
      firPin(g, ...this.pos(FESTIVE_FIR), 20);
      for (const p of RINGS) {
        const [x, z] = this.pos(p);
        const r = this.pos({ x: p.x + p.r, z: p.z })[0] - x;
        g.beginPath();
        g.arc(x, z, r, 0, 2 * Math.PI);
        g.strokeStyle = '#dff7fdc4';
        g.lineWidth = 2.2;
        g.stroke();
        dot([x, z], '#e5793b', 2.7);
      }
      for (const p of SLALOM) dot(this.pos(p), '#f7f5eb', 1.95);
      for (const p of BAYS) {
        const [x, z] = this.pos(p);
        g.fillStyle = '#88d8fc';
        g.fillRect(x - 1.5, z - 3, 2.7, 5);
      }
    } else if (cup) {
      const j = run.lineJudge;
      dot(this.points[this.points.length - 1], '#fff', 6);
      for (const z of cup.zones) {
        const i = z.index;
        const ink = i < j.next
          ? j.fills[i] >= .75 ? '#91ffd1' : j.fills[i] > 0 ? '#ffd06a' : '#ff695c'
          : z.color;
        if (i === j.next) dot(this.marks[i], '#fff', 12);
        dot(this.marks[i], ink, i === j.next ? 9 : 6.5);
      }
    } else {
      dot(this.points[0], '#fff', 6);
      if (this.outside && run.clips) {
        for (let i = 0; i < this.outside.length; i++) {
          const zone = this.track.clips[i];
          const hit = run.clips.has(zone);
          const passed = run.started && run.distance >= 0 && run.near?.s >= zone.s + ZONE_HALF;
          dot(this.outside[i], hit ? '#78ffcf' : passed ? '#ff8961' : '#ffcd56', hit ? 5.3 : 4.1);
        }
      }
    }
    if (this.track.sprint) {
      const [x, y] = this.points.at(-1);
      g.fillStyle = '#fff';
      g.fillRect(x - 9, y - 9, 18, 18);
      g.fillStyle = '#102030';
      g.fillRect(x - 8, y - 8, 8, 8);
      g.fillRect(x, y, 8, 8);
    }
    for (const o of others)
      if (o.id !== run.focusId) dot(this.pos(o), '#5afff3', this.track.arena ? 4.65 : 8);
    const friend = run.focusId && others.find((o) => o.id === run.focusId);
    if (friend) dot(this.pos(friend), '#ffda3c', 9);
    const c = run.car;
    g.save();
    g.translate(...this.pos(c));
    g.rotate(c.yaw - this.rotation);
    g.fillStyle = '#ff501a';
    g.strokeStyle = 'white';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -14);
    g.lineTo(9.5, 9);
    g.lineTo(0, 6);
    g.lineTo(-9.5, 9);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
}
