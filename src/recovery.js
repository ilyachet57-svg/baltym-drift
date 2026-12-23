import { black, satin, white } from './panels.js';
import { strapColor, strapX } from './winter-trim.js';

// The strip first bends down over the slot, then rolls into a vertical
// loop. Each station is [drop, offset in the loop plane, twist]. The
// doubled neck is sewn together; the centre below it is open.
const weave = [
  [0.048, 0.002, 0], [0.065, 0.005, 0.45], [0.083, 0.015, 0.89],
  [0.099, 0.032, 1], [0.118, 0.04, 1], [0.138, 0.037, 1],
  [0.154, 0.024, 1], [0.162, 0, 1], [0.154, -0.024, 1],
  [0.138, -0.037, 1], [0.118, -0.04, 1], [0.099, -0.032, 1],
  [0.083, -0.015, 0.89], [0.065, -0.005, 0.45], [0.048, -0.002, 0],
];
const coarse = weave.filter((_, i) => [0,2,4,6,7,8,10,12,14].includes(i));

export function strap({ cfg, size, classic, low, trim, metal }, front) {
  const x = strapX(cfg, front), dir = front ? -1 : 1;
  const z = (front ? size.nose : size.tail) - dir * (classic && !cfg.kit ? 0.051 : 0);
  const local = (u, drop, depth) => [x + u, 0.367 - drop, z + dir * depth];
  const bright = strapColor[cfg.tow], shade = cfg.tow === 2 ? 0xcc8305 : 0xad100f;
  trim.box(...local(0,0,0.003),0.099,0.037,0.022,black);
  if (!low) {
    for (const sign of [-1,1]) {
      const bolt = [];
      for (let i=0; i<6; i++) {
        const a = i * Math.PI / 3;
        bolt.push(local(sign*0.039 + 0.006*Math.cos(a),0.006*Math.sin(a),0.015));
      }
      metal.face(bolt,satin);
    }
  }
  let edge = [-0.025,0.025].map(w=>local(w,0,0.013));
  const next = (row, tint) => {
    trim.quad(edge[0],edge[1],row[1],row[0],tint);
    edge = row;
  };
  if (!low) next([-0.025,0.025].map(w=>local(w,0.002,0.051)),bright);
  next([-0.025,0.025].map(w=>local(w,0.013,0.061)),bright);
  for (const [drop, offset, twist] of low ? coarse : weave) {
    const a = twist * 1.25, c = Math.cos(a), s = Math.sin(a);
    next([-0.025,0.025].map(w=>local(
      w*c - s*offset, drop, 0.06 + w*s + c*offset
    )), offset < 0 ? shade : bright);
  }
  if (!low) {
    next([-0.025,0.025].map(w=>local(w,0.017,0.056)),shade);
    next([-0.025,0.025].map(w=>local(w,0.009,0.013)),shade);
    for (const drop of [0.025,0.033]) {
      const stitch = (w,y) => local(w,y,0.0635);
      trim.quad(stitch(-0.02,drop),stitch(0.02,drop),stitch(0.02,drop+0.003),stitch(-0.02,drop+0.003),white);
    }
  }
}
