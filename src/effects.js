import * as T from 'three';
import { clamp, mix, random } from './math.js';
import { canvasMap } from './geometry.js';
import { AXLES, TRACK, dimensions } from './dimensions.js';
import { wheelOffset } from './fitment.js';
import { headlamps } from './lights.js';

const layer = { depthWrite: false, transparent: true };

export function fallingSnow(scene, lights) {
  // Two repeating volumes in world space. Dust lives closer to the eye than
  // broad flakes, with a soft fade at both seams and at the glass.
  const n = 14000,
    rnd = random(752),
    geo = new T.BufferGeometry();
  const pos = new Float32Array(n * 3),
    seeds = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const width = i % 3 === 0 ? 14 : 36;
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = rnd() * width;
    seeds[i * 2] = width;
    seeds[i * 2 + 1] = rnd();
  }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('seeds', new T.BufferAttribute(seeds, 2));
  const mat = new T.ShaderMaterial({
    ...layer,
    uniforms: {
      ...lights,
      clock: { value: 0 },
      height: { value: 1 },
      extent: { value: new T.Vector2() },
      motion: { value: new T.Vector3() },
      street: { value: new T.Vector3() },
    },
    vertexShader: `
      ${headlamps}
      uniform float clock,height;
      uniform vec2 extent;
      uniform vec3 motion,street;
      attribute vec2 seeds;
      varying vec4 snow;
      varying vec4 tint;
      void main(){
        float width=seeds.x, v=seeds.y;
        float phase=clock*.84+position.y*3.;
        float fall=.67+v*.94;
        vec3 p=position+vec3(clock*.56+sin(phase)*.36,-clock*fall,clock*.15+cos(phase*.43)*.49);
        p=mod(p-cameraPosition+width*.5,width)-width*.5;
        vec3 pos=p+cameraPosition;
        vec4 mv=viewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*mv;
        float dist=-mv.z;
        // Most flakes are behind or beside the camera. Include the
        // whole 20 px point sprite before skipping its light calculation.
        if(dist<.66||pos.y<.027||dot(p,p)>width*width*.25||
           any(greaterThan(abs(gl_Position.xy),extent*gl_Position.w))){
           gl_Position=vec4(-2.,0.,0.,1.);gl_PointSize=1.;snow=tint=vec4(0.);return;
        }
        vec3 lamp=lightSpill(pos,vec3(0.,1.,0.),1.);
        vec3 beam=street-pos;
        float pole=dusk*pow(max(0.,1.-length(beam)*.072),2.);
        float bright=min(.93,lamp.r+lamp.b+.92*pole);
        float fade=1.-smoothstep(.36,.5,length(p)/width);
        float alpha=fade*smoothstep(.7,1.75,dist)*(.43+v*.56)*(.82-.23*dusk+bright);
        alpha*=smoothstep(.04,.47,pos.y);
        // Project a short shutter interval in the direction of relative travel.
        // The oncoming streaks fan out from the direction of motion on ice.
        float px=.5*height*projectionMatrix[1][1]/max(1.,dist);
        vec3 wind=vec3(.56+.3024*cos(phase),-fall,.15-.177*sin(phase*.43));
        vec3 velocity=mat3(viewMatrix)*(wind-motion);
        vec2 smear=(velocity.xy+velocity.z*mv.xy/dist)*px*.009;
        smear.y*=-1.;
        float blur=length(smear);
        smear*=min(1.,12./max(.001,blur));
        float rad=clamp(px*(.0037+.0069*v*v+bright*.0021),.83,3.58);
        if(width<16.) rad*=.81;
        gl_PointSize=min(20.,2.*rad+length(smear)+.84);
        snow=vec4(smear,gl_PointSize,rad);
        vec3 hue=mix(vec3(.955,.987,1.),vec3(.76,.855,.98),dusk)+lamp*.77+pole*vec3(.89,.55,.29);
        tint=vec4(hue,alpha/(1.+min(blur,12.)*.068));
      }`,
    fragmentShader: `
      varying vec4 snow;
      varying vec4 tint;
      void main(){
        vec2 d=(gl_PointCoord-.5)*snow.z;
        vec2 len=snow.xy;
        float ratio=clamp(dot(d,len)/max(.0001,dot(len,len)),-.5,.5);
        float metric=length(d-len*ratio)/snow.w;
        float falloff=1.-smoothstep(.03,1.07,metric);
        gl_FragColor=vec4(tint.rgb,tint.a*falloff);
      }`,
  });
  const snow = new T.Points(geo, mat);
  snow.frustumCulled = false;
  snow.renderOrder = 12;
  scene.add(snow);
  let span = 780;
  snow.onBeforeRender = (renderer) => {
    const target = renderer.getRenderTarget();
    mat.uniforms.height.value = target ? target.height : span;
    const surface = target || renderer.domElement;
    mat.uniforms.extent.value.set(1 + 22 / surface.width, 1 + 22 / surface.height);
  };
  return {
    snow,
    update(dt, amount, height, car, pole) {
      const u = mat.uniforms;
      u.clock.value += dt;
      span = clamp(height, 440, 1620);
      u.motion.value.set(car?.vx || 0, 0, car?.vz || 0);
      if (pole) u.street.value.set(pole.x, pole.h, pole.z);
      else u.street.value.set(0, 120, 0);
      geo.setDrawRange(0, Math.floor(n * clamp(amount)));
    },
  };
}

function powderMap() {
  const rnd = random(35);
  return canvasMap(128, 128, (g, w, h) => {
    for (let i = 0; i < 170; i++) {
      const theta = rnd() * 6.28,
        r = rnd() ** 1.17 * 47;
      const x = 64 + Math.cos(theta) * r,
        y = 64 + Math.sin(theta) * r;
      const grad = g.createRadialGradient(x, y, 0, x, y, 6 + rnd() * 15);
      grad.addColorStop(0, 'rgba(255,255,255,.39)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(x - 24, y - 24, 48, 48);
    }
  });
}

export class Spray {
  constructor(scene, lights, capacity = 540) {
    // Quads have a size in metres. Unlike GL point sprites they retain their
    // scale under zoom and are independent of the phone's point-size limit.
    const geometry = new T.InstancedBufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)
    );
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const map = powderMap();
    map.anisotropy = 1;
    const m = new T.ShaderMaterial({
      ...layer,
      uniforms: {
        ...lights,
        uMap: { value: map },
        reflected: { value: 0 },
        hue: { value: new T.Color() },
      },
      vertexShader: `
        ${headlamps}
        attribute vec3 dustCenter;
        attribute vec4 data;
        uniform float reflected;
        uniform vec3 hue;
        varying vec4 state;
        varying vec3 tint;
        varying vec2 tex;
        void main(){
          vec4 mv=viewMatrix*vec4(dustCenter,1.);
          float d=-mv.z;
          float alpha=data.y*smoothstep(.66,2.8,d);
          alpha*=mix(1.,.32*smoothstep(2.7,7.,d),reflected);
          bool chip=data.w>.5&&data.w<1.5;
          if(chip)alpha*=smoothstep(1.18,3.5,d);
          // A rotated UV does not rotate the billboard. Its widest
          // half-extent is .745 and the tallest is .5. Include view offsets.
          vec2 stretch=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          vec2 centre=mv.xy*stretch+mv.z*projectionMatrix[2].xy;
          vec2 bound=vec2(d)+stretch*vec2(.75,.51)*data.x;
          if(alpha<.003||d<.55||any(greaterThan(abs(centre),bound))){
            gl_Position=vec4(-2.,0.,0.,1.);state=vec4(0.);tex=vec2(0.);tint=vec3(0.);return;
          }
          float s=sin(data.z),c=cos(data.z);
          vec2 corner=position.xy;
          tex=mat2(c,-s,s,c)*corner;
          // Eddies spread along the ice and curl upward. Screen-space
          // rotation is applied to the noise only, not the horizon.
          vec2 scale=chip?vec2(1.):(data.w>1.5?vec2(1.19,.94):vec2(1.49,.84+.15*s));
          vec2 offset=corner*scale*data.x;
          mv.xy+=offset;
          float h=dustCenter.y+dot(offset,viewMatrix[1].xy);
          state=vec4(h,alpha,data.w,corner.y);
          vec3 lamp=lightSpill(dustCenter,vec3(0.,1.,0.),1.);
          tint=hue*(.829+.216*corner.y+.168*smoothstep(.05,.77,h))+lamp*.84;
          if(chip)tint=hue*(1.03+.39*c)+lamp;
          if(data.w>1.5)tint=mix(tint,vec3(.58,.66,.76),.38);
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: `
        varying vec4 state;
        varying vec3 tint;
        varying vec2 tex;
        uniform sampler2D uMap;
        void main(){
          vec3 color=tint;
          float a;
          if(state.z>.5 && state.z<1.5) {
            // Opaque facets catch the floodlights independently as they tumble.
            float rim=max(abs(tex.x)*1.22+.48*abs(tex.y),abs(tex.y+.29*tex.x)*1.41);
            rim=max(rim,abs(1.24*tex.x-.81*tex.y+.062));
            a=1.-smoothstep(.285,.471,rim);
            color*=.67+.42*smoothstep(-.13,.1,tex.y-.66*tex.x)+.18*smoothstep(.03,.17,tex.x+.44*tex.y);
          }else {
            float cloud=texture2D(uMap,tex+.5).a;
            float end=1.-smoothstep(.095,.246,dot(tex,tex));
            a=cloud*end*smoothstep(.0,.099,state.x);
            color*=.87+.19*cloud;
          }
          gl_FragColor=vec4(color,a*state.y);
          #include <colorspace_fragment>
        }`,
    });
    this.material = m;
    this.group = new T.Mesh(geometry, m);
    this.group.frustumCulled = false;
    this.group.renderOrder = 8;
    scene.add(this.group);
    this.count = capacity;
    this.queue = Array.from({ length: capacity }, () => ({ alive: false }));
    this.position = new T.InstancedBufferAttribute(new Float32Array(capacity * 3), 3).setUsage(
      T.DynamicDrawUsage
    );
    this.data = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(
      T.DynamicDrawUsage
    );
    geometry.setAttribute('dustCenter', this.position);
    geometry.setAttribute('data', this.data);
    this.reset();
  }
  reset() {
    for (const item of this.queue) item.alive = false;
    this.index = 0;
    this.rnd = random(23866);
    this.fumes = new WeakMap();
    this.emitters = new WeakMap();
    this.group.geometry.instanceCount = 0;
  }
  particle() {
    const it = this.queue[this.index];
    this.index = (this.index + 1) % this.count;
    it.alive = true;
    it.age = 0;
    it.step = null;
    it.rot = this.rnd() * 6.28;
    it.kind = 0;
    it.bounced = false;
    return it;
  }
  // Condensation leaves the actual pipe with some of the car's velocity.
  // Air drag and wind separate it from the car and make a rising idle plume.
  exhaust(car, dt, weight, s, c, offset, model, source) {
    if (source.swing?.separation) return;
    const rpm = clamp(((car.rpm || 900 + car.speed * 180) - 900) / 5200);
    const amount = (this.fumes.get(source) || 0) + dt * (19 + 12 * rpm) * Math.sqrt(weight);
    this.fumes.set(source, amount % 1);
    const rnd = this.rnd;
    for (let i = 0; i < Math.floor(amount); i++) {
      const p = this.particle();
      const size = dimensions(model),
        x = size.pipe,
        z = size.tail + offset,
        age = (dt * (i + rnd())) / Math.floor(amount);
      const flow = 1.44 + rpm * 1.4 + rnd() * 0.56;
      p.kind = 2;
      p.step = age;
      p.x = car.x + x * c - z * s - car.vx * age;
      p.z = car.z + x * s + z * c - car.vz * age;
      p.y = 0.202 - size.tail * car.pitch + x * car.roll - 0.009 * (car.spec?.trim ?? 0);
      p.vx = 0.53 * car.vx - s * flow + 0.25 * (rnd() - 0.5);
      p.vz = 0.53 * car.vz + c * flow + 0.24 * (rnd() - 0.5);
      p.vy = 0.085 + rnd() * 0.13;
      p.size = 0.104 + rnd() * 0.09;
      p.grow = 0.72 + 0.48 * rnd();
      p.ttl = 1.23 + rnd() * 0.67;
      p.alpha = 0.166 + 0.07 * rnd() + 0.095 * rpm;
    }
  }
  scatter(hit, car, weight) {
    const rnd = this.rnd;
    const count = Math.min(27, Math.ceil((5 + hit.strength * 24) * weight));
    for (let i = 0; i < count; i++) {
      const p = this.particle(),
        stone = i % 3 !== 0;
      const dx = hit.x - car.x,
        dz = hit.z - car.z;
      p.kind = stone ? 1 : 0;
      p.x = hit.x + (rnd() - 0.5) * 0.51;
      p.z = hit.z + (rnd() - 0.5) * 0.51;
      p.y = 0.09 + rnd() * 0.23;
      p.vx = 0.21 * car.vx + dx * rnd() * 0.75 + (rnd() - 0.5) * 3;
      p.vz = 0.21 * car.vz + dz * rnd() * 0.75 + (rnd() - 0.5) * 3;
      p.vy = stone ? 1.2 + 3.95 * rnd() : 0.35 + rnd() * 0.84;
      p.size = stone ? 0.038 + rnd() * 0.098 : 0.48 + rnd() * 0.48;
      p.grow = stone ? 0 : 1.35;
      p.ttl = stone ? 1.1 + rnd() * 0.32 : 1 + rnd() * 0.58;
      p.alpha = stone ? 0.97 : 0.47;
    }
  }
  emit(car, dt, weight = 1, hit = null, offset = 0, model = 0, source = car) {
    if (dt <= 0 || weight <= 0) return;
    const sin = Math.sin(car.yaw),
      cos = Math.cos(car.yaw),
      rnd = this.rnd;
    this.exhaust(car, dt, weight, sin, cos, offset, model, source);
    if (hit && car.speed > 0.92) this.scatter(hit, car, weight);
    const slide = clamp(Math.abs(car.beta) * 1.45 + car.hand * 0.65);
    const loose = clamp(car.off);
    const drift = clamp(slide * 0.74 + car.spin * 0.58 + loose * 0.94);
    // Wheel slip includes braking. Only a driven wheel turning faster
    // than the ice can launch powder at walking speed or from rest.
    const wheel = car.wheel ?? car.u;
    const driven = clamp((Math.abs(wheel) - Math.abs(car.u) - 0.45) / Math.max(4, 0.62 * car.speed));
    const strength = Math.max(clamp(car.speed / 9) * (0.083 + drift), driven * (0.38 + loose * 0.14));
    if (!strength) return;
    // Fractional emission and alternating tyres avoid clumps at 30 Hz and
    // gaps at 120 Hz. A light plume is spread along the actual contact arc.
    let stream = this.emitters.get(source);
    if (!stream) {
      stream = { tail: 0, phase: 0 };
      this.emitters.set(source, stream);
    }
    const sign = Math.sign(driven ? wheel : car.u) || 1;
    const rolling = clamp(Math.abs(wheel) / Math.max(1, Math.abs(car.u)));
    const flow = 218 * strength * dt * weight;
    const spacer = source?.cfg ? wheelOffset(source.cfg) : 0;
    const count = Math.floor(stream.tail + flow);
    stream.tail += flow - count;
    for (let i = 0; i < count; i++) {
      const it = this.particle();
      const sequence = stream.phase++;
      const side = sequence % 2 ? 1 : -1;
      // The driven axle throws a fan. On a bank the front tyres cut a
      // second, shorter one. A sliding rear tyre also sheds ice sideways.
      const rear = rnd() >= 0.063 * slide + 0.32 * loose;
      const x = side * (TRACK[+rear] + spacer + 0.052 + 0.041 * rnd());
      const z = AXLES[+rear] + sign * 0.074 + offset;
      const chip = sequence % 3 !== 0;
      const demand = 0.41 + 0.59 * drift;
      const lateral = car.v - z * (car.r || 0);
      const kick = side * (0.58 + rnd() * 1.77) - (rear ? 0.117 : 0.036) * lateral;
      const fling =
        sign * (rear ? 1.06 + 1.64 * rolling + driven * 3.05 : 0.58) * (0.63 + 0.76 * rnd()) * demand;
      const k = ((count - 1 - i + stream.tail) / flow) * dt;
      const yaw = car.yaw - (car.r || 0) * k;
      const c = Math.cos(yaw),
        s = Math.sin(yaw);
      it.step = k;
      it.x = car.x + x * c - z * s - car.vx * k;
      it.y = 0.064;
      it.z = car.z + x * s + z * c - car.vz * k;
      it.vx = 0.5 * car.vx + kick * c - fling * s;
      it.vz = 0.5 * car.vz + kick * s + fling * c;
      it.vy = chip ? (1.28 + rnd() * 3.18) * demand : (0.78 + rnd() * 1.59) * demand;
      it.size = chip ? 0.017 + 0.044 * rnd() ** 2 : 0.221 + 0.237 * rnd();
      it.grow = chip ? 0 : (2.16 + 1.44 * rnd()) * demand;
      it.ttl = chip ? 0.57 + rnd() * 0.45 : 0.81 + rnd() * 0.68;
      it.alpha = chip ? 0.73 + 0.24 * rnd() : (0.196 + rnd() * 0.279) * demand;
      it.kind = chip ? 1 : 0;
    }
  }
  tick(frameStep, theme, upload = true) {
    let count = 0;
    for (const it of this.queue) {
      if (!it.alive) continue;
      const dt = it.step ?? frameStep;
      it.step = null;
      it.age += dt;
      if (it.age > it.ttl || it.y < 0) {
        it.alive = false;
        continue;
      }
      const t = it.age / it.ttl;
      it.x += (it.age - 0.5 * dt) * 0.43 * dt;
      if (it.kind === 1) {
        // Split a sub-frame hit at the exact intersection with the
        // ice. The rebound has the same height at 30, 60 and 120 Hz.
        let step = dt;
        if (it.y + (it.vy - 4.905 * dt) * dt < 0.01) {
          if (it.bounced) {
            it.alive = false;
            continue;
          }
          const down = Math.sqrt(it.vy * it.vy + 19.62 * (it.y - 0.01));
          const hit = (it.vy + down) / 9.81;
          it.x += it.vx * hit;
          it.z += it.vz * hit;
          it.y = 0.01;
          it.vy = down * 0.25;
          it.vx *= 0.55;
          it.vz *= 0.55;
          it.bounced = true;
          step -= hit;
        }
        it.x += it.vx * step;
        it.z += it.vz * step;
        it.y += (it.vy - 4.905 * step) * step;
        it.vy -= step * 9.81;
        if (it.y < 0.01) {
          it.alive = false;
          continue;
        }
      } else {
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.z += it.vz * dt;
      }
      if (it.kind === 2) {
        const drag = Math.exp(-dt * 2.24);
        it.vx = it.vx * drag + Math.sin(it.rot + it.age * 2.6) * dt * 0.58;
        it.vz = it.vz * drag + Math.cos(it.rot - it.age * 2.4) * dt * 0.54;
        it.vy += dt * 0.54;
      } else if (it.kind === 0) {
        // Fine powder entrains air and loses its initial sideways velocity.
        const drag = Math.exp(-dt * 1.51);
        it.vx = (it.vx - 0.78) * drag + 0.78;
        it.vz = (it.vz - 0.19) * drag + 0.19;
        it.vy *= Math.exp(-dt * 2.24);
      }
      if (!upload) continue;
      this.position.setXYZ(count, it.x, it.y, it.z);
      this.data.setXYZW(
        count,
        it.size + it.age * it.grow,
        it.alpha * (1 - t) * (it.kind === 1 ? 1 : 1 - 0.43 * t),
        it.rot + (it.kind === 1 ? 8.9 : 0.56) * it.age,
        it.kind
      );
      count++;
    }
    if (!upload) return;
    this.group.geometry.instanceCount = count;
    if (count) {
      this.position.clearUpdateRanges();
      this.position.addUpdateRange(0, count * 3);
      this.data.clearUpdateRanges();
      this.data.addUpdateRange(0, count * 4);
      this.position.needsUpdate = true;
      this.data.needsUpdate = true;
    }
    this.group.material.uniforms.hue.value.set([0xfff8ee, 0xf4fbff, 0xffe4cd, 0x99b4dc, 0xd8ebff][theme]);
  }
}

export class Tracks {
  constructor(scene, lights) {
    this.capacity = 6144;
    this.born = new Float64Array(this.capacity / 4);
    this.count = 0;
    this.top = 0;
    this.previous = new Map();
    const geometry = new T.BufferGeometry();
    const p = (this.position = new T.BufferAttribute(new Float32Array(this.capacity * 12), 3).setUsage(
      T.DynamicDrawUsage
    ));
    const fade = (this.fade = new T.BufferAttribute(new Float32Array(this.capacity * 16), 4).setUsage(
      T.DynamicDrawUsage
    ));
    const index = [];
    for (let i = 0; i < this.capacity; i++) {
      const j = i * 4;
      index.push(j, j + 1, j + 3, j + 3, j + 1, j + 2);
    }
    geometry.setAttribute('position', p);
    geometry.setAttribute('fade', fade);
    // Duplicate only the short index list. A single range then spans
    // a wrap in the ring and keeps the oldest translucent strips first.
    geometry.setIndex(index.concat(index));
    const m = new T.ShaderMaterial({
      ...layer,
      side: T.DoubleSide,
      uniforms: { now: { value: 0 }, dusk: lights.dusk },
      vertexShader: `
        uniform float now;
        attribute vec4 fade;
        varying vec4 imprint;
        void main(){
          float corner=mod(float(gl_VertexID),4.);
          imprint=vec4((corner==1.||corner==2.)?1.:-1.,
            fade.x*(1.-smoothstep(7.,17.,now-fade.y)),fade.z,fade.w);
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec4 imprint;
        uniform float dusk;
        void main(){
          float x=abs(imprint.x);
          float aa=clamp(fwidth(imprint.x),.028,.28);
          float core=1.-smoothstep(.55-aa,.66+aa,x);
          float ripple=sin(imprint.z*10.6+imprint.x*1.91)*sin(imprint.z*4.17);
          float ridge=1.-smoothstep(.0,.18+aa,abs(x-.736+.057*ripple));
          // Narrow centre grooves and staggered V-shaped winter tread.
          // Fade the tread at distance instead of letting it shimmer.
          float grooves=1.-smoothstep(.015,.063+aa,min(abs(x-.245),abs(x-.485)));
          // A stagger between the left and right tread blocks exposes the
          // direction of travel. At high slip the blocks blend into a smear.
          float stride=imprint.z*8.6+.73*x+.26*smoothstep(-.046,.046,imprint.x);
          float tread=1.-smoothstep(.0,.19,abs(fract(stride)-.5));
          float detail=(1.-smoothstep(.19,.74,fwidth(stride)))*(1.-imprint.w*.86);
          float ink=(.69+.165*imprint.w+.07*ripple)-(grooves*.38+tread*.34)*detail;
          vec3 ice=mix(vec3(.13,.24,.34),vec3(.030,.070,.14),dusk);
          vec3 lip=mix(vec3(.924,.981,1.),vec3(.465,.58,.72),dusk);
          float start=smoothstep(.0,.68,imprint.z);
          gl_FragColor=vec4(mix(ice,lip,ridge),imprint.y*start*(core*ink+(.32+.19*ripple+.09*imprint.w)*ridge));
        }`,
    });
    m.forceSinglePass = true;
    this.mesh = new T.Mesh(geometry, m);
    this.mesh.renderOrder = 2;
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    this.clear();
  }
  clear() {
    this.top = 0;
    this.count = 0;
    this.previous.clear();
    this.now = 0;
    this.dirty = false;
    this.position.clearUpdateRanges();
    this.fade.clearUpdateRanges();
    this.mesh.geometry.setDrawRange(0, 0);
  }
  push(car, key, offset = 0, cfg = null) {
    let pose = this.previous.get(key);
    const gap = pose ? Math.hypot(car.x - pose.x, car.z - pose.z) : 0;
    if (pose && gap < 0.16) return;
    if (!pose) {
      pose = { wheels: Array.from({ length: 4 }, () => ({})) };
      this.previous.set(key, pose);
    }
    const c = Math.cos(car.yaw),
      s = Math.sin(car.yaw);
    const emit = gap > 0.1 && gap < 2.85 && this.now - pose.time < 17;
    const spacer = cfg ? wheelOffset(cfg) : 0;
    const from = this.top;
    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1,
        rear = i > 1;
      const axle = AXLES[+rear] + offset;
      const track = side * (TRACK[+rear] + spacer);
      const x = car.x + track * c - s * axle,
        z = car.z + track * s + c * axle;
      const angle = car.yaw + (rear ? 0 : side < 0 ? car.steerL : car.steerR);
      let dx = 0.17 * Math.cos(angle),
        dz = 0.17 * Math.sin(angle),
        length = 0;
      const a = pose.wheels[i];
      if (emit) {
        const tx = x - a.x,
          tz = z - a.z,
          dist = Math.hypot(tx, tz);
        length = a.length + dist;
        // A rolling wheel prints its tread. A tyre sliding sideways
        // sweeps a wider path, even when the car rotates through 90°.
        const lateral = Math.abs(tx * dx + tz * dz) / Math.max(0.0001, dist * 0.17);
        const slip = clamp(lateral + (rear ? car.spin * 0.68 + car.hand * 0.67 : car.brake * 0.56));
        if (dx * a.dx + dz * a.dz < 0) {
          dx = -dx;
          dz = -dz;
        }
        if (lateral > 0.14) {
          const t = clamp((lateral - 0.14) * 1.28);
          const smear = t * t * (3 - 2 * t);
          const sideScale = (tx * a.dz - tz * a.dx < 0 ? -0.17 : 0.17) / dist;
          dx = mix(dx, -tz * sideScale, smear);
          dz = mix(dz, tx * sideScale, smear);
          const w = (0.17 * (1 + 0.13 * smear)) / Math.max(0.065, Math.hypot(dx, dz));
          dx *= w;
          dz *= w;
        }
        const base = (from + i) * 4,
          p = this.position;
        const amount = rear ? 0.2 + 0.32 * slip : 0.102 + 0.106 * slip;
        p.setXYZ(base, a.x - a.dx, 0.011, a.z - a.dz);
        p.setXYZ(base + 1, a.x + a.dx, 0.011, a.z + a.dz);
        p.setXYZ(base + 2, x + dx, 0.011, z + dz);
        p.setXYZ(base + 3, x - dx, 0.011, z - dz);
        for (let j = 0; j < 4; j++)
          this.fade.setXYZW(base + j, amount, this.now, j < 2 ? a.length : length, slip);
      }
      a.x = x;
      a.z = z;
      a.dx = dx;
      a.dz = dz;
      a.length = length;
    }
    pose.x = car.x;
    pose.z = car.z;
    pose.time = this.now;
    if (emit) {
      this.top = (from + 4) % this.capacity;
      this.count = Math.min(this.capacity, this.count + 4);
      this.born[from / 4] = this.now;
      this.position.addUpdateRange(from * 12, 48);
      this.fade.addUpdateRange(from * 16, 64);
      this.dirty = true;
    }
  }
  tick(dt) {
    this.now += dt;
    this.mesh.material.uniforms.now.value = this.now;
    const before = this.count;
    let first = (this.top + this.capacity - before) % this.capacity;
    // The shader finishes its fade at 17 s. Retire a complete group
    // then, including while everyone is stationary in the paddock.
    while (this.count && this.now - this.born[first / 4] >= 17) {
      first = (first + 4) % this.capacity;
      this.count -= 4;
    }
    if (this.dirty || this.count !== before) this.mesh.geometry.setDrawRange(first * 6, this.count * 6);
    if (this.dirty) {
      this.position.needsUpdate = true;
      this.fade.needsUpdate = true;
      this.dirty = false;
    }
  }
}
