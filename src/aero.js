import { piece } from './coach-doors.js';
import { skin, black, rubber, satin, white, red } from './panels.js';

// All distances in metres. The mould follows the overhang of the actual
// bodyshell, not the centre of mass (which changes with engine upgrades).
export function bumperFit({ size: d, cfg }, front) {
  const race = cfg.kit === 2, snow = cfg.kit === 3;
  const wide = cfg.shell === 3 ? 0.032 : cfg.shell ? 0.015 : 0;
  const z = front ? d.nose : d.tail;
  const dir = front ? -1 : 1;
  const foot = snow ? 0.302 : race ? 0.145 : 0.184;
  const corner = d.half + 0.008 + wide;
  // Covers turn into the wheel houses. The narrower snow beam ends
  // earlier, leaving room below the rear quarter for the long flap.
  const length = dir * (z - (front ? -1.565 : snow ? d.rear - 0.216 : 1.751));
  const depth = (x) => -0.013 * (Math.abs(x) / 0.72) ** 4;
  const at = (x, y, out = 0) => [x, y, z + dir * (depth(x) + out)];
  // Same seams on the top rail, lower skirt and splitter. The last
  // station folds inside the wing at the wheel-house flange.
  const row = (y, out, half = false) => {
    const side = Math.max(0,out);
    const f = 1/(1-12*Math.min(0,out));
    const x = delta => 0.72 + (corner - 0.72 + delta)*f;
    const arc = [
      at(0.72, y, out),
      [x(-0.045 + side*0.21), y, z + dir * (out - 0.013 - 0.01*f)],
      [x(-0.017 + side*0.53), y, z + dir * (out - 0.013 - 0.028*f)],
      [x(side*0.77), y, z + dir * (out - 0.013 - 0.056*f)],
      [x(side*0.78), y, z - dir * (length - 0.015)],
      [x(-0.006 + side*0.78), y, z - dir * (length + out * 0.12)],
      [0.73, y, z - dir * (length + 0.003 + out * 0.25)],
    ];
    if (half) return arc;
    return [
      ...arc.map(([x, h, v]) => [-x, h, v]).reverse(),
      ...[-0.51, -0.293, 0, 0.293, 0.51].map(x => at(x, y, out)),
      ...arc,
    ];
  };
  return { front, race, snow, z, dir, foot, corner, length, at, row };
}

const shade = (v) => ({ tint: () => v });

function beam(b, jig) {
  const { trim, paint, metal, size, low } = b;
  const { front, race, snow, z, dir, at, row } = jig;
  const back = Math.abs(z - (front ? size.front : size.rear)) + 0.018;
  const top = b.classic ? 0.435 : b.wagon && !front ? 0.427 : 0.447;
  const sweep = (batch, profile, tint = 1, strip = false) =>
    skin(batch, profile.map(([h, offset]) => strip ? row(h,offset).slice(1,-1) : row(h,offset)), shade(tint));
  const profile = [
    [top - 0.007, -back], [top, -0.032], [top - 0.004, -0.013],
    [top - 0.014, -0.003], [top - 0.026, 0],
    [0.329, 0], [0.313, -0.004], [0.302, -0.017],
  ];
  if (snow) profile.push([0.304, -back]);
  sweep(snow ? trim : paint, low ? profile.filter((_, i) => i !== 2 && i !== 4 && i !== 6) : profile,
    snow ? 0.021 : 1);
  // Narrow, replaceable rub strip on the street cover. The rally beam
  // has an aluminium rubbing face between its black reinforced ends.
  if (!race && !snow) {
    sweep(trim, [[0.35,-0.002],[0.354,0.004],[0.377,0.005],[0.382,-0.002]],0.016,true);
  } else if (snow) {
    const span = [-0.71,-0.55,-0.28,0,0.28,0.55,0.71];
    skin(metal, [[0.33,-0.001],[0.334,0.005],[0.4,0.005],[0.405,-0.001]]
      .map(([y,d]) => span.map(x => at(x,y,d))), shade(0.31));
  }
  for (const s of [-1,1]) {
    // Bolts on the removable end and quick fasteners beside the intake.
    if (!low) {
      const pin = (x, y) => metal.pipe(at(x*s,y,0.001), at(x*s,y,0.01), 0.008, satin, 6);
      if (snow) pin(0.35,0.366);
      pin(snow ? 0.66 : 0.691, race ? 0.395 : 0.366);
      if (race) {
        pin(0.673,0.346);
        trim.pipe(at(s*0.691,0.395,0.005),at(s*0.673,0.346,0.005),0.005,black,5);
      }
    }
    if (!front) {
      // Recessed red reflectors replace the original hanging lamp.
      const y = snow ? 0.367 : 0.331;
      const loc = at(s*0.555,y,snow ? 0.011 : 0.005);
      trim.box(loc[0],y,loc[2]-0.008,0.183,0.038,0.016,black);
      trim.box(loc[0],y,loc[2]+0.001,0.164,0.026,0.004,red);
    }
  }
  if (front) {
    // Backing pads terminate inside the number frame, clear of the vents.
    for (const s of [-1,1])
      trim.box(s*0.212,0.367,z-0.007,0.062,0.088,0.023,rubber);
  }
}

// The openings are holes in the lower moulding. Each has a return,
// a dark backing and inset horizontal vanes, not a grille decal.
function intake(b, jig) {
  const { paint, trim, low } = b;
  const { at, race, foot } = jig;
  const h = foot + (race ? 0.045 : 0.032);
  const a = race ? 0.392 : 0.356, c = race ? 0.481 : 0.46;
  const span = [0,a,c,0.67,0.72], lower = [0,a+0.039,c-0.019,0.638,0.72];
  const corner = race ? -0.003 : -0.021;
  for (const s of [-1,1]) {
    for (const i of [1,3]) {
      const post = (t, out) => [i,i+1].map(n => at(s*(span[n]+t*(lower[n]-span[n])),0.302+t*(h-0.302),out));
      skin(paint,[post(0,-0.017),post(0.24,-0.009),post(1,corner)]);
    }
  }
  // One centre opening and two brake ducts. Every rim is mitred into
  // the four posts and the formed chin at the bottom of the bumper.
  for (const side of [-1,0,1]) {
    const top = side ? [side*c,side*0.67] : [-a,a];
    const bottom = side ? [side*(c-0.019),side*0.638] : [-lower[1],lower[1]];
    const duct = (t, inset) => top.map((x,j) =>
      at(x+t*(bottom[j]-x),0.302+t*(h-0.302),-0.017 + t*(corner+0.017) - inset));
    const rim = (d) => {
      const [tl,tr] = duct(0,d), [bl,br] = duct(1,d);
      return [tl,tr,br,bl,tl];
    };
    skin(trim,[rim(0),rim(0.036)],shade(0.019));
    trim.face(rim(0.036).slice(0,4),black);
    const n = low ? 1 : side ? 2 : race ? 4 : 3;
    for (let j=1;j<=n;j++) {
      const t = j/(n+1), [l,r] = duct(t,0.011), [p,q] = duct(t+0.068,0.019);
      trim.quad(l,r,q,p,side ? 0x38414a : 0x48515b);
    }
    if (!side && !low) {
      for (const x of [-0.25,-0.125,0,0.125,0.25])
        trim.quad(at(x,h,-0.026),at(x+0.008,h,-0.026),at(x+0.008,0.302,-0.038),at(x,0.302,-0.038),rubber);
    }
  }
  const plan = [[0.302,-0.017],[0.302+0.24*(h-0.302),-0.009],[h,corner]];
  for (const s of [-1,1])
    skin(paint,plan.map(([y,v]) => jig.row(y,v,true).map(([x,u,z]) => [s*x,u,z])));
  const chin = [[h,corner],[h-0.011,race ? 0.008 : -0.014],[foot+0.014,race ? 0.012 : -0.008],[foot+0.006,-0.001]];
  skin(paint,chin.map(([y,d])=>jig.row(y,d)));
  if (race) skin(trim,[[foot+0.014,0.009],[foot+0.012,0.034],[foot-0.003,0.035],[foot-0.005,-0.056]]
    .map(([y,d])=>jig.row(y,d).slice(1,-1)),shade(0.012));
}

// Preserve the exhaust route even on the estate: its pipe is 148 mm
// further out. The relief runs all the way through the return flange.
function valance(b, jig) {
  const { paint, trim, size: d } = b;
  const { at, race, foot, row } = jig;
  const x = d.pipe;
  const stations = [-0.72,-0.6,-0.54,-0.48,-0.29,0,x-0.096,x-0.075,x-0.059,x-0.038,x,
    x+0.038,x+0.059,x+0.075,x+0.096,0.65,0.72];
  const edge = (u) => {
    const gap = Math.abs(u-x);
    const lift = gap < 0.06 ? 0.27 - 6*gap*gap : gap < 0.08 ? foot+0.036 : foot;
    return Math.max(lift, race && Math.abs(u)<=0.54 ? foot+0.045 : foot);
  };
  const path = (u,t,depth) => at(u,0.302+(edge(u)-0.302)*t,depth);
  const surface = (t,d) => stations.map(u=>path(u,t,d));
  const profile = [[0,-0.017],[0.18,-0.012],[0.9,-0.021],[1,-0.027],[1,-0.086]];
  skin(race ? trim : paint,profile.map(([t,d])=>surface(t,d)),shade(race ? 0.023 : 1));
  for (const s of [-1,1]) {
    const returns = profile.map(([t,d])=>row(0.302+(foot-0.302)*t,d,true).map(([x,y,z])=>[s*x,y,z]));
    skin(paint,returns);
  }
  if (!race) return;
  // Tapered strakes stop short of the hot pipe and its rolled edge.
  for (let n=-4;n<=4;n++) {
    const u = n*0.117;
    if (Math.abs(u-x)<0.096) continue;
    const fin = (w) => [[u+w,foot+0.062,d.tail-0.16],[u+w,foot+0.092,d.tail-0.04],
      [u+w,foot+0.06,d.tail-0.004],[u+w,foot,d.tail-0.014],[u+w,foot+0.027,d.tail-0.16]];
    const a=fin(-0.006), c=fin(0.006);
    trim.face(a,rubber);
    trim.face(c.slice().reverse(),rubber);
    skin(trim,[[...a,a[0]],[...c,c[0]]],shade(0.011));
  }
}

function sill(b, s) {
  const { paint, trim, cfg, size } = b;
  const race = cfg.kit === 2;
  const edge = size.half + (cfg.shell === 3 ? 0.037 : cfg.shell ? 0.015 : 0.002);
  const foot = race ? 0.145 : 0.184;
  const stations = [-0.714,-0.673,-0.568,-0.27,0.28,0.586,0.756,0.835,0.881];
  const row = (y, offset) => stations.map(z => {
    const rise = Math.max(0,Math.abs(z-0.083)-0.5)/0.31;
    return [s*(edge+offset+(race?0.022:0.01)*rise**2),y+0.012*rise**2,z];
  });
  const a = [
    row(0.268,-0.108),row(0.263,-0.018),row(0.254,-0.007),
    row(foot+0.035,race ? -0.003 : 0),row(foot+0.021,race ? 0.016 : 0.004),
    row(foot+0.009,0.003),row(foot+0.009,-0.082),
  ];
  skin(paint,a);
  for (const i of [0,stations.length-1]) paint.face(a.map(r=>r[i]), white);
  if (race) skin(trim,[row(foot+0.016,0.003),row(foot+0.014,0.023),row(foot,0.023),row(foot,-0.064)],shade(0.012));
}

function skidPlate({ metal, trim, size: d, low }) {
  // Upturned leading edge, bent side flanges, two supports and flush bolts.
  const path = [[0.282,0.027],[0.271,0.024],[0.183,0.109],[0.168,0.156],[0.166,0.49]];
  skin(metal,path.map(([y,z],i)=>[-1,-0.966,-0.88,0,0.88,0.966,1].map(t=>[
    (0.517-i*0.03)*t,y+(Math.abs(t)===1?0.03:0),d.nose+z
  ])),shade(0.255));
  for (const s of [-1,1]) {
    trim.box(s*0.335,0.269,d.nose+0.067,0.043,0.089,0.039,rubber);
    if (!low) for (const x of [0.09,0.18,0.27,0.36]) {
      const p = (dx,y) => [s*(x+dx),y,d.nose+0.0215+(0.271-y)*0.966];
      trim.quad(p(-0.014,0.249),p(0.014,0.249),p(0.014,0.202),p(-0.014,0.202),rubber);
    }
    metal.pipe([s*0.338,0.268,d.nose+0.037],[s*0.338,0.268,d.nose+0.018],0.009,satin,6);
  }
}

export function aero(b) {
  const custom = b.custom || {};
  if (custom.lip && !custom.noFront) {
    const part = piece(b,0,30);
    const {row,foot,snow} = bumperFit(b,true);
    const floor = !b.cfg.kit || snow ? .189 : foot-.002;
    const rise = !b.cfg.kit || snow ? .326 : foot+.028;
    // A continuous return below the apron, with either a shallow splitter
    // or two raised end fences. Follow the kit's corner and sill spacing.
    const length = custom.lip === 1 ? .052 : .084;
    skin(part.trim, [row(rise,-.011),row(floor+.024,.012),row(floor+.016,length),
      row(floor,length),row(floor,-.042)],shade(.018));
    if (custom.lip === 2) for(const side of [-1,1]) {
      const x = side*.73, z = b.size.nose;
      part.paint.quad([x,floor,z-.075],[x,floor+.015,z-.075],[x,floor+.106,z+.073],[x,floor+.009,z+.073],white);
      part.metal.pipe([x,floor+.015,z-.075],[x,floor+.106,z+.073],.005,satin,5);
    }
  }
  if (!b.cfg.kit) return;
  for (const front of [true,false]) {
    if (front ? custom.noFront : custom.noRear) continue;
    const part = piece(b,0,front ? 30 : 31);
    const jig = bumperFit(b,front);
    beam(part,jig);
    if (jig.snow) {
      if (front) skidPlate(part);
    } else if (front) intake(part,jig);
    else valance(part,jig);
  }
  if (b.cfg.kit !== 3) for (const s of [-1,1])
    sill(piece(b,0,s < 0 ? 'Sill · L' : 'Sill · R'),s);
}
