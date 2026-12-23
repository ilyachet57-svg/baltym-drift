import { clamp } from './math.js';

export const READY_LAYOUTS = ['Классика', 'Спорт', 'Левша'];
export const PIECES = {
  left: 'Влево',
  right: 'Вправо',
  slider: 'Ползунок',
  wheel: 'Руль',
  zero: 'Центр',
  gas: 'Газ',
  brake: 'Тормоз',
  hand: 'Ручник',
  clutch: 'Сцепление',
  up: 'Передача +',
  down: 'Передача −',
};
export const STANDARD_CONTROLS = Object.freeze({ assist: 0, gasMode: 'button', handMode: 'button', clutch: true });
export const smoothPedal = (settings) => settings.gasMode === 'smooth';
export const pedalAt = (y, top, height) => clamp((0.92 - (y - top) / Math.max(1, height)) / 0.84);
export const DEFAULT_HAND = 70;
export const autoBlip = (settings) => settings.handBlip ?? settings.assist === 2;
export const handLimit = (settings) => (settings.handStrength ?? DEFAULT_HAND) / 100;
// Both modes pull immediately and allow a horizontal throttle blip.
// Only the progressive lever releases pressure on a downward drag.
export const leverAt = (dy, height) => clamp(1 - (dy - 7) / Math.max(30, height * 0.94));
export const leverPull = (settings, dy, height) =>
  settings.handMode === 'smooth' ? leverAt(dy, height) : 1;
export const leverGas = (dx, width) => clamp((Math.abs(dx) - 13) / Math.max(42, width * 0.81));
export const padSide = (w, h) => (w > h ? 'wide' : 'tall');
const initialSide = () => ({ preset: 0, buttons: {} });
export function padLayouts(raw) {
  const layouts = { wide: initialSide(), tall: initialSide() };
  for (const [side, v] of Object.entries(layouts)) {
    const input = raw?.[side];
    if (!input) continue;
    if ([1, 2].includes(input.preset)) v.preset = input.preset;
    for (const key of Object.keys(PIECES)) {
      const row = input.buttons?.[key];
      if (Array.isArray(row) && row.length === 3 && row.every(Number.isFinite)) {
        v.buttons[key] = [clamp(row[0]), clamp(row[1]), clamp(row[2], 0.75, 1.35)];
      }
    }
  }
  return layouts;
}
export function drivingSettings(raw = {}) {
  return {
    gasMode: raw.gasMode === 'smooth' ? 'smooth' : STANDARD_CONTROLS.gasMode,
    handMode: raw.handMode === 'smooth' ? 'smooth' : STANDARD_CONTROLS.handMode,
    handStrength: Number.isFinite(raw.handStrength)
      ? clamp(Math.round(raw.handStrength), 0, 100)
      : DEFAULT_HAND,
    handClutch: raw.handClutch !== false,
    handBlip: typeof raw.handBlip === 'boolean' ? raw.handBlip : null,
    clutch: typeof raw.clutch === 'boolean' ? raw.clutch : STANDARD_CONTROLS.clutch,
    manual: raw.manual === true,
    strictClutch: raw.strictClutch === true,
    layouts: padLayouts(raw.layouts),
  };
}
export function encodeRect(r, w, h, scale = r.scale) {
  return [clamp(r.x / Math.max(1, w - r.w)), clamp(r.y / Math.max(1, h - r.h)), scale];
}
export function collides(a, b, pad = 3) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
}
// Use the nearest free corner or edge if a different screen size or a new
// pedal puts a button over another control. The instrument cluster goes last.
export function freePosition(here, placed, w, h, base) {
  const valid = (r) => !placed.some((other) => collides(r, other));
  if (valid(here)) return here;
  let best,
    score = Infinity;
  for (const pivot of base ? [here, base] : [here]) {
    for (const y of [pivot.y, 0, h - pivot.h, ...placed.flatMap((c) => [c.y + c.h + 5, c.y - pivot.h - 5])]) {
      for (const x of [
        pivot.x,
        0,
        w - pivot.w,
        ...placed.flatMap((c) => [c.x + c.w + 5, c.x - pivot.w - 5]),
      ]) {
        if (x < 0 || y < 0 || x > w - pivot.w || y > h - pivot.h) continue;
        const weight = (x - here.x) ** 2 + (y - here.y) ** 2 + (pivot.scale === here.scale ? 0 : 625);
        if (weight < score && valid({ ...pivot, x, y })) {
          best = { ...pivot, x, y };
          score = weight;
        }
      }
    }
  }
  return best ?? here;
}
export function pedalRects(settings, layout, w, h, wide, analog, tilt, autoFit = true) {
  const sport = layout.preset === 1,
    mirror = layout.preset === 2;
  const unit = Math.max(
    42,
    Math.min(w * (wide ? 0.105 : 0.181), h * (wide ? 0.295 : 0.184), wide ? 108 : 96)
  );
  const L = wide ? clamp(w * 0.028, 7, 36) : clamp(w * 0.024, 4, 16);
  const B = wide ? clamp(h * 0.056, 6, 24) : clamp(h * 0.042, 9, 29);
  const bottom = h - B;
  const results = {},
    base = {};
  function box(key, x, y, width, height) {
    const initialW = Math.max(key === 'zero' ? 74 : 42, width * unit),
      initialH = Math.max(42, height * unit);
    const cx = mirror ? w - x : x;
    const override = layout.buttons[key];
    const form = (k) => {
      const bw = Math.min(w, Math.max(42, initialW * k)),
        bh = Math.min(h, Math.max(42, initialH * k));
      return {
        x: clamp(cx - bw / 2, 0, w - bw),
        y: clamp(y - bh / 2, 0, h - bh),
        w: bw,
        h: bh,
        scale: k,
        unit: unit * k,
      };
    };
    base[key] = form(1);
    const r = form(override?.[2] || 1);
    if (override) {
      r.x = override[0] * (w - r.w);
      r.y = override[1] * (h - r.h);
    }
    results[key] = r;
  }
  const gH = smoothPedal(settings) ? 1.84 : 1.55;
  const r = w - L,
    gasCenter = r - unit * 0.52,
    other = r - unit * 1.624;
  const leftY = bottom - unit * (sport ? 0.64 : 0.5);
  const step = unit * 1.14;
  const left = L + unit * 0.5;
  const wheel = settings.controls === 'wheel';
  const diameter = wide ? 1.94 : 1.91;
  if (wheel) box('wheel', L + unit * diameter * .5, bottom - unit * diameter * .5, diameter, diameter);
  else if (analog) box('slider', L + unit * (wide ? 1.19 : 1.06), leftY, wide ? 2.38 : 2.12, 0.8);
  else {
    box('left', left + (mirror ? step : 0), leftY, 1, 1);
    box('right', left + (mirror ? 0 : step), leftY, 1, 1);
  }
  box('gas', gasCenter, bottom - unit * gH * 0.5, 1.04, gH);
  box('brake', other, bottom - unit * 0.505, 0.91, 1.01);
  const auxY = bottom - unit * (sport ? 1.67 : 1.49);
  const side = sport ? 'hand' : 'clutch';
  const opposite = sport ? 'clutch' : 'hand';
  if (!sport || settings.clutch) box(opposite, other, bottom - unit * 1.49, 0.97, 0.74);
  if (sport || settings.clutch) {
    if (wheel) box(side, L + unit * (wide ? 2.57 : .96), bottom - unit * (wide ? 1.43 : 2.54), 1.01, .72);
    else box(side, left + (tilt ? step : wide ? unit * 1.19 : step), auxY, 1.01, 0.72);
  }
  if (tilt) {
    const single = sport || settings.clutch;
    box(
      'zero',
      single ? left - unit * 0.04 : L + unit * 1.06,
      single && !wide ? auxY - unit : auxY,
      single ? 1 : 1.72,
      0.68
    );
  }
  if (settings.manual) {
    if (wide) {
      const x = r - unit * 2.675;
      box('up', x, bottom - unit * 1.425, 0.85, 0.82);
      box('down', x, bottom - unit * 0.458, 0.85, 0.82);
    } else {
      box('up', gasCenter, bottom - unit * 2.55, 0.93, 0.84);
      box('down', other, bottom - unit * 2.55, 0.93, 0.84);
    }
  }
  // After a rotation or enabling another pedal, resolve collisions in the
  // saved layout without rewriting the driver's original locations.
  const keys = Object.keys(results);
  if (autoFit) {
    const placed = [];
    for (const key of keys.sort((a, b) => +!!layout.buttons[b] - +!!layout.buttons[a])) {
      let here = results[key];
      here = results[key] = freePosition(here, placed, w, h, base[key]);
      placed.push(here);
    }
  }
  return results;
}
