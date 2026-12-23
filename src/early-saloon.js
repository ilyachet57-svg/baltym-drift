// 2101. The grille surrounds the two large round headlamps. The early
// indicators sit BELOW the light buckets. With lights removed the carrier,
// mounting holes and bezels are still bolted to the front apron.
import { frame, inset, skin, black, rubber, satin, chrome, amber, white } from './panels.js';
import { piece } from './coach-doors.js';
import { portion } from './livery.js';

export function firstNose(b) {
  const { trim, metal, decals } = piece(b,0,10);
  const { low, cfg, custom = {}, size } = b;
  const [offset, y, z] = size.lamp;
  const front=(x,h,d=0)=>[x,y+h,z-d+0.013*(x/0.75)**4-h*0.055];
  const lamp=piece(b,0,12);
  inset(trim,front,1.467,0.231,0.047,black,0);
  frame(metal,front,1.49,0.236,0.054,0.013,0.012,chrome,low?2:5,-0.005);
  frame(metal,front,1.463,0.212,0.042,0.004,-0.005,satin,low?2:4,0.006);
  const bars = low ? 6 : 8;
  for(let i=0;i<bars;i++){
    const h=(i/(bars-1)-0.5)*0.178;
    const edge=offset-Math.sqrt(0.113**2-h*h);
    metal.quad(front(-edge,h-0.005,0.003),front(edge,h-0.005,0.003),
      front(edge,h+0.002,0.009),front(-edge,h+0.002,0.009),chrome);
    if(!low) metal.quad(front(-edge,h+0.002,0.009),front(edge,h+0.002,0.009),
      front(edge,h+0.006,0.004),front(-edge,h+0.006,0.004),satin);
  }
  for(let i=-13;i<=13;i++){
    const x=i*0.036;
    metal.quad(front(x-0.002,-0.101,0.002),front(x+0.002,-0.101,0.002),
      front(x+0.002,0.101,0.002),front(x-0.002,0.101,0.002),0x6d7476);
  }
  inset(trim,front,0.071,0.101,0.011,0x600f14,0.013);
  frame(metal,front,0.075,0.103,0.012,0.006,0.004,chrome,3,0.012);
  decals.quad(front(0.031,-0.046,0.018),front(-0.031,-0.046,0.018),
    front(-0.031,0.046,0.018),front(0.031,0.046,0.018),white,portion(482,903,78,116));
  for (const sign of [-1,1]) {
    const p=(u,v,d)=>front(sign*offset+u,v,d);
    const n=low?14:28;
    const axis=[0,0,-1];
    trim.pipe(p(0,0,-0.035),p(0,0,0.01),0.11,rubber,n);
    metal.ring(p(0,0,0.011),axis,0.102,0.007,chrome,n,5);
    for(let i=0;i<3;i++) {
      const t=2*Math.PI*i/3+Math.PI/2;
      if(!low)metal.pipe(p(.098*Math.cos(t),.098*Math.sin(t),.009),
        p(.098*Math.cos(t),.098*Math.sin(t),.017),.0033,satin,6);
    }
    const turn=(a,v,d)=>p(a,v-0.154,d-0.017);
    inset(trim,turn,0.117,0.055,0.021,black,0.002);
    frame(metal,turn,0.114,0.054,0.019,0.004,0.003,chrome,3,0.004);
    if(!custom.frontLamps) {
      lamp.metal.pipe(p(0,0,0.009),p(0,0,0.024),0.097,chrome,n,0.087,true);
      // Convex diffuser, preserving full lens UVs for the fluted glass shader.
      const ring=(r,d)=>Array.from({length:n+1},(_,i)=>{
        const t=i*Math.PI*2/n;
        return p(r*Math.cos(t),r*Math.sin(t),d);
      });
      const lampTint=cfg.lights===1?0xd2eeff:0xffdfa0;
      const outside=ring(.087,.024), inside=ring(.055,.032);
      const uv=(a)=>[0.5+(a[0]-sign*offset)/.174,0.5+(a[1]-y)/.174];
      for(let i=0;i<n;++i){
        const pts=[outside[i],outside[i+1],inside[i+1],inside[i]];
        lamp.emissive.face(pts,lampTint,pts.map(uv));
        const hub=[inside[i],inside[i+1],p(0,0,.037)];
        lamp.emissive.face(hub,lampTint,hub.map(uv));
      }
      inset(lamp.emissive,turn,0.101,0.042,0.014,amber,0.009);
    } else trim.pipe(p(0,0,.009),p(0,0,.012),0.093,black,14);
  }
}

// The early car has separate compact rectangular lamps on a painted tail,
// no full-width black panel and no integral white reverse-light segment.
export function firstTail(b) {
  const { trim, metal, brakes, emissive } = piece(b,0,21);
  const z = b.size.rear;
  if (!b.custom?.rearLamps) {
    // A standalone rally reverse lamp on its own bracket, off the boot lid.
    const reverse = piece(b, 0, 22);
    reverse.trim.box(-0.334, 0.493, z + 0.016, 0.11, 0.062, 0.057, black);
    reverse.metal.box(-0.334, 0.493, z + 0.046, 0.103, 0.056, 0.006, chrome);
    reverse.reversing.box(-0.334, 0.493, z + 0.051, 0.09, 0.044, 0.007, white);
  }
  for (const s of [-1,1]) {
    const cell=(x,y,d)=>[s*(0.555+x),0.62+y,z+0.014+d];
    trim.box(s*0.555,0.62,z+0.008,0.261,0.111,0.036,rubber,null,b.low?0:0.012);
    frame(metal,cell,.261,.115,.016,.009,.006,chrome,3,.011);
    if(!b.custom?.rearLamps){
      inset(brakes,(x,y,d)=>cell(x-.039,y,d),.156,.09,.009,white,.019);
      inset(emissive,(x,y,d)=>cell(x+.081,y,d),.073,.09,.009,amber,.019);
      metal.box(s*.596,.62,z+.034,.005,.094,.005,chrome);
      for(const x of [-.114,.114]) if(!b.low)
        metal.pipe(cell(x,0,.017),cell(x,0,.022),.0038,satin,6);
    }
    // Passive round reflectors remain on the pressed apron.
    metal.pipe(cell(.013,-.106,-.025),cell(.013,-.106,.006),.033,chrome,14);
    trim.pipe(cell(.013,-.106,.006),cell(.013,-.106,.011),.027,0x901015,14);
  }
}

// Narrow polished rails, curved chrome corners and separate rubber guards.
export function firstRail(b,front) {
  const { metal, trim, low, size } = piece(b,0,front ? 30 : 31);
  const dir = front ? -1 : 1;
  const edge=(front ? size.nose : size.tail)-dir*.022;
  const p=(x,y,d)=>[x,.364+y,edge+dir*d];
  const arc=[[-.804,-.159],[-.804,-.061],[-.796,-.031],[-.774,-.013],[-.736,-.005],
    [-.574,0],[0,.004],[.574,0],[.736,-.005],[.774,-.013],[.796,-.031],[.804,-.061],[.804,-.159]];
  const section=[[-.042,-.018],[-.039,-.005],[-.021,0],[.021,0],[.039,-.005],[.042,-.021]];
  skin(metal,section.map(([h,d])=>arc.map(([x,z])=>{
    const f=Math.max(0,Math.min(1,(-z-.01)*20));
    return p(x+Math.sign(x)*d*f,h,z+d*(1-f));
  })),{tint:()=>.87});
  for(const s of [-1,1]){
    metal.box(...p(s*.434,.007,-.009),.063,.166,.05,chrome,null,low?0:.013);
    trim.box(...p(s*.434,.007,.014),.039,.137,.016,rubber,null,low?0:.007);
    if(!low)metal.pipe(p(s*.328,0,-.011),p(s*.328,0,.009),.009,chrome,7);
    trim.box(...p(s*.418,0,-.069),.054,.043,.115,black);
  }
}
