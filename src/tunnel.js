// The stationary brackets share the dashboard material. Only the two
// existing moving batches rotate, so the options add no new draws.
const black = 0x10151c, oxide = 0x343d49, steel = 0xbec9d3, alloy = 0x747f8b;
const red = 0xd62d19, bronze = 0xc98d49, grip = 0x21242a;
// Accent colours stay independent of the installed mechanism and shift knob.
// Bake them into the same meshes as the factory trim.
const finishes = [
  null,
  { metal:0x36cbff, fabric:0x1254aa, seam:0xc9f0ff },
  { metal:0xffbd4b, fabric:0x97223e, seam:0xffcb70 },
];
export const tunnelFinish = skin => finishes[skin] ?? null;
export const gripTints = [0x070b10, 0xe58925, 0xc3cdd5, 0x9b161e];
export const brakePivot = [-0.101, 0.642, 0.119];
export const brakeSweep = 0.305;
export const shortTravel = 0.76;
export const shortDrop = 0.034;

function bolt(batch, x, y, z) {
  batch.pipe([x, y - 0.001, z], [x, y + 0.004, z], 0.005, steel, 6);
}

// Raised pivot and return springs replace the stock rubber concertina.
export function selectorHousing(b, x, y, z, finish) {
  const accent = finish?.metal ?? red;
  b.box(x, y + 0.004, z, 0.132, 0.01, 0.124, finish?.fabric ?? oxide);
  b.pipe([x,y+0.006,z],[x,y+0.02,z],0.046,accent,16,0.041);
  b.pipe([x,y+0.02,z],[x,y+0.023,z],0.036,black,16);
  b.pipe([x,y+0.023,z],[x,y+0.036,z],0.021,alloy,12,0.012);
  for (const sign of [-1,1]) {
    const u = x + sign*0.052;
    for (const v of [-0.049,0.049]) bolt(b,u,y+0.009,z+v);
    b.box(u,y+0.014,z,0.011,0.013,0.067,accent);
    b.pipe([u,y+0.021,z-0.027],[u,y+0.021,z+0.027],0.004,steel,6);
    for(let i=-2; i<=2; i++) {
      const t = z+i*0.008;
      b.pipe([u,y+0.021,t-0.002],[u,y+0.021,t+0.002],0.0056,black,7,0.0056,true);
    }
  }
}

export function quickShift(lever, finish) {
  lever.pipe([0,0.011,0.001],[0,0.077,0.018],0.01,finish?.metal ?? steel,12,0.007);
  lever.pipe([0,0.037,0.0077],[0,0.044,0.0095],0.013,finish?.fabric ?? red,10);
  lever.pipe([0,0.068,0.016],[0,0.081,0.019],0.012,oxide,8);
}

// Bolt-on floor bracket. The cylinder sits behind the hinge; its rod end
// runs in a fork on the lever, allowing the lever to pull towards the seat.
export function brakeHousing(b, [x,y,z], finish) {
  const accent = finish?.metal ?? red;
  b.box(x,y-0.026,z+0.062,0.047,0.009,0.209,oxide);
  b.box(x,y+0.005,z+0.065,0.041,0.055,0.009,accent);
  for(const s of [-1,1]) {
    b.box(x+s*0.014,y-0.006,z,0.006,0.038,0.039,accent);
    for (const dz of [-0.033,0.155]) bolt(b,x+s*0.014,y-0.021,z+dz);
  }
  b.pipe([x-0.02,y,z],[x+0.02,y,z],0.007,steel,8);
  const axis = (start,end,r,c,n=10) =>
    b.pipe([x,y+0.034,z+start],[x,y+0.034,z+end],r,c,n);
  axis(0.001,0.051,0.004,steel,8);
  axis(0.032,0.059,0.01,black);
  axis(0.053,0.135,0.014,alloy,12);
  for (const dz of [0.07,0.127]) axis(dz,dz+0.006,0.0165,oxide);
  axis(0.134,0.144,0.009,bronze,6);
  // A banjo fitting, feed line and return union.
  b.pipe([x,y+0.042,z+0.094],[x,y+0.057,z+0.094],0.007,bronze,6);
  b.pipe([x,y+0.054,z+0.094],[x+0.026,y+0.054,z+0.094],0.004,oxide,7);
  b.pipe([x+0.026,y+0.054,z+0.094],[x+0.039,y-0.035,z+0.119],0.003,black,7);
  b.pipe([x,y+0.034,z+0.143],[x,y-0.029,z+0.184],0.004,black,7);
}

export function verticalLever(arm, finish) {
  const accent = finish?.metal ?? red;
  // Leave the window through the milled arm open. The upper grip is
  // centred over the hand target at y=0.224 m in lever coordinates.
  arm.box(0,0.025,0,0.017,0.066,0.019,accent);
  arm.pipe([-0.011,0.034,0],[0.011,0.034,0],0.0058,steel,7);
  for (const s of [-1,1])
    arm.pipe([0,0.052,s*0.008],[0,0.161,-0.018+s*0.006],0.0056,accent,7,0.0048);
  arm.pipe([0,0.153,-0.017],[0,0.179,-0.021],0.011,steel,10);
  arm.pipe([0,0.174,-0.021],[0,0.277,-0.032],0.015,finish?.fabric ?? grip,16,0.014);
  for (const h of [0.177,0.273]) {
    const v=-0.021-(h-0.174)*0.107;
    arm.pipe([0,h-0.004,v+0.0004],[0,h+0.003,v-0.0003],0.016,accent,16);
  }
  for (let j=0;j<6;j++) {
    const h=0.193+j*0.012, v=-0.021-(h-0.174)*0.107;
    arm.pipe([0,h,v],[0,h+0.002,v-0.00021],0.0154,finish && (j===0 || j===5) ? finish.seam : black,12,0.0154,true);
  }
  arm.pipe([0,0.276,-0.032],[0,0.282,-0.033],0.014,black,14,0.011);
}
