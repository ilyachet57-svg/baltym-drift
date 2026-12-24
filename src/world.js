import { renderPlan, sceneRatio, CROWD_DETAIL } from './graphics.js';
import { CabinLight } from './cabin-light.js';
import { DriverView } from './eyes.js';
import * as T from 'three';
import { box66 } from './rally/box66.js';
import { clamp, damp, DEG, smooth } from './math.js';
import { Chase, lookSlip } from './chase.js';
import { sprungPose } from './dimensions.js';
import { loadMaps, lighting, WEATHER } from './sky.js';
import { LakeLights } from './ice-lights.js';
import { beamShadows } from './lights.js';
import { makeIce } from './ice.js';
import { createVehicle, parked } from './car.js';
import { loadCoachwork } from './coachwork.js';
import { SunShadow } from './sun-shadow.js';
import { ParkingView } from './parking-view.js';
import { FilmCamera } from './film.js';
import { Mirror } from './mirror.js';
import { course, paddock } from './route-art.js';
import { buildShore } from './shore.js';
import { fallingSnow, Tracks, Spray } from './effects.js';
import { spindrift } from './spindrift.js';
import { disposeGroup } from './geometry.js';
import { inMirrors, OPTICS } from './visibility.js';
import { alignedRatio } from './frame-rate.js';
import { PhoneBudget, isAppleTouch } from './phone-budget.js';

const v3 = new T.Vector3();

export class World {
  constructor(canvas, quality = 'auto', opts = {}) {
    this.opts = opts;
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.eyes = new DriverView(canvas, opts);
    this.chase = new Chase();
    this.renderer.info.autoReset = false;
    this.quality = quality;
    this.appleTouch = isAppleTouch(navigator.userAgent, navigator.maxTouchPoints);
    this.mobile = this.appleTouch || matchMedia('(pointer:coarse)').matches;
    this.tuned = this.appleTouch;
    this.budget = new PhoneBudget();
    this.auto = this.mobile ? 1 : 2;
    this.resScale = 1;
    this.sampleTime = 0;
    this.frames = 0;
    this.lowFrames = this.fastFrames = this.upgradeDelay = 0;
    this.overruns = 0;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(52, 1, 0.085, 1100);
    this.lakeLights = new LakeLights();
    this.closeLamps = this.lakeLights.local;
    this.mirror = new Mirror(this.renderer, this.scene);
    this.angle = -0.83;
    this.orbitTarget = this.angle;
    this.age = 0;
    this.foes = new Map();
    this.visitors = [];
    this.film = new FilmCamera();
    this.parking = new ParkingView();
    this.resize();
  }
  async init() {
    const panels = loadCoachwork();
    const maps = (this.maps = await loadMaps()),
      scene = this.scene;
    this.panelsReady = panels.then((library) => {
      if (!library) return;
      maps.coachwork = library;
      // Direct invitations can beat the optional bodywork download.
      // Promote one car per frame, never interrupting a live cockpit.
      this.pendingSteel = !!this.driver;
      this.onArtwork?.();
    });
    this.rearCamera = new T.PerspectiveCamera(24, 3.5, 0.21, 800);
    this.rearCamera.layers.set(OPTICS);
    this.rearCamera.userData.opticalView = 2;
    this.mirror.cam.userData.opticalView = 1;
    this.rearBuffer = new T.WebGLRenderTarget(336, 96);
    maps.rear = this.rearBuffer.texture;
    maps.rear.userData.shared = true;
    this.lastRear = -1;
    this.cabinLight = maps.cabinLight = new CabinLight();
    this.sunShadow = maps.sunShadow = new SunShadow();
    this.renderer.initRenderTarget(this.sunShadow.target);
    this.lighting = lighting(scene, maps);
    this.ice = makeIce(maps, this.lighting, this.mirror, scene);
    this.shore = buildShore(maps);
    scene.add(this.shore);
    this.pad = paddock(maps);
    scene.add(this.pad);
    this.flakes = fallingSnow(scene, maps.ice);
    this.spray = new Spray(scene, maps.ice);
    this.traces = new Tracks(scene, maps.ice);
    inMirrors(scene);
    this.driftSnow = spindrift(scene, maps.ice);
    this.show = null;
    this.mirrorHidden = [
      this.ice.road,
      this.ice.ground,
      this.traces.mesh,
      this.spray.group,
      this.flakes.snow,
      this.driftSnow.mesh,
    ];
  }
  get performance() {
    return this.quality === 'auto'
      ? this.auto
      : this.quality === 'high'
        ? 2
        : this.quality === 'medium'
          ? 1
          : 0;
  }
  setQuality(q) {
    this.quality = q;
    this.budget = new PhoneBudget();
    this.auto = this.mobile ? 1 : 2;
    this.resScale = 1;
    this.frames = 0;
    this.sampleTime = 0;
    this.lowFrames = this.fastFrames = this.upgradeDelay = 0;
    this.overruns = 0;
    this.aligned = undefined;
    this.trialFps = 0;
    this.sizeDirty = true;
  }
  resize(resetCamera = true) {
    const w = innerWidth,
      h = innerHeight;
    if (!w || !h) return;
    this.sizeDirty = false;
    this.viewport = { width: w, height: h };
    const tier = this.performance;
    const autoPhone = this.mobile && this.quality === 'auto';
    this.plan = renderPlan(this.opts.video, tier, this.quality === 'auto');
    const paced = autoPhone && this.tuned;
    if (paced) {
      // The manual 'off' settings remain authoritative. Protect dynamic
      // reflections and detailed vehicles even on the last budget step.
      if (this.budget.liveMirror && (this.opts.video?.reflection ?? -1) === -1) this.plan.reflection = 2;
      if (this.budget.level >= 3) this.plan.snow = 0;
      if (this.budget.level >= 4) this.plan.shadow = 0;
    }
    const { ratio, cap } = sceneRatio(
      w,
      h,
      devicePixelRatio,
      tier,
      autoPhone,
      this.plan.resolution,
      this.resScale
    );
    // On the 3x phone, an exact 2:1 backing scale keeps MSAA and the same
    // detailed shells. Limit only the main render, never the HUD or ice map.
    const headroom = paced && !this.show && !this.plan.resolution && devicePixelRatio >= 2.8;
    let dpr = headroom
      ? Math.min(ratio, 1.5 * this.resScale, Math.sqrt(0.82e6 / (w * h)) * this.resScale)
      : ratio;
    const canvas = this.renderer.domElement;
    if (resetCamera && this.trialFps) {
      this.aligned = undefined;
      this.trialFps = this.frames = this.sampleTime = 0;
    }
    const alignable =
      !paced && !this.plan.resolution && autoPhone && (tier === 1 || (tier === 0 && this.aligned));
    this.alignment = alignable ? alignedRatio(devicePixelRatio, dpr, w * h, cap, tier === 0) : 0;
    const integral =
      paced &&
      !this.plan.resolution &&
      this.budget.level >= 2 &&
      Math.abs(devicePixelRatio / dpr - Math.round(devicePixelRatio / dpr)) < 0.002;
    const snap = this.aligned && this.alignment;
    if (snap) dpr = this.alignment;
    canvas.classList.toggle('integerScale', (integral || !!snap) && dpr < devicePixelRatio);
    if (
      canvas.width !== Math.floor(w * dpr) ||
      canvas.height !== Math.floor(h * dpr) ||
      dpr !== this.renderer.getPixelRatio()
    )
      this.renderer.setDrawingBufferSize(w, h, dpr);
    this.cam.aspect = w / h;
    this.cam.clearViewOffset();
    const sharpIce = paced && this.budget.level < 2 && (this.opts.video?.reflection ?? -1) === -1;
    this.mirror.resize(w, h, this.plan.reflection === 2 || sharpIce);
    this.mirror.dirty = true;
    this.mirror.enabled = this.plan.reflection > 0;
    this.px = h * dpr;
    this.mirrorSkip = 0;
    if (resetCamera) this.first = true;
  }
  setLocation(track, show = true, theme = track.theme) {
    const change = this.show !== show || this.theme !== theme || (!show && track !== this.track);
    this.track = track;
    if (this.tuned && this.show !== show) this.sizeDirty = true;
    this.show = show;
    this.mirror.cam.layers.set(show ? 0 : OPTICS);
    if (!change) return;
    // The environment map below must only contain the current outdoor location.
    this.showBay(false);
    this.clearRivals();
    this.age = 0;
    this.budget.reset();
    this.overruns = 0;
    this.first = true;
    this.angle = this.orbitTarget = -0.835;
    this.dragged = false;
    this.traces.clear();
    this.spray.reset();
    this.theme = theme;
    this.lighting.set(theme);
    this.ice.set(track, theme, show);
    this.shore.userData.adjust(theme);
    const spread = track.arena && !show ? 1.36 : 1;
    this.shore.scale.set(spread, 1, spread);
    this.shore.position.set(show ? 0 : track.cx, 0, show ? 0 : track.cz);
    this.pad.visible = show;
    if (!show && (this.built !== track || this.builtTheme !== theme)) {
      if (this.route) disposeGroup(this.route);
      this.route = course(track, this.maps, theme);
      inMirrors(this.route);
      this.builtTheme = theme;
      this.built = track;
      this.scene.add(this.route);
    }
    if (this.route) this.route.visible = !show;
    if (this.driver) this.driver.group.visible = false;
    const capture = this.lighting.capture;
    this.ice.uniforms.mirrorPower.value = 0;
    this.flakes.snow.visible = false;
    this.driftSnow.mesh.visible = false;
    this.sunShadow.disable();
    capture.position.set(0, 1.12, 0);
    capture.update(this.renderer, this.scene);
    this.flakes.snow.visible = true;
    this.driftSnow.mesh.visible = true;
    if (this.driver) this.driver.group.visible = true;
    this.mirrorSkip = 0;
  }
  async prepareWorkshop() {
    if (this.workshop) return true;
    if (!this.workshopLoading) {
      const library = this.panelsReady.then(() => this.maps.coachwork || loadCoachwork(false, true));
      const kit =
        this.kitTools ||
        import('./service.js').catch(() => {
          // Some WebViews remember a failed module import for the entire tab.
          const file = document.querySelector('meta[name="baltym-workshop"]')?.content;
          if (!/^assets\/service-[\w-]+\.js$/.test(file)) return null;
          const source = new URL(file, location.href);
          source.searchParams.set('retry', String(Date.now()));
          return import(/* @vite-ignore */ source.href);
        });
      this.workshopLoading = Promise.all([
        library,
        this.kitParts || loadCoachwork(true, !!this.kitFailed),
        kit,
      ])
        .then(([panels, parts, tools]) => {
          if (panels) this.maps.coachwork = panels;
          if (parts) this.kitParts = parts;
          if (tools) this.kitTools = tools;
          if (!panels || !parts || !tools) return false;
          this.workshop = {
            parts,
            furnish: tools.furnish,
            movingPanels: tools.movingPanels,
            light: tools.workshopLight,
          };
          return true;
        })
        .catch(() => false)
        .finally(() => {
          this.kitFailed = !this.workshop;
          this.workshopLoading = null;
        });
    }
    return this.workshopLoading;
  }
  setCar(config) {
    const kit = this.inspection && this.workshop;
    const key = JSON.stringify(config) + (kit ? '/inspection' : '');
    if (key === this.config && (!this.maps.coachwork || this.driver?.coachbuilt)) return;
    this.config = key;
    this.driver?.dispose();
    this.driver = createVehicle(this.scene, config, this.maps, false, false, kit);
    if (this.inspection) this.mirror.dirty = true;
    this.mirrorSkip = 0;
  }
  promoteShell(state, mode) {
    const safe = this.show || this.first || mode >= 4 || state.speed < 2.5;
    if (!this.driver.coachbuilt && mode !== 3) {
      if (!safe) return;
      this.setCar(this.driver.cfg);
      this.mirror.dirty = true;
      return;
    }
    let waiting = !this.driver.coachbuilt;
    for (const [id, car] of this.foes) {
      if (car.coachbuilt) continue;
      if (safe || car.range > 25 ** 2) {
        this.introduce(id, car.cfg);
        return;
      }
      waiting = true;
    }
    this.pendingSteel = waiting;
  }
  prepareCabin(car, view) {
    if (this.driver.ready || this.show) return;
    this.driver.ready = true;
    if (view === 3) return;
    // Prime the default-framebuffer programs, small mirror and cabin shadows
    // before controls go live. A one-pixel scissor prevents a camera flash.
    const r = this.renderer;
    r.setScissor(0, 0, 1, 1);
    r.setScissorTest(true);
    try {
      this.render(0, car, [], 3);
    } finally {
      r.setScissorTest(false);
      r.setScissor(0, 0, this.viewport.width, this.viewport.height);
      this.eyes.active = false;
      this.first = true;
    }
  }
  clearRivals() {
    for (const [id, c] of this.foes) {
      c.dispose();
      this.traces.previous.delete(id);
    }
    this.foes.clear();
    this.visitors.length = 0;
  }
  introduce(id, config) {
    this.remove(id);
    this.foes.set(id, createVehicle(this.scene, config, this.maps, true, !!this.track?.arena));
  }
  remove(id) {
    const geo = this.foes.get(id);
    if (!geo) return;
    geo.dispose();
    this.foes.delete(id);
    const index = this.visitors.indexOf(geo);
    if (index >= 0) this.visitors.splice(index, 1);
    this.traces.previous.delete(id);
  }
  // On a tap only. Keep Three and all picking code out of the lite entry.
  // Pick the visible steel/glass/wheel surface, never the contact shadow
  // on the lake, the beam billboards, or the hidden long-distance mesh.
  inspectAt(x, y) {
    const { group, shadow, beams } = this.driver;
    const meshes = [];
    group.traverseVisible((o) => {
      if (o.isMesh && o !== shadow && o !== beams && o.material.visible) meshes.push(o);
    });
    const ray = new T.Raycaster();
    const { width, height } = this.viewport;
    ray.setFromCamera({ x: (x * 2) / width - 1, y: 1 - (y * 2) / height }, this.cam);
    return ray.intersectObjects(meshes, false)[0]?.point;
  }
  fittingCamera(dt) {
    const camera = this.cam, key = this.storeView;
    const { width: w, height: h } = this.viewport;
    const stage = this.storeStage.getBoundingClientRect();
    const width = Math.max(1,stage.width), height = Math.max(1,stage.height);
    const z = this.driver.center;
    const cabin = ['gloves','knob','steering','levers'].includes(key);
    camera.up.set(0,1,0);
    let span, distance;
    if (cabin) {
      const lever = key === 'knob';
      const y = -0.009 * this.driver.cfg.springs;
      const target = this.fitTarget ??= new T.Vector3();
      target.set(lever ? -0.029 : -0.329, (lever ? 0.768 : 0.879)+y, z+(lever ? 0.002 : -0.108));
      this.fitPose = null;
      camera.position.set(lever ? 0.14 : -0.315, (lever ? 1.07 : 1.082)+y,z+(lever ? 0.228 : 0.263));
      if (key === 'levers') {
        target.set(-0.037,0.771+y,z+0.046);
        camera.position.set(0.09,1.052+y,z+0.27);
      }
      camera.lookAt(target);
      distance = camera.position.distanceTo(target);
      span = Math.max(lever ? 0.33 : 0.62, width/height*(lever ? 0.34 : 0.59));
      if (this.garageSeat) {
        const seat = (this.opts.seat ?? 1) - 1;
        span *= 1.06 + seat * 0.15;
      }
      if (key === 'levers') span = Math.max(0.49,width/height*0.51);
    } else {
      this.angle = damp(this.angle,this.orbitTarget,13,dt);
      const focus = !this.dragged;
      const plate = focus && key === 'plate', wheel = focus && key === 'wheels';
      const wing = focus && key === 'wing';
      const side = wheel ? -0.68 : 0;
      const strip = focus && key === 'windscreen';
      const hook = focus && (key === 'frontHook' || key === 'rearHook');
      const aim = z + (hook ? (key === 'frontHook' ? -1.59 : 2.16) : strip ? -0.45 :
        plate ? 2.25 : wheel ? -1.12 : wing ? 1.94 : 0.27);
      const y = hook ? 0.43 : strip ? 1.095 : plate ? 0.61 : wheel ? 0.42 : wing ? (this.driver.cfg.model===2 ? 1.23 : 0.94) : 0.67;
      distance = 6.35;
      const tight = plate || wheel || wing;
      const extent = hook || strip ? Math.max(2.24,width/height*1.35) : Math.max(plate ? 1.32 : wheel ? 1.95 : wing ? 3.2 : 5.34,
        width/height*(plate ? 0.91 : wheel ? 1.42 : wing ? 1.81 : 3.36));
      const slope = hook ? 0.047 : strip ? 0.274 : plate ? 0.023 : tight ? 0.118 : 0.208;
      const pose = this.fitPose ??= {x:side, y, z:aim, span:extent, slope};
      pose.x = damp(pose.x,side,12,dt);
      pose.y = damp(pose.y,y,12,dt);
      pose.z = damp(pose.z,aim,12,dt);
      pose.slope = damp(pose.slope,slope,12,dt);
      span = pose.span = damp(pose.span,extent,12,dt);
      camera.position.set(pose.x+Math.sin(this.angle)*distance,pose.y+distance*pose.slope,pose.z-Math.cos(this.angle)*distance);
      camera.lookAt(pose.x,pose.y,pose.z);
    }
    camera.fov = 2*Math.atan(span*h/(2*distance*width))/DEG;
    camera.setViewOffset(w,h,(w-width)/2-stage.left,(h-height)/2-stage.top+height*0.018,w,h);
    camera.updateMatrixWorld();
  }
  showBay(visible) {
    if (visible && !this.bay) {
      this.bay = box66(this.scene);
      this.bay.visible = false;
    }
    if (!this.bay || this.bay.visible === visible) return;
    this.bay.visible = visible;
    this.ice.uniforms.workshopFloor.value = +visible;
    this.pad.visible = this.show && !visible;
    this.flakes.snow.visible = this.driftSnow.mesh.visible = !visible;
    this.mirror.dirty = true;
  }
  // Off-axis projection keeps the car clear of the garage's controls.
  showcase(dt, garage = false) {
    if (this.inspection) return this.inspection.place(dt);
    if (this.storeStage) return this.fittingCamera(dt);
    const camera = this.cam;
    const { width: w, height: h } = this.viewport;
    const aspect = w / h,
      tall = aspect < 0.94;
    const orbit = this.orbitTarget + (!this.dragged ? 0.054 * Math.sin(this.age * 0.27) : 0);
    this.angle = damp(this.angle, orbit, 10, dt);
    const welcome = !garage && this.welcoming;
    const bay = garage && this.garageArea;
    const ox = welcome
      ? tall
        ? 0
        : Math.min(0.314, Math.max(0.164, 240 / w))
      : tall
        ? 0.024
        : garage
          ? h < 530
            ? -0.213
            : -0.183
          : 0.177;
    const oy = welcome
      ? tall
        ? -0.301
        : 0.008
      : tall
        ? garage
          ? -0.235
          : -0.018
        : garage
          ? -0.041
          : 0.021;
    const distance = garage ? 6.8 : 6.55;
    const span = welcome
      ? tall
        ? Math.max(5.16, aspect * 6.5)
        : Math.max(7.14, 4.04 * aspect, 2.48 / (0.5 - ox))
      : tall
        ? garage
          ? 5.42
          : 5.03
        : garage
          ? Math.max(8.29, 4.23 * aspect)
          : Math.max(7.18, 3.91 * aspect);
    // Frame a dent in the free half of the viewport, at a constant
    // distance from the sheet metal. Dragging returns to a full orbit.
    const spot = garage && this.repairSpot;
    this.zoomDent = garage ? damp(this.zoomDent || 0, spot ? 1 : 0, 9, dt) : 0;
    this.aimDent = garage ? damp(this.aimDent || 0, spot ? spot.z : 0, 8, dt) : 0;
    const close = this.zoomDent,
      frame = span * (1 - close) + close * (tall ? Math.max(3, aspect * 5) : Math.max(4.9, 3.04 * aspect));
    camera.fov = (2 * Math.atan(frame / (2 * distance * aspect))) / DEG;
    const y = garage ? (bay ? 0.148 - 0.025 * close : 0.196 - 0.055 * close) : 0.124;
    camera.position.set(
      Math.sin(this.angle) * distance,
      0.66 + distance * y,
      -Math.cos(this.angle) * distance + this.aimDent
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0.69 - 0.08 * close, 0.254 * (1 - close) + this.aimDent);
    if (bay) {
      const span = Math.max(bay.tall ? 5.55 : 8.55, aspect * 2.185 / bay.height);
      const view = span * (1 - close) + close * Math.max(bay.tall ? 3 : 4.9, aspect * 1.65 / bay.height);
      camera.fov = (2 * Math.atan(view / (2 * distance * aspect))) / DEG;
      camera.setViewOffset(w, h, (0.5 - bay.x) * w, (0.5 - bay.y) * h, w, h);
    } else camera.setViewOffset(w, h, -ox * w, -oy * h, w, h);
    camera.updateMatrixWorld();
  }
  follow(car, mode, dt, others) {
    const camera = this.cam,
      first = this.first || this.lastMode !== mode;
    camera.clearViewOffset();
    const portrait = innerWidth / innerHeight < 0.94;
    const yaw = this.chase.sample(car, mode === 1, dt, first),
      extra = this.chase.speed,
      dx = Math.sin(yaw),
      dz = -Math.cos(yaw);
    const kick = car.impact * Math.sin(this.age * 37) * 0.029;
    camera.up.set(0, 1, 0);
    if (mode === 3) {
      this.eyes.update(this, car, dt, first);
    } else if (mode === 2) {
      const heading = car.yaw - lookSlip(car) * 0.27;
      const pose = sprungPose(car, this.driver.cfg.springs);
      const xs = Math.sin(car.yaw),
        zs = -Math.cos(car.yaw);
      camera.position.set(
        car.x + xs * 0.67 + zs * 0.244,
        1.228 + pose.y + pose.pitch * 0.74 + kick,
        car.z + zs * 0.67 - xs * 0.244
      );
      camera.lookAt(
        camera.position.x + Math.sin(heading) * 13,
        0.37,
        camera.position.z - Math.cos(heading) * 13
      );
      camera.fov = (portrait ? 85 : 68) + extra * 8;
      camera.rotateZ(-pose.roll * 0.74);
    } else {
      const high = mode === 1;
      // Ease back when a following car draws close. Keep the road in view
      // and leave the lower edge free for the pedals and speed readout.
      let reach = 0,
        behind = 0,
        ahead = 0,
        left = 0,
        right = 0;
      const narrow = smooth(0.8, 0.47, innerWidth / innerHeight);
      for (const other of others) {
        const x = other.x - car.x,
          z = other.z - car.z;
        const near = 1 - smooth(7, 14, Math.hypot(x, z));
        const along = x * dx + z * dz;
        const lateral = (z * dx - x * dz) * near * (1 - smooth(5, 12, Math.abs(along)));
        right = Math.max(right, lateral);
        left = Math.min(left, lateral);
        reach = Math.max(reach, near * clamp(-along - 4, 0, 3.4));
        behind = Math.max(behind, near * smooth(0.8, 3.4, -along));
        ahead = Math.max(ahead, near * smooth(0.8, 3.4, along));
      }
      this.reach = first ? reach : damp(this.reach, reach, reach > this.reach ? 6 : 2.6, dt);
      this.behind = first ? behind : damp(this.behind, behind, behind > this.behind ? 3.4 : 1.8, dt);
      this.ahead = first ? ahead : damp(this.ahead, ahead, 2.5, dt);
      // On a narrow phone, shift towards the pair's midpoint and leave
      // enough horizontal field of view for a wide side-by-side entry.
      const lateralAim = clamp((left + right) * 0.36, -2, 2) * narrow;
      const widen = smooth(1.75, 6, right - left) * narrow;
      this.pairPan = first ? lateralAim : damp(this.pairPan, lateralAim, 3.4, dt);
      this.pairWidth = first ? widen : damp(this.pairWidth, widen, 3.2, dt);
      const back = this.behind,
        front = this.ahead * (1 - back);
      const d =
        (high ? 8.4 : 5.44) +
        extra * 1.12 +
        (portrait ? 1.28 : 0) +
        (this.mobile ? 0.55 : 0) +
        (high ? 2.5 : 5.15) * back +
        this.reach * (portrait ? 0.6 : 0.99) +
        0.26 * front +
        2.9 * this.pairWidth;
      const height = high
        ? 11.42 + extra * 1.84 + 1.32 * back
        : 2.85 + extra * 0.48 + (portrait ? 0.86 : 0) + 1.85 * back + 0.75 * front + 1.15 * this.pairWidth;
      const aim =
        (high ? 3.43 : 2.76) +
        (portrait ? 1.36 : 0) +
        extra * 1.03 -
        (high ? 5.14 : 5.58) * back -
        this.reach * 0.35 -
        0.28 * front;
      const cx = car.x - dz * this.pairPan,
        cz = car.z + dx * this.pairPan;
      camera.position.set(cx - dx * d, height + kick, cz - dz * d);
      camera.lookAt(cx + dx * aim, 0.61 + kick * 0.38, cz + dz * aim);
      camera.fov = (high ? 56 : portrait ? 60 : 57.8) + extra * 5 + (portrait ? 15 : 0);
      camera.rotateZ(high ? 0 : -car.roll * 0.19);
      if (this.mobile || portrait) {
        const amount = high ? 0.038 : portrait ? 0.062 + 0.022 * narrow : 0.041;
        camera.setViewOffset(innerWidth, innerHeight, 0, amount * innerHeight, innerWidth, innerHeight);
      }
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.lastMode = mode;
  }
  project(state) {
    v3.set(state.x, 1.96, state.z).project(this.cam);
    if (v3.z < 0 || v3.z >= 1 || Math.abs(v3.x) > 0.95 || Math.abs(v3.y) > 0.97) return null;
    return { x: (v3.x * 0.5 + 0.5) * this.viewport.width, y: (0.5 - v3.y * 0.5) * this.viewport.height };
  }
  wake(tape, time) {
    const lite = this.plan.snow === 0;
    tape.wake(time, (car, others, dt) => {
      // Bound the cost of a seek even if the recording is from a busy plaza.
      let remaining = 3;
      for (const obj of others) {
        const geo = this.foes.get(obj.id);
        if (!geo || (obj.x - car.x) ** 2 + (obj.z - car.z) ** 2 > 65 ** 2) continue;
        this.spray.emit(obj, dt, lite ? 0.41 : 0.64, null, geo.center, geo.cfg.model, geo);
        this.traces.push(obj, obj.id, geo.center);
        if (!--remaining) break;
      }
      this.traces.push(car, 'self', this.driver.center);
      this.spray.emit(car, dt, lite ? 0.57 : 1, null, this.driver.center, this.driver.cfg.model, this.driver);
      this.spray.tick(dt, this.theme, false);
      this.traces.tick(dt);
    });
  }
  render(dt, state = parked, others = [], mode = 0, garage = false, lookTime = dt) {
    // Resizing clears the drawing buffer. Apply automatic quality changes
    // only when we are about to fill it again, including when leaving pause.
    if (innerWidth !== this.viewport.width || innerHeight !== this.viewport.height) this.resize();
    else if (this.sizeDirty) this.resize(false);
    if (this.pendingSteel) this.promoteShell(state, mode);
    this.age += dt;
    this.ice.uniforms.clock.value = this.age;
    const fittingCabin = !!this.storeView && this.show && ['gloves','steering','knob','levers'].includes(this.storeView);
    this.eyes.active = (mode === 3 && !this.show) || fittingCabin;
    if (fittingCabin) state = { ...parked, steerL: 0, steerR: 0, throttle: 0, shift: 0, rpm: 920 };
    const tier = this.performance,
      plan = this.plan,
      cam = this.cam;
    if (this.show) this.showcase(dt, garage);
    else if (mode === 7 && this.track.arena) {
      this.parking.place(cam, state, others, dt);
      this.lastMode = mode;
    } else if (mode >= 4) {
      this.film.update(this, state, others, mode, dt);
      this.lastMode = mode;
    } else this.follow(state, mode, mode === 3 ? lookTime : dt, others);
    if (this.opts.frameCard) {
      const { width: w, height: h } = this.viewport;
      const side = w > h;
      cam.setViewOffset(w, h, side ? -Math.min(0.282 * w, 206) : 0, side ? 0.045 * h : 0.2 * h, w, h);
    }
    // Keep the inspection turntable and the parts fitting camera independent.
    const inBay = !!(garage && this.show && this.garageArea && !this.inspection && (!this.storeStage || this.garageSeat));
    this.showBay(inBay);
    if (inBay) {
      const angle = -0.83 - this.angle;
      this.bay.rotation.y = angle;
      this.ice.uniforms.bayAxis.value.set(Math.cos(angle), Math.sin(angle));
    }
    // Only the reflected image may be held. Cars retain motion correction
    // on the intermediate frame. The moving sun shadow has its own pass.
    const reset = this.first || this.mirror.dirty || this.opticalMode !== mode;
    this.opticalMode = mode;
    const parkedView = this.inspection?.still;
    // In a settled inspection only flakes and vapour animate. Keep their
    // reflection moving at low frequency, and refresh immediately on input.
    const refreshIce =
      plan.reflection > 0 &&
      (reset ||
        (parkedView
          ? this.lastInspectionPose !== this.driver.swing?.revision ||
            this.lastInspectionClose !== this.inspection.detailed ||
            this.age - (this.lastInspectionIce ?? -1) >= 0.14
          : plan.reflection === 2 || ++this.mirrorSkip % 2 === 0));
    if (this.inspection && refreshIce) {
      this.lastInspectionPose = this.driver.swing?.revision;
      this.lastInspectionClose = this.inspection.detailed;
      this.lastInspectionIce = this.age;
    }
    this.ice.uniforms.mirrorPower.value = +this.mirror.enabled;
    this.ice.uniforms.held.value = +(this.mirror.enabled && !refreshIce);
    this.lakeLights.update((this.show ? this.pad : this.route).userData.lamps, state, cam, this.ice.uniforms);
    this.driver.update(state, cam, this.lighting.sun, this.eyes.active, dt, this);
    this.ice.light(state, this.driver, cam);
    const snow = this.show ? null : this.route.userData.snow;
    if (!this.show) {
      this.route.userData.cones?.sync();
      this.route.userData.signal?.(state.signal || 0);
    }
    const arena = this.track?.arena,
      visible = this.visitors;
    this.detailBudget = 1;
    visible.length = 0;
    for (const geo of this.foes.values()) geo.group.visible = false;
    for (const obj of others) {
      const geo = this.foes.get(obj.id);
      if (!geo) continue;
      const d2 = (obj.x - state.x) ** 2 + (obj.z - state.z) ** 2;
      if (d2 > (arena ? 310 : 150) ** 2) continue;
      geo.group.visible = true;
      geo.pose = obj;
      geo.range = d2;
      // Give lamps a little hysteresis as two drivers trade places.
      geo.priority = d2 * (geo.lit ? 0.86 : 1) * (geo.nearAllowed ? 0.81 : 1);
      visible.push(geo);
    }
    if (arena || visible.length > 1) visible.sort((a, b) => a.priority - b.priority);
    const limit = CROWD_DETAIL[plan.cars];
    for (let i = 0; i < visible.length; i++) {
      const geo = visible[i],
        obj = geo.pose;
      geo.nearAllowed = i < limit;
      geo.update(obj, cam, this.lighting.sun, false, dt, this);
      geo.lit = i < 3 && (!arena || geo.range < 65 ** 2);
      if (geo.lit) this.ice.light(obj, geo, cam, i + 1);
      if (arena && geo.range > (tier === 0 ? 66 : 95) ** 2) continue;
      const weight =
        [0.32, 0.64, 0.86][plan.snow] *
        (arena ? (i < limit ? 1 : 0.28) * (1 - 0.85 * smooth(21, 87, Math.sqrt(geo.range))) : 1);
      this.spray.emit(obj, dt, weight, snow?.press(obj), geo.center, geo.cfg.model, geo);
      this.traces.push(obj, obj.id, geo.center, geo.cfg);
    }
    beamShadows(this.ice.uniforms);
    if (!this.show) this.traces.push(state, 'self', this.driver.center, this.driver.cfg);
    this.traces.tick(dt);
    this.driftSnow.update(plan.snow, this.theme, this.show);
    this.flakes.update(
      dt,
      WEATHER[this.theme].flakes * [0.24, 0.77, 1][plan.snow],
      this.px,
      this.show || mode > 3 ? null : state,
      this.show ? null : this.closeLamps[0]
    );
    this.spray.emit(
      state,
      dt,
      [0.51, 0.89, 1.12][plan.snow],
      snow?.press(state),
      this.driver.center,
      this.driver.cfg.model,
      this.driver
    );
    this.spray.tick(dt, this.theme);
    const updateOnce = this.scene.matrixWorldAutoUpdate;
    // Cars, track and snow have already moved. The shadow camera, mirrored
    // eye, rear camera and main camera all see the same object transforms.
    if (updateOnce) {
      this.scene.updateMatrixWorld();
      this.scene.matrixWorldAutoUpdate = false;
    }
    try {
      this.drawViews(state, mode, plan, reset, refreshIce, tier, cam);
    } finally {
      if (updateOnce) this.scene.matrixWorldAutoUpdate = true;
    }
  }
  drawViews(state, mode, plan, reset, refreshIce, tier, cam) {
    const r = this.renderer;
    r.info.reset();
    // A held depth map trails a 60 km/h car by ~28 cm on every other
    // frame. Project from the same interpolated pose as the body and tyres.
    this.sunShadow.draw(this, state, plan.shadow);
    if (this.eyes.active) this.cabinLight.draw(this, state, plan.shadow);
    if (refreshIce) {
      const omit = this.eyes.active ? this.driver.group : this.show ? this.driver.shadow : null;
      this.mirror.draw(cam, this.mirrorHidden, omit);
    }
    if (
      mode === 3 &&
      !this.show &&
      (this.first ||
        this.age < this.lastRear ||
        (tier === 1 && plan.reflection === 1
          ? !refreshIce
          : this.age - this.lastRear >= (tier === 2 ? 0.015 : tier === 1 ? 0.031 : 0.078)))
    ) {
      this.lastRear = this.age;
      const rear = this.rearCamera;
      const s = Math.sin(state.yaw),
        c = Math.cos(state.yaw);
      rear.position.set(state.x - 0.64 * s, 1.276, state.z + 0.64 * c);
      rear.lookAt(rear.position.x - s * 15, 0.52, rear.position.z + c * 15);
      this.driver.group.visible = false;
      this.ice.uniforms.glints.value = 0;
      this.ice.uniforms.mirrorPower.value = 0;
      // Snow close to the tail can fill a whole small mirror in a drift.
      const spray = this.spray.material.uniforms;
      spray.reflected.value = 1;
      r.setRenderTarget(this.rearBuffer);
      r.render(this.scene, rear);
      r.setRenderTarget(null);
      this.ice.uniforms.glints.value = 1;
      this.ice.uniforms.mirrorPower.value = this.mirror.enabled ? 1 : 0;
      this.driver.group.visible = true;
      spray.reflected.value = 0;
    }
    r.render(this.scene, cam);
    this.first = false;
  }
  adapt(dt) {
    if (dt <= 0) return;
    // A confirmed fast display can use adaptive *resolution* with the High
    // preset. Keep shells, ice, shadow passes and explicit sizes untouched.
    if (this.quality === 'high' && this.opts?.video?.resolution === 0 && this.age >= 0.7) {
      if (this.frameCeiling > 60 || this.budget.level) {
        if (this.budget.sample(dt, this.frameCeiling, true)) {
          this.resScale = this.budget.scale;
          this.sizeDirty = true;
        }
      }
      return;
    }
    if (this.quality !== 'auto') return;
    if (this.tuned && this.mobile) {
      if (this.age >= 0.7 && this.budget.sample(dt, this.frameCeiling)) {
        this.resScale = this.budget.scale;
        this.sizeDirty = true;
      }
      return;
    }
    // A WebView using software graphics can spend hundreds of ms per
    // frame. Four consecutive misses warrant immediate relief, even before
    // the ordinary sample window fills. Ignore single compilation stalls.
    this.overruns = dt >= 0.1 ? (this.overruns || 0) + 1 : 0;
    if (this.overruns >= 4 && (this.auto > 0 || this.resScale > 0.731)) {
      this.auto = 0;
      this.trialFps = 0;
      this.resScale = 0.73;
      this.lowFrames = this.fastFrames = this.sampleTime = this.frames = 0;
      this.upgradeDelay = 6;
      this.sizeDirty = true;
      return;
    }
    if (this.age < 1.2) return;
    // Avoid reacting to a single compile or a tab switch. Drop a tier promptly
    // on sustained overload, recover resolution only after long stable periods.
    this.sampleTime += Math.min(0.12, dt);
    this.frames++;
    if (this.sampleTime < 1.6) return;
    const fps = this.frames / this.sampleTime;
    this.sampleTime = this.frames = 0;
    this.upgradeDelay = Math.max(0, this.upgradeDelay - 1);
    // Test this path once, only after a sustained miss. Retain the
    // sharper scaling only for a measured win on this device. A slow GPU
    // that gains nothing goes straight back to standard filtering.
    if (this.trialFps) {
      this.aligned = fps >= 28 && fps > this.trialFps * 1.18;
      this.trialFps = 0;
      this.sizeDirty = true;
    } else if (fps < 40 && this.alignment && this.aligned === undefined) {
      this.trialFps = fps;
      this.aligned = this.sizeDirty = true;
      this.fastFrames = this.lowFrames = 0;
      return;
    }
    const aligned = this.aligned && this.alignment;
    // A long run at 52 FPS used to be classified as healthy, and 60 FPS
    // on a measured 120 Hz screen could even trigger a costlier preset.
    // Prefer a small drop in pixels for a missed high-refresh deadline;
    // a display or CPU ceiling alone must never disable ice reflections.
    const goal = this.frameCeiling || 60;
    const resolutionTrial = !aligned && this.auto && this.resScale > 0.83;
    const target = aligned ? 29 : resolutionTrial ? goal * 0.965 : this.mobile && this.auto ? 49 : this.auto ? 43 : 36;
    this.lowFrames = fps < target ? this.lowFrames + 1 : 0;
    this.fastFrames = fps > goal * 0.978 && !this.upgradeDelay ? this.fastFrames + 1 : 0;
    if ((this.lowFrames >= 2 || fps < 24) && (this.auto > 0 || this.resScale > 0.731)) {
      // A small drop in pixel count is less intrusive than losing real
      // reflections for a long bend. Keep native-resolution touch targets.
      if (aligned && this.auto === 0) return;
      if (resolutionTrial && fps >= (this.mobile ? 36 : 43)) {
        this.resScale = Math.max(0.82, this.resScale - 0.09);
      } else if (this.auto > 0) {
        this.auto--;
        this.resScale = this.auto === 0 ? 1 : Math.min(1, this.resScale + 0.06);
      } else this.resScale = Math.max(0.73, this.resScale - 0.09);
      this.upgradeDelay = 10;
    } else if (this.fastFrames >= 6 && (this.auto < 2 || this.resScale < 0.999)) {
      if (this.resScale < 0.999) this.resScale = Math.min(1, this.resScale + 0.09);
      else this.auto++;
    } else return;
    this.fastFrames = this.lowFrames = 0;
    this.sizeDirty = true;
  }
}
