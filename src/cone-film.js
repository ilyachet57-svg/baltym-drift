import { clamp, mix, wrap } from './math.js';
import { support } from './cones.js';

// Only track a cone while it moves. Each row is a tape frame and five
// pose values. Long silent stretches cost zero extra space, and the last
// resting pose survives the rollover of the three-minute car buffer.
const stride = 6;
export class ConeFilm {
  constructor() {
    this.rows = new Map();
    this.versions = [];
    this.revision = 0;
  }
  capture(field, frame, slots) {
    if (field.version === this.revision) return;
    this.revision = field.version;
    for (const q of field.items) {
      if (!q.version || q.version === this.versions[q.id]) continue;
      this.versions[q.id] = q.version;
      let data = this.rows.get(q.id);
      if (!data) this.rows.set(q.id, (data = []));
      data.push(frame, q.x, q.y, q.z, q.yaw, q.tilt);
      if (data.length > (slots + 120) * stride) data.splice(0, 120 * stride);
    }
  }
  apply(field, frame) {
    if (!field) return;
    for (const [id, data] of this.rows) {
      const q = field.items[id];
      if (!q) continue;
      const last = data.length / stride - 1;
      let lo = 0,
        hi = last;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (data[mid * stride] <= frame) lo = mid;
        else hi = mid - 1;
      }
      const i = lo * stride,
        j = lo === last ? i : i + stride;
      const initial = frame < data[0];
      // Never interpolate across a stationary interval. Angular tracks
      // may cross the 2π seam as a cone rolls onto its side.
      const f = data[j] - data[i] === 1 ? clamp(frame - data[i]) : 0;
      const x = initial ? q.homeX : mix(data[i + 1], data[j + 1], f);
      const z = initial ? q.homeZ : mix(data[i + 3], data[j + 3], f);
      const yaw = initial ? 0 : data[i + 4] + wrap(data[j + 4] - data[i + 4]) * f;
      const tilt = initial ? 0 : data[i + 5] + wrap(data[j + 5] - data[i + 5]) * f;
      const y = Math.max(support(tilt, q.k), initial ? 0 : mix(data[i + 2], data[j + 2], f));
      if (x === q.x && y === q.y && z === q.z && yaw === q.yaw && tilt === q.tilt) continue;
      q.x = x;
      q.y = y;
      q.z = z;
      q.yaw = yaw;
      q.tilt = tilt;
      q.dirty = true;
      field.version++;
    }
  }
  pack(start) {
    const rows = [];
    for (const [id, data] of this.rows) {
      let begin = 0;
      while (begin + stride < data.length && data[begin + stride] <= start) begin += stride;
      const a = new Float32Array(data.length - begin);
      for (let i = 0; i < a.length; i += stride) {
        a[i] = Math.max(0, data[begin + i] - start);
        for (let j = 1; j < stride; j++) a[i + j] = data[begin + i + j];
      }
      rows.push({ id, data: a });
    }
    return rows;
  }
  static restore(rows, count) {
    // An incompatible optional effect should not invalidate the car replay.
    if (!Array.isArray(rows) || rows.length > 180) return;
    const film = new ConeFilm();
    for (const row of rows) {
      if (!Number.isInteger(row?.id) || row.id < 0 || row.id >= 180 || film.rows.has(row.id)) return;
      const a = row.data;
      if (!(a instanceof Float32Array) || !a.length || a.length % stride || a.length > count * stride) return;
      for (let i = 0; i < a.length; i += stride) {
        if (!Number.isInteger(a[i]) || a[i] < 0 || a[i] >= count || (i && a[i - stride] >= a[i])) return;
        for (let j = 1; j < stride; j++) if (!(Math.abs(a[i + j]) < 2000)) return;
        if (a[i + 2] < 0 || a[i + 2] > 5) return;
      }
      film.rows.set(row.id, a);
    }
    return film;
  }
}
