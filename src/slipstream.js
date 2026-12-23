import { smooth } from './math.js';
import { black, white, rubber, satin, charcoal, skin } from './panels.js';

// Sections run from left to right. Close both ends and keep the folds hard,
// but let reflections flow across the curved span of a moulded lip.
function solid(batch, color, sections, edging = null) {
  batch.face(sections[0].slice().reverse(), color);
  const end = sections.at(-1);
  // Both caps fan out from the last point, inside the return of the lip.
  batch.face([end.at(-1), ...end.slice(0, -1)], color);
  for (let i = 0; i < sections[0].length; i++) {
    const j = (i + 1) % sections[0].length;
    const edge = edging?.[i];
    if (sections.length > 2 && !edge && color === white) {
      skin(batch, [sections.map((s) => s[j]), sections.map((s) => s[i])]);
    } else {
      for (let k = 1; k < sections.length; k++) {
        const a = sections[k - 1], b = sections[k];
        (edge || batch).quad(a[i], a[j], b[j], b[i], edge ? rubber : color);
      }
    }
  }
}

function plate(batch, color, x, thickness, profile) {
  solid(batch, color, [x - thickness / 2, x + thickness / 2].map((u) =>
    profile.map(([y, z]) => [u, y, z])
  ));
}

// Same transverse crown, ribs and rolled rear edge as the steel boot.
// Only the last quarter metre is used. The feet overlap it by a few mm.
function deck(b, form, x, z) {
  const y = form.height(z);
  const u = Math.abs(x) / form.sideAt(1, y, z)[0];
  const t = Math.max(0, (b.size.rear - z) / (b.size.rear - b.size.rearFoot + 0.043));
  return y + (b.classic ? 0.023 : 0.017) * (1 - u * u) + 0.002 * (1 - t) ** 22
    + 0.006 * smooth(0.009, 0.13, t) * smooth(0.84, 0.794, u) * smooth(0.42, 0.799, u);
}

function span(low) {
  return low ? [-1, -0.8, 0, 0.8, 1] : [-1, -0.966, -0.9, -0.8, -0.58, -0.3, 0, 0.3, 0.58, 0.8, 0.9, 0.966, 1];
}

function bootLip(b, form, duck) {
  const section = duck
    ? [[0.024,-0.009],[0.219,-0.009],[0.212,0.008],[0.143,0.025],[0.039,0.106],
       [0.012,0.118],[-0.001,0.113],[0.009,0.066]]
    : [[0.023,-0.009],[0.144,-0.009],[0.143,0.004],[0.114,0.013],[0.046,0.056],
       [0.024,0.059],[0.015,0.052],[0.018,0.037]];
  const sections = span(b.low).map((u) => {
    const x = u * (b.classic ? 0.652 : 0.659);
    const sweep = u ** 6;
    return section.map(([forward, lift]) => {
      const z = b.size.rear - forward - sweep * (0.057 - forward * 0.22);
      return [x, deck(b, form, x, z) + (lift > 0 ? lift * (1 - 0.72 * sweep) : lift), z];
    });
  });
  solid(b.paint, white, sections, duck ? null : { 4: b.trim, 5: b.trim, 6: b.trim });
}

// The 2104 has no boot shelf. The mounting shoes clamp to the narrow
// moving steel stiles outside the window seal, below the hinge covers.
// Their sloped rear faces provide a datum for either a visor or uprights.
function hatchShoes(b) {
  const rear = (y) => b.size.roof + (1.303 - y) * (b.size.rearFoot - b.size.roof) / 0.439 + 0.03;
  for (const s of [-1, 1]) {
    const x = 0.605 * s;
    plate(b.trim, rubber, x, 0.028, [
      [1.194, rear(1.194) - 0.038], [1.278, rear(1.278) - 0.038],
      [1.278, rear(1.278)], [1.194, rear(1.194)],
    ]);
    if (!b.low) for (const y of [1.204, 1.268])
      b.metal.pipe([x, y, rear(y) - 0.004], [x, y + 0.003, rear(y) + 0.004], 0.006, satin, 6);
  }
  return rear;
}

function visor(b, duck, rear) {
  const z = b.size.roof;
  const length = duck ? 0.251 : 0.175;
  const kick = duck ? 0.037 : -0.006;
  const sections = span(b.low).map((u) => {
    const x = u * 0.641;
    const y = 1.357 - 0.018 * u ** 2;
    const end = z + length - 0.031 * u ** 6;
    return [
      [x,y - 0.011,z + 0.052], [x,y + 0.003,z + 0.045], [x,y + 0.012,z + 0.067],
      [x,y + 0.015 + kick,end - 0.023], [x,y + 0.012 + kick,end],
      [x,y - 0.002 + kick,end], [x,y - 0.017,z + 0.105],
    ];
  });
  solid(duck ? b.paint : b.trim, duck ? white : rubber, sections, duck ? { 4: b.trim } : null);
  for (const s of [-1, 1])
    plate(duck ? b.paint : b.trim, duck ? white : rubber, 0.605 * s, 0.017, [
      [1.216, rear(1.216) - 0.007], [1.256, rear(1.256) - 0.007],
      [1.338, z + 0.064], [duck ? 1.361 : 1.338, z + (duck ? 0.18 : 0.13)], [1.245, z + 0.137],
    ]);
}

function bootShoes(b, form, z) {
  const y = (dz) => deck(b, form, 0.46, z + dz);
  for (const s of [-1, 1]) {
    const x = s * 0.46;
    plate(b.trim, rubber, x, 0.058, [
      [y(-0.109) - 0.007, z - 0.109], [y(-0.109) + 0.009, z - 0.109],
      [y(-0.041) + 0.012, z - 0.041], [y(0.026) + 0.009, z + 0.026],
      [y(0.026) - 0.007, z + 0.026],
    ]);
    if (!b.low) for (const dz of [-0.094, 0.011])
      b.metal.pipe([x, y(dz) + 0.007, z + dz], [x, y(dz) + 0.016, z + dz], 0.008, satin, 6);
  }
  return y;
}

function raceWing(b, form, twin, rear) {
  const z = b.wagon ? b.size.roof + 0.22 : b.size.rear - 0.107;
  const foot = b.wagon ? null : bootShoes(b, form, z);
  const y = b.wagon ? 1.418 : foot(-0.045) + (twin ? 0.232 : 0.184);
  const width = (b.wagon ? 0.692 : 0.748) + (twin ? 0.023 : 0);
  const levels = twin ? [[0, 0, 1], [0.09, 0.041, 0.76]] : [[0, 0, 1]];
  for (const [dy, dz, scale] of levels) {
    const foil = [[-0.007,-0.105],[0.003,-0.093],[0.01,-0.054],[0.025,0.072],
      [0.031,0.1],[0.022,0.1],[-0.002,0.04],[-0.022,-0.046],[-0.019,-0.09]];
    const paint = !twin || dy > 0;
    const sections = [-width, width].map((x) =>
      foil.map(([h, d]) => [x, y + dy + scale * h, z + dz + scale * d])
    );
    solid(paint ? b.paint : b.trim, paint ? white : charcoal, sections, { 4: b.trim });
  }
  for (const s of [-1, 1]) {
    const x = s * (b.wagon ? 0.605 : 0.46);
    const base = (t) => b.wagon
      ? [1.257 - t * 0.042, rear(1.257 - t * 0.042) - 0.006]
      : [foot(-0.08 + t * 0.078) + 0.005, z - 0.08 + t * 0.078];
    // Two blades share a shoe and a saddle. Leave the middle cut out.
    const top = (dz) => [y - 0.008 + dz * 0.24, z + dz];
    plate(b.trim, charcoal, x, 0.013, [base(0), top(-0.063), top(-0.03), base(0.32)]);
    plate(b.trim, charcoal, x, 0.013, [base(0.64), top(0.012), top(0.041), base(1)]);
    plate(b.trim, black, x, 0.043, [
      [y - 0.032, z - 0.069], [y - 0.015, z - 0.069],
      [y + 0.006, z + 0.046], [y - 0.011, z + 0.046],
    ]);
    const lift = twin ? 0.09 : 0;
    const extension = twin ? 0.026 : 0;
    plate(b.trim, black, s * (width + 0.003), 0.01, [
      [y - 0.021,z - 0.116], [y + 0.014,z - 0.116], [y + 0.04 + lift,z - 0.041],
      [y + 0.061 + lift,z + 0.104 + extension], [y + 0.04 + lift,z + 0.121 + extension],
      [y - 0.028,z + 0.094], [y - 0.047,z - 0.067],
    ]);
    if (!b.low) for (const [dy, dz, scale] of levels) for (const d of [-0.061, 0.036]) {
      const p = (dx) => [s * (width + dx), y + dy + d * 0.14 * scale, z + dz + d * scale];
      b.metal.pipe(p(0.004), p(0.013), 0.006, satin, 6);
    }
  }
}

// All surfaces go to the joint-6 batches supplied by shell(), including the
// brackets and hardware. No additional scene nodes or per-frame updates.
export function spoilers(b, form) {
  if (b.custom?.spoiler) {
    const rear = b.wagon ? hatchShoes(b) : null;
    if (b.custom.spoiler === 1) {
      // Low black rubber lip fixed to the trailing edge. The wagon carries
      // a short upper visor on the tailgate rather than a saloon boot lip.
      if (b.wagon) return visor(b, false, rear);
      const shape = span(b.low).map(u=>{
        const x=u*.65, z=b.size.rear-.024-.043*u**6;
        const y=deck(b,form,x,z);
        return [[x,y-.008,z-.059],[x,y+.01,z-.057],[x,y+.047,z+.017],
          [x,y+.045,z+.026],[x,y+.012,z+.013],[x,y-.007,z]];
      });
      solid(b.trim,rubber,shape);
      return;
    }
    raceWing(b,form,true,rear);
    // Matching bridge between the two blades, tied to the boot-lid joint.
    const z=b.wagon?b.size.roof+.22:b.size.rear-.107;
    const y=b.wagon?1.418:deck(b,form,.46,z-.045)+.232;
    for(const s of [-1,1])
      plate(b.metal,satin,s*.283,.012,[[y,z-.052],[y+.1,z-.026],[y+.093,z+.066],[y,z+.037]]);
    return;
  }
  const id = b.cfg.wing;
  if (id === 1) return;
  const rear = b.wagon ? hatchShoes(b) : null;
  if (id === 2 || id === 4) raceWing(b, form, id === 4, rear);
  else if (b.wagon) visor(b, id === 3, rear);
  else bootLip(b, form, id === 3);
}
