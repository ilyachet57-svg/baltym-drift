import * as T from 'three';
import { Batch, canvasMap, flat, plane } from './geometry.js';
import { FESTIVE_FIR } from './plaza.js';
import { TAU, random } from './math.js';

// All dimensions are in metres. Keep the two centre launch lanes under
// the branches clear. Only the striped guard at the foot is solid.
const skirt = 4.15, tip = 25.3, crown = 7.45;
const at = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const radius = y => crown * Math.pow(Math.max(0, (tip - y) / (tip - skirt)), 0.89);

// One cutout for the overlapping sprays. Paint from the dark needles out to
// the tips, with gaps between the snow clumps. No per-frame canvas work.
function boughMap() {
  const rand = random(2461);
  return canvasMap(384, 512, g => {
    g.lineCap = 'round';
    const stroke = (x, y, dx, dy, w, color) => {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + dx, y + dy);
      g.stroke();
    };
    stroke(192, 505, 0, -462, 14, '#183934');
    for (let i = 0; i < 27; i++) {
      const t = i / 27;
      for (const sign of [-1, 1]) {
        const x = 192 + 7 * Math.sin(i * 0.4);
        const y = 502 - 425 * t - rand() * 14;
        const dx = sign * (124 + 25 * rand()) * (1 - t ** 1.45);
        const dy = -Math.min(y - 30, 78 + rand() * 68);
        stroke(x, y, dx, dy, 14, '#0e322c');
        for (let j = 0; j < 15; j++) {
          const u = j / 15, a = x + dx * u, b = y + dy * u;
          const w = (rand() * 22 + 15) * (0.6 + 0.4 * (1 - t));
          const vx = sign * w * (j % 2 ? 1 : -0.28), vy = -18 - rand() * 18;
          stroke(a, b, vx, vy, 12, j % 3 ? '#144a3c' : '#246350');
          for (let k = 0; k < 6; k++) {
            const p = rand();
            stroke(a + vx * p, b + vy * p, vx * 0.42 + rand() * 25 - 12,
              -10 - rand() * 12, 1.8, k % 2 ? '#41856b' : '#082b26');
          }
        }
        if (rand() > 0.24) {
          const s = 0.2 + rand() * 0.45;
          stroke(x + s * dx, y + s * dy, dx * 0.29, dy * 0.27, 18, '#7e9ead');
          for (let n = 0; n < 8; n++) {
            const p = s + rand() * 0.32;
            stroke(x + dx * p, y + dy * p - 4, rand() * 10, -rand() * 12,
              9 + rand() * 11, n % 3 ? '#cee6ed' : '#f7fbf9');
          }
        }
      }
    }
  });
}

function branches(root, solid, theme, rand) {
  const night = theme === 3, dusk = theme === 4;
  const needles = new Batch(flat({ map: boughMap(), alphaTest: 0.37 }));
  const tint = new T.Color(night ? 0x7f99be : dusk ? 0xa7c2d4 : 0xf4f9ff);
  const rows = 23;
  const sprig = random(1818);
  for (let i = 0; i < rows; i++) {
    const f = i / rows, y = skirt + f * (tip - skirt);
    const r = radius(y), n = 7 + Math.round(r * 2.7);
    const offset = i * 2.39996;
    const point = (j, high) => at(offset + TAU * j / n,
      high ? radius(y + 2.4) * 0.68 : r * 0.8,
      high ? Math.min(tip, y + 2.6) : y - 0.1 + 0.22 * Math.sin(j % n * 4));
    for (let j = 0; j < n; j++) {
      const a = offset + TAU * (j + 0.28 * rand()) / n;
      const low = night ? 0x07161d : 0x071e1d, high = night ? 0x0a2020 : 0x0a3229;
      solid.quad(point(j,false),point(j+1,false),point(j+1,true),point(j,true),[high,high,low,low]);
      const edge = r * (0.93 + 0.119 * rand());
      const top = Math.min(tip, y + (1.9 + 0.9 * rand()) * (1 - 0.44 * f));
      const foot = y - 0.17 - rand() * 0.66;
      const width = 0.46 + 0.82 * (1 - f);
      const inside = Math.max(0.02, edge * 0.55 - 0.6);
      const sway = 0.5 * (rand() - 0.5);
      const v = (end, side, dip) => {
        const dist = end ? edge + 0.18 : inside;
        const h = (end ? foot : top) + side * dip;
        const b = (side + (end ? sway : 0)) * width;
        return [Math.sin(a)*dist + Math.cos(a)*b, h, Math.cos(a)*dist - Math.sin(a)*b];
      };
      // Crossed, tilted boughs keep their volume from above and from a
      // driver's eye level. The inner half stays in the shade of the tier.
      const light = tint.clone().multiplyScalar(0.72 + rand() * 0.34 + 0.19 * Math.cos(a + 0.5));
      const shadow = light.clone().multiplyScalar(0.26);
      // Hand each whorl a skirt of pendulous secondary branchlets. Their
      // attachment points follow the radial bough, but the tips fan out
      // and drop differently under the snow. They also cover the underside.
      const fans = i < 7 ? 6 : i < 15 ? 4 : 2;
      for (let k=0; k<fans; k++) {
        const sign = k%2 ? 1 : -1;
        const t = (k+sprig()) / fans;
        const yaw = a + sign*(0.07+sprig()*0.14);
        const spread = (0.31+sprig()*0.35)*(1-f*0.5);
        const d = edge*(0.72+0.21*t);
        const h = foot+(0.92-t)*1.32;
        const top = at(yaw,d,h+0.42);
        const tip = at(yaw+sign*0.052,d+(0.94+sprig()*0.5)*(1-f*0.63),h-0.36-sprig()*0.83);
        const dx = Math.cos(yaw)*spread, dz = -Math.sin(yaw)*spread;
        const drop = sign*(0.15+sprig()*0.31);
        const side=(q,b) => [q[0]+b*dx,q[1]+b*drop,q[2]+b*dz];
        const shade = light.clone().multiplyScalar(0.47+0.91*sprig());
        needles.quad(side(top,-1),side(top,1),side(tip,1),side(tip,-1),
          [shadow,shadow,shade,shade]);
      }
      for (const dip of [-0.62, 0.62]) {
        needles.quad(v(false,-1,dip),v(false,1,dip),v(true,1,dip),v(true,-1,dip),
          [shadow,shadow,light,light]);
      }
    }
  }
  // The lower boughs are also visible from inside the car. Work from
  // the trunk out, with irregular hanging tips below the opaque core.
  const underside = random(71);
  for (let i=0; i<57; i++) {
    const a = i*2.39996, end = 3.75+2.9*underside();
    const hue = tint.clone().multiplyScalar(0.14+0.31*underside());
    const low = 3.03+0.81*underside();
    const edge = at(a,end,low);
    if (i%3===0) solid.pipe(at(a,0.32,4.45),edge,0.095,0x34211c,5,0.016,true);
    for (let j=0;j<3;j++) {
      const h = 0.44+0.28*underside();
      const yaw = a+(j-1)*0.19;
      const stem = at(yaw, 0.54+j*0.62, 4.72+0.26*underside());
      const lower = at(yaw, end-0.35*j, low + 0.28*underside());
      const tilt = (j-1)*0.36;
      const side = (p,t) => [p[0]+Math.cos(yaw)*h*t,p[1]+tilt*t,p[2]-Math.sin(yaw)*h*t];
      needles.quad(side(stem,-1),side(stem,1),side(lower,1),side(lower,-1),hue);
    }
  }
  needles.finish(root, {name:'Заснеженные ветви'});
}

const gold = 0xffb336;
function base(solid, art, night) {
  const {r} = FESTIVE_FIR;
  solid.pipe([0,0,0],[0,tip,0],0.59,0x492d22,12,0.11);
  solid.pipe([0,0,0],[0,0.94,0],r,0x142334,32,r-0.06);
  solid.pipe([0,0.94,0],[0,1.09,0],r-0.05,night?0x7893af:0xdbeafa,32,0.86);
  for (let i = 0; i < 24; i++) {
    const a = i * TAU / 24, b = (i + 1) * TAU / 24;
    solid.quad(at(a,r+0.004,0.16),at(b,r+0.004,0.16),at(b,r-0.03,0.82),at(a,r-0.03,0.82),
      i % 2 ? 0xb11820 : 0xdc2a2e);
  }
  for (const y of [0.1,0.88,1.51,2.75,4.05])
    solid.ring([0,y,0],[0,1,0],y < 1 ? r-0.04 : 0.59 - y*0.016,0.042,gold,32,4);
  for (const y of [0.18,0.78])
    solid.ring([0,y,0],[0,1,0],r-0.02,0.036,0xffc252,32,4);
  // Broken vertical bark ridges, gold hoops and the cord lacing of the drum.
  const bark = random(1926);
  for (let i=0;i<42;i++) {
    const a = i*TAU/42, b = (i+1)*TAU/42;
    const bottom = at(a,0.592,1.04);
    const point = at(a+0.05,0.52+bark()*0.055,2.7);
    solid.tri(bottom,at(b,0.584,1.04),point,[0x251916,0x412219,0x76503a]);
    solid.tri(point,at(b,0.534,2.73),at(b-0.07,0.51,4.78),[0x76503a,0x371d16,0x211911]);
  }
  for (let i=0;i<24;i++) {
    const end = j => at(j*TAU/24,r+0.001,j%2 ? 0.19 : 0.78);
    solid.pipe(end(i),end(i+1),0.021,0xffc869,4,0.021,true);
    const pin=at(i*TAU/24,r+0.018,i%2?0.19:0.78);
    solid.pipe(end(i),pin,0.046,0xffdc81,7);
  }
  art.shade(0,0,19.2,19.2);
  art.shade(0,0,5.2,5.2);
}

function topper(solid, dot) {
  const y = tip+1.53, r = 1.85;
  solid.pipe([0,tip-0.6,0],[0,y,0],0.097,gold,8);
  const vertex = (i, d) => {
    const a = i * TAU / 10;
    const l = (i%2 ? 0.45 : 1) * r;
    return [Math.sin(a)*l, y + Math.cos(a)*l, d];
  };
  for (let i=0;i<10;i++) {
    for (const side of [-1,1]) {
      const a = vertex(i,side*0.108), b = vertex(i+1,side*0.108);
      // A smaller embossed star nests inside the copper bevel, with a
      // deep alternating fold on each ray, legible from both approaches.
      const inner = (j,scale,d) => {
        const p=vertex(j,side*d);
        return [p[0]*scale,y+(p[1]-y)*scale,p[2]];
      };
      solid.tri([0,y,side*0.74],a,b,[0xfff7ac,i%2?0xe66c06:0xffc52d,0xffc64d]);
      const p=inner(i,0.72,0.37), q=inner(i+1,0.72,0.37);
      solid.quad(p,q,inner(i+1,0.82,0.31),inner(i,0.82,0.31),i%2?0xffb422:0xffed8f);
      solid.tri([0,y,side*0.82],p,q,[0xfffee4,i%2?0xffd641:0xfff1a8,i%2?0xffb22b:0xffea91]);
      solid.pipe(a,b,0.047,0xfff2a0,4,0.047,true);
    }
    solid.quad(vertex(i,-0.108),vertex(i+1,-0.108),vertex(i+1,0.108),vertex(i,0.108),gold);
    if (i%2===0) dot(vertex(i,0),0xffca46,0.61,i);
  }
  for (const side of [-1,1]) dot([0,y,side*0.8],0xffa21c,3.85,1);
}

// Vector-painted enamel. White ink is pearl, amber ink is gold leaf.
// Each horizontal strip wraps once around the sphere. The small motifs
// mip down with the texture instead of shimmering at the other end of the lake.
function enamel() {
  return canvasMap(768, 768, g => {
    const gold = '#ffd278', pearl = '#fff4d7';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const line = (points, w, ink) => {
      g.lineWidth = w;
      g.strokeStyle = ink;
      g.beginPath();
      for (const p of points) g.lineTo(...p);
      g.stroke();
    };
    function snowflake(x, y, radius) {
      g.save();
      g.translate(x, y);
      for (let j = 0; j < 6; j++) {
        g.rotate(TAU / 6);
        line([[0, 0], [0, -radius]], 4, pearl);
        for (const t of [0.44, 0.69]) {
          const h = radius * t;
          line([[-9, -h - 9], [0, -h], [9, -h - 9]], 3, pearl);
        }
      }
      g.restore();
    }
    for (let i = 0; i < 2; i++) {
      const y = 192 + i * 384;
      for (const s of [-1, 1]) {
        g.fillStyle = gold;
        g.fillRect(0, y + s * 65 - 3, 768, 6);
        g.fillRect(0, y + s * 75, 768, 2);
      }
      if (i === 0) {
        for (let k = 0; k < 6; k++) {
          snowflake(k * 128 + 64, y, 45);
          for (let q = -2; q <= 2; q++)
            line([[k * 128, y + q * 16], [k * 128 + 1, y + q * 16]], q ? 5 : 11, gold);
        }
      } else {
        for (let x = 0; x < 768; x += 64) {
          line([[x, y], [x + 32, y - 38], [x + 64, y], [x + 32, y + 38], [x, y]], 5, gold);
          line([[x + 32, y - 11], [x + 32, y + 11]], 5, pearl);
          line([[x + 23, y], [x + 41, y]], 5, pearl);
        }
      }
    }
  });
}

function glassMaterial() {
  const print = enamel();
  const material = new T.ShaderMaterial({
    uniforms: { artwork: { value: print } },
    vertexColors: true,
    vertexShader: `
      varying vec3 vNormal, vTint;
      varying vec2 vAtlas;
      varying float mist;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position,1.);
        vNormal = normalMatrix * normal;
        vTint = color;
        vAtlas = uv;
        mist = smoothstep(72.,260.,-mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vNormal, vTint;
      varying vec2 vAtlas;
      varying float mist;
      uniform sampler2D artwork;
      void main() {
        vec3 n = normalize(vNormal);
        vec4 ink = texture2D(artwork, vAtlas);
        float rim = pow(1.-max(n.z,0.),3.);
        float glint = max(0.,dot(n,normalize(vec3(-.39,.53,.76))));
        float glint2 = max(0.,dot(n,normalize(vec3(.72,-.21,.65))));
        float sky = smoothstep(-.14,.27,n.y);
        vec3 base = mix(vTint, ink.rgb, ink.a*.97);
        vec3 c = base*(.23+.84*smoothstep(-.83,.64,n.y)+.38*sky+.33*rim);
        c += vec3(.25,.37,.51)*(.31*rim+.18*smoothstep(.5,.8,-n.y));
        c += vec3(.22*pow(glint,9.)+1.45*pow(glint,81.)) + vec3(.81,.45,.13)*pow(glint2,83.);
        gl_FragColor = vec4(mix(c,vec3(.17,.23,.3),mist*.62),1.);
        #include <colorspace_fragment>
      }`
  });
  // Use the route's normal map disposal path when changing time of day.
  material.map = print;
  return material;
}

function hangingLoop(solid, a, p, size) {
  const [x, y, z] = p;
  const point = (dx, dy) => [x + Math.cos(a) * dx * size, y + dy * size, z - Math.sin(a) * dx * size];
  solid.pipe(point(0,0.964),point(0,1.14),size*0.24,0xd58a23,8,size*0.18,true);
  solid.pipe(point(0,1.125),point(0,1.16),size*0.21,0xffdf87,8);
  const loop = i => point(0.12 * Math.cos(i*TAU/8), 1.265 + 0.12 * Math.sin(i*TAU/8));
  for (let i=0;i<8;i++) {
    const u = loop(i), v = loop(i+1);
    const along = j=>point(0.083 * Math.cos(j*TAU/8),1.265+0.083*Math.sin(j*TAU/8));
    solid.quad(u,v,along(i+1),along(i),0xffd680);
  }
  const hook = point(0,1.4);
  const branch = at(a, radius(y)-0.55, y+size*1.4+0.39);
  solid.pipe(hook,branch,0.013,0xe9ae55,3,0.013,true);
}

// Alternating bevels catch the light along the hanging glass icicles.
function icicle(solid, a, y, length) {
  const r = radius(y) + 0.68;
  const p = at(a,r,y);
  const end = at(a,r,y-length);
  const cap = at(a,r,y+0.116);
  solid.pipe(at(a,r-1.15,y+0.71),cap,0.012,0xe7c085,3,0.012,true);
  solid.pipe(cap,p,0.046,0xffd77a,6,0.061,true);
  const ring = i => {
    const b = a + i*TAU/6;
    return [p[0]+0.12*length*Math.cos(b),y-0.23*length,p[2]+0.12*length*Math.sin(b)];
  };
  for(let i=0;i<6;i++) {
    const u=ring(i),v=ring(i+1);
    solid.tri(p,u,v,i%2 ? 0xd8faff : 0x6d9bba);
    solid.tri(u,v,end,[i%2 ? 0x509cbc : 0xcafaff,0x8ad7ec,0xffffff]);
  }
}

// Distant ornaments use the same vertices and UVs. Choose every second
// ring and meridian in the index buffer, without another material or draw.
function sparseGlobe(indices, first, sphere) {
  const {widthSegments:w,heightSegments:h} = sphere.parameters;
  const at = (j,i) => first+j*(w+1)+i;
  for (let j=0;j<h;j+=2) {
    const next=Math.min(h,j+2);
    for(let i=0;i<w;i+=2) {
      if(j) indices.push(at(j,i+2),at(j,i),at(next,i+2));
      if(next<h) indices.push(at(j,i),at(next,i),at(next,i+2));
    }
  }
}

function ornaments(root, solid, rand) {
  const balls = new Batch(glassMaterial());
  const far = [], details = [];
  const colors = [0xed0e24,0xf6a315,0x055fcf,0xc4091b,0xffce59,0x0eadaf,0xd71b34];
  const sphere = new T.SphereGeometry(1,16,11);
  const small = new T.SphereGeometry(1,10,7);
  const scale = new T.Vector3();
  let k = 0;
  for (let i=0;i<9;i++) {
    const height = 4.81+i*2.25;
    const count = Math.ceil(radius(height)*2.17);
    for (let j=0;j<count;j++) {
      const a = TAU*(j+0.29*rand())/count+i*1.95;
      const y = height+rand()*0.92-0.45;
      const size = (0.32+rand()*0.16)*(1-i*0.055);
      const p = at(a,radius(y)+size*0.84,y);
      const offset = balls.uv.length;
      const paint = k++%colors.length;
      const shape = i<3 ? sphere : small;
      sparseGlobe(far, balls.p.length / 3, shape);
      balls.add(shape, colors[paint], ...p, [0,a,0], scale.setScalar(size));
      // Snowflakes, gilt lozenges and plain lacquer.
      const strip = [0,-1,1,-1,1,-1,0][paint];
      for (let u=offset;u<balls.uv.length;u+=2)
        balls.uv[u+1]=strip < 0 ? 0.02 : (1-strip+balls.uv[u+1])/2;
      details.push({a,p,size});
      if ((j+i)%2===0) icicle(solid,a+TAU*0.48/count,y+0.15,(0.83+0.26*Math.sin(j+i))*(1-i*0.058));
    }
  }
  sphere.dispose();
  small.dispose();
  const full = balls.idx.length;
  const sparse = far.length;
  balls.idx.push(...far);
  const mesh=balls.finish(root,{name:'Ёлочные шары'});
  mesh.geometry.setDrawRange(0,full);
  return {details, setNear(near) {
    mesh.geometry.setDrawRange(near ? 0 : full, near ? full : sparse);
  }};
}

// All lights, including the five tips of the star, use one draw. At a
// distance the bulbs keep a small screen footprint so they do not shimmer.
function lights(root, clock, theme) {
  const p=[], tint=[], data=[], index=[], uv=[], c=new T.Color();
  function dot(pos,color,size,phase) {
    const start = p.length/3;
    c.set(color);
    for(let j=0;j<4;j++) {
      p.push(...pos);
      tint.push(c.r,c.g,c.b);
      data.push(size,phase);
    }
    uv.push(-1,-1,1,-1,1,1,-1,1);
    index.push(start,start+1,start+2,start,start+2,start+3);
  }
  function finish() {
    const geom = new T.BufferGeometry();
    for (const [name,values,size] of [['position',p,3],['color',tint,3],['flare',data,2],['uv',uv,2]])
      geom.setAttribute(name,new T.Float32BufferAttribute(values,size));
    geom.setIndex(index);
    geom.computeBoundingSphere();
    geom.boundingSphere.radius += 4.5;
    const mat = new T.ShaderMaterial({
      vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      uniforms:{clock, strength:{value:theme===3?1.07:theme===4?0.96:0.83}},
      vertexShader:`
        attribute vec2 flare;
        uniform float clock;
        varying vec2 coord;
        varying vec3 tint;
        varying float pulse, width;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          float d=max(-mv.z,0.);
          float scale=max(flare.x,d*.0049);
          mv.xy+=uv*scale;
          mv.z+=min(.08,flare.x*.11);
          coord=uv;
          width=mix(.092+smoothstep(36.,170.,d)*.16,.027,step(2.,flare.x));
          pulse=.84+.12*sin(2.*clock+flare.y)+.04*sin(3.1*clock-.41*flare.y);
          pulse*=smoothstep(.8,3.6,d)*(1.-.65*smoothstep(110.,290.,d));
          tint=color;
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        varying vec2 coord;
        varying vec3 tint;
        varying float pulse, width;
        uniform float strength;
        void main(){
          float r=length(coord);
          float edge=max(.015,fwidth(r)*.52);
          float core=1.-smoothstep(width-edge,width+edge,r);
          float halo=pow(max(1.-r,0.),3.9);
          vec3 col=(mix(tint,vec3(1.),.34)*core*1.54 + tint*halo*.36)*pulse*strength;
          gl_FragColor=vec4(col,.6+.4*core);
          #include <colorspace_fragment>
        }`
    });
    const mesh = new T.Mesh(geom,mat);
    mesh.name = 'Огни гирлянды';
    mesh.renderOrder = 3;
    root.add(mesh);
  }
  return {dot,finish};
}

function garland(solid,dot) {
  const palette = [0xffaa2b,0xffd359,0xff1a06,0xffbe3c,0x26ece8,0xffcb4d,0xff290a,0xffd05a];
  let a=0, last=null, count=0;
  const turns=8.3;
  while (a < turns*TAU) {
    const f=a/(turns*TAU);
    const y=4.45+f*20.1 - (0.54+0.45*Math.cos(a*6.))*0.8*(1.-f);
    const r=radius(y)+0.25;
    const pos=at(a,r,y);
    // A fine two-sided golden cord links the bulbs even in daylight.
    if (last) {
      const hi = q=>[q[0],q[1]+0.045,q[2]];
      solid.quad(last,pos,hi(pos),hi(last),0xb57429);
    }
    dot(pos,palette[(count++)%palette.length],0.71-0.24*f,a*0.9);
    last=pos;
    a+=0.46/Math.max(r,1.9);
  }
  // Lower lights spiral around the trunk, visible beneath the skirt.
  for (let i=0;i<52;i++) dot(at(i*0.42,0.626,1.15+i*0.061),
    i%5===0?0xff5010:0xffba40,0.37,i*0.35);
}

function spill(root,theme) {
  // A single soft pool survives the low-power setting with mirrors off.
  const map=canvasMap(256,256,g=>{
    function spot(x,z,r,c) {
      const fade=g.createRadialGradient(x,z,0,x,z,r);
      fade.addColorStop(0,c);
      fade.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=fade;
      g.fillRect(0,0,256,256);
    }
    spot(128,128,121,'#ffab47');
    for(let i=0;i<12;i++) {
      const a=i*TAU/12;
      spot(128+Math.sin(a)*64,128+Math.cos(a)*64,58,
        ['#ff5c29','#ffad4a','#32bdee','#ffb13e'][i%4]);
    }
  });
  const pool=plane(root,map,28,28,0.014,theme===3?0.38:theme===4?0.27:0.12,0xffffff,T.AdditiveBlending);
  pool.name='Подсветка льда';
  pool.renderOrder=2;
}

// Leave a narrow sight line to the player's car if the chase camera swings
// behind the trunk. The physical guard, cockpit and ice reflection never move.
function chaseSight(root, art, ornaments, frame, closeStart) {
  const ray = {value: new T.Vector4(0,0,0,0)};
  let near = true;
  art.root.userData.firView = (eye, car, mode) => {
    const d2 = eye.x*eye.x + eye.z*eye.z;
    if (near ? d2>68*68 : d2<59*59) {
      near = !near;
      ornaments.setNear(near);
      frame.geometry.setDrawRange(0, near ? frame.geometry.index.count : closeStart);
    }
    const v = ray.value;
    v.w = 0;
    if (mode > 1 || Math.abs(eye.x) > 12 || Math.abs(eye.z) > 12) return;
    const x = car.x-eye.x, y = 0.74-eye.y, z = car.z-eye.z;
    const d = Math.hypot(x,y,z);
    if (d > 2) v.set(x/d,y/d,z/d,d);
  };
  for (const part of root.children) {
    if (part.name === 'Подсветка льда') continue;
    part.material.onBeforeCompile = shader => {
      shader.uniforms.firSight = ray;
      const main = /void main\s*\(\s*\)\s*\{/;
      shader.vertexShader = shader.vertexShader.replace(main,`
        varying vec3 firRay;
        void main(){
          firRay = (modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        `);
      shader.fragmentShader = shader.fragmentShader.replace(main,`
        varying vec3 firRay;
        uniform vec4 firSight;
        void main(){
          if(firSight.w>0. && cameraPosition.y>0.){
            float t = dot(firRay,firSight.xyz);
            if(t<firSight.w-.36){
              float radius=max(2.82-.31*t,.64+1.32*max(0.,t/firSight.w));
              vec3 offset=firRay-t*firSight.xyz;
              float d=dot(offset,offset);
              if(d<radius*radius) discard;
            }
          }
        `);
    };
  }
}

export function festiveFir(art,clock,theme) {
  const root=new T.Group();
  root.name='Ёлка Балтыма';
  root.position.set(FESTIVE_FIR.x,0,FESTIVE_FIR.z);
  art.root.add(root);
  const glow=lights(root,clock,theme);
  const solid=new Batch(flat());
  const rand=random(55001);
  base(solid,art,theme===3);
  branches(root,solid,theme,rand);
  const decorations=ornaments(root,solid,rand);
  garland(solid,glow.dot);
  topper(solid,glow.dot);
  const closeStart=solid.idx.length;
  for (const {a,p,size} of decorations.details) hangingLoop(solid,a,p,size);
  const frame=solid.finish(root,{name:'Ель и золотая звезда'});
  glow.finish();
  chaseSight(root,art,decorations,frame,closeStart);
  spill(root,theme);
  root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
  return root;
}
