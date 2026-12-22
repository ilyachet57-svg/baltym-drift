import { clamp, mix } from './math.js';
import { TRACKS } from './tracks.js';

// Distances are surveyed along each lake route, in metres. A positive side
// is on the driver's right. The named part of the car has to reach the mark.
export const CLIP = {
  OZ: { name: 'Внешняя зона', call: 'Веди корму', part: 'корма', color: '#41ece3' },
  IC: { name: 'Внутренний клип', call: 'Подведи морду', part: 'морда', color: '#ff8050' },
  TG: { name: 'Touch & Go', call: 'Чиркни кормой', part: 'касание', color: '#ffda70' },
};
const oz = (start, end, side) => ({ kind: 'OZ', start, end, side });
const clip = (at, side) => ({ kind: 'IC', start: at - 2, end: at + 2, side });
const touch = (at, side) => ({ kind: 'TG', start: at - 4, end: at + 4, side });

// There is room for the second axle to clear a clip before every transition.
const stages = [
  {
    label: 'Дуга',
    spawn: -8,
    start: 56,
    finish: 280,
    first: 1,
    switches: [],
    angle: 28,
    zones: [oz(73, 94, -1), touch(135, -1), oz(179, 198, -1), clip(257, 1)],
  },
  {
    label: 'Связка',
    spawn: 63,
    start: 126,
    finish: 415,
    first: 1,
    switches: [204, 322],
    angle: 32,
    zones: [oz(144, 170, -1), clip(221, -1), oz(262, 282, 1), touch(301, 1), clip(341, 1), oz(386, 403, -1)],
  },
  {
    label: 'Хайспид',
    spawn: 322,
    start: 402,
    finish: 778,
    first: 1,
    switches: [607],
    angle: 33,
    zones: [oz(418, 439, -1), clip(511, 1), touch(578, -1), clip(626, -1), oz(684, 709, 1), touch(758, 1)],
  },
  {
    label: 'Техничка',
    spawn: 613,
    start: 683,
    finish: 1052,
    first: -1,
    switches: [748, 883, 953],
    angle: 35,
    zones: [
      oz(697, 726, 1),
      clip(772, 1),
      oz(818, 842, -1),
      touch(865, -1),
      oz(913, 933, 1),
      clip(972, 1),
      oz(1016, 1036, -1),
    ],
  },
];
export const TRANSFER = 12;
export const CUP_TRACKS = stages.map((stage, id) => {
  const t = TRACKS[id];
  const zones = stage.zones.map((p, i) => {
    const inner = p.kind === 'IC';
    const edge = inner ? t.half * 0.57 : t.half - 0.7;
    return {
      ...p,
      ...CLIP[p.kind],
      edge,
      index: i,
      label: p.kind + (i + 1),
      centre: (p.start + p.end) / 2,
      turn: inner ? p.side : -p.side,
      weight: p.kind === 'OZ' ? 1.5 : 1,
    };
  });
  const cup = {
    ...stage,
    zones,
    length: stage.finish - stage.start,
    weight: zones.reduce((sum, z) => sum + z.weight, 0),
  };
  cup.judged = cup.length - 2 * TRANSFER * cup.switches.length;
  // Share the sampled path, trees and projection maths with normal laps.
  // Never mutate their poles, start gantry or clipping bonus list.
  return Object.assign(Object.create(t), { cup, clips: [] });
});

export function turnAt(plan, s) {
  let sign = plan.first;
  for (const centre of plan.switches) {
    if (s < centre - TRANSFER) break;
    if (s < centre + TRANSFER) return 0;
    sign = -sign;
  }
  return sign;
}

// Target for the car centre. Account for the swinging bumper, so the guide
// does not ask a driver to put the entire car inside the snow bank.
export function laneAt(plan, s) {
  let from = plan.spawn,
    offset = 0;
  for (const z of plan.zones) {
    const target = z.side * (z.edge - (z.kind === 'IC' ? 2 : 1.9));
    if (s < z.start) {
      const t = clamp((s - from) / (z.start - from));
      return mix(offset, target, t * t * (3 - 2 * t));
    }
    if (s <= z.end) return target;
    offset = target;
    from = z.end;
  }
  return offset;
}
