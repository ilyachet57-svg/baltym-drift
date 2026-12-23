import { dimensions, TRACK } from './dimensions.js';
import { smooth } from './math.js';

// Visual half-track, in metres. The same offset is used by the tyres, the
// contact shadow and the distant mesh. Physics keeps its stock hardpoints.
export function wheelOffset(cfg) {
  return cfg.shell === 3 ? 0.048 : cfg.shell ? 0.02 : 0;
}

export function wheelTrack(cfg, axle) {
  return TRACK[axle] + wheelOffset(cfg);
}

// The flare tucks back in at the sill. Keep its outer edge smooth where
// the door swage and recessed stone guard run under the mounting flange.
export function fenderReach(cfg, y) {
  const width = cfg.shell === 3 ? 0.067 : 0.037;
  return dimensions(cfg.model).half + width - 0.042 * (1 - smooth(0.224, 0.555, y));
}
