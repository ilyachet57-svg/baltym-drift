import { laneAt, TRANSFER } from './cup-course.js';

const fix = (n) => +n.toFixed(1);
export const mark = (n) => Number(n).toFixed(1).replace('.', ',');
export const turnName = (side) => (side > 0 ? 'вправо' : 'влево');
const arrow = (side) => (side > 0 ? '→' : '←');
export function instruction(zone) {
  const side = zone.side > 0 ? 'справа' : 'слева';
  if (zone.kind === 'OZ') return 'Веди корму по всей внешке ' + side + ' · ' + (zone.end - zone.start) + ' м';
  if (zone.kind === 'IC') return 'Подведи морду вплотную к конусу ' + side;
  return 'Touch & Go · чиркни кормой ' + side + ' один раз';
}
export function heatName(cup) {
  if (cup.type === 'demo') return 'Показ';
  if (cup.type === 'train') return 'Пристрелка';
  if (cup.type === 'live') return 'Онлайн · ' + (cup.roundName || 'Q' + cup.attempt);
  if (cup.type === 'qual') return 'Квала ' + cup.attempt + '/2';
  return (cup.lead ? 'Лидер' : 'Погоня') + ' ' + cup.heat + '/2';
}
export function callout(run) {
  const { plan, lineJudge: j, approach: s } = run;
  if (s < plan.start || (!j.placed && s < plan.start + 5))
    return [
      'Постановка ' + arrow(plan.first),
      s < plan.start ? Math.ceil(plan.start - s) + ' м' : 'Сейчас',
      '#75fff0',
    ];
  const zone = j.active;
  for (let i = 0; i < plan.switches.length; i++) {
    const at = plan.switches[i];
    if (s >= at - TRANSFER - 8 && s <= at + 5 && (!zone || zone.centre > at))
      return [
        'Перекладка ' + arrow(i % 2 ? plan.first : -plan.first),
        s < at - TRANSFER ? Math.ceil(at - s - TRANSFER) + ' м' : 'Сейчас',
        '#84bcff',
      ];
  }
  if (!run.lead && zone) return ['Зазор', null, '#75fff0'];
  if (!zone) return ['Финиш', Math.max(0, Math.ceil(plan.finish - s)) + ' м', '#ffffff'];
  const dx = zone.start - s;
  const value = dx > 1 ? Math.ceil(dx) + ' м' : Math.round(j.fills[zone.index] * 100) + '%';
  return [zone.label + ' · ' + zone.part + ' ' + arrow(zone.side), value, zone.color];
}

export function sampleCourse(t) {
  const plan = t.cup;
  const points = [];
  for (let s = plan.spawn; s < plan.finish; s += 2) points.push(t.at(s));
  points.push(t.at(plan.finish));
  return points;
}

// Fit the surveyed sector rather than shrinking an entire lake lap into a
// thumbnail. Keep the start on the left and the finish on the right.
export function sectorProjection(t, points, w, h, pad) {
  const a = points[0],
    b = points[points.length - 1],
    angle = Math.atan2(b.z - a.z, b.x - a.x);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const x = (p) => c * (p.x - a.x) + s * (p.z - a.z);
  const y = (p) => -s * (p.x - a.x) + c * (p.z - a.z);
  const xx = points.map(x),
    yy = points.map(y);
  const l = Math.min(...xx),
    r = Math.max(...xx),
    u = Math.min(...yy),
    d = Math.max(...yy);
  const scale = Math.min((w - 2 * pad) / (r - l + 2 * t.half), (h - 2 * pad) / (d - u + 2 * t.half));
  const pos = (p) => [
    fix(w / 2 + scale * (x(p) - (l + r) * 0.5)),
    fix(h / 2 + scale * (y(p) - (u + d) * 0.5)),
  ];
  return { pos, scale, angle };
}

export function scheme(t, select = 0) {
  const plan = t.cup;
  const points = sampleCourse(t);
  const { pos, scale } = sectorProjection(t, points, 344, 166, 15);
  const project = (u, d) => pos(t.at(u, d));
  const at = (s, d = 0) => project(s, d).join(' ');
  const path = points.map((p) => pos(p).join(' ')).join(' ');
  const guide = points.map((_, i) => at(plan.spawn + i * 2, laneAt(plan, plan.spawn + i * 2))).join(' ');
  const [x, y] = project(plan.spawn);
  const [a, b] = project(plan.finish);
  const width = fix(t.width * scale);
  const stroke = (color, w, coords = path, extra = '') =>
    '<polyline points="' + coords + '" stroke="' + color + '" stroke-width="' + w + '" ' + extra + '/>';
  const gate = (s, w) => [at(s, -w), at(s, w)].join(' ');
  let svg =
    '<svg class="cupPlan" viewBox="0 0 344 166" aria-label="Схема конфига · ' + t.name + '" role="img">';
  svg +=
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    stroke('#061424', width + 6) +
    stroke('#5a7c93', width + 2) +
    stroke('#28465e', width);
  svg +=
    stroke('#daeff8', 1.45, guide, 'stroke-dasharray="3 4"') +
    stroke('#63ffe1', 2, gate(plan.start, t.half + 2));
  for (const s of plan.switches) svg += stroke('#75aeff', 2, gate(s, t.half + 4), 'stroke-dasharray="2 3"');
  for (const z of plan.zones) {
    const coords = [];
    for (let s = z.start; s <= z.end; s++) coords.push(at(s, z.side * z.edge));
    svg += stroke(z.color, 4.5, coords.join(' '));
  }
  svg += '</g><circle cx="' + x + '" cy="' + y + '" r="5.1" fill="#ff5926" stroke="#fff" stroke-width="2"/>';
  svg +=
    '<g transform="translate(' +
    a +
    ' ' +
    b +
    ')"><path d="M0 4V-12" stroke="#fff" stroke-width="1.8"/><path d="M1 -12h12v8H1Z" fill="#fff"/><path d="M1 -12h4v4H1Zm4 4h4v4H5Zm4 -4h4v4H9Z" fill="#061424"/></g>';
  for (const z of plan.zones) {
    const [x, y] = project(z.centre, z.side * (z.edge + (z.kind === 'IC' ? 0 : 2)));
    const active = z.index === select;
    svg += '<g transform="translate(' + x + ' ' + y + ')">';
    if (active) svg += '<circle r="13" fill="#051c28" stroke="#fff" stroke-width="1.6"/>';
    svg +=
      '<circle r="9" stroke="#071a2a" stroke-width="1.5" fill="' +
      z.color +
      '"/><text y="3.9" fill="#092135" text-anchor="middle" font-size="11.5" font-weight="850">' +
      (z.index + 1) +
      '</text></g>';
  }
  return svg + '</svg>';
}
