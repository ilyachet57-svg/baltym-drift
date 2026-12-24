// Canvas recovery for in-app browsers without WebGL 2. It consumes the
// exact same car snapshots, track and remote roster as the full renderer.
import { ConeField, edgeMarkers, support, FOOT, CENTRE, HEIGHT } from './cones.js';
import { paintCup } from './cup-marks.js';
import { dent } from './damage.js';
import { PAINT } from './specs.js';
import { ParkingView } from './parking-view.js';
import { FilmCamera } from './film.js';
import { WiperMotor } from './wiper.js';
import { BAYS, RINGS, ISLANDS, GATE_Z, GATE_X, FESTIVE_FIR } from './plaza.js';
import { drawFir } from './fir-symbol.js';
import { clamp, wrap } from './math.js';
import { wheelTrack } from './fitment.js';
import { strapColor, strapX, sunstrip } from './winter-trim.js';

function disc(g, x, z, r, color) {
  g.beginPath();
  g.arc(x, z, r, 0, 2 * Math.PI);
  g.fillStyle = color;
  g.fill();
}
function stripe(g, x, z, width, depth, color) {
  g.fillStyle = color;
  g.fillRect(x - width / 2, z - depth / 2, width, depth);
}
function checker(g, width) {
  for (let i = 0; i < width * 2; i++)
    for (let j = 0; j < 2; j++)
      stripe(g, -width / 2 + i * 0.5 + 0.25, j * 0.5, 0.5, 0.5, (i + j) % 2 ? '#273443' : '#f7fcff');
}

// Rasterise once per design, not once per competitor and frame.
const strips = [];
function banner(cut) {
  if (!strips[cut]) {
    const canvas = document.createElement('canvas');
    canvas.width = 352;
    canvas.height = 30;
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / 1465, canvas.height / 124);
    sunstrip(ctx,cut);
    strips[cut] = canvas;
  }
  return strips[cut];
}

function vehicle(g, state, cfg, shadow, dark, mini) {
  const color = '#' + PAINT[cfg.paint ?? 0][1].toString(16).padStart(6, '0');
  g.save();
  g.translate(state.x, state.z);
  g.rotate(state.yaw);
  if (!mini) {
    const light = g.createLinearGradient(0, -1.8, 0, -12);
    light.addColorStop(0, dark ? '#fff2cdaa' : '#fff9df6e');
    light.addColorStop(1, '#fff1b700');
    g.fillStyle = light;
    g.beginPath();
    g.moveTo(-0.75, -1.9);
    g.lineTo(-3.4, -12);
    g.lineTo(3.4, -12);
    g.lineTo(0.75, -1.9);
    g.fill();
  }
  stripe(g, 0.14, 0.16, 1.86, 4.32, shadow);
  stripe(g, 0, 0, 1.59, 4.15, '#101b27');
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * wheelTrack(cfg,0), -1.14);
    g.rotate(state.steer || 0);
    stripe(g, 0, 0, 0.23, 0.65, '#172331');
    g.restore();
    stripe(g, side * 0.84, -0.45, 0.15, 0.23, color);
  }
  if (cfg.shell || cfg.kit) for (const s of [-1,1]) {
    const tint = cfg.shell === 1 ? '#152031' : color;
    if (cfg.shell) for (const axle of [-1.14,1.29]) stripe(g,s*0.804,axle,cfg.shell === 3 ? 0.19 : 0.12,0.84,tint);
    if (cfg.kit===1 || cfg.kit===2) stripe(g,s*0.791,0.07,0.126,1.66,cfg.kit===2 ? '#232a36' : color);
    if (cfg.kit===3) for (const axle of [-1.14,1.29]) stripe(g,s*0.746,axle+0.38,0.228,0.07,'#e3251e');
  }
  for (const end of [-1,1]) {
    const tint = !cfg.kit ? '#8a97a4' : cfg.kit === 3 ? '#1b232b' : color;
    stripe(g,0,end*2.045,cfg.kit===2 ? 1.71 : 1.63,0.134,tint);
    if (cfg.kit === 2) stripe(g,0,end*2.116,1.705,0.04,'#111a21');
  }
  stripe(g, 0, 0, 1.53, 3.98, color);
  stripe(g, 0, -1.51, 1.26, 0.86, '#ffffff20');
  stripe(g, 0, -1.91, 1.42, 0.04, '#ffffff80');
  stripe(g, 0, -1.1, 0.98, 0.075, '#15273f77');
  const estate = cfg.model === 2;
  stripe(g, 0, estate ? 0.38 : 0.18, 1.43, estate ? 2.71 : 2.22, '#15293e');
  stripe(g, 0, -0.68, 1.31, 0.36, '#315774');
  stripe(g, 0, -0.83, 1.3, 0.07, '#7fa0be');
  if (cfg.strip) g.drawImage(banner(cfg.strip),-0.64,-0.632,1.28,0.116);
  stripe(g, 0, 0.17, 1.46, 0.07, color);
  stripe(g, 0, estate ? 0.49 : 0.13, 1.27, estate ? 2.05 : 1.26, color);
  stripe(g, 0, estate ? 0.47 : 0.11, 1.23, estate ? 1.99 : 1.2, '#ffffff22');
  if (cfg.vinyl !== 2) {
    stripe(g, 0, 0.12, 0.98, 0.76, '#f4f2e7');
    g.fillStyle = '#152434';
    g.font = '900 0.61px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(cfg.number || '66'), 0, 0.16, 0.96);
  }
  stripe(g, 0, 1.87, 1.34, 0.055, '#071d335e');
  for (const side of [-1, 1]) {
    stripe(g, 0.51 * side, -2, 0.45, 0.16, '#fffdd2');
    stripe(g, 0.51 * side, 2, 0.42, 0.16, state.brake > 0.1 || state.hand > 0.2 ? '#ffb35c' : '#f33422');
    if (state.brake > 0.1 || state.hand > 0.2) disc(g, 0.51 * side, 2.15, 0.35, '#fe562f60');
    stripe(g, side * 0.615, 0.18, 0.044, 1.28, '#ffffff66');
  }
  if (cfg.wing !== 1) {
    const pos = estate ? 1.67 : 1.94;
    const tall = cfg.wing === 2 || cfg.wing === 4;
    stripe(g,0,pos,tall ? 1.52 : 1.31,tall ? 0.2 : 0.1,cfg.wing===3 ? color : '#181b24');
    if (cfg.wing === 4) stripe(g,0,pos+0.06,1.52,0.084,color);
  }
  if (cfg.kit === 3 || cfg.lights === 2) for(const s of [-1,1]){
    if(cfg.kit===3) disc(g,s*0.1,-2.09,0.09,'#ffde84');
    disc(g,s*0.3,-2.09,0.09,cfg.lights===2 ? '#ffde84' : '#202633');
  }
  if (cfg.tow) for (const front of [true,false])
    stripe(g,strapX(cfg,front),front ? -2.146 : 2.146,0.069,0.121,'#'+strapColor[cfg.tow].toString(16));
  if (state.dents && !mini) {
    for (let i = 0; i < 10; i++) {
      const level = dent(state.dents, i);
      if (!level) continue;
      const end = i === 0 || i === 9;
      g.save();
      if (end) g.translate(0, i ? 1.925 : -1.925);
      else {
        g.translate(i % 2 ? -0.715 : 0.715, [-1.595, -0.408, 0.431, 1.529][(i - 1) >> 1]);
        g.rotate(1.54);
      }
      const w = 0.182 + level * 0.082;
      stripe(g, 0, 0, w, 0.06 + level * 0.019, '#1b232db3');
      stripe(g, 0.051, 0.054, 0.66 * w, 0.024, '#e1e1e4cc');
      g.restore();
    }
  }
  g.restore();
}
function field(g, arena, light, signal) {
  for (const p of BAYS) {
    g.save();
    g.translate(p.x, p.z);
    g.rotate(p.yaw);
    g.strokeStyle = light;
    g.lineWidth = 0.1;
    g.strokeRect(-1.57, -2.89, 3.14, 5.78);
    g.restore();
  }
  g.save();
  g.translate(0, GATE_Z);
  checker(g, 2 * GATE_X);
  g.restore();
  g.setLineDash([2, 1]);
  g.strokeStyle = light;
  g.lineWidth = 0.23;
  for (const p of RINGS) {
    g.beginPath();
    g.arc(p.x, p.z, p.r, 0, Math.PI * 2);
    g.stroke();
  }
  g.setLineDash([]);
  for (const p of ISLANDS) {
    if (p === FESTIVE_FIR) continue;
    disc(g, p.x, p.z, p.r, '#11253d');
    disc(g, p.x, p.z, p.r * 0.71, signal === 5 ? '#55fbb0' : signal ? '#fb3a21' : '#ebfaff');
    disc(g, p.x, p.z, p.r * 0.46, '#21364a');
  }
}
function drawCones(g, field, car, limit) {
  for (const q of field.items) {
    if (Math.abs(q.x - car.x) > limit || Math.abs(q.z - car.z) > limit) continue;
    const h = Math.max(0, q.y - support(q.tilt, q.k)),
      r = FOOT * q.k;
    const reach = Math.sin(q.tilt) * q.k;
    const dx = Math.sin(q.yaw) * reach,
      dz = -Math.cos(q.yaw) * reach;
    disc(g, q.x + 0.45 * h, q.z + 0.23 * h, r * 1.35, '#08152458');
    const x = q.x - CENTRE * dx,
      z = q.z - CENTRE * dz;
    if (Math.abs(reach) < 0.15) {
      disc(g, x, z, r * 1.42, '#263141');
      disc(g, x, z, r * 1.26, '#ff5220');
      disc(g, x, z, r * 0.72, '#fff8e4');
      disc(g, x, z, r * 0.37, '#ff561b');
    } else {
      g.save();
      g.translate(x, z);
      g.rotate(q.yaw);
      stripe(g, 0, 0, r * 2.2, r * 0.66, '#151c2d');
      g.beginPath();
      g.moveTo(-r * 0.89, 0);
      g.lineTo(r * 0.89, 0);
      g.lineTo(r * 0.22, -HEIGHT * reach);
      g.lineTo(-r * 0.22, -HEIGHT * reach);
      g.closePath();
      g.fillStyle = '#ff4c11';
      g.fill();
      stripe(g, 0, -0.23 * reach, r * 1.25, Math.abs(reach) * 0.113, '#ffffee');
      g.restore();
    }
  }
}

export class LightWorld {
  constructor(canvas) {
    this.lite = true;
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    if (!this.g) throw Error('Нет Canvas');
    this.foes = new Map();
    this.traces = new Map();
    this.parking = new ParkingView();
    this.film = new FilmCamera();
    this.driver = { windscreen: { motor: new WiperMotor() } };
    this.route = { userData: { snow: new Map() } };
    this.orbitTarget = -1.08;
    this.lastMode = 0;
    this.spray = { reset: () => this.traces.clear() };
    this.first = true;
  }
  init() {
    this.resize();
  }
  resize() {
    this.viewport = { width: innerWidth, height: innerHeight };
    this.ratio = Math.min(
      devicePixelRatio || 1,
      1.6,
      Math.sqrt(1550000 / Math.max(1, innerWidth * innerHeight))
    );
    this.canvas.width = Math.max(1, Math.round(innerWidth * this.ratio));
    this.canvas.height = Math.max(1, Math.round(innerHeight * this.ratio));
  }
  setQuality() {
    this.resize();
  }
  adapt() {}
  prepareCabin() {}
  setLocation(track, show, theme) {
    this.show = show;
    this.theme = theme;
    if (this.track === track) return;
    this.track = track;
    const markers = edgeMarkers(track);
    this.judging = paintCup(track, markers);
    this.route.userData.cones = new ConeField(markers, track);
    const course = (this.course = new Path2D());
    if (track.sprint) {
      const grid = track.at(-track.runIn), stop = track.at(track.length + track.runOut);
      course.moveTo(grid.x, grid.z);
      for (const point of track.path) course.lineTo(point.x, point.z);
      course.lineTo(stop.x, stop.z);
    } else {
      track.path.forEach(({ x, z }, i) => (i ? course.lineTo(x, z) : course.moveTo(x, z)));
      course.closePath();
    }
    // Cache the broken band of polished ice. It remains fixed to the course
    // under the moving car, including after a camera switch or restart.
    if (!track.arena) {
      const clean = (this.polished = new Path2D());
      let joined = false;
      for (let i = 0; i < track.path.length; i++) {
        const p = track.path[i], s = i * track.ds;
        const cut = Math.sin(.035*s) + .43*Math.sin(.212*s) > -.31;
        if (cut) {
          const d = 1.57 * Math.sin(.061*s);
          const x = p.x + Math.cos(p.yaw)*d, z = p.z + Math.sin(p.yaw)*d;
          if (joined) clean.lineTo(x,z);
          else clean.moveTo(x,z);
        }
        joined = cut;
      }
    }
  }
  setCar(cfg) {
    this.driver.cfg = cfg;
  }
  introduce(id, cfg) {
    this.foes.set(id, { cfg });
  }
  remove(id) {
    this.foes.delete(id);
    this.traces.delete(id);
  }
  clearRivals() {
    this.foes.clear();
    this.traces.clear();
  }
  marks(g, c) {
    const id = c.id || 'me';
    let history = this.traces.get(id);
    if (!history) this.traces.set(id, (history = []));
    const prev = history[history.length - 1];
    const d = prev ? Math.hypot(prev.x - c.x, prev.z - c.z) : 9;
    if (d > 4) history.length = 0;
    if (d > 0.48) {
      history.push({ x: c.x, z: c.z, s: Math.sin(c.yaw), k: Math.cos(c.yaw) });
      if (history.length > 110) history.shift();
    }
    if (history.length < 2) return;
    g.lineWidth = 0.18;
    g.strokeStyle = this.theme >= 3 ? '#a7d7f22b' : '#2b40532b';
    g.beginPath();
    for (const side of [-0.67, 0.67]) {
      let head = true;
      for (const a of history) {
        const x = a.x + side * a.k - 1.15 * a.s,
          z = a.z + side * a.s + 1.15 * a.k;
        if (head) g.moveTo(x, z);
        else g.lineTo(x, z);
        head = false;
      }
    }
    g.stroke();
  }
  render(dt, car, others = [], mode = 0, garage = false) {
    if (innerWidth !== this.viewport.width || innerHeight !== this.viewport.height) this.resize();
    const w = innerWidth,
      h = innerHeight,
      g = this.g;
    if (!w || !h) return;
    const dark = this.theme >= 3,
      ice = ['#97aaba', '#9db8ca', '#b7a6a9', '#253e57', '#6888a8'][this.theme] || '#97aaba';
    const snow = dark ? '#647d99' : '#e8f4fc';
    const ink = dark ? '#94b7da' : '#f5fcff';
    g.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    g.fillStyle = this.show ? ice : snow;
    g.fillRect(0, 0, w, h);
    if (this.show || !car) {
      const s = Math.min(w, h),
        portrait = w < h;
      const bay = garage && this.garageArea;
      const scale = bay ? Math.min(s * 0.139, h * bay.height / 4.85) : s * 0.139;
      g.translate(w * (bay ? bay.x : portrait ? 0.5 : garage ? 0.29 : 0.675),
        h * (bay ? bay.y : portrait ? (garage ? 0.275 : 0.415) : 0.485));
      g.scale(scale, scale);
      if (bay) {
        // A lightweight service bay uses only the existing 2D rendering context.
        const lamp = g.createRadialGradient(0, 0, 0, 0, 0, 6);
        lamp.addColorStop(0, '#6293a9');
        lamp.addColorStop(.52, '#203e52');
        lamp.addColorStop(1, '#061425');
        g.fillStyle = lamp;
        g.fillRect(-w / scale, -h / scale, 2 * w / scale, 2 * h / scale);
        g.save();
        g.rotate(-.25);
        for (let i = -8; i <= 8; i++) {
          stripe(g, 0, i * 1.65, 27, .018, '#081c2e77');
          stripe(g, i * 1.65, 0, .018, 27, '#081c2e77');
        }
        for (const sign of [-1, 1]) {
          stripe(g, 0, sign * 2.13, 5.86, .063, '#fa692e');
          stripe(g, 0, sign * 2.24, 5.86, .02, '#ffbe82');
          for (let j = -4; j <= 4; j++) stripe(g, sign * 2.86, j * .46, .22, .1, '#98c4da');
          stripe(g, sign * 3.17, 0, .06, 3.89, '#6dd9ef');
        }
        g.restore();
      } else {
        for (let i = -5; i <= 5; i++) stripe(g, 0, i * 3.1, 7, 0.06, ink);
      }
      vehicle(
        g,
        { x: 0, z: 0, yaw: this.orbitTarget, dents: this.parkedDents },
        this.driver.cfg,
        '#10223070',
        dark,
        false
      );
      return;
    }
    this.lastMode = mode === 1 ? 1 : mode >= 4 ? mode : 0;
    const arena = this.track.arena,
      park = mode === 7,
      drone = mode === 6;
    const yaw = park
      ? this.parking.angle
      : drone
        ? this.film.azimuth
        : mode === 4
          ? this.film.angle
          : car.yaw - clamp(car.beta || 0, -1.25, 1.25) * 0.82;
    this.angle = this.first ? yaw : this.angle + wrap(yaw - this.angle) * (1 - Math.exp(-dt * 6));
    if (park || drone || mode === 4) this.angle = yaw;
    const span = park
      ? 19 * Math.exp(this.parking.zoom * 1.45)
      : drone
        ? 49 * Math.exp(this.film.zoom)
        : mode === 1
          ? 57
          : mode === 5
            ? 46
            : 27 + Math.min(10, car.speed * 0.36);
    const zoom = Math.max(0.3, Math.min(w * 1.38, h) / span);
    const px = w / 2,
      py = h * (park || drone || car.parked ? 0.5 : 0.6);
    g.save();
    g.translate(px, py);
    g.scale(zoom, zoom);
    g.rotate(-this.angle);
    g.translate(-car.x, -car.z);
    g.lineJoin = 'round';
    if (arena) {
      g.fillStyle = ice;
      g.fill(this.course);
      g.strokeStyle = ink;
      g.lineWidth = 0.4;
      g.stroke(this.course);
      field(g, arena, ink, car.signal);
    } else {
      g.strokeStyle = dark ? '#90afcb' : '#b5cbd8';
      g.lineWidth = this.track.width + 1.2;
      g.stroke(this.course);
      g.strokeStyle = dark ? '#14263e' : '#64829a';
      g.lineWidth = this.track.width + .38;
      g.stroke(this.course);
      g.strokeStyle = ice;
      g.lineWidth = this.track.width;
      g.stroke(this.course);
      g.save();
      g.lineWidth = this.track.width * .33;
      g.strokeStyle = dark ? '#050e251f' : '#123d6b1c';
      g.lineCap = 'round';
      g.stroke(this.polished);
      if (this.judging)
        for (const [ink, shape] of this.judging) {
          g.fillStyle = ink;
          g.fill(shape);
        }
      if (this.track.sprint) {
        const grid = this.track.at(0);
        g.save();
        g.translate(grid.x, grid.z);
        g.rotate(grid.yaw);
        stripe(g, 0, this.track.runIn, this.track.width, 0.9, '#daeafa');
        stripe(g, 0, 0, this.track.width, 0.5, '#ff652a');
        for (let i = 0; i < 4; i++) for (const side of [-1, 1])
          stripe(g, side * 1.75, 8.8 + i * 5, 2.4, 0.2, '#f8fcff');
        g.font = 'bold 1.8px Arial';
        g.fillStyle = '#143249';
        g.textAlign = 'center';
        g.fillText('СТАРТ', 0, 2.5);
        g.restore();
      }
      const start = this.track.at(this.track.sprint ? this.track.length : this.track.cup?.finish ?? this.track.school?.finish ?? 0);
      g.translate(start.x, start.z);
      g.rotate(start.yaw);
      checker(g, this.track.width);
      if (this.track.sprint) {
        g.font = 'bold 1.8px Arial';
        g.fillStyle = '#143249';
        g.textAlign = 'center';
        g.fillText('ФИНИШ', 0, 3);
      }
      g.restore();
      for (let i = 0; i < this.track.path.length; i += 5) {
        const p = this.track.path[i];
        if (Math.abs(p.x - car.x) > 85 || Math.abs(p.z - car.z) > 85) continue;
        for (const side of [-1, 1]) {
          const x = p.x + Math.cos(p.yaw) * this.track.half * side,
            z = p.z + Math.sin(p.yaw) * this.track.half * side;
          disc(g, x, z, 0.34, '#f15119');
          disc(g, x, z, 0.17, '#f7fdff');
        }
      }
    }
    // World-anchored scratches provide a sense of speed on open ice.
    const viewRange = Math.hypot(w, h) / zoom;
    const distance = Math.min(130, viewRange);
    g.strokeStyle = dark ? '#d3f0ff1b' : '#ffffff45';
    g.lineWidth = 0.05;
    g.beginPath();
    for (let i = Math.floor((car.x - distance) / 4); i * 4 < car.x + distance; i++)
      for (let j = Math.floor((car.z - distance) / 4); j * 4 < car.z + distance; j++) {
        const k = i * 721 + j * 83,
          x = i * 4 + Math.sin(k) * 1.95,
          z = j * 4 + Math.cos(k * 17) * 1.95;
        g.moveTo(x, z);
        g.lineTo(x + Math.cos(k) * 1.55, z + Math.sin(k * 23) * 1.45);
      }
    g.stroke();
    this.marks(g, car);
    for (const c of others) this.marks(g, c);
    drawCones(g, this.route.userData.cones, car, viewRange);
    // Draw the canopy behind every car, including the vehicle we follow.
    if (arena && Math.hypot(car.x - FESTIVE_FIR.x, car.z - FESTIVE_FIR.z) <= viewRange * 0.6 + 22)
      drawFir(g, this.angle);
    for (const c of others) {
      const v = this.foes.get(c.id);
      if (v) vehicle(g, c, v.cfg, '#10233354', dark, zoom < 6);
    }
    vehicle(g, car, this.driver.cfg, '#10233372', dark, false);
    g.restore();
    if (others.length) {
      const y = py - 2.3 * zoom - 7;
      g.beginPath();
      g.moveTo(px - 7, y - 9);
      g.lineTo(px + 7, y - 9);
      g.lineTo(px, y);
      g.closePath();
      g.lineWidth = 1.5;
      g.strokeStyle = '#fff';
      g.stroke();
      g.fillStyle = '#ff531a';
      g.fill();
    }
    this.first = false;
  }
}
