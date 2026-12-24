import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Original modular service bay in metres. Only two opaque batches for all props.
export function box66(scene) {
 const bay=new T.Group(), solid=[], lit=[];
 const dark=0x101a24, steel=0x314353, orange=0xf4501f, chrome=0x7997aa, rubber=0x10131a, strip=0xe0f6ff;
 function piece(g,x,y,z,tint,glow=false){
   const color=new T.Color(tint),c=[];
   for(let i=0;i<g.attributes.position.count;i++)c.push(color.r,color.g,color.b);
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.translate(x,y,z);(glow?lit:solid).push(g);
 }
 function box(x,y,z,w,h,d,c,lit=false,a=0){
  const g=new T.BoxGeometry(w,h,d);if(a)g.rotateX(a);piece(g,x,y,z,c,lit)
 }
 function wheel(x,y,z){
  const tyre=(r,h,oy,c)=>piece(new T.CylinderGeometry(r,r,h,16,1,h<.01),x,y+oy,z,c);
  tyre(.328,.155,0,rubber);
  for(const a of [-1,1]){tyre(.32,.021,a*.087,0x191e26);tyre(.302,.01,a*.101,0x242936)}
  tyre(.22,.017,.108,dark);
  for(let i=-1;i<2;i++)tyre(.329,.009,i*.042,0x060b10)
 }
 // Ribbed steel walls, pit rails and the open sliding door.
 for(const x of [-8.6,4.6]){
  const dir=Math.sign(x);
  box(x,2,0,.14,4.1,13,0x202c38);
  for(let i=-34;i<35;i++)box(x-dir*.08,2,i*.183,.03,4,.028,0x31434e);
  for(const z of [-5.7,-2.8,.4,3.8,5.6]){
   box(x-dir*.135,2,z,.2,4,.18,dark);box(x-dir*.24,1,z,.02,2,.19,orange);
   box(x-dir*.254,2.4,z,.03,.77,.063,strip,true);
  }
  for(const y of [.22,1.08,1.16,2.75,3.42])box(x-dir*.15,y,0,.16,.053,12,y===1.16?orange:steel);
 }
 box(0,2,-8.6,17.3,4,.2,dark);
 box(0,3.85,0,9.3,.16,13,0x0b1623);
 box(0,3.18,5.45,9.2,1.46,.14,steel);
 for(let i=0;i<13;i++)box(0,2.5+i*.106,5.29,9,.032,.17,dark);
 for(const side of [-1,1]){
  const x=side*3.48;
  box(side*4.05,1.32,5.45,1.22,2.8,.19,0x243546);
  box(x,1.4,5.24,.21,2.8,.22,dark);
  box(x,1.15,5.11,.075,2.3,.025,0xff6821,true);
  box(x,1.18,5.09,.025,2.2,.025,0xffe6c6,true);
  for(const z of [-4.6,-1.7,1.24,4.25]){
   box(0,3.63,z,9.3,.25,.125,steel);
   box(0,3.48,z,9.3,.051,.23,dark);
   box(side*2.85,3.245,z,2.65,.11,.24,dark);
   box(side*2.85,3.18,z,2.55,.032,.175,strip,true);
  }
 }
 box(0,2.45,5.2,7.1,.09,.13,orange);
 box(0,2.394,5.23,6.81,.036,.095,strip,true);
 // Long pit worktop along the driver's left. Shallow drawers, castors, tool wall.
 for(const z of [-1.76,-.68,.4,1.48,2.56]){
  box(3.92,.49,z,.64,.78,1.062,0x131f2c);
  for(let i=0;i<6;i++){
   const h=.208+i*.117;
   box(3.58,h,z,.064,.109,1.01,z===.4?steel:0xb62911);
   box(3.535,h+.024,z,.036,.014,.84,0x8393a0);
  }
  box(3.91,.944,z,.9,.085,1.078,steel);
  for(const t of [-1,1])box(3.75,.082,z+t*.42,.105,.15,.082,rubber);
 }
 box(4.21,1.665,.42,.14,1.27,5.35,0x111f2a);
 for(const y of [1.12,1.63,2.16])box(4.07,y,.42,.09,.048,5.38,chrome);
 for(let i=0;i<21;i++){
  const z=-2.03+i*.105,h=.19+i*.008;
  box(3.98,1.58-h*.5,z,.042,h,.036,chrome);
  box(3.98,1.58-h,z,.047,.093,.041,i%2?orange:0x2883a3);
 }
 for(let i=0;i<12;i++){
  const z=1.55+i*.114, h=.14+.06*(i%3);
  box(4.01,1.025+h*.5,z,.11,h,.08,i%4===0?orange:i%4===1?0x14558f:chrome);
  box(4.01,1.04+h,z,.04,.05,.04,0xeedcd0)
 }
 for(let i=0;i<4;i++){
  const z=-1.87+i*.57;
  box(4.04,1.93,z,.41,.474,.552,0x3c5262);
  box(3.826,1.938,z,.011,.425,.515,dark);
  box(3.81,1.8,z,.03,.025,.3,chrome)
 }
 box(3.94,2.78,.42,.65,.14,5.49,dark);
 box(3.8,2.705,.42,.29,.037,5.42,strip,true);
 box(3.59,2.76,.42,.038,.045,5.42,0xff6327,true);
 for(const [x,z,n] of [[3.46,3.82,6],[2.81,4.17,4],[2.45,3.57,3],[3.22,-2.97,5],[-3.79,4.16,5]])
  for(let i=0;i<n;i++)wheel(x,.105+.212*i,z);
 // Air hose reel and lift uprights. Keep the camera free to orbit.
 piece(new T.TorusGeometry(.23,.059,10,30).rotateY(Math.PI/2),3.88,1.6,3.43,0xe0440f);
 for(let i=0;i<4;i++)piece(new T.TorusGeometry(.15+i*.009,.019,8,28).rotateY(Math.PI/2),3.81,1.58,3.43,orange);
 for(const x of [-2.26,2.26]){
  box(x,1.56,2.73,.19,3.1,.25,0x293d53);
  box(x,1,2.585,.1,2,.042,0xf55017);
  box(x,2.54,2.585,.09,.91,.032,strip,true);
  box(x,.09,2.73,.33,.18,.52,dark);
  for(let j=0;j<4;j++)box(x,.44+.136*j,2.55,.15,.046,.023,0xffcb49)
 }
 // Service-bay lines sit below the car's own contact shadow.
 for(const x of [-1.45,1.45]){
  box(x,.006,0,.094,.009,5.42,orange);box(x*1.065,.007,0,.027,.009,5.42,0xfce2b0);
  box(x*.804,.006,-2.69,.67,.009,.085,orange);
  for(let i=0;i<11;i++)box(x*1.27,.005,i*.48-2.46,.23,.007,.063,0x8b9fad)
 }
 for(let i=-6;i<=6;i++){
  box(i*1.4,.003,0,.015,.004,12,0x112230);
  box(0,.003,i*1.4,9.15,.004,.015,0x112230);
 }
 for(const [arr,m] of [[solid,new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x0c1016})],[lit,new T.MeshBasicMaterial({vertexColors:true})]]){
  const merged=mergeGeometries(arr);bay.add(new T.Mesh(merged,m));for(const g of arr)g.dispose();
 }
 // Backlit bay signage.
 const c=document.createElement('canvas');c.width=1024;c.height=272;
 const ctx=c.getContext('2d');ctx.fillStyle='#061728';ctx.fillRect(0,0,c.width,c.height);
 ctx.transform(1,0,-.17,1,54,0);
 for(let i=0;i<3;i++){ctx.fillStyle=['#7b3923','#c44c1f','#ff6426'][i];ctx.fillRect(24+42*i,31,28,210)}
 ctx.fillStyle='#ecf7ff';ctx.font='142px "Russo One", Arial';ctx.fillText('БАЛТЫМ',180,138,818);
 ctx.fillStyle='#ff6622';ctx.font='86px "Russo One", Arial';ctx.fillText('ДРИФТ',184,239);
 for(let i=0;i<11;i++)for(let j=0;j<2;j++)if((i+j)%2===0)ctx.fillRect(570+37*i,165+37*j,37,37);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const sign=new T.Mesh(new T.PlaneGeometry(2.7,.67),new T.MeshBasicMaterial({map:tex}));sign.position.set(3.89,1.61,1.18);sign.rotation.y=-Math.PI*.5;bay.add(sign);
 const bulbMap=document.createElement('canvas');bulbMap.width=bulbMap.height=128;
 const light=bulbMap.getContext('2d'),g=light.createRadialGradient(64,64,0,64,64,64);
 for(const [at,v] of [[0,1],[.12,.7],[.32,.34],[.54,.15],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+v+')');
 light.fillStyle=g;light.fillRect(0,0,128,128);
 const texture=new T.CanvasTexture(bulbMap);
 function bloom(x,y,z,w,h,color,opacity) {
   const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   sprite.scale.set(w,h,1);sprite.position.set(x,y,z);bay.add(sprite);
 }
 for(const x of [-3.48,3.48]){
   bloom(x,1.51,4.99,.64,3.58,0xff6913,.76);
   bloom(x,2.4,5.08,1.79,.65,0xff8937,.55);
 }
 bloom(3.42,2.73,.52,5.34,.32,0xff6515,.58);
 bloom(3.42,2.63,.34,4.52,.74,0x88ccff,.32);
 bloom(1.34,2,4.84,5.8,4.45,0xa8ddff,.24);
 bloom(4.05,1.16,-.55,3.41,.2,0x67d9ff,.51);
 bloom(2.28,2.56,2.4,.51,1.75,0x89e2ff,.79);
 bloom(3.69,1.23,-.81,1.86,.13,0x40d8ff,.76);
 bloom(3.61,1.06,1.37,2.94,.075,0xff7315,.86);
 // Reflections of the LED strips in the lacquer.
 const cool=new T.DirectionalLight(0x9addff,1.25);cool.position.set(4,4,1);bay.add(cool);
 const bulb=new T.DirectionalLight(0xff994d,.85);bulb.position.set(-2,3,5);bay.add(bulb);
 scene.add(bay);return bay;
}
