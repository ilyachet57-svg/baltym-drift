import{A as e,C as t,D as n,E as r,M as i,N as a,O as o,S as s,T as c,_ as l,a as u,b as d,c as f,d as p,f as m,g as h,h as g,i as _,j as v,k as y,l as b,m as x,n as S,o as C,p as w,r as T,s as E,t as ee,u as te,v as D,w as ne,x as re,y as ie}from"./index-Bbq9MFzT.js";import{$ as ae,A as oe,B as se,C as ce,D as le,E as ue,F as de,G as et,H as tt,I as nt,J as O,K as rt,L as it,M as at,N as ot,O as st,P as ct,Q as lt,R as ut,S as dt,T as en,U as tn,V as nn,W as rn,X as an,Y as on,Z as sn,_ as cn,a as ln,b as un,c as dn,d as k,et as er,f as tr,g as nr,h as rr,i as ir,it as ar,j as or,k as sr,l as cr,m as lr,n as ur,nt as A,o as dr,p as ei,q as ti,r as ni,rt as ri,s as ii,t as ai,tt as oi,u as si,v as ci,w as j,x as li,y as ui,z as di}from"./three-8xB4Fd5P.js";var ea=class{constructor(){let e=new rr(1,1,er);e.compareFunction=515,e.minFilter=e.magFilter=oe,this.target=new ar(1,1,{depthTexture:e,generateMipmaps:!1}),this.uniforms={trimShade:{value:e},trimView:{value:new ot},softness:{value:new oi}},this.cam=new di(-1.09,1.09,1.09,-1.09,.2,5.8),this.cam.layers.set(3),this.focus=new A,this.direct=new A}draw(e,t,n){let r=e.renderer,i=e.scene,a=this.cam;if(!n){r.initRenderTarget(this.target),this.uniforms.softness.value.set(0,0);return}let o=n===2?512:320;this.target.setSize(o,o);let s=this.focus.set(t.x,.954,t.z),c=e.closeLamps?.[0],l=this.direct;e.theme>=3&&c?l.set(c.x,c.h,c.z).sub(s):l.copy(e.lighting.sun),l.y=Math.max(.24,l.y),a.position.copy(l.normalize()).multiplyScalar(3).add(s),a.lookAt(s),a.updateMatrixWorld(),this.uniforms.trimView.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),this.uniforms.softness.value.set(1/o,e.theme>=3?-1:1);let u=i.overrideMaterial;i.overrideMaterial=e.sunShadow.depthMaterial,r.setRenderTarget(this.target),r.render(i,a),r.setRenderTarget(null),i.overrideMaterial=u}};function ta(e){return e.beta*i(1.45,6.8,e.speed)*i(-3.4,2.1,e.u)}var na=class{turn(e,t,n,r){if(r||this.target===void 0)return this.target=this.yaw=e,this.velocity=0,e;if(!(t>0))return this.yaw;let i=n?14.5:20,o=a(e-this.target)/t,s=2*o/i,c=a(this.yaw-this.target)+s,l=this.velocity-o+i*c,u=Math.exp(-i*t),d=c+t*l;return this.yaw=a(e-s+d*u),this.velocity=o+(l-i*d)*u,this.target=e,this.yaw}sample(e,t,n,r){let i=e.yaw-.78*ta(e),a=o(e.speed/32);return this.speed=r||this.speed===void 0?a:a+(this.speed-a)*Math.exp(-n*6.15),this.turn(i,n,t,r)+(t?.055:.012)*o(this.velocity,-1.4,1.4)}},ra=class{constructor(e){this.lookX=0,this.lookY=0,this.left=this.right=!1,this.active=!1;let t=null,n=()=>{this.lookX=this.lookY=0,t=null,this.left=this.right=!1};window.addEventListener(`blur`,n),window.addEventListener(`keydown`,e=>{!this.active||e.repeat||e.metaKey||e.altKey||e.ctrlKey||[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.target.tagName)||(e.code===`KeyQ`&&(this.left=!0),e.code===`KeyE`&&(this.right=!0))}),window.addEventListener(`keyup`,e=>{e.code===`KeyQ`&&(this.left=!1),e.code===`KeyE`&&(this.right=!1)}),e.addEventListener(`pointerdown`,n=>{this.active&&!t&&n.button===0&&(t={id:n.pointerId,x:n.clientX,y:n.clientY},e.setPointerCapture(n.pointerId))}),e.addEventListener(`pointermove`,e=>{e.pointerId===t?.id&&this.active&&(this.lookX=o((t.x-e.clientX)*3.4/innerWidth,-1.56,1.56),this.lookY=o((e.clientY-t.y)*1.42/innerHeight,-.65,.39))});for(let r of[`pointercancel`,`pointerup`,`lostpointercapture`])e.addEventListener(r,e=>{t?.id===e.pointerId&&n()})}moving(){return Math.abs(this.pan-this.lookX-1.18*(Number(this.right)-Number(this.left)))>5e-4||Math.abs(this.peek-this.lookY)>5e-4}update(e,t,n,r){let a=e.cam,s=e.opts,l=i(1.22,.5,a.aspect),u=i(2.3,9,t.speed),d=s.motion===!1?0:1,f=(e,t,i)=>r?t:y(e,t,i,n),{roll:p,pitch:m,y:h}=c(t,e.driver.cfg.springs);this.lean=f(this.lean,p*d,7.8),this.surge=f(this.surge,m*d,6.5),this.pan=f(this.pan,this.lookX+1.18*(Number(this.right)-Number(this.left)),13.1),this.peek=f(this.peek,this.lookY,12.1),this.gaze=f(this.gaze,ta(t)*(.49+.23*l),10.1);let g=t.yaw-this.gaze+this.pan,_=Math.sin(t.yaw),v=Math.cos(t.yaw),b=-.313-this.lean*.29+.024*Math.sin(this.pan),x=(s.seat??1)-1,S=1.168-.008*l-.008*x,C=.268+x*.064+.48*this.surge-.033*Math.abs(Math.sin(this.pan)),w=b*Math.cos(p)-S*Math.sin(p),T=b*Math.sin(p)+S*Math.cos(p),E=T*Math.sin(m)+C*Math.cos(m)+e.driver.center,ee=o(t.impact+t.nudge*.26),te=(Math.sin(e.age*31.5)+.52*Math.sin(e.age*42.6))*(48e-5*u+.0022*t.off+.012*ee)*d,D=T*Math.cos(m)-C*Math.sin(m)+h+te;a.position.set(t.x+v*w-_*E,D,t.z+_*w+v*E);let ne=-.191+.024*x+.04*l+.72*m-.17*this.surge+this.peek;a.lookAt(a.position.x+Math.sin(g),D+Math.tan(ne),a.position.z-Math.cos(g)),a.rotateZ(p*.79-.23*this.lean);let re=o(t.speed/35);this.fov=f(this.fov,66.5+23*l+x*2+re*4*d,4.6),a.fov=this.fov}};function M(e,t,n,{srgb:r=!0,repeat:i=!1}={}){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`),e,t);let o=new cr(a);return r&&(o.colorSpace=rt),i&&(o.wrapS=o.wrapT=et),o.anisotropy=4,o}var ia=[[0,0],[1,0],[1,1],[0,1]],aa=new k,oa=new A,sa=new A,ca=new at,la=new A(0,1,0),ua=new A(1,1,1),N=class{constructor(e){this.mat=e,this.p=[],this.n=[],this.col=[],this.uv=[],this.idx=[]}face(e,t=0xffffff,n=ia){let r=this.p.length/3,i=e[0],a=e[1],o=e[2];oa.set(a[0]-i[0],a[1]-i[1],a[2]-i[2]),sa.set(o[0]-i[0],o[1]-i[1],o[2]-i[2]).cross(oa).normalize().negate();for(let r=0;r<e.length;r++)this.p.push(...e[r]),aa.set(Array.isArray(t)?t[r]:t),this.col.push(aa.r,aa.g,aa.b),this.n.push(sa.x,sa.y,sa.z),this.uv.push(...n[r]||ia[0]);for(let t=1;t<e.length-1;t++)this.idx.push(r,r+t,r+t+1);return this}quad(e,t,n,r,i,a){return this.face([e,t,n,r],i,a)}tri(e,t,n,r,i){return this.face([e,t,n],r,i)}add(e,t,n=0,r=0,i=0,a=null,o=ua){let s=this.p.length/3,c=e.attributes,l=a?.isQuaternion?a:new rn().setFromEuler(new ci(...a||[0,0,0])),u=new ot().compose(new A(n,r,i),l,o);ca.getNormalMatrix(u),aa.set(t);for(let e=0;e<c.position.count;e++)oa.fromBufferAttribute(c.position,e).applyMatrix4(u),sa.fromBufferAttribute(c.normal,e).applyMatrix3(ca).normalize(),this.p.push(oa.x,oa.y,oa.z),this.n.push(sa.x,sa.y,sa.z),this.col.push(aa.r,aa.g,aa.b),this.uv.push(c.uv.getX(e),c.uv.getY(e));if(e.index)for(let t of e.index.array)this.idx.push(s+t);else for(let e=0;e<c.position.count;e++)this.idx.push(s+e);return this}box(e,t,n,r,i,a,o,s=null,c=0){return c>0?this.add(new ai(r,i,a,1,c),o,e,t,n,s):this.add(da,o,e,t,n,s,new A(r,i,a))}pipe(e,t,n,r,i=7,a=n,o=!1){let s=new A(...e),c=new A(...t),l=c.clone().sub(s),u=s.lerp(c,.5),d=new ei(a,n,l.length(),i,1,o);return this.add(d,r,u.x,u.y,u.z,new rn().setFromUnitVectors(la,l.normalize()))}ring(e,t,n,r,i,a=24,o=6){return this.add(new ae(n,r,o,a),i,...e,new rn().setFromUnitVectors(new A(0,0,1),new A(...t).normalize()))}make(){let e=new dn;for(let[t,n,r]of[[`position`,this.p,3],[`normal`,this.n,3],[`color`,this.col,3],[`uv`,this.uv,2]])e.setAttribute(t,new un(n,r));return e.setIndex(this.idx),e.computeBoundingSphere(),e}finish(e,t={}){if(!this.p.length)return;let n=new ct(this.make(),this.mat);return Object.assign(n,t),e.add(n),n}},da=new dr(1,1,1);function P(e={}){return new de({side:2,vertexColors:!0,...e})}function F(e={}){return new it({side:2,vertexColors:!0,...e})}function eo(){return M(128,128,e=>{let t=e.createRadialGradient(64,64,0,64,64,64);for(let[e,n]of[[0,1],[.045,.88],[.16,.52],[.42,.2],[.68,.07],[1,0]])t.addColorStop(e,`rgba(255,255,255,`+n+`)`);e.fillStyle=t,e.fillRect(0,0,128,128)})}function to(e){let t=new Set,n=new Set,r=new Set;e.traverse(e=>{e.geometry&&!e.isSprite&&t.add(e.geometry),e.material&&n.add(e.material),e.material?.map&&!e.material.map.userData.shared&&r.add(e.material.map),e.isInstancedMesh&&e.dispose()});for(let e of[...t,...n,...r])e.dispose();e.removeFromParent(),e.clear()}function no(){let e=1024,t=v(8165),n=new Uint8Array(e*512*4);for(let r=0;r<3950;r++){let i=t()*e,a=t()*512,o=.54+t()**4*(r<326?5.96:2.17),s=1+t()**3*.85,c=t(),l=Math.max(0,Math.floor(i-o-1)),u=Math.min(e,Math.ceil(i+o+1)),d=Math.max(0,Math.floor(a-o-1)),f=Math.min(512,Math.ceil(a+s*o+1)),p=(t()-.5)*.36;if(o>3.2){let r=8+t()*42,s=o*.39,l=(t()-.5)*.12;for(let t=0;t<r&&Math.floor(a)+t<512;t++){let o=i+t*l+.44*Math.sin(t*.23),u=s*(1-t/r)+.46;for(let i=Math.max(0,Math.floor(o-u));i<Math.min(e,o+u);i++){let s=((Math.floor(a)+t)*e+i)*4,l=Math.max(-1,Math.min(1,(i+.5-o)/u)),d=131*(1-.8*t/r)*(1-l*l);d<=n[s+3]||(n[s]=128+112*l,n[s+1]=144,n[s+2]=255*c,n[s+3]=d)}}}for(let t=d;t<f;t++)for(let r=l;r<u;r++){let l=(t+.5-a)/(o*(t>a?s:1)),u=(r+.5-i)/o+p*l,d=Math.hypot(u,l);if(d>1+.43/o)continue;let f=Math.min(1,.52+(1-d)*o*1.4),m=(t*e+r)*4;f*255<=n[m+3]||(n[m]=Math.round(128+113*u/Math.max(1,d)),n[m+1]=Math.round(128+113*l/Math.max(1,d)),n[m+2]=Math.round(255*c),n[m+3]=Math.round(f*255))}}let r=new lr(n,e,512);return r.generateMipmaps=!0,r.minFilter=or,r.magFilter=oe,r.userData.shared=!0,r.needsUpdate=!0,r}var ro=`
 varying vec2 panel;
 varying vec3 worldPoint;
 varying float front;
 void main(){
   worldPoint=(modelMatrix*vec4(position,1.)).xyz;
   panel=uv;front=color.r;
   gl_Position=projectionMatrix*viewMatrix*vec4(worldPoint,1.);
 }`,io=`
 varying vec2 panel;
 varying vec3 worldPoint;
 varying float front;
 uniform sampler2D grain,heightMap,beads,sceneCopy;
 uniform vec4 motor;
 uniform vec3 sun,snowLight,lightColor;
 uniform vec3 lamps[3];
 uniform vec2 invBuffer;
 uniform float inside,lens,dusk;
 const float park=${_}, span=${E}, stroke=${C};
 float arc(vec2 q,float x,float from,float to,out float ring,out float delay,out float streak){
   vec2 radial=q-vec2(x,${u});
   float radius=length(radial);
   float ang=atan(radial.y,radial.x);
   float line=min(min(radius-from,to-radius),min(ang-park,park+span-ang)*radius);
   ring=1.-smoothstep(.0,.011,abs(line+.0035));
   float sector=clamp((ang-park)/span,0.,1.);
   float crossTime=acos(1.-2.*sector)*.15915494;
   delay=motor.y+stroke*crossTime;
   if(motor.x>=crossTime){
     delay=stroke*(motor.x-(motor.x>=1.-crossTime?1.-crossTime:crossTime));
   }
   float distanceAA=min(1.,.0024/max(fwidth(radius),.001));
   streak=distanceAA*(.51+.31*sin(radius*1382.)+.14*sin(radius*477.+1.8));
   return smoothstep(-.003,.003,line);
 }
 void main(){
    vec2 q=vec2((panel.x-.5)*1.5,panel.y*${T});
    vec3 V=normalize(worldPoint-cameraPosition);
    vec2 frostUV=q*vec2(.95,1.14);
    vec2 micro=texture2D(grain,frostUV*1.39).xy*2.-1.;
    float noise=texture2D(heightMap,frostUV*3.11+micro*.035).r;
    float clump=texture2D(heightMap,frostUV*.91).r;
    float fuzz=micro.y*.13+micro.x*.22+(noise-.46)*.8+(clump-.49)*.54;
    float distEdge=min(min(panel.y,1.-panel.y),min(panel.x,1.-panel.x)*1.5);
    float clean=0.,delay=9.,seam=0.,marks=0.;
    if(front>.5){
      distEdge=min(min(q.y,${T}-q.y),mix(${d.half},${d.upper},panel.y)-abs(q.x));
      float a,b,ta,tb,sa,sb;
      float left=arc(q,${S[0].join(`,`)},a,ta,sa);
      float right=arc(q,${S[1].join(`,`)},b,tb,sb);
      clean=max(left,right);
      seam=max(a*(1.-right),b*(1.-left));
      delay=min(mix(99.,ta,left),mix(99.,tb,right));
      marks=max(sa*left,sb*right);
    }
    float powder=texture2D(heightMap,q*vec2(5.2,6.8)).r;
    float edge=1.-smoothstep(.011,.073,distEdge+.06*fuzz+.027*(powder-.51));
    float settled=clamp((delay-.3)*(.037+.052*motor.z),0.,1.);
    float frost=(1.-clean)*(.037+.04*motor.z+smoothstep(.002,.39,fuzz)*.32);
    float ridge=seam*(.21+.21*noise)*(.51+fuzz+.53*powder);
    float scatter=clean*smoothstep(.115,.41,fuzz+.15*(powder-.46))*settled*.53;
    float snow=clamp(frost+edge*(.36+.58*noise)+ridge+scatter,0.,.98);
    if(front<.5)snow=clamp(.012+.51*edge+.063*smoothstep(.12,.37,fuzz),0.,.94);
    // Accumulation is strongest at the parked blades and the window seals.
    snow=clamp(snow+max(.0,.108-panel.y)*(1.-clean)*(2.3+5.6*noise),0.,.99);
    vec4 drop=texture2D(beads,panel);
    float covered=drop.a*(1.-smoothstep(.0,.089,drop.b-settled*.87-.026));
    covered*=mix(1.,smoothstep(.046,.49,delay),clean);
    if(clean<.25)covered=drop.a;
    float pearl=(1.-clean)*smoothstep(.59,.72,powder+.21*fuzz);
    snow=clamp(snow+pearl*.26,.0,.97);
    covered=clamp(covered*1.36,0.,1.);
    vec2 normal=(drop.rg*2.-1.)*covered;
    float rim=smoothstep(.41,.94,length(normal));
    float direct=pow(max(.0,dot(V,sun)),26.);
    float glow=0.,point=0.,flare=0.;
    for(int i=0;i<3;i++){
       vec3 ray=lamps[i]-cameraPosition;
       float dist=max(.1,length(ray));
       vec3 direction=ray/dist;
       float t=dot(V,direction);
       float power=(1.-smoothstep(19.,86.,dist))*dusk;
       float facing=max(0.,t);
       glow+=power*pow(facing,42.);
       point+=power*pow(facing,1110.);
       float stripe=1./(1.+340.*abs(direction.y-V.y+.0012*fuzz));
       flare+=power*stripe*pow(facing,65.);
    }
    float shine=direct*.69+glow*1.37;
    vec3 warm=vec3(1.,.79,.51);
    vec3 ice=snowLight*(.72+.44*noise+.83*fuzz)+lightColor*direct*.32+warm*glow*.39;
    vec3 coating=vec3(.48,.63,.75)*(.47+.43*(1.-dusk))+.4*lightColor*direct+warm*glow*.21;
    float fresh=exp(-max(0.,delay)*4.6)*clean;
    float film=(.006+marks*.032)*(1.+shine)+(.024+.127*marks)*fresh;
    vec3 color=mix(coating,ice,snow/max(.001,snow+film));
    float opacity=clamp(snow+film,0.,.985);
    float fleck=pow(max(dot(normal,vec2(-.63,.76)),0.),2.);
    vec3 waterColor=mix(coating,vec3(.038,.07,.105),rim*.93)+vec3(.84,.94,1.)*fleck*(1.46+shine);
    float drops=covered*(.54+rim*.46);
    if(lens>.5&&covered>.01){
       vec2 uv=gl_FragCoord.xy*invBuffer;
       vec3 image=textureLod(sceneCopy,uv-normal*vec2(.007,.014),0.).rgb;
       waterColor=mix(image*(.84-.49*rim),waterColor,.41)+fleck*.87;
       drops=covered*.92;
    }
    color=mix(color,waterColor,drops);
    opacity=max(opacity,drops*.86);
    // Light catches the edge of a water drop, not the whole clear pane.
    float sparkle=covered*(.18+.82*rim)*(.37+1.55*shine);
    color+=warm*(point*.41+glow*.077+flare*.49+sparkle*.56)+shine*vec3(.13,.127,.12)*marks;
    // Scattered light through ice outside the sweep and freshly wiped arcs.
    color+=vec3(.69,.82,1.)*pearl*(.09+.24*shine);
    opacity+=clamp(shine*(.056+.051*fuzz)+point*.145+flare*.111,0.,.29);
    opacity+=clamp(sparkle*.32,0.,.36);
    if(inside<.5){
      color=mix(color,ice,.61);
      opacity=snow*.64+min(.24,drops*.3);
    }
    gl_FragColor=vec4(max(color,vec3(0.)),clamp(opacity,0.,1.));
 }`;function ao(e,[t,n,r]){let i=new j,a=new N(F());i.position.set(t,u,-.008);let o=2699835,s=527380;a.pipe([0,0,0],[0,0,-.024],.0125,o,14),a.pipe([0,0,-.023],[0,0,-.028],.006,7897226,8);let c=(n+r)/2;a.pipe([0,0,-.014],[c*.76,.018,-.025],.0055,o,7),a.pipe([c*.76,.018,-.025],[c,0,-.025],.0048,s,6),a.box(c,0,.001,r-n,.009,.01,s);for(let e of[-1,1]){a.pipe([c,0,-.023],[c+e*.147,0,-.01],.0045,o,6);for(let t of[-1,1])a.pipe([c+e*.147,0,-.01],[c+e*.147+t*.076,0,-.003],.003,s,4);a.box(c+e*.13,0,-.016,.013,.011,.01,4213079)}return a.box(c,0,-.024,.042,.016,.015,s),a.finish(i),e.add(i),i}function oo(e,t){let n=new j;n.position.set(0,d.y,d.z),n.rotation.x=Math.atan2(d.run,d.rise),e.add(n);let r=S.map(e=>ao(n,e)),i=new f;t.beads??(t.beads=no());let a={motor:{value:new ri},beads:{value:t.beads},grain:{value:t.normal},heightMap:{value:t.disp},sun:t.ice.sun,snowLight:{value:new k},lightColor:{value:new k},inside:{value:0},dusk:t.ice.dusk,invBuffer:{value:new oi},sceneCopy:{value:t.glow},lens:{value:0},lamps:{value:[new A,new A,new A]}},o=new N(new O({uniforms:a,vertexColors:!0,vertexShader:ro,fragmentShader:io,side:2,forceSinglePass:!0,transparent:!0,depthWrite:!1})),s=(e,t)=>[e,d.y+d.rise*t+.002,d.z+d.run*t-.002],c=(e,t)=>[.5+e/1.5,t];o.quad(s(-d.half,0),s(d.half,0),s(d.upper,1),s(-d.upper,1),0xffffff,[c(-d.half,0),c(d.half,0),c(d.upper,1),c(-d.upper,1)]);for(let e of[-1,1]){let t=(t,n)=>[(.762-(t-.89)*.213+.0025)*e,t,n];o.face(re.map(([e,n])=>t(e,n)),0)}let l=o.finish(e,{renderOrder:17});l.layers.set(0);let u,p=new oi,m=!1;l.onBeforeRender=e=>{a.lens.value=0,m&&!e.getRenderTarget()&&(e.getDrawingBufferSize(p),u&&u.image.width===p.x&&u.image.height===p.y||(u?.dispose(),u=new dt(p.x,p.y),u.magFilter=u.minFilter=oe,a.invBuffer.value.set(1/p.x,1/p.y),a.sceneCopy.value=u),e.copyFramebufferToTexture(u),a.lens.value=1)};let h;return{motor:i,pane:l,dispose(){u?.dispose()},update(e,t,n,o){let s=oh[n.theme],c=n.opts.wipers!==!1&&!n.show;o.wipe!==void 0&&!i.override?i.seek(o.wipe,o.wet):i.step(e,c,s.flakes);for(let e of r)e.rotation.z=i.angle;if(a.motor.value.set(i.phase,i.age,s.flakes,n.age),n.theme!==h&&(h=n.theme,a.snowLight.value.set(s.snow).convertLinearToSRGB().multiplyScalar(n.theme===3?1.27:.99),a.lightColor.value.set(s.sun).convertLinearToSRGB()),a.inside.value=+t,m=t&&n.performance===2,l.visible=t||!n.show&&n.performance>0,t){let e=n.closeLamps;for(let t=0;t<3;t++){let n=e?.[t],r=a.lamps.value[t];n?r.set(n.x,n.h,n.z):r.set(0,-300,0)}}}}}function so(e,t,n,r){let i={value:0},a=new N(new O({vertexColors:!0,transparent:!0,depthWrite:!1,uniforms:{tint:{value:n},dusk:r.ice.dusk,sun:r.ice.sun,elapsed:i,lamps:r.poles},vertexShader:`
      varying vec2 q;
      varying vec3 eye,origin;
      varying float clockFace;
      void main(){
        q=uv*2.-1.;
        clockFace=color.r;
        vec4 world=modelMatrix*vec4(position,1.);
        eye=cameraPosition-world.xyz;
        origin=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,fragmentShader:`
      uniform vec3 tint,sun,lamps[2];
      uniform float elapsed,dusk;
      varying vec2 q;
      varying vec3 eye,origin;
      varying float clockFace;
      float hand(float angle,float reach,float width,float aa){
        vec2 dir=vec2(sin(angle),cos(angle));
        float d=length(q-dir*clamp(dot(q,dir),-.08,reach));
        return 1.-smoothstep(width,width+aa,d);
      }
      void main(){
        float r=length(q), aa=max(fwidth(r),.006);
        float rim=1.-smoothstep(.948,1.,r);
        vec3 ray=normalize(eye);
        vec3 n=normalize(vec3(q*.175,1.));
        // Map view and light to eye space. The soft reflection slides across
        // the domed glass as the driver's head leans into a transition.
        vec3 bounce=reflect(-mat3(viewMatrix)*ray,n);
        float windowLight=1.-smoothstep(.02,.22,abs(bounce.y-.094+.064*q.x));
        float sky=max(0.,dot(bounce,mat3(viewMatrix)*sun));
        float warm=0.;
        for(int k=0;k<2;k++){
          vec3 d=lamps[k]-origin;
          warm+=pow(max(0.,dot(bounce,mat3(viewMatrix)*normalize(d))),34.)*
            (1.-smoothstep(9.,27.,length(d)));
        }
        vec3 color=vec3(.59,.73,.93);
        float alpha=windowLight*(.055-.035*dusk)+pow(sky,54.)*.18*(1.-dusk);
        alpha+=.068*pow(min(1.,r),8.)+.29*dusk*warm;
        color=mix(color,vec3(1.,.78,.52),clamp(warm,0.,1.));
        if(clockFace>.5) {
          float hour=hand(elapsed*.0001454441,.46,.046,aa);
          float minute=hand(elapsed*.0017453293,.73,.026,aa);
          float second=hand(floor(elapsed)*.104719755,.79,.011,aa);
          float centre=1.-smoothstep(.059,.086+aa,r);
          color=mix(color,tint,max(hour,minute));
          color=mix(color,vec3(1.,.244,.057),max(centre,second));
          alpha=max(alpha,max(max(hour,minute),max(centre,second)));
        }
        gl_FragColor=vec4(color,rim*alpha);
        #include <colorspace_fragment>
      }`}));t.updateMatrix();let o=(e,n,r=!1)=>{let i=(i,a)=>r?[e+i*n,.886+a*n,-.23]:new A(e+i*n,a*n,.0105).applyMatrix4(t.matrix).toArray();a.quad(i(-1,-1),i(1,-1),i(1,1),i(-1,1),r?0xffffff:0)};for(let e of[-.08,.08])o(e,.068);for(let e of[-.198,.198])o(e,.037);o(.24,.032,!0),a.finish(e,{renderOrder:10});let s=[564,798,995,1368,1034];return e=>{i.value=s[e.theme]*60+e.age}}var co=[0xffaa54,0xa9eaff,9565888],lo=e=>co[e]??co[0],uo=592912,es=8817296,ts=[0,0,1];function ns(e,t,n,i,a){let o=a===0,s=a===1,c=a>=2;e.save(),e.translate(t,n),e.scale(i/200,i/200);let l=e.createRadialGradient(0,10,31,0,0,199);l.addColorStop(0,`#191d23`),l.addColorStop(.74,`#0b1016`),l.addColorStop(.918,`#20272c`),l.addColorStop(1,`#020507`),e.fillStyle=l,e.beginPath(),e.arc(0,0,200,0,Math.PI*2),e.fill();let u=c?12:o?40:36,d=c?6:o?5:4,f=c?164:248;e.shadowColor=`#feffe7`,e.shadowBlur=c?6:5,e.textAlign=`center`,e.textBaseline=`middle`,o&&(e.beginPath(),e.arc(0,0,174,((.8-.5)*f-90)*r,(.5*f-90)*r),e.lineWidth=19,e.strokeStyle=`#ec2412`,e.shadowColor=`#fe1c0b`,e.stroke());for(let t=0;t<=u;t++){let n=(t/u-.5)*f*r,i=t%d===0,l=o&&t>=32||c&&t>10;e.save(),e.rotate(n),e.shadowColor=l?`#ee220b`:`#fff8d8`,e.shadowBlur=i?8:4,e.fillStyle=l?`#ff3921`:i?`#fffff5`:`#d0d7d7`;let p=c?i?12:6:i?6:3;if(e.fillRect(-p/2,-182,p,i?25:13),i){e.translate(0,c?-111:-134),e.rotate(-n),e.font=c?`bold 42px Arial`:`bold 29px Arial`;let r=c?[[`50`,`90`,`130`],[`0`,`4`,`8`]][a-2][t/6]:s?t*5:t*2;e.fillText(String(r),0,0)}e.restore()}e.shadowColor=`#fffce7`,e.fillStyle=`#dfebdd`,e.font=c?`bold 31px Arial`:`bold 19px Arial`,e.fillText([`× 100   об/мин`,`км/ч`,`°C`,`кгс/см²`][a],0,c?60:-46),c||(e.font=`bold 14px Arial`,e.fillStyle=`#d8d6c9`,e.fillText(`ВАЗ`,0,65),o?(e.strokeStyle=`#ffa393`,e.lineWidth=4,e.beginPath(),e.arc(0,113,17,0,Math.PI*2),e.stroke(),e.font=`bold 25px Arial`,e.fillText(`P`,0,114),e.fillStyle=`#9d9d90`,e.font=`bold 17px Arial`,e.fillText(`−    +`,0,152)):(e.fillStyle=`#03060c`,e.shadowBlur=0,e.fillRect(-82,86,164,41))),e.shadowBlur=0;let p=e.createLinearGradient(0,-200,0,16);p.addColorStop(0,`rgba(179,215,255,.24)`),p.addColorStop(1,`rgba(91,161,201,0)`),e.fillStyle=p,e.beginPath(),e.arc(0,0,185,3.1,6.5),e.fill(),e.restore()}function rs(){return M(1024,768,e=>{e.fillStyle=`#080b10`,e.fillRect(0,0,1024,768),ns(e,256,256,249,0),ns(e,768,256,249,1),ns(e,128,640,125,2),ns(e,384,640,125,3),e.fillStyle=`#fdffe9`,e.shadowBlur=6,e.shadowColor=`#fff7d5`,e.font=`600 31px Arial`,e.textAlign=`center`;for(let[t,n]of[`◖≡`,`❄`,`△`,`▤`,`◉`].entries())e.fillText(n,563+101*t,563);e.font=`bold 43px monospace`,e.textAlign=`left`,e.fillText(`БАЛТЫМ`,546,640),e.fillText(`96.6`,879,640),e.font=`bold 21px Arial`,e.fillText(`FM   1`,764,639),e.fillStyle=`#afa997`,e.fillRect(540,658,466,2);for(let t=0;t<62;t++)e.fillRect(543+t*7.54,664,3,t%6==0?13:6);e.fillStyle=`#fdffe9`,e.font=`bold 20px Arial`,e.fillText(` 1          2          3          4          5          6 `,567,721)})}var is=(e,t,n,r)=>[[e/1024,1-(t+r)/768],[(e+n)/1024,1-(t+r)/768],[(e+n)/1024,1-t/768],[e/1024,1-t/768]],as=(e,t,n,r,i,a,o,s=0xffffff)=>e.quad([t-i/2,n-a/2,r],[t+i/2,n-a/2,r],[t+i/2,n+a/2,r],[t-i/2,n+a/2,r],s,o);function os(e,t,n,i,a){let s=a>=2,c=s?.039:.071;t.pipe([i,0,-.014],[i,0,0],c+.004,uo,40),t.ring([i,0,.001],ts,c,.0031,es,48,6),t.ring([i,0,.004],ts,c-.004,.0021,1975338,48,5);let l=c-.005,u=s?256:512,d=s?(a-2)*u+128:a*u+256,f=s?640:256,p=[],m=[];for(let e=0;e<48;e++){let t=Math.cos(e*Math.PI/24),n=Math.sin(e*Math.PI/24);p.push([i+l*t,l*n,.003]),m.push([(d+t*u*.48)/1024,1-(f-n*u*.48)/768])}n.face(p,0xffffff,m);let h=new N(P()),g=s?.0016:.0021;h.face([[-g,-l*.29,.005],[g,-l*.29,.005],[g*.34,l*.892,.005],[-g*.34,l*.892,.005]],0xff5824),h.box(0,-l*.19,.006,g*2.72,l*.18,.002,9864823),h.pipe([0,0,.006],[0,0,.008],l*.116,2500915,14),h.pipe([0,0,.008],[0,0,.009],l*.071,1382689,14);let _=h.finish(e);return _.position.x=i,e=>{_.rotation.z=(.5-o(e))*(s?164:248)*r}}function ss(e,t){let n=new N(P({map:M(96,704,e=>{e.textAlign=`center`,e.textBaseline=`middle`,e.font=`bold 51px monospace`;for(let t=0;t<2;t++){e.fillStyle=t?`#fffbe1`:`#151922`,e.fillRect(t*48,0,48,704),e.fillStyle=t?`#10151b`:`#fffbe1`;for(let n=0;n<11;n++)e.fillText(n%10,24+48*t,n*64+32)}})}));for(let e=0;e<6;e++){let t=.08+(e-2.5)*.00854,r=e===5?.5:0;as(n,t,-.035,.00435,.00796,.0121,[[r+.017,.01],[r+.483,.01],[r+.483,.1],[r+.017,.1]])}let r=n.finish(e).geometry.attributes.uv,i=-1;return e=>{if(n.mat.color.copy(t.mat.color),i===e)return;i=e;let a=Math.max(0,e)/100,s=o((a%1-.95)*20),c=Math.floor(a)%1e6,l=!0;for(let e=5;e>=0;e--){let t=c%10,n=t+(l?s:0);for(let t=0;t<4;t++)r.setY(e*4+t,1-(n+(t<2?.98:.02))/11);l=l&&t===9,c=Math.floor(c/10)}r.needsUpdate=!0}}function cs(e,t,n,r){let i=new j;e.add(i),i.position.set(-.328,.902,-.245),i.rotation.x=-.247;let a=new N(t(+(n.model===1))),o=new N(P({map:rs()}));a.box(0,0,-.025,.506,.179,.041,n.model===1?8734756:593429,null,.013),a.box(0,.093,-.068,.535,.021,.194,2106412,[.01,0,0],.009),a.box(0,.081,.014,.508,.006,.014,3949129);for(let e of[-1,1]){a.box(e*.252,-.001,-.051,.023,.188,.139,1514532,null,.009);for(let t of[-.067,.068])a.pipe([e*.229,t,-.008],[e*.229,t,.001],.003,es,8)}let s=os(i,a,o,-.08,0),c=os(i,a,o,.08,1),l=os(i,a,o,-.198,2),u=os(i,a,o,.198,3),d=ss(i,o),f=new N(P());f.ring([-.08,-.037,.006],ts,.0064,.0015,0xff2b09,18,5),f.box(-.08,-.037,.006,.006,.007,.001,0xff3514);let p=f.finish(i),m=new N(P());for(let e=0;e<3;e++)m.box(-.01+e*.01,.063,.004,.0056,.004,.002,0xff4313);let h=m.finish(i),g=new N(P());g.box(-.008,-.052,.005,.006,.0038,.001,7536529),g.box(.008,-.052,.005,.006,.0038,.001,6737663),g.finish(i),a.finish(i),o.finish(i);let _=so(e,i,o.mat.color,r),v=new N(o.mat),b=new N(P()),x=new N(t(0)),S=new j;e.add(S),S.position.set(.047,.796,-.242),S.rotation.x=-.184,x.box(0,-.063,-.051,.313,.253,.096,1448739,null,.017);for(let e=0;e<5;e++){let t=(e-2)*.047;x.box(t,.032,.002,.042,.033,.022,526861,null,.005),as(v,t,.032,.014,.025,.017,is(513+e*101,513,100,65))}x.box(0,-.033,.003,.268,.072,.025,2895926,null,.007),x.box(0,-.033,.013,.259,.063,.014,329739,null,.004),as(v,.004,-.024,.022,.172,.034,is(526,581,493,102)),as(v,.002,-.053,.022,.161,.013,is(553,691,411,43));for(let e of[-.108,.109])x.pipe([e,-.029,.018],[e,-.029,.037],.018,4344144,24),x.ring([e,-.029,.037],ts,.015,.0017,9015448,20,5),x.pipe([e,-.029,.035],[e,-.029,.04],.014,uo,20),b.box(e-.004,-.02,.041,.002,.005,.001,0xff8d35);x.box(0,-.099,.002,.245,.045,.041,uo);for(let e=0;e<2;e++)x.box(0,-.09-e*.019,.022,.197,.006,.006,4673112),x.box(-.061+.092*e,-.09-e*.019,.029,.023,.012,.012,2435637),b.box(-.061+.092*e,-.09-e*.019,.035,.014,.002,.002,e?0xe3491f:6070738);x.finish(S),v.finish(S),b.finish(S),o.mat.map.anisotropy=4;let C=new k(0xfff9ea),w=new k,T=0,E=0,ee=0;return(e,t,n,r)=>{let i=(e,t,i)=>r||!n?t:y(e,t,i,n);T=i(T,e.rpm||920,19),ee=i(ee,e.speed*3.6,25),E=i(E,.24+T*67e-6,6.2),s(T/8e3),c(ee/180),l(.476+.02*(1-Math.exp(-t.age/22))+.023*e.throttle),u(E),p.visible=e.hand>.11,h.visible=e.rpm>6350,o.mat.color.copy(C).lerp(w.set(lo(t.opts.tint)),[.38,.1,.68,1,.88][t.theme]),t.theme===3&&o.mat.color.multiplyScalar(1.29),_(t),d(e.mileage??t.metres??0)}}var ls=790549,us=2632756,ds=1317152,ec=0xa2a3a4,tc=[0,0,1],nc=.162;function rc(e,t,r){let i=new on;i.moveTo(.029,-.02),i.lineTo(.089,-.015),i.lineTo(.146,-.019),i.lineTo(.161,-.024),i.lineTo(.161,.024),i.lineTo(.111,.014),i.lineTo(.038,.023),i.lineTo(.029,-.02);for(let e of[.066,.094,.121]){let t=new se;t.absarc(e,.001,.0077,0,n,!0),i.holes.push(t)}let a=new ui(i,{depth:.004,bevelEnabled:!0,bevelSegments:2,bevelSize:.001,bevelThickness:8e-4,curveSegments:6});for(let n=0;n<t;n++){let t=[-.16,Math.PI+.16,Math.PI*1.5][n];e.add(a,r?9273453:5528935,0,0,-.008,[0,0,t])}a.dispose()}function ic(e){let t=M(192,192,t=>{t.fillStyle=`#10141b`,t.fillRect(0,0,192,192),t.strokeStyle=`#ff6234`,t.lineWidth=5,t.beginPath(),t.arc(96,96,85,0,n),t.stroke(),t.textAlign=`center`,t.fillStyle=`#f8e7ce`,t.font=`italic 87px "Russo One", Arial`,t.fillText(String(e.number).padStart(2,`0`),94,122,138),t.font=`bold 19px Arial`,t.fillText(`БАЛТЫМ`,96,151)}),r=new ct(new si(.023,32),new de({map:t,color:0xabb1b6}));return r.position.z=.018,r}function ac(e,t,r){let i=new j;e.add(i);let a=new N(t),o=r.model===1,s=o?0xe8b759:r.model===2?6343669:0xfa6824,c=(e,t,n,r,i=n)=>a.pipe([0,0,e],[0,0,t],n,r,32,i);c(-.116,-.049,.031,ls,.04);for(let e=0;e<6;e++)c(-.075+e*.006,-.072+e*.006,.041,us);c(-.042,.003,.043,ls),rc(a,3,o),a.ring([0,0,0],tc,nc,.016,o?3025191:us,96,12),a.ring([0,0,.009],tc,.149,.0017,527121,72,5),a.ring([0,0,.009],tc,.175,.0014,1382173,84,5);for(let e=0;e<118;e++){let t=e*n/118,r=.151;a.box(r*Math.cos(t),r*Math.sin(t),.0117,.0034,.0044,92e-5,e%2==0?0xb25834:8475716,[0,0,t+(e%2?.42:-.42)])}for(let e of[-1,1]){let t=e*.147;a.pipe([t,.034,-.002],[t,.014,.001],.013,us,14,.019),a.pipe([t,.014,.001],[t,-.031,.001],.019,us,14,.014)}for(let e of[-.011,.011])a.pipe([e-.002,.1617,0],[e+.002,.1617,0],.0165,ds,14);a.pipe([-.009,.162,0],[.009,.162,0],.0168,s,18),c(.002,.009,.043,o?4340023:2304049),a.ring([0,0,.01],tc,.041,.0017,6251888,40,5),c(.008,.015,.029,ls),a.ring([0,0,.016],tc,.025,.0017,ec,28,4);for(let e=0;e<6;e++){let t=(e+.5)*n/6,r=.034*Math.cos(t),i=.034*Math.sin(t);a.pipe([r,i,.008],[r,i,.013],.0039,ec,8),a.pipe([r,i,.013],[r,i,.0134],.0019,ls,6)}return a.finish(i),i.add(ic(r)),i}var oc=new sn(1,12,7);function sc(e,t,n,r){let i=new j;e.add(i);let a=new N(n),s=(e,n,r,i,o,s,c,l=0,u=0,d=0)=>a.add(oc,c,e*t,n,r,[l,u*t,d*t],new A(i,o,s));s(.011,-.006,.024,.039,.048,.0195,ds,-.16,.15,.03),s(.021,-.011,.034,.03,.041,.014,4609126,-.23,.19,-.31);for(let e=0;e<4;e++){let t=.029-e*.0182,n=1-e*.039,r=e===0?-.003:e===3?-.004:0,i=e%2?2304562:2567734;s(.015+r,t,.024,.026*n,.0104,.0115,i,-.02,-.37,.095-e*.024),s(.024+r,t,.003,.012*n,.0103,.0225,i,.03,-.09),s(.008+r,t,-.015,.02*n,.0093,.0106,1382944,.05,.22),s(-.009+r,t,-.012,.011,.009,.01,ds,.05,.26),s(.024+r,t,.023,.012,.0066,.0095,4278096,-.18,-.29)}s(-.009,.001,.027,.015,.031,.014,2435891,-.12,-.45,.48),s(-.021,.024,.018,.0124,.024,.0118,us,-.49,-.18,.24),s(-.024,.039,.008,.011,.014,.011,ds,-.43,-.12,.13),s(.012,-.046,.05,.031,.04,.025,2107186,-.56,.16,.21);for(let e of[0,1,2])s(.004+e*.006,-.009,.049,.0021,.012,.0025,e===2?r:0xa1a8af,-.17,.08,-.46);for(let e=0;e<3;e++)a.box(.013*t,-.053-e*.005,.07+e*.003,.053,.003,.0035,e===1?r:1185567,[-.57,.14*t,.08*t]);a.finish(i);let c=new N(n);c.pipe([0,0,0],[0,1,0],.059,1844273,16,.038),c.pipe([0,.85,0],[0,1.02,0],.041,3160131,16,.034),c.pipe([0,.872,0],[0,.887,0],.041,r,16,.04),c.pipe([0,.825,0],[0,.838,0],.042,0xa9afb6,16);for(let e=0;e<4;e++){let t=.1+e*.158;c.pipe([0,t,0],[0,t+.13,0],.062-t*.016,2239030,14,.05-t*.014)}let l=c.finish(e),u=new N(n);u.pipe([0,0,0],[0,1,0],.066,2239030,16,.059),u.pipe([0,.24,0],[0,.73,0],.065,2634301,16,.064),u.pipe([0,.61,0],[0,.666,0],.066,4344662,16);let d=u.finish(e),f=new N(n);f.add(oc,2370872,0,0,0,null,new A(.061,.063,.061));let p=f.finish(e),m=new A(.171*t,-.057,.506),h=new A,g=new A,_=new A(0,1,0),v=new A,y=new A,b=(e,t,n)=>{y.copy(n).sub(t),e.position.copy(t),e.scale.y=y.length(),e.quaternion.setFromUnitVectors(_,y.normalize())};return(e,n,r)=>{let a=e+(t<0?Math.PI-.095:.095),s=Math.cos(a)*nc,c=Math.sin(a)*nc;i.position.set(s,c,.001),n>0&&(i.position.lerp(r,n),i.position.z+=.075*Math.sin(Math.PI*n)),i.rotation.set(-.36*n,t*n*.51,e*.56*(1-n)),v.set(.012*t,-.065,.057).applyQuaternion(i.quaternion).add(i.position),y.copy(v).sub(m);let u=Math.max(.04,y.length());y.multiplyScalar(1/u),g.set(.32*t,-1,-.06),g.addScaledVector(y,-g.dot(y)).normalize();let f=(.297**2-.306**2+u*u)/(2*u),_=Math.sqrt(Math.max(4e-4,.297**2-f**2));h.copy(m).addScaledVector(y,f).addScaledVector(g,_),h.x=t*o(h.x*t,.141,.226),p.position.copy(h),b(d,m,h),b(l,h,v)}}function cc(e,t){let n=new N(t);for(let e of[-1,1]){let t=-.329+.105*e,r=[t,.595,-.173],i=[t-.019*e,.615,.32];n.pipe(i,r,.099,2107703,18,.078),n.pipe([t-.011*e,.61,.193],[t-.002*e,.597,-.126],.095,2305597,18,.083),n.pipe([t-.013*e,.7,.17],[t,.676,-.128],.003,5265766,6),n.add(oc,2107703,...r,null,new A(.078,.077,.087)),n.pipe(r,[t,.396,-.386],.077,1910322,15,.049);for(let e=0;e<3;e++)n.pipe([t,.625-e*.012,-.239-e*.007],[t,.615-e*.012,-.243-e*.007],.039,2107702,10);n.pipe([t,.393,-.41],[t,.463,-.531],.048,1185824,14,.043)}let r=n.finish(e);return e=>{r.position.z=-.011*e.brake-.003*e.throttle}}function lc(e,t,n,r,i){let a=new j;e.add(a),a.position.set(-.329,.882,-.108),a.rotation.x=-.34;let s=ac(a,t,n),c=new j;a.add(c);let l=new j;e.add(l);let u=cc(l,t),d=sc(c,-1,t,0xeb531f),f=sc(c,1,t,0xeb531f),p=0,m=0,h=0,g=0,_=0,v=new A,b=new A,x=a.quaternion.clone().invert(),S=(e,t,n,r)=>e.set(0,n,r).applyQuaternion(t.quaternion).add(t.position).sub(a.position).applyQuaternion(x);return(e,t,n,a)=>{let x=-(e.steerL+e.steerR)*2.27;if(p=a||!n?x:y(p,x,33,n),s.rotation.z=p,l.visible=c.visible=t.opts.hands!==!1,!c.visible)return;u(e);let C=.98*Math.tanh(p/.98);h=a||!n?C:y(h,C,24,n),a&&(g=0),g=e.shift>0?.17:Math.max(0,g-n);let w=o(e.hand*2.6),T=g>0?1:w;(m=a?T:y(m,T,T>m?23:14,n))<.001&&(m=0),w>0?_=g>0?y(_,1,30,n):1:g>0&&(_=y(_,0,28,n)),m&&(S(v,r,.143,.028),S(b,i,.171,-.115),v.lerp(b,_)),d(h,0),f(h,m,v)}}function uc(e){let t={...e.cabinLight.uniforms,interiorGrain:{value:e.normal},glowColor:{value:new k},cold:{value:new k},carFrame:{value:new ri},outside:{value:new A},poleLight:{value:new A},dusk:e.ice.dusk},n=(e=0)=>new O({vertexColors:!0,side:2,uniforms:{...t,timber:{value:e}},vertexShader:`
        uniform mat4 trimView;
        uniform vec4 carFrame;
        varying vec3 lampCoord,part,vTint,localPoint,localNormal,look;
        vec3 local(vec3 v){
          return vec3(dot(v.xz,carFrame.zw),v.y,dot(v.xz,vec2(-carFrame.w,carFrame.z)));
        }
        void main(){
          vec4 world=modelMatrix*vec4(position,1.);
          part=position;
          vTint=color;
          lampCoord=(trimView*world).xyz*.5+.5;
          localNormal=local((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
          look=local(cameraPosition-world.xyz);
          localPoint=local(world.xyz-vec3(carFrame.x,0.,carFrame.y));
          gl_Position=projectionMatrix*viewMatrix*world;
        }`,fragmentShader:`
        varying vec3 lampCoord,part,vTint,localPoint,localNormal,look;
        uniform highp sampler2DShadow trimShade;
        uniform vec2 softness;
        uniform vec3 glowColor,cold,outside,poleLight;
        uniform float dusk,timber;
        uniform sampler2D interiorGrain;
        float litSurface(){
          if(softness.y==0.)return 1.;
          vec3 t=lampCoord;
          t.z-=softness.x*.54;
          vec2 a=vec2(.84,.46)*softness.x;
          return .5*(texture(trimShade,t+vec3(a,0.))+texture(trimShade,t-vec3(a,0.)));
        }
        float sq(float n){return n*n;}
        void main(){
          vec3 p=localPoint;
          vec3 eye=normalize(look);
          vec3 n=normalize(localNormal)*(gl_FrontFacing?1.:-1.);
          vec2 pattern=(part.xy+vec2(.61,.89)*part.z)*3.48;
          vec2 grain=texture2D(interiorGrain,pattern).rg*2.-1.;
          float edge=1.-abs(dot(n,eye));
          float grazing=edge*edge*edge;
          float sun=max(0.,dot(n,outside));
          vec3 through=p+outside*max(0.,(1.206-p.y)/max(.14,outside.y));
          float aperture=1.-smoothstep(.54,.68,abs(through.x));
          float gate=smoothstep(.18,.33,-through.z)*aperture+smoothstep(.56,.79,abs(through.x))*.47;
          float incident=litSurface();
          float daylight=mix(1.,.14+.86*incident,step(.5,softness.y));
          float direct=(.08+.84*sun)*mix(gate,.52+.48*gate,step(.5,softness.y))*daylight;
          vec3 from=poleLight-p;
          float passing=sq(max(.0,1.-length(from)/25.));
          vec3 ray=normalize(from);
          float local=mix(1.,.04+.96*incident,step(.5,-softness.y));
          float pool=(.13+.87*max(.0,dot(n,ray)))*passing*4.4*local;
          float panel=1.-smoothstep(.09,.405,length(p-vec3(-.334,.914,-.265)));
          float radio=1.-smoothstep(.064,.38,length(p-vec3(.036,.78,-.235)));
          float sky=max(.0,n.y);
          float polished=smoothstep(.051,.29,vTint.r);
          vec3 textile=vTint;
          if(timber>.5) {
             float line=sin(part.y*564.+8.*sin(part.x*27.+part.z*6.)+6.*sin(part.y*46.+part.x*7.));
             textile*=1.+.185*line+.53*grain.y;
          }
          // Colder, diffuse light from the lake on surfaces facing the windows.
          float footwell=.36+.64*smoothstep(.46,.94,p.y);
          float horizon=.46+.25*sky+.29*max(n.z,0.);
          vec3 color=textile*vec3(.84,.92,1.)*horizon*(.68-.47*dusk);
          color+=textile*(.12+direct*1.54)*(1.-dusk*.89)*vec3(1.,.94,.84);
          color+=cold*(.34+.53*direct)*(textile+.006)*(.59+.23*sky);
          color+=cold*(.019+.051*dusk)*grazing*(.54+sky);
          // Vinyl scatters the amber lamp. The polished instrument rings
          // carry a tighter moving reflection of the same light.
          float gloss=max(.0,dot(n,normalize(ray+eye)));
          float spec=sq(sq(sq(sq(gloss))));
          float silver=sq(sq(spec));
          color+=vec3(1.,.566,.29)*pool*(textile+.011)*(.31+dusk*.87);
          color+=vec3(1.,.789,.57)*pool*(.005+spec*.027+silver*polished*.31)*dusk;
          float sunLine=max(.0,dot(n,normalize(outside+eye)));
          color+=vec3(1.,.891,.76)*sq(sq(sq(sq(sunLine))))*direct*(.017+.43*polished)*(1.-dusk);
          color+=glowColor*(sq(panel)+sq(radio)*.61)*(.005+.043*sky+.014*grazing)*(.55+textile);
          float textureGain=(.52*grain.x+.44*grain.y)*(1.-.78*polished);
          color*=footwell*(1.+textureGain);
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`}),r=new k(6388116),i=new k(4740714);return{material:n,update(n,a){let o=Math.sin(n.yaw),s=Math.cos(n.yaw);t.carFrame.value.set(n.x,n.z,s,o);let c=a.lighting.sun;t.outside.value.set(c.x*s+c.z*o,Math.max(.31,c.y),-c.x*o+c.z*s).normalize();let l=a.closeLamps?.[0];if(l){let e=l.x-n.x,r=l.z-n.z;t.poleLight.value.set(e*s+r*o,l.h,-e*o+r*s)}else t.poleLight.value.set(0,120,0);t.cold.value.copy(r).lerp(i,e.ice.dusk.value),t.glowColor.value.set(lo(a.opts.tint)).multiplyScalar([.18,.04,.48,1.18,.86][a.theme])}}}var I=2567478,L=4014665,R=1383202,z=461584,B=0xb6bdc3,dc=[0,0,1];function el(e,t,n,r,i=.127,a=.061,o=!1){if(o){let i=a*.62;e.pipe([t,n,r-.01],[t,n,r+.004],i,z,28),e.ring([t,n,r+.005],dc,i,.005,5396055,26,5);for(let a=-3;a<=3;a++){let o=a*i*.25;e.box(t,n+o,r+.006,Math.sqrt(i*i-o*o)*1.93,.003,.005,L,[-.12,0,0])}e.box(t,n,r+.012,.004,i*1.92,.006,L)}else{e.box(t,n,r-.012,i,a,.036,L,null,.007),e.box(t,n,r+.006,i-.009,a-.009,.008,z);for(let o=-2;o<=2;o++)e.box(t,n+o*a*.154,r+.012,i-.012,.003,.009,5198680,[-.25,0,0]);for(let o of[-.31,-.13,.13,.31])e.box(t+o*i,n,r+.012,.002,a-.014,.006,I);e.box(t-.013,n,r+.018,.02,.006,.012,0xb2b1af,null,.002)}}function tl(e,t,r){let i=r.model===1;e.box(0,.748,-.457,1.458,.127,.389,R,null,.026);for(let t of[-1,1]){e.box(t*.392,.386,-.08,.535,.021,.986,1317155),e.box(t*.398,.4,-.274,.481,.013,.523,988703);for(let n=0;n<21;n++)e.box(t*.398+(n-10)*.021,.408,-.273,.006,.006,.467,2369585)}e.box(0,.512,-.56,1.39,.307,.118,R);for(let[t,n,r]of[[-.493,.065,.063],[-.35,.069,.068],[-.209,.047,.106]]){e.pipe([t,.69,-.47],[t,.482,-.433],.009,B,8),e.box(t,.472,-.431,n,r,.021,3422270,[-.42,0,0],.008);for(let r=-2;r<=2;r++)e.box(t,.48+r*.01,-.415-r*.005,n-.01,.004,.004,z,[-.42,0,0])}e.box(0,.866,-.491,1.468,.081,.312,I,null,.02);for(let[t,n]of[[.336,.792],[-.666,.124]])e.box(t,.863,-.345,n,.084,.195,I,null,.016),e.box(t,.847,-.262,n,.017,.051,L,null,.006);e.box(-.328,.895,-.443,.535,.202,.267,R,null,.027),e.box(-.328,.977,-.384,.52,.04,.213,I,[.037,0,0],.016),e.box(-.329,.756,-.307,.554,.134,.187,1053723,null,.024),e.box(-.329,.729,-.242,.193,.129,.122,I,null,.021),e.pipe([-.329,.791,-.281],[-.329,.865,-.136],.045,R,22);for(let t of[-1,1]){e.pipe([-.33,.832,-.167],[-.33+t*.166,.841,-.174],.008,2698546),e.pipe([-.33+t*.14,.841,-.174],[-.33+t*.185,.844,-.164],.012,R,12,.014),e.pipe([-.33+t*.161,.843,-.17],[-.33+t*.164,.843,-.169],.0127,0xc2c6c9,12);for(let n=-6;n<=6;n++){let r=t*.357+n*.031;e.box(r,.908,-.561,.023,.003,.059,z,[-.07,-.08*t,0]),e.box(r,.909,-.56,.022,.002,.003,L)}e.box(t*.564,.73,-.255,.017,.038,.024,z),e.pipe([t*.564,.737,-.241],[t*.564,.737,-.236],.004,B,6)}e.pipe([-.589,.996,-.304],[-.069,.996,-.304],.002,L,5),e.box(.416,.777,-.249,.382,.128,.053,z,null,.014),e.box(.416,.777,-.221,.368,.116,.015,I,null,.006),e.box(.416,.749,-.212,.349,.007,.008,4870228),e.box(.416,.804,-.209,.055,.02,.01,R),e.pipe([.416,.804,-.205],[.416,.804,-.198],.009,B,12),e.box(.416,.804,-.197,.002,.009,.002,z),e.box(.42,.622,-.231,.429,.022,.125,I,[-.21,0,0],.007),e.box(.42,.634,-.172,.427,.026,.014,L),i&&(t.box(.406,.788,-.207,.365,.111,.006,7881512),e.pipe([.204,.717,-.199],[.607,.717,-.199],.003,B,5),e.pipe([.204,.847,-.199],[.607,.847,-.199],.003,B,5)),el(e,-.65,.837,-.249,.103,.068,i),el(e,.656,.837,-.249,.103,.068,i);for(let t of[-.002,.119])el(e,t,.898,-.251,.113,.064,i);e.pipe([.24,.886,-.261],[.24,.886,-.234],.034,z,30),e.ring([.24,.886,-.233],dc,.033,.002,9147030,32);for(let t=0;t<12;t++){let r=t*n/12;e.box(.24+.027*Math.sin(r),.886+.027*Math.cos(r),-.232,.002,.004,.001,B,[0,0,-r])}}function nl(e,t,n,r){let i=n*.719,a=r?6435871:3817803;e.box(i,.63,-.14,.065,.477,.963,I,null,.02),e.box(i,.854,-.121,.089,.049,.932,1383201,null,.015),e.box(i,.889,-.092,.069,.026,.821,3160129,null,.011),e.box(i,.881,-.115,.048,.009,.869,z),e.box(i-n*.041,.704,-.134,.015,.181,.883,R,null,.006),t.box(n*.667,.816,-.14,.009,.036,.871,a);for(let t of[.785,.847])e.pipe([n*.66,t,-.573],[n*.66,t,.297],.0031,0x9ba2ac,6);for(let t=0;t<21;t++)e.box(n*.676,.692,-.54+t*.041,.005,.114,.003,L),e.box(n*.679,.53,-.54+t*.041,.004,.075,.003,L);e.box(n*.656,.652,-.032,.066,.049,.324,L,null,.015);for(let t of[-.15,.092])e.pipe([n*.666,.668,t],[n*.607,.73,t+.026],.018,3027769,9),e.pipe([n*.607,.728,t+.026],[n*.604,.728,t+.026],.007,9804710,6);e.box(n*.61,.734,-.006,.037,.032,.268,I,null,.014),e.box(n*.662,.742,-.285,.02,.069,.139,z,null,.009),e.pipe([n*.651,.728,-.336],[n*.628,.754,-.245],.008,B,9),e.pipe([n*.655,.722,-.333],[n*.646,.727,-.334],.016,7830916,10),e.pipe([n*.684,.663,-.347],[n*.65,.663,-.347],.028,4343628,16),e.pipe([n*.651,.663,-.347],[n*.638,.597,-.289],.009,r?B:L,8),e.pipe([n*.638,.597,-.289],[n*.603,.597,-.289],.016,3159356,14),e.pipe([n*.712,.876,.164],[n*.712,.927,.164],.006,B,7),e.pipe([n*.712,.909,.164],[n*.712,.929,.164],.01,z,9);let o=(e,t,r=0)=>[n*(.735-(e-.89)*.213+r),e,t];e.quad(o(.856,-.716),o(.856,-.541),o(1.33,-.181),o(1.33,-.319),R),e.pipe(o(.896,-.545),o(1.307,-.201),.015,z,8),e.pipe(o(.897,-.556),o(.897,.315),.014,z,8),e.box(n*.711,.65,.776,.062,.515,.96,R,null,.022),e.box(n*.682,.858,.753,.046,.089,.912,I,null,.008),t.box(n*.651,.818,.748,.014,.031,.899,a),e.pipe([n*.648,.787,.307],[n*.648,.787,1.192],.002,B,6),e.box(n*.638,.698,.716,.054,.06,.352,L,null,.014),e.box(n*.663,.715,.477,.026,.065,.139,z,null,.012),e.pipe([n*.652,.704,.442],[n*.631,.725,.514],.007,B,8),e.box(n*.648,1.281,.735,.06,.066,.936,I,null,.012),e.pipe([n*.554,.432,.307],[n*.554,1.276,.307],.032,R,14),e.pipe([n*.553,1.009,.307],[n*.553,1.024,.307],.033,z,14),e.pipe([n*.554,1.271,.313],[n*.212,1.095,.534],.036,I,12),e.pipe([n*.703,.879,-.688],[n*.605,1.321,-.279],.031,1514532,12,.023),e.pipe([n*.711,.884,-.659],[n*.612,1.329,-.252],.013,L,9),e.pipe([n*.625,1.296,-.309],[n*.626,1.298,.374],.042,I,10),e.box(n*.684,1.076,.332,.056,.443,.124,R,[0,0,.21*n],.015),e.box(n*.602,1.265,.066,.042,.099,.301,1712165,null,.011),e.pipe([n*.584,1.234,-.016],[n*.584,1.234,.138],.013,L,10);for(let t of[-.016,.138])e.pipe([n*.584,1.234,t],[n*.625,1.271,t],.012,R,9)}function rl(e){let t=2370357,n=1185825,r=0xc5361c,i=.345;e.box(i,.838,.214,.435,.511,.132,n,[.2,0,0],.045),e.box(i,.86,.153,.315,.419,.1,t,[.2,0,0],.032),e.box(i,1.143,.257,.239,.196,.144,n,[.2,0,0],.043),e.box(i,1.143,.192,.17,.143,.026,t,[.2,0,0],.011);for(let t=0;t<9;t++)e.box(i,.692+t*.032,.065+t*.0065,.239,.006,.009,I,[.2,0,0],.002);for(let t of[-1,1]){let a=i+t*.173;e.box(a,.844,.106,.09,.384,.158,n,[.2,.18*t,0],.037),e.box(a,.648,.042,.098,.107,.367,n,[0,0,0],.036),e.pipe([a,.694,-.119],[a,.697,.171],.003,L,6),e.pipe([a,.696,-.002],[a,1.013,.066],.003,L,6),e.box(i+t*.091,1.02,.125,.095,.042,.022,z,[.21,0,0],.011);let o=(e,n,r)=>[i+t*e,n,r];e.quad(o(.064,1.026,.112),o(.11,1.026,.112),o(.135,.71,.042),o(.083,.71,.042),r),e.quad(o(.083,.71,.042),o(.135,.71,.042),o(.095,.641,-.052),o(.047,.641,-.052),r),e.box(i+t*.1,.878,.079,.05,.044,.009,z,[.2,0,t*.083],.003),e.box(i+t*.1,.878,.072,.044,.022,.006,L,[.2,0,t*.083]),e.box(i+t*.1,.878,.068,.032,.009,.003,B,[.2,0,t*.083])}e.box(i,.644,-.05,.106,.034,.055,z,null,.012),e.pipe([i,.635,-.046],[i,.666,-.053],.029,0xd84224,16)}function il(e,t,n,r){let i=-.077,a=-.171;t.box(i,1.258,-.18300000000000002,.213,.068,.023,z,null,.01),t.pipe([i,1.282,-.188],[i,1.348,-.142],.008,z,9),t.box(i,1.316,-.144,.059,.038,.04,I,null,.007),t.box(-.105,1.221,-.17600000000000002,.019,.008,.012,2173235);let o=new N(new O({uniforms:{behind:{value:n.rear},drops:{value:n.beads},dusk:n.ice.dusk},side:2,vertexShader:`
      varying vec2 st;
      varying float wing;
      void main(){
        st=uv;
        wing=abs(position.x)>.5?sign(position.x):0.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      uniform sampler2D behind,drops;
      uniform float dusk;
      varying vec2 st;
      varying float wing;
      void main(){
        float outer=abs(wing);
        float mid=.5-.249*wing;
        vec2 q=vec2((st.x-mid)*mix(2.05,4.17,outer),(st.y-.5)*mix(2.13,2.27,outer));
        float edge=max(abs(q.x),abs(q.y));
        vec2 uv=st-q*(1.-dot(q,q))*.014*outer;
        float sparkle=0.;
        if(outer>.5){
          vec4 bead=texture2D(drops,st*vec2(.31,.22)+vec2(.25+.3*wing,.39));
          uv-=(bead.rg-.5)*vec2(.022,.039)*bead.a;
          sparkle=bead.a*(bead.g-.4);
        }
        vec3 color=texture2D(behind,clamp(uv,.003,.997)).rgb;
        float silver=1.-.27*smoothstep(.71,1.04,edge);
        color*=silver*mix(vec3(.86,.929,.96),vec3(.74,.885,.97),outer);
        color+=vec3(.023,.029,.035)*max(0.,q.y)*(1.-.83*dusk)+sparkle*.37;
        gl_FragColor=vec4(max(color,vec3(0.)),1.);
        #include <colorspace_fragment>
      }`}));o.quad([-.176,1.231,a],[.022000000000000006,1.231,a],[.022000000000000006,1.285,a],[-.176,1.285,a],0xffffff,[[.988,.03],[.012,.03],[.012,.97],[.988,.97]]);for(let e of[-1,1]){let t=ne(r,e),n=(n,r)=>[t.x-e*.008+n*Math.cos(t.angle),t.y+.001+r,t.z+.041+r*.034-n*Math.sin(t.angle)],i=e<0?.988:.49,a=e<0?.51:.012;o.quad(n(-.059,-.032),n(.059,-.032),n(.059,.032),n(-.059,.032),0xffffff,[[i,.06],[a,.06],[a,.94],[i,.94]])}o.finish(e)}function al(e,t,n){let r=new j;e.add(r),r.position.set(.001,1.224,-.176),r.scale.setScalar(.76);let i=new N(t);i.pipe([0,0,0],[0,-.05,0],.001,3154978,5),i.ring([0,-.054,0],dc,.005,.001,9803675,12,4),i.box(0,-.084,0,.036,.054,.005,z,null,.004),i.finish(r);let a=new N(P({map:M(128,192,e=>{e.fillStyle=`#182738`,e.fillRect(0,0,128,192),e.strokeStyle=`#ae5623`,e.lineWidth=7,e.strokeRect(0,0,128,192),e.fillStyle=`#ff6d2b`;for(let t=0;t<3;t++)e.fillRect(21+30*t,14,25,16);e.fillStyle=`#fff7d4`,e.textAlign=`center`,e.font=`italic bold 70px Arial`,e.fillText(String(n.number).padStart(2,`0`),64,109,108),e.font=`bold 19px Arial`,e.fillText(`УРАЛ`,64,145)}),color:9342347}));a.quad([-.017,-.109,.003],[.017,-.109,.003],[.017,-.059,.003],[-.017,-.059,.003]),a.finish(r);let s=0,c=0,l=0,u=0;return(e,t,n,i)=>{n&&(s=c=l=u=0);let a=Math.max(1,Math.ceil(t*120)),d=t/a;for(let t=0;t<a;t++)c+=d*(58*(o(-e.roll*9,-.59,.59)-s)-4.3*c),u+=d*(58*(o(-e.pitch*11,-.5,.5)-l)-4.5*u),s+=d*c,l+=d*u;r.rotation.set(i?l:0,s*.4,i?s:0)}}function ol(e,t,n){let r=new j;e.add(r);let i=uc(t),a=i.material(),o=new N(a),s=new N(i.material(+(n.model===1)));tl(o,s,n),rl(o);for(let e of[-1,1])nl(o,s,e,n.model===1);il(r,o,t,n.model===1),o.box(0,1.337,.277,1.306,.065,1.105,2106412),o.box(0,1.314,-.273,1.256,.057,.058,I,[-.1,0,0],.014),o.pipe([-.617,1.283,-.289],[.617,1.283,-.289],.009,z,8);for(let e of[-1,1])o.box(e*.352,1.309,-.083,.419,.026,.155,I,[.16,0,0],.011),o.box(e*.352,1.293,-.117,.217,.006,.072,z),o.box(e*.333,.55,.185,.415,.144,.48,z,null,.039),o.box(e*.35,.593,.112,.293,.084,.413,R,null,.031);o.box(0,.536,.118,.256,.155,.668,1382688,null,.02),o.box(0,.621,.016,.189,.038,.179,2436402,null,.012);let c=new N(a);c.pipe([0,0,0],[0,.132,.032],.009,B,10);for(let e=0;e<5;e++){let t=e*.012;c.pipe([0,t,t*.21],[0,t+.016,(t+.016)*.21],.067-.009*e,I,15,.053-.01*e)}c.pipe([0,.118,.028],[0,.148,.039],.026,z,16,.032),c.pipe([0,.148,.039],[0,.164,.042],.032,4344142,16,.023),c.pipe([0,.164,.042],[0,.165,.043],.018,1251100,16);let l=c.finish(r);l.position.set(-.005,.644,-.016);let u=M(128,128,e=>{e.fillStyle=`#20242b`,e.fillRect(0,0,128,128),e.fillStyle=e.strokeStyle=`#fff5d3`,e.lineWidth=5,e.textAlign=`center`,e.font=`bold 28px Arial`;for(let t=0;t<3;t++){let n=30+34*t;e.fillText(1+2*t,n,40),e.fillText(t===2?`R`:2+2*t,n,109),e.fillRect(n-2,46,5,38)}e.fillRect(30,62,68,5)}),d=new ct(new si(.0161,32),new de({map:u,color:9671050}));d.rotation.x=-Math.PI/2,d.position.set(0,.1657,.043),l.add(d);let f=new N(a);f.pipe([0,0,0],[0,.13,-.081],.011,B,10),f.pipe([0,.088,-.055],[0,.205,-.128],.017,I,14),f.pipe([0,.189,-.119],[0,.201,-.127],.018,0xc03922,14),f.pipe([0,.205,-.128],[0,.214,-.134],.009,B,14);let p=f.finish(r);p.position.set(-.11,.562,.132),o.finish(r),s.finish(r);let m=cs(r,i.material,n,t),h=lc(r,a,n,l,p),g=al(r,a,n);r.traverse(e=>{e.isGroup&&(e.renderOrder=-2),e.isMesh&&!e.material.isMeshBasicMaterial&&!e.material.transparent&&e.layers.enable(3)});let _=!1,v=0,b=0;return{group:r,update(e,t,n,a){r.visible=t;let o=!_||n?.first;if(_=t,!t)return;i.update(e,n),m(e,n,a,o),g(e,a,o,n.opts.motion!==!1);let s=e.gear,c=s<0?-.22:s<3?.15:s<5?0:-.15,u=s%2==0||s<0?.22:-.22;v=o?c:y(v,c,15,a),b=o?u:y(b,u,14,a),l.rotation.set(b,0,v),p.rotation.x=e.hand*.53,h(e,n,a,o)}}}function sl(e,t){let n={value:.12};t.poles??(t.poles={value:[new A(0,120,0),new A(0,120,0)]});for(let r of[`paint`,`glass`,`metal`]){let i=e[r].mat,a=i.onBeforeCompile,o=i.customProgramCacheKey(),s=r===`paint`&&!!e.printOnSteel;i.customProgramCacheKey=()=>o+`-winter-`+r+(s?`-print`:``),i.onBeforeCompile=function(i,o){a.call(this,i,o),s&&(i.uniforms.livery=e.printOnSteel,i.vertexShader=`varying vec2 wrapUV;
`+i.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
wrapUV=uv;`),i.fragmentShader=`varying vec2 wrapUV; uniform sampler2D livery;
`+i.fragmentShader.replace(`#include <color_fragment>`,`
          #include <color_fragment>
          if(wrapUV.x>1.99){
            vec4 printColor=texture2D(livery,wrapUV-vec2(2.,0.));
            diffuseColor.rgb=mix(diffuseColor.rgb,printColor.rgb*vColor.rgb,printColor.a);
          }`)),Object.assign(i.uniforms,{salt:n,iceGrain:{value:t.disp},poles:t.poles,winterSun:t.ice.sun,winterTint:t.ice.sunTint}),i.vertexShader=`varying vec3 localPanel;
`+i.vertexShader.replace(`#include <project_vertex>`,`
       #include <project_vertex>
       localPanel=position;
     `),i.fragmentShader=`
       uniform float salt;
       uniform vec3 poles[2];
       uniform vec3 winterSun,winterTint;
       uniform sampler2D iceGrain;
       varying vec3 localPanel;
     `+i.fragmentShader.replace(`#include <opaque_fragment>`,`
       vec3 p=localPanel;
       vec3 wn=inverseTransformDirection(normal,viewMatrix);
       vec3 ray=normalize(cameraPosition-lampPoint);
       vec2 grainUV=p.xz+vec2(.47,-.615)*p.y;
       float grit=texture2D(iceGrain,grainUV*2.8).r;
       float dust=texture2D(iceGrain,grainUV*.67).r;
       float snow=0.;
       ${r===`glass`?`
          float y=(p.y-.866)*2.09;
          float edge=min(y,1.-y);
          float rear=step(1.022,p.z)*step(.43,abs(wn.z));
          float strip=.751-.113*y-abs(p.x);
          if(rear>.5&&strip>-.01)edge=min(edge,strip*1.37);
          float thaw=1.-smoothstep(.03,.155,edge+.145*(grit-.48)+.18*(dust-.43));
          // The heated rear screen clears in bands around the copper traces.
          // Filter the wires as soon as a gap approaches one screen pixel.
          float rows=y*11.;
          float pixel=max(.03,fwidth(rows));
          float wire=abs(fract(rows)-.5);
          float mask=rear*smoothstep(.042,.09,edge)*(1.-smoothstep(.44,.95,pixel));
          float heat=(1.-smoothstep(.05,.5,wire))*mask;
          float line=(1.-smoothstep(.012,.022+pixel*.59,wire))*mask;
          snow=thaw*( .217+.32*salt)+.048*smoothstep(.55,.77,grit);
          snow+=rear*(.017+salt*.084)*(.67+dust)*(1.-heat);
          outgoingLight=mix(outgoingLight,vec3(.24,.115,.067),line*.43);
          outgoingLight+=vec3(.035,.059,.08)*smoothstep(.28,.88,dust)*(1.-heat)*rear;
          outgoingLight+=vec3(.005,.009,.016)*max(y,0.);
       `:`
          float arch=min(abs(p.z+1.128),abs(p.z-1.296));
          float kick=(1.-smoothstep(.25,.756,arch))*smoothstep(.724,.823,abs(p.x));
          float rim=smoothstep(.49,.69,abs(p.x))*(1.-smoothstep(.68,.74,abs(p.x)));
          float gutter=smoothstep(1.26,1.33,p.y)*rim;
          float top=smoothstep(.762,.868,p.y)*max(.0,wn.y);
          float grime=1.-smoothstep(.145,.54+.24*kick,p.y);
          float patches=smoothstep(.508,.733,grit*.68+dust*.32);
          float frosting=patches*(.094*top+.71*gutter+.77*grime);
          float lip=1.-smoothstep(.01,.088,abs(length(vec2(arch,p.y-.3))-.365));
          float wheelSnow=lip*kick*(.064+.74*patches);
          // Frozen spray streaks rearwards from the front wheel arches.
          float behind=max(.0,p.z+.846);
          float fan=smoothstep(.0,.32,behind)*(1.-smoothstep(.8,1.9,behind));
          float wake=fan*smoothstep(.736,.812,abs(p.x))*(1.-smoothstep(.23,.48+.117*behind,p.y));
          float spray=texture2D(iceGrain,vec2(p.z*1.7,(p.y-.159*p.z)*8.)).r;
          snow=(grime*(.029+.151*grit)+frosting+gutter*.119+wheelSnow)*(.36+.88*salt);
          snow+=wake*salt*smoothstep(.44,.74,spray)*.33;
          outgoingLight=mix(outgoingLight,outgoingLight*(.925+grit*.14),.43);
       `}
       vec3 frost=mix(vec3(.72,.79,.89),vec3(.09,.128,.21),dusk);
       vec3 reflected=reflect(-ray,wn);
       float horizon=1.-smoothstep(.0,.122,abs(reflected.y-.066));
       float silhouette=pow(max(.0,dot(reflected,winterSun)),32.);
       float skyline=smoothstep(-.11,.0,reflected.y)*(1.-smoothstep(.076,.19,reflected.y));
       float fresnel=1.-clamp(dot(ray,wn),0.,1.);
       float rimLight=fresnel*fresnel;
       float daylight=1.-dusk*.81;
       ${r===`metal`?`
          // The horizontal band of dark spruce and bright ice moves through
          // every folded edge. Thin silver strips stay dark on the underside.
          float brightLip=smoothstep(.012,.05,abs(reflected.y-.045));
          float sunEdge=pow(max(.0,dot(reflected,winterSun)),225.);
          float whiteIce=exp(-abs(reflected.y+.094)*12.);
          vec3 silver=outgoingLight*(.63+.33*max(0.,wn.y))*(1.-.75*skyline);
          silver+=daylight*(vec3(.13,.157,.195)*(whiteIce+.44*brightLip*rimLight)
             +winterTint*(.28*silhouette+sunEdge));
          outgoingLight=silver*(.32+.68*vColor.rgb);
          snow*=.36;
        `:r===`glass`?`
          float rim=1.-smoothstep(.002,.102,min(y,1.-y));
          outgoingLight*=.565+.29*rimLight;
          outgoingLight+=daylight*vec3(.106,.154,.22)*(.54*rimLight+.19*max(0.,reflected.y));
          outgoingLight*=1.-.31*rim;
          outgoingLight+=daylight*winterTint*silhouette*.17;
          diffuseColor.a=clamp(diffuseColor.a+.24*rimLight+.13*rim,0.,1.);
        `:`
          // Curved lacquer over a deeper base coat. Reflected sky reads as
          // one long, interrupted highlight along the swage above each door.
          float upward=smoothstep(-.075,.115,reflected.y);
          float flank=smoothstep(.59,.777,abs(p.x));
          float archShade=flank*(1.-smoothstep(.015,.086,abs(length(vec2(arch,p.y-.296))-.334)));
          float shoulder=smoothstep(.62,.77,p.y)*(1.-smoothstep(.81,.882,p.y));
          float bodyAO=.23*archShade+.17*(1.-smoothstep(.21,.44,p.y))+.19*flank*shoulder*max(0.,-wn.y);
          vec3 pearl=vec3(.11,.146,.204)*(.26+rimLight)*(.49+.51*upward);
          // Indirect bounce from the ice keeps coloured lacquer saturated in
          // blue hour shadows, with the sky highlights confined to the clearcoat.
          vec3 pigment=diffuseColor.rgb;
          vec3 bounce=pigment*(.146+.158*dusk)*(.81+.19*flank)*(1.-.86*smoothstep(.71,1.,dusk));
          vec3 untinted=outgoingLight;
          vec3 coat=min(untinted,pigment*(.73+.33*upward)+.104+.25*rimLight);
          outgoingLight=mix(untinted,coat,.717)*vec3(.995,.952,.93)+bounce;
          outgoingLight*=(1.-bodyAO)*(.864+.136*upward);
          outgoingLight+=daylight*(pearl*(.14+rimLight*.43)+winterTint*(.24*silhouette+.026*horizon));
          outgoingLight*=1.-skyline*(.12+.31*rimLight);
          snow*=.24+.45*smoothstep(.127,.56,salt);
        `}
       outgoingLight=mix(outgoingLight,frost*(.7+.43*grit),clamp(snow,0.,.69));
       // Pool of light and two highlights from each passing floodlight.
       if(dusk>.05){
        for(int j=0;j<2;j++){
           vec3 lamp=poles[j]-lampPoint;
           float reach=max(.0,1.-length(lamp)/32.);
           vec3 l=normalize(lamp);
           float gloss=clamp(dot(wn,normalize(ray+l)),0.,1.);
           float point=pow(gloss,265.)+.24*pow(gloss,31.);
           float normalLight=max(.0,dot(wn,l));
           float spot=reach*reach*dusk;
           vec3 warm=vec3(1.,.78,.54);
           outgoingLight+=spot*warm*((.014+diffuseColor.rgb*.31)*normalLight+point*(1.-snow)*.79);
        }
       }
       ${r===`glass`?`
          // Keep the sky visible on the pane even as a floodlight crosses it.
          outgoingLight=outgoingLight/(1.+outgoingLight*(5.7-2.91*rimLight));`:r===`paint`?`
          vec3 excess=max(outgoingLight-pigment-.068-.15*rimLight,vec3(0.));
          outgoingLight-=excess*excess/(excess+.09+.17*rimLight);`:``}
       #include <opaque_fragment>
     `)}}return(e,t,r)=>{if(r){n.value=.08;return}let i=.111+o(e.off*.76+e.spin*.43+Math.abs(e.beta)*.46)*o(e.speed/9)*.572;n.value=y(n.value,i,i>n.value?1.12:.067,t)}}function cl(e){e.customProgramCacheKey=()=>`baltym-lenses`,e.onBeforeCompile=e=>{e.vertexShader=`varying vec2 lensUV;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
lensUV=uv;`),e.fragmentShader=`varying vec2 lensUV;
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
    vec2 p=lensUV-.5;
    float hotspot=exp(-17.*dot(p,p));
    vec2 grid=lensUV*vec2(9.,6.);
    vec2 aa=clamp(1.-fwidth(grid),0.,1.);
    vec2 rib=cos(grid*6.283)*aa;
    float edge=smoothstep(.39,.516,max(abs(p.x),abs(p.y)));
    float filaments=.76+.15*rib.x+.09*rib.y-.28*edge+.71*hotspot;
    outgoingLight=outgoingLight*filaments+hotspot*vec3(.17,.048,.009);
    #include <opaque_fragment>
   `)}}function ll(e){e.traverse(e=>{e.layers.isEnabled(0)&&e.layers.enable(1)})}var ul=new ot,dl=new ce,eu=new A;function tu(e,t,n){let r=new Map;for(let i=0;i<t.length;i+=3){let a=t[i],o=Math.floor(e.getX(a)/n),s=Math.floor(e.getZ(a)/n),c=o*65536+s,l=r.get(c);l||(l={box:new ln,faces:[],mask:0},r.set(c,l));for(let n=i;n<i+3;n++)l.faces.push(t[n]),l.box.expandByPoint(eu.fromBufferAttribute(e,t[n]))}let i=Array.from(r.values());for(let e of i)e.box.min.y=Math.min(-.12,e.box.min.y),e.box.max.y+=.13,e.faces=new t.constructor(e.faces);return i}function nu(e,t=25,n=null){if(!e||e.geometry.index.count<2400)return;let r=e.geometry,i=r.index.array,a=tu(r.attributes.position,i,t),o=n?.length?new i.constructor(n):null,s=o?tu(r.attributes.position,o,t):a,c=o?.length??i.length,l=e.layers.isEnabled(2),u=[0,i.length,i.length+c,i.length+2*c],d=[-1,-1,-1,-1],f=new i.constructor(u[3]+(l?i.length:0)),p=new ii(f,1).setUsage(cn);r.setIndex(p),e.onBeforeRender=(t,n,i)=>{let o=i.layers.isEnabled(2)&&l?3:i.userData.opticalView||0,c=o===1||o===2?s:a,m=1<<o;ul.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse).multiply(e.matrixWorld),dl.setFromProjectionMatrix(ul);let h=d[o]<0;for(let e of c)dl.intersectsBox(e.box)!==!!(e.mask&m)&&(e.mask^=m,h=!0);let g=u[o];if(h){let e=g;for(let t of c)t.mask&m&&(f.set(t.faces,e),e+=t.faces.length);d[o]=e-g,e>g&&(p.addUpdateRange(g,e-g),p.needsUpdate=!0)}r.setDrawRange(g,d[o])}}function ru(e,t,n,r,i){let a=Math.sin(n.yaw),s=-Math.cos(n.yaw);e.carLight.value[t].set(n.x-i*a,n.z-i*s,a,s),e.beam.value[t].set(+(r.lights===1),r.lights===2?1.38:1,o(Math.max(n.brake,n.hand)),+(n.gear<0)),e.lightsOn.value=t+1}function iu(e){let t=e.lightsOn.value;for(let n=0;n<t;n++){let r=e.carLight.value[n],i=e.blocker.value[n];i.set(0,40,0,0);for(let a=0;a<t;a++){if(n===a)continue;let t=e.carLight.value[a],o=t.x-r.x,s=t.y-r.y,c=o*r.z+s*r.w-1.73-.28*(r.z*t.z+r.w*t.w),l=s*r.z-o*r.w;if(c<=.34||c>=i.y||c>20)continue;let u=Math.abs(r.z*t.z+r.w*t.w),d=Math.abs(r.z*t.w-r.w*t.z),f=.83*u+2.06*d;Math.abs(l)>f+1.36+.27*c||i.set(l,c,f,.83*d+2.06*u)}}}var au=`
uniform vec4 carLight[4], beam[4],blocker[4];
uniform int lightsOn;
uniform float dusk;
vec3 lightSpill(vec3 p, vec3 n, float ground) {
  vec3 power=vec3(0.);
  for(int i=0;i<4;i++){
    if(i>=lightsOn)break;
    vec4 lamp=carLight[i];
    vec2 d=p.xz-lamp.xy;
    if(dot(d,d)>1156.)continue;
    vec4 bulb=beam[i];
    float s=dot(d,lamp.zw);
    float across=dot(d,vec2(-lamp.w,lamp.z));
    float x=abs(across);
    float z=s-1.73;
    if(z>0.){
      float reach=19.+15.*dusk+9.*(bulb.y-1.);
      float spread=.273+z*.158;
      float delta=abs(x-.552-.026*z);
      float lobe=1./(1.+1.62*delta*delta/(spread*spread));
      float fill=1.-smoothstep(.38,1.27+.38*z,x);
      float cutoff=1.-smoothstep(.61+.012*z,1.06+.028*z,p.y);
      float core=(.74*lobe+.26*fill)*smoothstep(.0,1.24,z);
      float flood=core*(1.-smoothstep(3.2,reach,z))/(1.+(.011-.0076*dusk)*z*z);
      float near=.18*fill*smoothstep(0.,.48,z)*(1.-smoothstep(.2,4.,z));
      vec4 car=blocker[i];
      if(z>car.y){
        float ratio=car.y/z;
        float blur=.14+.64*(1.-ratio);
        float projected=abs(across*ratio-car.x);
        float occ=1.-smoothstep(car.z-blur,car.z+blur,projected);
        cutoff*=1.-.91*occ*smoothstep(0.,.38+car.w*.6,z-car.y);
      }
      float facing=mix(.24+.89*max(0.,-dot(n.xz,lamp.zw)),1.,ground);
      vec3 tint=mix(vec3(1.,.792,.558),vec3(.515,.82,1.),bulb.x);
      power+=tint*bulb.y*(.21+.54*dusk)*cutoff*facing*(flood+near);
    } else if(s< -1.78 && s> -9. && x<4.){
      float back=-s-2.32;
      float stripe=abs(x-.605);
      float width=.41+max(0.,back)*.25;
      float tail=1.-smoothstep(.02,width*1.6,stripe);
      tail*=smoothstep(-.25,.25,back)*(1.-smoothstep(.0,1.81+1.55*bulb.z,back));
      float glow=.15*tail+(.32+.39*bulb.z)*tail*tail;
      vec3 tint=vec3(1.,.032,.008)*(.047+.118*dusk+bulb.z*.48)+vec3(.74,.73,.57)*bulb.w;
      power+=tint*glow*(1.-smoothstep(.28,1.36,p.y));
    }
  }
  return power;
}`;function ou(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();return e.customProgramCacheKey=()=>r+`-lamps`,e.onBeforeCompile=function(e,r){n.call(this,e,r);for(let n of[`carLight`,`beam`,`blocker`,`lightsOn`,`dusk`])e.uniforms[n]=t[n];e.vertexShader=`varying vec3 lampPoint;
`+e.vertexShader.replace(`#include <project_vertex>`,`
        #include <project_vertex>
        vec4 samplePoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          samplePoint=instanceMatrix*samplePoint;
        #endif
        lampPoint=(modelMatrix*samplePoint).xyz;`),e.fragmentShader=`varying vec3 lampPoint;
`+au+`
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
      vec3 wlNormal=inverseTransformDirection(normal,viewMatrix);
      outgoingLight+=(diffuseColor.rgb*.78+.035)*lightSpill(lampPoint,wlNormal,0.);
      #include <opaque_fragment>`)},e}function su(e,n,r){let i=new dn,{lamp:a,tailLamp:o}=t(n.model),s=[],c=[],l=[];for(let e=0;e<3;e++){let[t,n,r]=e===2?o:a;for(let i of[-1,1]){let a=s.length/3;for(let[a,o]of[[-1,0],[1,0],[1,1],[-1,1]])s.push(t*i,n,r+(e===2?.039:-.053)),c.push(a,o,e);l.push(a,a+1,a+2,a,a+2,a+3)}}i.setAttribute(`position`,new un(s,3)),i.setAttribute(`corner`,new un(c,3)),i.setIndex(l);let u=new O({uniforms:{dusk:r.dusk,color:{value:new k([0xffe9c7,0xb8e6ff,0xffd38f][n.lights])},power:{value:n.lights===2?1.24:1},brake:{value:0},cones:{value:1}},transparent:!0,depthWrite:!1,blending:2,side:2,forceSinglePass:!0,vertexShader:`
      attribute vec3 corner;
      varying vec4 state;
      varying float glowKind;
      uniform float cones;
      void main(){
        glowKind=corner.z;
        vec3 root=(modelMatrix*vec4(position,1.)).xyz;
        vec3 ray=normalize(mat3(modelMatrix)*vec3(position.x*.056,-.061,-1.));
        vec3 view=normalize(cameraPosition-root);
        vec4 mv;
        if(glowKind<.5) {
          float t=corner.y;
          vec3 across=cross(ray,view);
          float facing=length(across);
          vec3 p=root+ray*(t*13.)+across/max(.001,facing)*corner.x*(.138+t*1.76);
          state=vec4(corner.x,t,p.y,facing*cones);
          mv=viewMatrix*vec4(p,1.);
        }else{
          bool back=glowKind>1.5;
          vec2 xy=vec2(corner.x,corner.y*2.-1.);
          float face=dot(view,ray)*(back?-1.:1.);
          float direct=smoothstep(.015,.76,face);
          state=vec4(xy,direct,face);
          mv=viewMatrix*vec4(root,1.);
          mv.xy+=xy*(back ? vec2(.499,.315) : vec2(.893,.496));
          mv.z+=.023;
        }
        gl_Position=projectionMatrix*mv;
        if(state.w<=.001)gl_Position=vec4(-2.,0.,0.,1.);
      }`,fragmentShader:`
      varying vec4 state;
      varying float glowKind;
      uniform float dusk,brake,power;
      uniform vec3 color;
      void main(){
        float a;
        vec3 hue=color;
        if(glowKind<.5){
          float core=max(0.,1.-abs(state.x));
          float fall=1.-state.y;
          float feather=core*core*fall*fall*fall;
          a=feather*smoothstep(.0,.22,state.z)*smoothstep(.05,.48,state.w);
          a*=(.092+.29*dusk)*power;
        }else{
          bool back=glowKind>1.5;
          vec2 d=state.xy*vec2(1.56,1.);
          float r2=dot(d,d);
          float haze=(.57/(1.+19.*r2)+.43/(1.+160.*r2))*(1.-smoothstep(.3,1.,r2));
          float streak=(1.-smoothstep(.09,.992,abs(state.x)))/(1.+1490.*d.y*d.y);
          a=state.z*(haze+.195*streak);
          if(back){
            hue=vec3(1.,.031,.008);
            a*=.148+.18*dusk+.713*brake;
          }else a*=power*(.128+.574*dusk);
        }
        gl_FragColor=vec4(hue,a);
        #include <colorspace_fragment>
      }`}),d=new ct(i,u);return d.frustumCulled=!1,d.renderOrder=5,e.add(d),d}var V=`#fff9e8`,H=`#101a28`,cu=`#ff381a`,lu=(e,t,...n)=>{e.beginPath(),e.moveTo(...n[0]);for(let t=1;t<n.length;t++)e.lineTo(...n[t]);e.closePath(),e.fillStyle=t,e.fill()},U=(e,t,n,r,i,a=V,o=1200,s=!1)=>{e.save(),e.fillStyle=a,e.textAlign=`center`,e.textBaseline=`middle`,e.font=i+`px "Russo One", Arial, sans-serif`,e.translate(n,r),s&&e.transform(1,0,-.17,1,0,0),e.fillText(t,0,0,o),e.restore()};function uu(e,t,n,r,i){e.save(),e.translate(t,n),e.scale(r,r);for(let t=0;t<3;t++){let n=34*t;lu(e,i,[n,40],[n+26,0],[n+51,0],[n+25,40])}e.restore()}function du(e,t=!1){let n=t===`far`?.25:t?.5:1;return M(2048*n,1024*n,t=>{t.scale(n,n);let r=String(e.number).padStart(2,`0`),i=e.paint===1||e.paint===4,a=i?cu:V,o=e.paint===7||e.paint===5;for(let n=0;n<2;n++){t.save(),t.translate(0,384*n),t.beginPath(),t.rect(0,0,2048,384),t.clip(),n&&(t.translate(2048,0),t.scale(-1,1));let s=(e,r,i,a,o,s,c=!0)=>{t.save(),t.translate(r,i),n&&t.scale(-1,1),U(t,e,0,0,a,o,s,c),t.restore()};if(e.vinyl===0)lu(t,H,[-30,303],[950,296],[1390,-5],[2050,-5],[2050,103],[1810,106],[1410,362],[-30,350]),lu(t,a,[-20,265],[916,258],[1295,-20],[1467,-20],[1008,310],[-20,320]),lu(t,a,[1050,309],[1488,-3],[1545,-3],[1097,309]),lu(t,i?V:`#ff9b26`,[1124,310],[1575,-8],[1631,-8],[1176,310]),lu(t,a,[1198,310],[1434,147],[1388,239],[1306,310]),s(`URAL`,1588,64,67,V,228),s(`ICE SERIES`,1616,113,21,V,132),s(`БАЛТЫМ`,1044,314,28,V,266),s(`DRIFT`,1240,314,28,`#ffb52d`,160),uu(t,148,82,.61,a),s(`RACING`,183,125,19,a,82);else if(e.vinyl===1){lu(t,H,[0,157],[2048,123],[2048,225],[0,258]);for(let e of[0,111])lu(t,a,[0,143+e],[2048,109+e],[2048,119+e],[0,153+e]);s(`ЖИГУЛИ`,1186,183,59,V,333)}else if(e.vinyl===3){let e=v(2026);for(let n=0;n<68;n++){let r=1880*e(),i=430*e();lu(t,[`#020e2b`,`#6812dd`,`#00dedb`,`#d4ee51`,V,`#1b1741`][n%6],[r,i],[r+20+250*e(),i-25],[r+390,i-370*e()])}s(`СЕВЕР`,1180,191,76,V,260)}e.vinyl!==2&&(t.fillStyle=H,t.beginPath(),t.roundRect?t.roundRect(655,79,246,208,10):t.rect(655,79,246,208),t.fill(),t.fillStyle=V,t.fillRect(661,111,234,170),s(`ICE DRIFT`,777,97,24,V,192),s(r,775,211,174,H,211),s(`SPORT`,555,119,36,o?V:a,115),s(`BALTYM`,570,157,23,o?V:a,106),t.fillStyle=a,t.fillRect(519,139,104,3),s(`LADA`,394,60,32,a,120),s(`URAL    •    66`,646,314,22,V,172));let c=v(300+n);for(let e=0;e<3500;e++){let e=c()*2048,n=384-255*c()**4;t.fillStyle=`rgba(217,227,235,`+(.12+c()*.33)+`)`,t.fillRect(e,n,.6+c()*3,1+c()*4)}t.restore()}t.fillStyle=`#12151b`,t.fillRect(0,768,560,122),t.fillStyle=`#f6f6ee`,t.fillRect(5,773,550,112),t.fillStyle=H,t.fillRect(420,773,5,112),U(t,`Т`,49,839,74,H),U(t,`0`+r,177,835,108,H,194),U(t,`ВТ`,345,839,74,H,125),U(t,`196`,485,814,64,H,108),U(t,`RUS`,461,863,23,H,55);for(let[e,n]of[`white`,`#214f9b`,`#d12d2d`].entries())t.fillStyle=n,t.fillRect(497,850+e*8,42,8);t.fillStyle=H,t.fillRect(575,768,1465,124),uu(t,754,790,1.87,cu),U(t,`БАЛТЫМ`,1254,841,103,V,536,!0),U(t,`ДРИФТ`,1700,841,103,`#ff5730`,400,!0),t.fillStyle=H,t.fillRect(575,904,1465,119),U(t,`URAL`,1001,972,102,V,338,!0),U(t,`ICE`,1334,972,102,`#ff5b34`,235,!0),U(t,`SERIES`,1720,972,102,V,493,!0),U(t,r,147,982,117,`#fff2a8`,203,!0),t.fillStyle=`#14181f`,t.fillRect(262,901,208,48),U(t,[`ЖИГУЛИ  2105`,`LADA  1600`,`ЛАДА  2104`][e.model],365,927,32,`#d6d6ce`,194),t.fillStyle=e.model===1?`#90221f`:`#192232`,t.fillRect(477,901,88,122),t.strokeStyle=`#ece8dc`,t.lineWidth=5,t.beginPath(),t.moveTo(513,922),t.lineTo(513,978),t.lineTo(493,989),t.lineTo(547,989),t.lineTo(554,973),t.stroke(),lu(t,`#fbf8ed`,[519,919],[548,955],[519,967])})}function ed(e,t,n,r){return[[e/2048,1-(t+r)/1024],[(e+n)/2048,1-(t+r)/1024],[(e+n)/2048,1-t/1024],[e/2048,1-t/1024]]}function td(e,t,n){let r=(t+1.715)/4.01;return e>0&&(r=1-r),[Math.min(.999,Math.max(.001,r)),1-((e>0?384:0)+Math.max(2,Math.min(382,384*(.895-n)/.755)))/1024]}function W(e,t,{tint:n=null,uv:r=null}={}){let i=e.p.length/3,a=t.length,o=t[0].length,s=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]];for(let c=0;c<a;c++)for(let l=0;l<o;l++){let u=t[c][l],d=s(t[c][Math.min(l+1,o-1)],t[c][Math.max(0,l-1)]),f=s(t[Math.min(c+1,a-1)][l],t[Math.max(0,c-1)][l]),p=d[1]*f[2]-d[2]*f[1],m=d[2]*f[0]-d[0]*f[2],h=d[0]*f[1]-d[1]*f[0],g=Math.hypot(p,m,h)||1,_=n?n(u,l,c):1;if(e.p.push(...u),e.n.push(p/g,m/g,h/g),e.col.push(_,_,_),e.uv.push(...r?r(u,l,c):[l/(o-1),c/(a-1)]),l&&c){let t=i+c*o+l,n=t-1,r=n-o,a=r+1;e.idx.push(r,a,n,a,t,n)}}}var G=0xffffff,K=856601,q=1777702,nd=3159611,J=0xc3cbd0,Y=8621461,rd=0xe6791b,id=0xa91314;function ad(e,t,n,r=G,i=6){for(let a=1;a<t.length;a++)e.pipe(t[a-1],t[a],n,r,i,n,!0)}function od(e,t,n,r=3){let i=[];for(let a=0;a<4;a++){let o=(a===0||a===3?1:-1)*(e*.5-n),s=(a<2?1:-1)*(t*.5-n);for(let e=0;e<=r;e++){let t=(a+e/r)*Math.PI*.5;i.push([o+Math.cos(t)*n,s+Math.sin(t)*n])}}return i}function X(e,t,n,r,i,a=G,o=0,s=3){let c=od(n,r,i,s),l=c.map(([e,t])=>[.5+e/n,.5+t/r]);e.face(c.map(([e,n])=>t(e,n,o)),a,l)}function Z(e,t,n,r,i,a,o,s,c=3,l=0){let u=e=>od(n-2*e,r-2*e,Math.max(4e-4,i-e),c).map(([n,r])=>t(n,r,l+o*e/a)),d=u(0),f=u(a);for(let t=0;t<d.length;t++){let n=(t+1)%d.length;e.quad(d[t],d[n],f[n],f[t],s)}}function sd(e,t,n,r,i){let a=ou(e.mat.clone(),i);a.color.set(0xffffff);let o=e.mat.color,s=new N(a);for(let[i,a]of[t,e,n,r].entries()){let t=s.p.length/3;s.p.push(...a.p),s.n.push(...a.n);for(let e of a.idx)s.idx.push(t+e);for(let t=0;t<a.col.length;t+=3){let n=a.col;a===e?s.col.push(n[t]*o.r,n[t+1]*o.g,n[t+2]*o.b):s.col.push(n[t],n[t+1],n[t+2]),s.uv.push(0,i)}}let c=a.onBeforeCompile,l=a.customProgramCacheKey();return a.customProgramCacheKey=()=>l+`-crowd`,a.onBeforeCompile=function(e,t){c.call(this,e,t),e.uniforms.stopTint={value:r.mat.color};let n=`varying float carPart;
`;e.vertexShader=n+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
carPart=uv.y;`),e.fragmentShader=n+`uniform vec3 stopTint;
`+e.fragmentShader.replace(`#include <specularmap_fragment>`,`#include <specularmap_fragment>
if(carPart<.5)specularStrength*=.13;`).replace(`#include <opaque_fragment>`,`
        if(carPart>1.5) outgoingLight=diffuseColor.rgb*(carPart>2.5?stopTint:vec3(1.));
        #include <opaque_fragment>
      `)},s}function cd(e,t,n=null,r=!1){let{size:i,classic:a,wagon:o,cfg:c}=t,l=t.low||r,u=new N(t.paint.mat),f=new N(t.trim.mat),p=new N(t.decals.mat),m=new N(t.emissive.mat),h=new N(t.brakes.mat),g=i.front,_=i.rear,v=d.z,y=v+d.run,b=i.roof,x=i.rearFoot,S=[[g,.772],[v,.886],[1.41,.886],[_-(o?.129:.013),o?.828:.798]],C=.246,w=(e,t)=>[[-.396,C],[-.316,t-.125],[-.208,t-.031],[0,t],[.213,t-.034],[.317,t-.125],[.396,C]].map(([t,n])=>[t+e,n]),T=[[g+.084,C],...w(D[0],.644),...w(D[1],.613),[_-.049,C]],E=(e,t)=>[[t,e[1],e[0]],[-t,e[1],e[0]]];W(u,[[y-.032,1.319],[y+.085,1.38],[.44,1.398],[b-.092,1.377],[b+.02,1.324]].map(e=>E(e,.666)));for(let e of[-1,1]){let t=S.map(([t,n])=>[e*.76,n,t]),n=S.map(([t])=>[e*.808,.736-.035*Math.max(0,-t-.68)-.061*Math.max(0,t-1.49),t]),r=T.map(([t,n])=>[e*.793,n,t]),i=T.map(([t])=>[e*.808,.743-.035*Math.max(0,-t-.68)-.061*Math.max(0,t-1.49),t]),a=e=>W(u,e),d=[[t,n],[r,i]];for(let t of d)a(t),l&&c.vinyl!==2&&W(p,t,{uv:([,t,n])=>td(e,n,t)});u.quad(n[0],i[0],r[0],[e*.79,C,g+.055],G),u.quad(n[n.length-1],i[i.length-1],r[r.length-1],[e*.777,.357,_],G);let m=(t,n)=>[e*(.76-.23*(n-.89)),n,t];if(u.quad(m(v,.866),m(x,.866),m(b,1.332),m(y-.035,1.332),G),l){let t=(t,n,r,i)=>{let a=(t,n)=>[e*(.773-.23*(n-.89)),n,t];f.quad(a(t,.9),a(n,.9),a(r,1.279),a(i,1.279),1911352)};t(-.543,.292,.29,-.219),t(.382,1.222,o?1.056:.97,.382),o&&t(1.285,x-.133,b-.148,1.134)}f.box(e*.849,.969,-.492,.146,.085,.063,q);for(let t=0;t<2;t++){let n=e*s[t],r=D[t];f.pipe([n-e*.099,.296,r],[n+e*.103,.296,r],.296,q,12),l&&(f.pipe([n+e*.102,.296,r],[n+e*.108,.296,r],.168,[0xbdbfc0,4540236,9921331,J,0x999ba0][c.wheels],10),f.pipe([n+e*.108,.296,r],[n+e*.111,.296,r],.073,5527389,6))}}f.box(0,.32,.071,1.184,.208,3.278,K),W(u,S.slice(0,2).map(e=>E(e,.76))),o||W(u,S.slice(-2).map(e=>E(e,.76)));let ee=(e,t,n,r,i,a)=>f.quad([-n,t,e],[n,t,e],[a,i,r],[-a,i,r],2109249);ee(v,.879,.759,y-.031,1.332,.666),ee(x,.843,.748,b+.018,1.334,.666);for(let e of[!0,!1]){let t=e?g:_,n=e?-1:1,r=e?S[0]:S[S.length-1];if(W(u,[[t-n*.055,.26],[t,.419],r].map(e=>E(e,.776))),f.box(0,.378,e?i.nose+.045:i.tail-.045,1.641,.112,.094,a?J:7107710),!l)continue;let s=(e,t,n,r,i,a,o,s)=>e.quad([t-i,n-a,r],[t+i,n-a,r],[t+i,n+a,r],[t-i,n+a,r],o,s);if(e){f.box(0,.623,t-.021,1.462,.213,.032,K),s(p,0,.33,i.nose-.01,-.264,.058,G,ed(0,768,560,122));for(let e of[-1,1])s(m,e*i.lamp[0],.63,t-.049,a?.078:.148,.078,c.lights===1?0xd2eeff:0xffde98),a&&s(m,e*.45,.63,t-.049,.075,.075,0xe8ce98),c.lights===2&&s(m,.27*e,.48,i.nose-.047,.076,.077,0xffcb67)}else{for(let e of[-1,1])s(h,e*(o?.65:.515),.625,t+.034,o?.089:.185,o?.123:.085,G);s(p,0,.611,t+.026,.265,.059,G,ed(0,768,560,122))}}c.wing!==1&&f.box(0,(o?1.346:.824)+(c.wing===2?.225:.032),o?b:_-.046,1.5,.058,.168,q);let te;if(l)te=n?[sd(u,f,m,h,n).finish(e),p.finish(e)]:[u,f,p,m,h].map(t=>t.finish(e));else{let t=u.p.length/3;u.p.push(...f.p),u.n.push(...f.n),u.col.push(...f.col),u.uv.push(...f.uv);for(let e of f.idx)u.idx.push(e+t);te=[u.finish(e)]}for(let[e,t]of te.entries())(n?e===0:!r||e<2)?t.layers.set(2):t.layers.disableAll(),r&&t.layers.enable(1);return e=>{for(let t of te)e?t.layers.enable(0):t.layers.disable(0)}}function ld(e){let t=M(1536,256,(t,n,r)=>{let i=e=>`rgb(`+e+`,`+e+`,`+e+`)`;t.fillStyle=i(108),t.fillRect(0,0,n,r),t.save(),t.beginPath(),t.rect(0,0,n,128),t.clip();for(let e=-1;e<=48;e++)for(let n of[-1,1]){t.save(),t.translate(32*e,64),t.scale(1,n),n<0&&t.translate(11,0),t.beginPath(),t.moveTo(0,2),t.lineTo(25,2),t.lineTo(43,32),t.lineTo(17,32),t.closePath(),t.moveTo(19,36),t.lineTo(45,36),t.lineTo(47,57),t.lineTo(27,63),t.closePath(),t.fillStyle=i(153),t.fill(),t.strokeStyle=i(68),t.lineWidth=2,t.stroke(),t.strokeStyle=i(208),t.lineWidth=1.45,t.beginPath(),t.moveTo(2,4),t.lineTo(18,30),t.moveTo(21,37),t.lineTo(28,60),t.stroke(),t.strokeStyle=i(83),t.lineWidth=1.22;for(let e of[8,16,23,41,49]){let n=4+e*.48;t.beginPath(),t.moveTo(n,e),t.lineTo(n+7,e-2),t.lineTo(n+14,e+.5),t.lineTo(n+20,e-2),t.stroke()}if(e%2==0){let n=e%4==0?27:31,r=e%4==0?24:44;t.beginPath(),t.arc(n,r,3.1,0,Math.PI*2),t.fillStyle=i(65),t.fill(),t.beginPath(),t.arc(n,r,1.92,0,Math.PI*2),t.fillStyle=i(255),t.fill()}t.restore()}t.restore(),t.fillStyle=i(135),t.fillRect(0,128,n,128);for(let e of[143,151,219,221,239])t.fillStyle=i(93),t.fillRect(0,e,n,2),t.fillStyle=i(178),t.fillRect(0,e-1,n,1);for(let r=0;r<2;r++){let a=n*(.25+.5*r);t.textAlign=`center`,t.textBaseline=`middle`,t.font=`italic 39px "Russo One",Arial,sans-serif`,t.fillStyle=i(49),t.fillText(`БАЛТЫМ`,a+1,186),t.fillStyle=i(194),t.fillText(`БАЛТЫМ`,a,184),t.font=`bold 21px Arial,sans-serif`,t.fillStyle=i(184),t.fillText(e?`185/70 R13`:`195/55 R15`,a+222,186),t.fillText(`ICE  •  M + S`,a-224,186);for(let e=-5;e<=5;e++)t.fillRect(a-385+e*8,172,4,26)}},{srgb:!1,repeat:!0});return t.userData.shared=!0,t}var ud=[0xf5f5ec,4474955,0xda9247,0xced4dc],dd=[10,6,8,18],ef=[.032,.045,.037,.023],tf=e=>e===1?16:e===2?12:8;function nf(e,t,r,i,a){let o=0xbcc0c3,s=9607583,c=4541781,l=[1,0,0];t(.105,.101,.199,2106666,.171,r,!0),t(-.04,.1,.17,c,.17,r,!0),t(.086,.099,.157,o,.172,r,!0),t(.041,.086,.153,s,.157,r,!0),t(.034,.04,.151,c),t(.04,.057,.15,o,.13,r,!0),t(.057,.076,.13,o,.109,r,!0),t(.076,.073,.109,s,.077,r,!0),t(.073,.066,.077,s,.069,r,!0),t(.064,.066,.071,o),e.ring([.1,0,0],l,.17,.0057,0xe6e8e7,r,5),e.ring([.083,0,0],l,.156,.003,7699845,r,4),a||e.ring([.073,0,0],l,.088,.002,0xd8dcdd,r,4);let u=tf(i);for(let t=0;t<u;t++){let r=t*n/u,i=Math.cos(r),o=Math.sin(r),s=(e,t,n)=>[.057-t*.87+n,i*(.131+t)-o*e,o*(.131+t)+i*e],c=u===8?.058:u===12?.038:.019;X(e,s,c,.016,.0075,987929,.0045,a?2:4),a||Z(e,s,c+.006,.022,.01,.003,-.002,7503237,3,.005)}if(i===1)a&&t(.072,.109,.111,o,.065,r);else{t(.064,.081,.029,c),t(.081,.092,.026,2107185,.022,16);for(let t=0;t<4;t++){let r=n*t/4+.76,i=Math.cos(r),o=Math.sin(r),s=e=>[e,.049*i,.049*o];e.pipe(s(.066),s(.07),.016,5331555,10),e.pipe(s(.069),s(.082),.01,0xa2a9ac,6),a||e.pipe([.066,.048*o,.048*i],[.068,.048*o,.048*i],.004,2500650,6)}}}function rf(e){let t=new N(e);return W(t,[[.07,.115],[.08,.116],[.085,.113],[.087,.107],[.093,.106],[.105,.097],[.118,.071],[.123,.049],[.121,.046],[.121,.036],[.117,.034]].map(([e,t])=>Array.from({length:37},(r,i)=>[e,t*Math.cos(i*n/36),t*Math.sin(i*n/36)])),{tint:(e,t,n)=>[.11,.46,.37,.08,.48,.6,.72,.62,.27,.77,.32][n]}),t.pipe([.116,0,0],[.119,0,0],.034,1844273,30),t.make()}function af(e,t,r,i=0){let a=new N(t),o=r?20:36,s=1711394,c=ud[e],l=1646118,u=[1,0,0],d=(e,t,n,r,i=n,s=o,c=!1)=>a.pipe([e,0,0],[t,0,0],n,r,s,i,c);if(d(-.105,-.081,.27,s,.298,o,!0),d(-.081,.075,.298,2501681,.298,o,!0),d(.075,.106,.298,s,.273,o,!0),d(.106,.111,.273,2106153,.239,o,!0),d(.111,.105,.239,s,.195,o,!0),d(-.105,-.096,.27,s,.192,o,!0),d(-.096,-.079,.192,l,.191,o,!0),e===4?nf(a,d,o,i,r):(d(-.07,.101,.198,l,.198,o,!0),d(-.087,-.056,.195,l),d(.008,.022,.145,6711403),d(.018,.046,.085,3751234),d(.042,.084,.058,c),d(.082,.094,.027,l),d(.052,.104,.187,c,.196,o,!0),a.ring([.105,0,0],u,.197,.009,c,o,5)),r||(a.ring([.11,0,0],u,.214,.0025,3949383,o,4),a.ring([.109,0,0],u,.255,.002,3619648,o,4),e!==4&&a.ring([.027,0,0],u,.133,.003,0x9eabb1,o,4)),e===4)return a.make();let f=dd[e],p=ef[e];for(let t=0;t<f;t++){let i=t*n/f,o=(e,t,n)=>[e,t*Math.cos(i)-n*Math.sin(i),t*Math.sin(i)+n*Math.cos(i)],s=e===3?.028:0;if(!r){let e=[[.051,.082,.99],[.068,.09,1.04],[.119,.099,.71],[.171,.108,.84],[.191,.108,1.1]].map(([e,t,n])=>[[-.51,-.021],[-.51,-.006],[-.37,0],[-.12,8e-4],[.12,8e-4],[.37,0],[.51,-.006],[.51,-.021]].map(([r,i])=>o(t+i,e,r*p*n+s*(e-.05)/.14))),t=a.col.length;W(a,e,{tint:(e,t)=>[.35,.64,.94,1,1,.94,.64,.35][t]});let n=new k(c);for(let e=t;e<a.col.length;e+=3)a.col[e]*=n.r,a.col[e+1]*=n.g,a.col[e+2]*=n.b;continue}let l=[o(.083,.049,-p*.5),o(.106,.188,s-p*.44),o(.106,.188,s+p*.44),o(.083,.049,p*.5)];a.face(l,c);for(let e of[1,-1])a.quad(o(.06,.049,e*p*.5),o(.082,.188,s+e*p*.44),o(.106,.188,s+e*p*.44),o(.083,.049,e*p*.5),c)}for(let e=0;e<4;e++){let t=e*n/4+.76,i=.043*Math.cos(t),o=.043*Math.sin(t);a.pipe([.082,i,o],[.092,i,o],.009,l,6),r||a.pipe([.09,i,o],[.096,i,o],.0053,9476508,6)}return r||(a.ring([.092,0,0],u,.026,.0028,0xc3c4c2,18,4),d(.092,.096,.016,4278090,.015,14)),a.make()}function of(e,t){let r=e.onBeforeCompile,i=e.customProgramCacheKey(),a=t===4,o=new k(a?9739426:ud[t]);e.customProgramCacheKey=()=>i+(a?`-pressed`:`-alloy`),e.onBeforeCompile=function(e,i){r.call(this,e,i),e.uniforms.wheelTint={value:o},e.uniforms.spokeArea={value:a?0:dd[t]*ef[t]/n};let s=`varying vec4 rimSample;
`;e.vertexShader=s+`attribute float exposure;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
rimSample=vec4(position,exposure);`),e.fragmentShader=s+`uniform vec3 wheelTint;uniform float spokeArea;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
        #include <color_fragment>
        float radius=length(rimSample.yz);
        if(rimSample.w>0. && rimSample.x>-.09 && radius<.19){
        ${a?`
          float slot=smoothstep(.111,.124,radius)*(1.-smoothstep(.139,.152,radius));
          diffuseColor.rgb=mix(diffuseColor.rgb,wheelTint,slot*rimSample.w);`:`
          float arc=clamp(spokeArea/max(radius,.04),.0,.9);
          float rotor=1.-smoothstep(.131,.151,radius);
          vec3 average=mix(vec3(.021+.083*rotor),wheelTint,arc);
          float band=smoothstep(.046,.062,radius)*(1.-smoothstep(.181,.19,radius));
          diffuseColor.rgb=mix(diffuseColor.rgb,average,rimSample.w*band);`}
        }
      `)}}function sf(e,t,r,a,o){let c=t.wheels===4,l=c?tf(t.model):dd[t.wheels],u=af(t.wheels,r,a,t.model),d=new le(new Float32Array(4),1).setUsage(cn);u.setAttribute(`exposure`,d),of(r,t.wheels);function f(t,n){let r=new sr(t,n,4);return r.instanceMatrix.setUsage(cn),r.boundingSphere=new an(new A(0,.299,0),1.92),e.add(r),r}let p=f(u,r),m=t.model===1&&c&&!a?f(rf(o),o):null,h=new ci(0,0,0,`YXZ`),g=new ot,_=new ot,v=new ot().makeRotationY(Math.PI),y=new A(.88,1,1),b=e=>i(.14,.92,Math.abs(e)*l/(.298*n*86));return(e,t=!0)=>{if(p.visible=t,m&&(m.visible=t),!t)return;let n=(e.steerL+e.steerR)*.5,r=e.v+(e.r||0)*ie*(1-(e.spec?.front??.535)),i=b((e.u||0)*Math.cos(n)+r*Math.sin(n)),a=b(e.wheel??(e.u||0)*(1-e.hand));for(let t=0;t<4;t++){let n=t>>1,r=t&1?1:-1;h.y=n?0:-(r<0?e.steerL:e.steerR),h.z=(n?.014:.066)*r,g.makeRotationFromEuler(h),g.multiply(_.makeRotationX(n?e.rearSpin:e.frontSpin)),r<0&&g.multiply(v),c&&g.scale(y),g.setPosition(r*s[n],.299,D[n]),p.setMatrixAt(t,g),m?.setMatrixAt(t,g),d.setX(t,n?a:i)}m&&(m.instanceMatrix.needsUpdate=!0),p.instanceMatrix.needsUpdate=d.needsUpdate=!0}}function cf({classic:e,wagon:t,size:n}){let r=e=>o((-.672-e)/(-.672-n.front)),a=e=>o((e-1.52)/(n.rear-1.52)),s=n=>.875-(e?.073:.086)*r(n)**2-.024*r(n)**9-(t?.028:.058)*a(n)**1.48-.019*a(n)**11,c=t=>(e?.721:.733)-.044*r(t)**2-.014*a(t)**2;return{height:s,crease:c,sideAt:function(l,u,d,f=0){let p=r(d),m=a(d),h=c(d),g=o((u-h)/(s(d)-h)),_=o((h-u)/.51),v=.012*p**2+.026*p**21+.017*m**2+.024*m**18,y=(e?.042:.039)*g**2.8+.009*g,b=.0085*i(.376,.336,u)*i(.301,.336,u),x=(e?.003:.0075)*i(.105,.026,h-u)*i(0,.022,h-u),S=n.half-v-.009*_-.03*_**3-y-b-x-.006*i(h,h-.016,u)-.004*i(h,h+.017,u),C=(.117*o((.694-u)/.51)+.009*g**6)*p**10,w=(t?.154*o((u-.372)/.485):.062*o((.624-u)/.38)+.018*g**4)*m**9;return[l*(S+f),u,d+C-w]}}}function lf(e,t,n,r){let{paint:a,trim:s,metal:c,classic:l,low:u,cfg:d}=e,{sideAt:f}=t,p=D[+r],m=r?.658:.694,h=[[.406,.224],[.385,.258],[.369,.319],[.346,.402],[.318,m-.153],[.285,m-.099],[.244,m-.059],[.199,m-.033],[.139,m-.014],[.078,m-.004]];if(l)for(let e=4;e<h.length;e++)h[e][1]+=.012*(1-(e-4)/6);let g=[...h.map(([e,t])=>[-e,t]),[0,m],...h.slice().reverse()];function _(e,t){return g.map(([r,a])=>f(n,a-e*o((a-.28)/.337)*.031,p+r*(1-.085*e),t+i(.26,.52,a)*.005*e))}let v=_(0,0),y=_(1,.019);W(a,u?[v,y]:[v,_(.37,.012),_(.78,.018),y]);let b=_(1.13,.018);W(l?c:a,[y,b],{tint:()=>l?.64:.77});let x=_(1.16,.004);W(s,[b,x,x.map(([,e,t])=>[n*.526,e+i(.32,.45,e)*.09,t])],{tint:(e,t,n)=>[.009,.004,.002][n]}),!u&&l&&ad(c,y,.004,J,4);let S=d.vinyl===0?0x9f251c:1317153,C=p+.38;if(s.box(n*.706,.18,C,.205,.207,.013,S,[.11,0,0]),!u){s.box(n*.706,.245,C+.008,.201,.026,.012,q);for(let e of[.639,.771])c.pipe([n*e,.242,C+.01],[n*e,.242,C+.018],.006,Y,6)}return g.map(([e,t])=>[p+e,t])}function uf(t,n,r){let{paint:a,trim:o,decals:s,metal:c,classic:l,cfg:u,size:d,low:f}=t,{height:p,crease:m,sideAt:h}=n,g=[[d.front,.267],[d.front+.025,.247],[d.front+.084,.232],...lf(t,n,r,!1),...[-.677,-.57,-.3,.05,.333,.58,.76,.844].map(e=>[e,.224]),...lf(t,n,r,!0),[1.79,.236],[1.939,.231],[d.rear-.187,.237],[d.rear-.078,.246],[d.rear-.027,.261],[d.rear,.285]],_=(f?[0,.123,.203,.349,.69,1]:[0,.053,.139,.157,.199,.225,.266,.42,.67,.88,.965,1]).map(t=>g.map(([n,i])=>h(r,e(i,m(n),t),n))),v=(f?[0,.29,.81,1]:[0,.087,.29,.548,.787,.93,1]).map(t=>g.map(([n])=>h(r,e(m(n),p(n),t),n)));function y(n){let o=([,t])=>e(.42,1,i(.21,.487,t)),c=u.vinyl!==2,l=([,e,t])=>td(r,t,e);t.printOnSteel&&c?W(a,n,{tint:o,uv:e=>{let[t,n]=l(e);return[2+t,n]}}):(W(a,n,{tint:o}),c&&W(s,n,{uv:l}))}y(_),y(v);let b=[_[0].slice(0,4),_[0].slice(23,33),_[0].slice(-7)];for(let e of b)W(o,[e,e.map(([,e,t])=>[r*.526,e+.008,t])],{tint:()=>.012});if(o.box(.759*r,.218,.083,.053,.028,1.616,K),c.box(.782*r,.244,.084,.013,l?.021:.009,1.616,l?J:Y),l){let e=[[d.front+.101,-1.435,-1.28,-1.075,-.825,-.571],[-.557,.31,.338],[.354,1.213]];r>0?e.push([1.231,1.54,1.77,1.806],[1.826,1.959],[1.982,2.015,d.rear-.084]):e.push([1.231,1.54,1.77,2.015,d.rear-.084]);for(let t of e){let e=t.map(e=>h(r,m(e),e,.005));ad(o,e,.012,K,5),ad(c,e.map(([e,t,n])=>[e+r*.011,t+.002,n]),.0085,J,6)}}let x=(e,t=.0037)=>ad(o,e.map(([e,t])=>h(r,t,e,.002)),t,1973024,4),S=(e,t)=>[[e,.881],[e,.834],[e,.773],[e,m(e)],[e,.719],[e,.686],[e,.617],[t,.484],[t,.405],[t,.362],[t,.344],[t,.335],[t,.323],[t,.305],[t,.276],[t,.259]];if(x([...S(-.567,-.589),[-.575,.251],[-.546,.249],[.814,.249]]),x(S(.346,.346)),x([[1.245,.879],[1.245,.843],[1.24,.784],[1.231,.737],[1.228,.719],[1.223,.693],[1.202,.67],[1.146,.655],[1.08,.633],[1.031,.604],[.978,.553],[.927,.467],[.891,.368],[.886,.346],[.88,.324],[.868,.296],[.849,.264],[.814,.249]]),!t.coachbuilt)for(let e of[.222,1.101]){let t=(t,n,i)=>h(r,.802+n,e+t,i);X(o,t,.165,.058,.009,K,.006),Z(l?c:o,t,.172,.063,.011,.006,.006,l?J:3225144,2,.003),Z(c,t,.156,.051,.006,.004,-.001,l?J:Y,2,.01),c.box(r*(l?.811:.816),.816,e,.019,.018,.139,l?J:Y,null,f?0:.004),f||(o.box(r*(l?.818:.823),.81,e,.008,.006,.133,q),c.box(r*.81,.79,e,.005,.004,.091,Y))}t.coachbuilt||((e,t,n)=>{let i=h(r,t,e,.006);c.pipe([i[0]-r*.01,t,e],[i[0]+r*.003,t,e],n,J,f?8:14),f||o.box(i[0]+r*.004,t,e,.002,n*1.18,.0033,K)})(.268,l?.762:.703,.011);let C=(e,t,n)=>h(r,.642+t,-1.515+e,n);if(X(o,C,l?.121:.113,.046,.008,K,.004,2),X(c,C,.106,.036,.007,l?J:Y,.007,2),X(t.emissive,C,.092,.028,.006,rd,.011,2),r>0){let e=t.wagon?1.829:1.894,n=t.wagon?.718:.724,i=(t,i,a)=>h(r,n+i,e+t,a);for(let e of[-1,1])ad(o,[[-.061,.056],[.061,.056],[.072,.052],[.076,.042],[.076,.021],[.076,.01],[.076,0],[.076,-.014],[.076,-.042],[.073,-.052],[.061,-.056]].map(([t,n])=>i(e*t,e*n,.002)),.0026,K,4);o.box(...i(-.065,-.025,.009),.004,.017,.004,q)}if(!t.coachbuilt&&!f&&!t.wagon){let e=(e,t,n)=>h(r,.653+t,2.046+e,n);X(c,e,.095,.034,.007,J,.004,2),X(o,e,.086,.024,.004,id,.007,2)}return{ridge:v[v.length-1],front:[..._,...v.slice(1)].map(e=>e[0]),rear:[..._,...v.slice(1)].map(e=>e[e.length-1])}}function df(t,n,r){let{paint:a,metal:s,trim:c,classic:l,low:u,size:f}=t,p=r?f.front:f.rear,m=r?d.z+.025:f.rearFoot-.043,h=r?1:-1,g=(u?[0,.048,.164,.51,.85,1]:[0,.018,.048,.098,.164,.29,.51,.68,.81,.896,.969,1]).map(t=>e(p,m,t)),_=u?[-1,-.94,-.823,-.61,0,.61,.823,.94,1]:[-1,-.978,-.952,-.94,-.928,-.902,-.827,-.816,-.796,-.65,-.4,-.19,0,.19,.4,.65,.796,.816,.827,.902,.928,.94,.952,.978,1];function v(e,t,a=0){let s=n.height(t),[c,,u]=n.sideAt(1,s,t),d=Math.abs(e),f=o((t-p)/(m-p)),g=(l?.023:.017)*(1-d**2),_=(r?l?.011:.008:.006)*i(.009,.13,f)*i(1,.85,f)*i(.84,.794,d)*i(.42,.799,d),v=(1-f)**22;return[e*c,s+g+_+a+v*.002,u-h*.014*(1-e*e)*v]}if(t.coachbuilt&&!u)return _.map(e=>v(e,p));W(a,g.map(e=>_.map(t=>v(t,e))));for(let e of[-1,1])if(ad(c,g.map(t=>v(.94*e,t,.001)),.0029,2498338,4),r){let n=l?19:16;for(let t=0;t<n;t++){let n=e*(.145+t*.0128),r=(e,t)=>v(n/.763,m-t,e);c.quad(r(.002,.082),r(.002,.151),r(.002,.151).map((e,t)=>t===0?e+.0064:e),r(.002,.082).map((e,t)=>t===0?e+.0064:e),K)}if(!u){let[n,r,i]=v(.353*e,-.767,.002);if(c.box(n,r,i,.021,.008,.014,q),t.cfg.vinyl!==2){let[t,n,r]=v(.873*e,p+.144);s.pipe([t,n,r],[t,n+.009,r],.019,J,12),c.box(t,n+.012,r,.01,.006,.05,q,[0,e*.28,0])}}}return(!r||l)&&ad(c,_.filter(e=>Math.abs(e)<=.94).map(e=>v(e,m-h*(r?.055:.087),.002)),.0025,K,4),_.map(e=>v(e,p))}function ep(t,n,r,a){let{paint:o,classic:s,wagon:c}=t,l=r?n.front:n.rear,u=t.low?[-1,-.975,-.92,-.49,-.419,0,.419,.49,.92,.975,1]:[-1,-.992,-.975,-.946,-.89,-.61,-.517,-.49,-.468,-.438,-.37,0,.37,.438,.468,.49,.517,.61,.89,.946,.975,.992,1],d=l.map(([e,t,n],a)=>{let o=i(.18,.41,t);return u.map(a=>{let l=.025*(1-Math.abs(a)**13),u=(r?0:s?.024:c?.018:.022)*i(.513,.389,Math.abs(a))*i(.435,.522,t)*i(.799,.72,t),d=r?.024*i(.45,.53,t)*i(.766,.724,t)*i(.997,.896,Math.abs(a)):0,f=l*(.59+.41*o)-u-d;return[e*a,t,n+(r?-f:f)]})});for(let e=0;e<d.length;e++){let t=e/(d.length-1);for(let n of d[e])n[1]-=Math.max(0,1-t*3)*.022*(1-Math.abs(n[0])**4)}if(a){let t=a.length;d[d.length-1]=u.map(n=>{let r=n*a[t-1][0],i=0;for(;i+1<t&&a[i+1][0]<=r;)i++;let o=a[i],s=a[i+1]||o;return o.map((t,n)=>e(t,s[n],(r-o[0])/(s[0]-o[0]||1)))})}W(o,d,{tint:([e,t])=>.69+.31*i(.24,.53,t)}),W(o,[d[0],d[0].map(([e,t,n])=>[e*.91,t+.003,n+(r?.1:-.15)])],{tint:()=>.34})}function tp({trim:e,metal:t,low:n,size:r}){e.box(0,.237,.221,1.127,.121,3.55,K),e.box(0,.46,-1.118,1.196,.539,.965,K),e.box(0,.485,1.696,1.187,.48,.857,K),e.box(0,.408,.074,.271,.223,1.982,K),e.box(0,.308,.298,1.474,.141,2.028,K),e.box(0,.658,1.209,1.361,.296,.556,1316891),e.box(0,.393,1.894,1.505,.297,.321,K);for(let r of D)if(e.pipe([-.694,.297,r],[.694,.297,r],.038,3159873,9),e.box(0,.265,r,.275,.201,.169,K,null,n?0:.042),!n)for(let n of[-1,1])e.pipe([n*.365,.195,r+.036],[n*.683,.192,r],.024,q,7),t.pipe([n*.544,.226,r],[n*.57,.563,r],.024,Y,7);let{pipe:i,tail:a}=r;e.pipe([i,.235,1.681],[i,.231,a-.258],.081,4739160,14),t.pipe([i,.229,a-.319],[i,.211,a-.019],.034,7963274,16,.036,!0),t.ring([i,.211,a-.019],[0,0,1],.035,.0031,J,n?12:22,4),e.pipe([i,.218,a-.15],[i,.211,a-.026],.033,658191,16)}function np(e,t){let{cfg:n,wagon:r,paint:i,trim:a,size:o}=e;if(n.wing===1)return;let s=r?o.roof:o.rear-.089,c=r?1.348:t.height(s)+.002;if(n.wing){for(let e of[-1,1])a.box(e*.49,c+.126,s-.021,.022,.274,.104,q,[.29,0,0]),a.box(e*.49,c+.007,s-.067,.08,.038,.171,K),a.box(e*.809,c+.244,s+.028,.018,.116,.272,K,[-.19,0,0]);a.box(0,c+.242,s+.03,1.618,.04,.241,q,[.18,0,0],.013),i.box(0,c+.272,s+.143,1.616,.018,.019,G)}else{let e=[-.711,-.675,-.555,-.282,0,.282,.555,.675,.711],t=(t,n)=>e.map(e=>[e*(r?.905:1),c+t-.023*(e/.711)**4,s+n-.036*(e/.711)**4]),n=[t(.008,-.086),t(.018,-.052),t(.067,.046),t(.069,.078),t(-.041,.069),t(.008,-.086)];W(r?a:i,n,{tint:()=>r?.021:1}),W(a,[t(.058,.034),t(.075,.052),t(.071,.083),t(.052,.082)],{tint:()=>.016});for(let t of[0,e.length-1])(r?a:i).face(n.slice(0,-1).map(e=>e[t]),r?K:G)}}function rp(e){let t=cf(e);uf(e,t,-1);let n=uf(e,t,1);ep(e,n,!0,df(e,t,!0)),ep(e,n,!1,e.wagon?null:df(e,t,!1)),tp(e),np(e,t)}function ip(e,t){let r=[],i=e.p.length/3;function a(t,n=1){let a=e.p.length/3;for(let o=i;o<a;o++){let i=typeof n==`function`?n(e.p[3*o+2]):n;r.push([o,t,i])}i=a}let s=857117,c=2569289,l=1121321,u=0xe2e8ea,d=0xd33a25,f=0x9e1614,p=t?8:20,m;function h(t,r,i,a,o,s=0){let c=[];for(let e=0;e<p;e++){let o=n*(e/p-.5),l=Math.cos(o);c.push([-.344+Math.sin(o)*r,t-s*Math.max(0,l),a-i*l])}if(m)for(let t=0;t<p;t++){let r=(t+1)%p,i=Math.cos(n*((t+.5)/p-.5));e.quad(m[t],c[t],c[r],m[r],typeof o==`function`?o(i):o)}m=c}if(h(1.007,.088,.103,-.025,s,.008),h(1.023,.113,.142,-.033,s,.009),t||h(1.034,.118,.141,-.033,d,.01),h(1.097,.126,.145,-.028,u,.008),t||(h(1.107,.128,.15,-.029,s,.007),h(1.154,.128,.154,-.029,e=>e>.086?792356:s,.002)),h(1.174,.126,.142,-.031,e=>e>.1?2704987:f),t||h(1.185,.119,.134,-.028,d),h(1.216,.098,.112,-.023,u),h(1.242,.061,.069,-.021,u),e.face([...m].reverse(),u),!t)for(let t of[-1,1]){let n=e=>[-.344+t*e,1.133,-.048];e.pipe(n(.119),n(.13),.021,s,10),e.pipe(n(.13),n(.132),.009,0xb5c4cf,7)}a(1);let g=[-.348,.93,-.225],_=[0,.38,1];if(!t){e.ring(g,_,.148,.014,s,24,6),e.pipe(g,[-.348,.937,-.209],.036,3290685,9),e.box(-.348,1.068,-.278,.029,.03,.034,0xf3b732);for(let t of[-.141,0,.141]){let n=t?-.013:-.135;e.pipe([-.348,.927,-.233],[-.348+t,.93+n,-.225-.38*n],.013,3883335,5)}}a(2),e.pipe([-.344,.656,.043],[-.344,.965,.006],.135,c,t?6:10,.164),e.pipe([-.344,.935,.013],[-.344,1.033,-.002],.108,s,t?6:9,.08),t||e.pipe(g,[-.348,.782,-.576],.035,s);for(let n of[-1,1]){let r=-.344+n*.161,p=[r+n*.037,.798,-.091],m=[-.348+n*.149,.925,-.214];if(e.pipe([r,.932,.028],p,.064,c,t?5:9,.056),!t){let t=-.344+n*.099;e.pipe([t,.977,.065],[t,.944,-.142],.024,f,5),e.box(t,.849,-.121,.041,.197,.014,d,[.17,0,0]),e.box(t,.897,-.137,.046,.033,.014,s,[.17,0,0])}i=e.p.length/3,e.pipe(p,m,.055,c,t?5:9,.039),a(3,e=>o((-.099-e)/.104)),t?e.box(m[0],.935,-.221,.071,.089,.081,l):(e.pipe([m[0],.913,-.195],m,.044,d,9,.042),e.box(m[0],.935,-.221,.071,.089,.081,l,[.3,0,0],.024),e.pipe([m[0],.955,-.21],[m[0]-n*.036,.962,-.234],.021,s,6,.016),e.box(m[0]+n*.035,.934,-.218,.008,.022,.045,u,[.31,0,0])),a(3)}e.joints=r}function ap(e,t){let n={value:new A},r=e.material,i=new Uint8Array(e.geometry.attributes.position.count*2);for(let[e,n,r]of t)i[2*e]=n,i[2*e+1]=Math.round(255*r);return e.geometry.setAttribute(`joint`,new ii(i,2)),r.onBeforeCompile=e=>{e.uniforms.racerAngles=n,e.vertexShader=`
    attribute vec2 joint;
    uniform vec3 racerAngles;
    vec3 spinRacer(vec3 v, vec3 axis, float turn) {
      float c=cos(turn);
      return v*c+cross(axis,v)*sin(turn)+axis*dot(axis,v)*(1.-c);
    }
    `+e.vertexShader.replace(`#include <beginnormal_vertex>`,`
        #include <beginnormal_vertex>
        vec3 hinge=joint.x<1.5?vec3(0.,1.,0.):normalize(vec3(0.,.38,1.));
        float turn=joint.x<1.5?racerAngles.x:(joint.x<2.5?racerAngles.y:racerAngles.z);
        float flex=joint.y/255.;
        if(flex>0.) objectNormal=mix(objectNormal,spinRacer(objectNormal,hinge,turn),flex);
      `).replace(`#include <begin_vertex>`,`
        #include <begin_vertex>
        if(flex>0.){
          vec3 pivot=joint.x<1.5?vec3(-.344,1.12,.025):vec3(-.348,.93,-.225);
          transformed=mix(transformed,pivot+spinRacer(transformed-pivot,hinge,turn),flex);
        }
      `)},e=>{let t=-((e.steerL||0)+(e.steerR||0)),r=o((e.beta||0)*.53+t*.087,-.59,.59);n.value.set(r,t*2.27,o(t*.606,-.91,.91))}}function op({paint:e,trim:t,metal:n,wagon:r,classic:i,size:a,low:s}){let c=a.roof,l=[-.674,-.663,-.647,-.61,-.545,-.423,-.286,-.143,0,.143,.286,.423,.545,.61,.647,.663,.674],u=[-.341,-.314,-.272,-.196,-.085,.132,.41,.71,c-.281,c-.152,c-.063,c-.012,c+.019],d=(e,t)=>{let n=Math.abs(e/.674),r=o((-.005-t)/.336)**3+o((t-c+.364)/.383)**3;return 1.405-.021*n**2-.028*n**6-.034*n**27-.066*r*(1-.59*n**6)},f=(e,t)=>[e,d(e,t),t];W(e,u.map(e=>l.map(t=>f(t,e))));for(let t of[u[0],u[u.length-1]]){let n=l.map(e=>f(e,t));W(e,[n,n.map(([e,t,n])=>[e,t-.017,n+Math.sign(n)*.009]),n.map(([e,t,n])=>[e*.977,1.293,n-Math.sign(n)*.019])])}for(let r of[-1,1]){let a=u.map(e=>f(.674*r,e));W(e,[a,a.map(([e,t,n])=>[e+r*.004,1.286,n])]);let o=a.slice(1,-1).map(([e,,t])=>[e+.008*r,1.315-.011*((t-.44)/1.5)**2,t]);ad(t,o,.009,K,5),ad(i?n:e,o.map(([e,t,n])=>[e+.006*r,t+.006,n]),.0065,i?J:G,5)}if(t.box(0,1.319,(c-.265)/2,1.241,.046,c+.164,1185566,null,s?0:.017),r)for(let t of[-.44,-.22,0,.22,.44])W(e,[-.09,-.045,.34,1,c-.296,c-.18].map((e,n)=>[-.014,-.009,.009,.014].map((r,i)=>[t+r,d(t+r,e)+(i===0||i===3?-.004:n===0||n===5?.003:.008),e])))}function sp(e,t,n){return t?n?[[.826,e.rearFoot+.044],[1.319,e.roof+.024]]:[[.856,1.663],[1.322,1.259]]:[[.864,-.732],[1.32,-.344]]}var cp=(e,t,n,r=0)=>[e*(.762-(t-.89)*.213+r),t,n];function lp(t){let{paint:n,trim:r,metal:i,decals:a,glass:o,wagon:s,classic:c,low:l,cfg:u,size:f}=t;for(let t of[!1,!0]){let p=t?1:-1,m=t?f.rearFoot:d.z,h=t?f.roof:d.z+d.run,g=t?s?.864:.895:d.y,_=t?1.303:d.y+d.rise,v=t?s?.632:.691:d.half,y=t?s?.559:.602:d.upper,b=(t,n,r=0)=>[e(v,y,n)*t,e(g,_,n)+.4*r,e(m,h,n)+p*r],x=(e,t,n=1,r=1,i=0)=>[b(-p*n,e,i),b(p*n,e,i),b(p*r,t,i),b(-p*r,t,i)],S=x(0,1);o.face(S,G);for(let e=0;e<4;e++){let t=S[e],n=S[(e+1)%4];r.pipe(t,n,.019,K,l?6:9,.019,!0);let a=([e,t,n])=>[e,t+.006,n+p*.017];(c||!l)&&(c?i:r).pipe(a(t),a(n),c?.005:.003,c?J:3159613,5,c?.005:.003,!0)}for(let e of[-1,1]){let i=[[(t&&s?.751:.761)*e,g-.023,m+p*.006],[.669*e,1.305,h+p*.034]];n.quad(b(e,-.029,-.009),b(e,1.031,-.009),i[1],i[0],G);let[a,o]=sp(f,t,s).map(([t,n])=>cp(e,t,n));n.quad(a,o,i[1],i[0],G);let c=[e*.696,g-.043,m+p*.001];if(n.tri(a,i[0],c,G),n.tri(i[0],c,b(e,0,-.009),G),n.tri(a,c,cp(e,g-.041,m-p*.081),G),!l)for(let[t,n]of[[0,.039],[1,.94]])r.tri(b(e,t,.016),b(e*.936,t,.016),b(e,n,.016),K)}if(n.face(x(-.096,.016,1.07,1.025,-.014),G),n.face(x(.964,1.052,1.037,1.062,-.012),G),u.vinyl!==2&&a.face(x(.819,.966,.968,.955,.005),G,ed(579,t?907:772,1455,t?112:115)),t){if(!l){for(let e=0;e<10;e++){let t=.121+e*.066;r.pipe(b(-.929,t,.0018),b(.929,t,.0018),92e-5,7557704,3)}for(let e of[-1,1])r.pipe(b(.928*e,.121,.002),b(.928*e,.714,.002),.0023,6178882,4)}if(s){n.face(x(-.122,.012,1.164,1.163,-.009),G),r.pipe(b(-.04,-.025,.038),b(.419,.157,.043),.009,q,7),r.pipe(b(.071,.132,.027),b(.801,.163,.027),.0095,K,6),r.pipe(b(-.04,-.025,.038),b(-.04,-.024,.007),.019,K,9);for(let e of[-1,1]){let t=(t,n)=>b(e*t,n,.009);ad(r,[t(1.126,-.031),t(1.114,.11),t(1.109,.93),t(1.057,1.038)],.0037,q,4),r.box(.435*e,1.322,h+.009,.072,.028,.061,q,[-.62,0,0]),n.box(.435*e,1.331,h+.013,.061,.024,.062,G,[-.62,0,0])}}}else if(l)for(let e of[-.612,.15])r.pipe(b(e,.039,.011),b(e+.396,.104,.024),.006,q,5),r.pipe(b(e+.102,.098,.019),b(e+.744,.132,.019),.008,K,5)}}function up(t,n){let{paint:r,trim:i,metal:a,glass:o,decals:s,classic:c,wagon:l,low:u,size:d,cfg:f}=t,p=(e,t,r=0)=>cp(n,e,t,r),m=(e,t,n,r,i,a=.872,o=1.315,s=0,c=G)=>e.quad(p(a,t,s),p(a,n,s),p(o,r,s),p(o,i,s),c),h=(e,t,n,r,i,a=.005)=>e.pipe(p(...t,a),p(...n,a),r,i,u?4:6),g=d.roof,_=d.rearFoot,v=(e,t,n)=>{let[[i,a],[o,s]]=sp(d,e,l);m(r,a,t,n,s,i,o)};v(!1,-.548,-.182),m(r,.289,.393,.388,.292,.861,1.32,.002),m(r,-.716,_,g+.018,-.276,.855,.902,-.0025),m(r,-.237,g+.027,g+.021,-.321,1.272,1.321,-.0025),l?(m(r,1.196,1.31,1.16,1.023),v(!0,_-.143,g-.188)):v(!0,1.238,.94);let y=t=>{let n=[];for(let i=0;i<t.length;i++){let a=t[i],o=t[(i+1)%t.length],s=t[(i+t.length-1)%t.length],c=([e,t])=>Math.hypot(a[0]-e,a[1]-t),l=Math.min(c(s)*.44,c(o)*.44,a[0]<1?.018:i===3&&t===re?.089:.047),d=t=>t.map((n,r)=>e(a[r],n,l/c(t))),f=d(s),m=d(o),h,g=u?1:3;for(let t=0;t<=g;t++){let i=t/g,o=a.map((t,n)=>e(e(f[n],t,i),e(t,m[n],i),i));t&&r.tri(p(...a,.004),p(...h,.004),p(...o,.004),G),n.push(o),h=o}}o.face(n.map(([e,t])=>p(e,t,-.0055)),G);let s=n.map(([e,t],r)=>{let i=([n,r],i)=>{let a=i/Math.hypot(n-e,r-t);return[(r-t)*a,(e-n)*a]},a=i(n[(r+n.length-1)%n.length],-1),o=i(n[(r+1)%n.length],1),s=Math.max(.71,1+a[0]*o[0]+a[1]*o[1]);return[(a[0]+o[0])/s,(a[1]+o[1])/s]}),l=(e,t)=>n.map(([n,r],i)=>p(n+s[i][0]*e,r+s[i][1]*e,t)),d=(e,t,r)=>{let i=t.map(([e,t])=>l(e,t));for(let t=0;t<n.length;t++){let a=(t+1)%n.length;for(let n=1;n<i.length;n++)e.quad(i[n-1][t],i[n-1][a],i[n][a],i[n][t],r)}};d(i,u?[[-.015,.004],[.015,.004]]:[[-.015,-.007],[-.012,.013],[.005,.016],[.015,.002]],K),c&&d(a,[[-.006,.016],[.002,.02],[.005,.016]],J)};y(re),y([[.899,.378],[.899,l?1.218:1.238],[1.235,l?1.075:1.022],[1.269,l?1.042:.991],[1.284,.93],[1.283,.378]]),l&&y([[.895,1.292],[.887,_-.138],[1.229,g-.095],[1.264,g-.142],[1.276,g-.239],[1.279,1.134]]);let b=(e,t,n)=>{h(i,[.899,e],[t,n],.009,K,.008),c&&h(a,[.899,e],[t,n],.0046,J,.017)};if(c?b(-.224,1.274,-.218):m(i,-.552,-.422,-.428,-.451,.902,1.009,.007,K),l||b(.933,1.277,.926),h(i,[.87,-.586],[.87,1.257],.01,K,.022),h(c?a:r,[.878,-.591],[.878,1.265],.0055,c?J:G,.031),!l&&!t.coachbuilt){let e=(e,t,n)=>p(.961+t,1.358+e-t*.73,n);X(i,e,.176,.084,.012,K,.005),Z(c?a:i,e,.19,.092,.016,.006,.002,c?J:2435115,2,.007);for(let t=0;t<4;t++){let n=-.024+.016*t;i.pipe(e(-.08,n,.014),e(.08,n,.014),.0054,4606544,4)}}else l&&(h(i,[.858,1.267],[.851,_-.037],.008,q,.012),h(i,[.876,1.247],[1.295,1.099],.0039,K,.024));if(h(i,[.875,.346],[1.305,.346],.0037,K,.011),!u&&f.vinyl!==2){let e=[[1.089,.416],[1.089,.721],[1.237,.721],[1.237,.416]].map(([e,t])=>p(e,t,-.002));s.face(n<0?e:[e[1],e[0],e[3],e[2]],G,ed(25,903,246,117))}if(t.coachbuilt)return;let{x,y:S,z:C,angle:w}=ne(c,n);i.pipe(p(.906,C+.009),[x,.945,C],.015,q,6);let T=[.034,w,0];(c?a:i).box(x,S,C,.144,.087,c?.051:.067,c?J:K,T,.015),i.box(x-n*.005,S,C+.03,.134,.079,.012,K,T),a.box(x-n*.008,S+.001,C+.037,.12,.068,.005,0xb1bfca,T)}function dp(e){let{driver:t,trim:n,wagon:r,low:i,cfg:a}=e;op(e),lp(e);for(let o of[-1,1]){up(e,o);let s=a.vinyl===2?3751494:0xa7acb3;n.pipe([o*.559,.45,.305],[o*.554,1.285,.307],.023,s),n.pipe([o*.554,1.285,.307],[-o*.482,.707,r?1.79:1.117],.026,s),n.pipe([o*.554,1.307,.307],[o*.605,1.324,-.237],.019,1514789),t.box(o*.345,.853,.187,.44,.477,.149,K,[.204,0,0],i?0:.049),t.box(o*.345,1.128,.231,.239,.216,.139,K,[.018,0,0],i?0:.045);for(let e of[-.087,.087])t.box(o*.345+e,.915,.117,.042,.284,.018,0xda3020,[.204,0,e*.76])}t.box(0,.832,-.437,1.421,.081,.4,K),n.box(0,.831,1.259,1.457,.076,.698,K),t.box(0,1.238,-.192,.22,.064,.026,q),t.pipe([0,1.24,-.192],[0,1.343,-.162],.014,K),ip(t,i)}function Q(e,t,n,r=1,i=0){return(a,o,s=0)=>[e+r*a,t+o,n+r*s-o*i]}function em(e,t,n,r,i,a=0){let o=n*.5,s=r*.5;e.quad(t(-o,-s,a),t(o,-s,a),t(o,s,a),t(-o,s,a),G,i)}function tm(e,t,n,r,i,a,o,s){let c=od(n,r,i,s?1:3);for(let n=0;n<c.length;n++){let r=c[n],i=c[(n+1)%c.length];e.quad(t(...r,o),t(...i,o),t(...i,a),t(...r,a),q)}}function nm(e,t){let{classic:n,trim:r,metal:i,size:a,low:o}=e,s=t?-1:1,c=n?.367:t?.376:.377,l=t?a.nose:a.tail,u=l-s*(n?.049:.007),d=(e,t,n)=>[e,c+t,u+n*s],f=[-.787,-.756,-.677,-.572,-.401,0,.401,.572,.677,.756,.787];W(i,(n?[[-.045,-.041],[-.045,-.018],[-.039,-.006],[-.022,0],[.021,0],[.04,-.008],[.047,-.024],[.047,-.07]]:[[-.059,-.066],[-.059,-.012],[-.052,-.004],[-.023,-.003],[.022,-.003],[.052,-.004],[.06,-.012],[.06,-.072]]).map(([e,t])=>f.map(n=>d(n,e,t-.012*(n/.787)**4))),{tint:()=>n?.79:.465}),r.box(0,c,u-s*.069,1.562,n?.064:.094,.075,K),n||(W(r,[[-.023,-.004],[-.018,.005],[.016,.005],[.022,-.004]].map(([e,t])=>f.map(n=>d(n,e,t-.012*(n/.787)**4))),{tint:()=>.014}),o||i.box(0,c-.047,u-s*.009,1.451,.004,.008,Y));for(let e of[-1,1]){let a=n?.791:.787,f=t?.218:.275;r.box(e*a,c,u+s*(.007-f*.5),.089,n?.105:.131,f,q,[0,e*s*.052,0],.014),o||r.box(e*.826,c,u-f*.564*s,.017,.045,f*.748,K),n&&(r.box(e*.463,c+.008,l-s*.046,.072,.173,.092,K,[s*.029,0,0],.017),o||r.box(e*.463,c+.005,l-s*.003,.048,.113,.007,2501941)),o||i.pipe(d(e*.593,0,-.023),d(e*.593,0,.004),.008,J,7)}if(t){for(let e of[-1,1]){let t=Q(e*.43,.302,-1.641,-1,.22);X(r,t,.181,.022,.008,K,.012),X(r,t,.151,.01,.004,nd,.016)}e.cfg.vinyl!==2&&(r.pipe([.442,.29,-1.577],[.442,.258,l+.032],.016,id),i.ring([.442,.248,l+.018],[0,0,1],.036,.008,0xde321c,14,5))}else o||(r.box(-.438,.28,l-.114,.17,.063,.058,K,null,.012),X(r,Q(-.438,.282,l-.082),.143,.049,.009,id,.005))}function rm(e,t){let{trim:n,metal:r,decals:i,size:a,wagon:o,classic:s,low:c}=e,l=t?s?.361:.369:o?.626:s?.609:.611,u=t?a.nose-.009:o?2.207:s?2.297:2.303,d=t?-1:1,f=!t&&o?.318:0,p=Q(0,l,u,d,f);if(n.box(0,l,u-d*.016,.548,.132,.031,K,[-Math.atan(f),0,0],c?0:.005),t&&s&&n.box(0,l,u+.045,.483,.088,.053,q),em(i,p,.522,.112,ed(0,768,560,122),.004),!c)for(let e of[-1,1]){let t=e*.236;r.pipe(p(t,0,.004),p(t,0,.008),.0045,Y,6)}}function im(e,t){let{metal:n,trim:r,emissive:i,size:a,low:o}=e,s=a.nose-.04,c=.485,l=o?16:30;r.pipe([t,c,a.front],[t,c,s],.106,K,l),r.pipe([t,.398,a.nose+.028],[t,.47,s],.024,K),n.ring([t,c,s],[0,0,1],.095,.009,J,l,4),X(i,Q(t,c,s,-1),.174,.174,.086,0xffce62,.009,o?4:8)}function am(e){let{trim:t,metal:n,decals:r,emissive:i,low:a,cfg:o,classic:s,size:c}=e,[l,u,d]=c.lamp,f=Q(0,u,d,-1,.108),p=o.lights===1?0xd2eeff:0xffdfa0,m=s?.686:.722,h=s?.19:.206;tm(t,f,1.497,h+.019,.024,-.087,.003,a),X(t,f,1.487,h+.013,.023,658961,.003),Z(t,f,1.497,h+.019,.024,.008,.009,q,3,.003),Z(s?n:t,f,m,h,.012,.009,.009,s?J:nd,2,.008);let g=s?8:6;for(let e=0;e<g;e++){let r=(e-(g-1)/2)*(.162/(g-1)),i=(e,t)=>f(e*(m*.5-.009),r+t,.016+.35*t),a=s?n:t;a.quad(i(-1,-.005),i(1,-.005),i(1,.004),i(-1,.004),s?Y:2435633),a.quad(i(-1,.004),i(1,.004),f(m*.5-.009,r+.009,.005),f(-m*.5+.009,r+.009,.005),s?J:4475731)}let _=s?18:8;for(let e=1;e<_;e++){let r=(e/_-.5)*(m-.014);(s?n:t).quad(f(r-.002,-.084,.009),f(r+.002,-.084,.009),f(r+.002,.084,.009),f(r-.002,.084,.009),s?J:nd)}if(X(t,f,.073,.114,.006,K,.021),Z(n,f,.065,.097,.006,.005,.004,J,2,.023),em(r,f,.056,.088,ed(482,903,78,116),.028),s)for(let e of[-1,1]){let r=Q(.532*e,u,d,-1);Z(t,r,.377,.196,.017,.011,.014,nd,3,.006),X(t,r,.356,.179,.009,K,.013);for(let r=0;r<2;r++){let o=e*(l-r*.185),s=a?18:32,c=Q(o,u,d,-1);t.pipe(c(0,0,.003),c(0,0,.028),.087,nd,s,.082),n.ring(c(0,0,.031),[0,0,1],.079,.0067,J,s,5),a||t.ring(c(0,0,.028),[0,0,1],.087,.0032,K,s,4),X(i,c,.146,.146,.072,r?0xd0c8b2:p,.034,a?4:9)}let o=Q(.627*e,.479,d+.031,-1,.18);tm(t,o,.178,.068,.016,-.054,.004,a),X(t,o,.178,.068,.016,K,.003),Z(n,o,.172,.063,.013,.005,.006,J,3,.005);let s=t=>(n,r,i)=>o(n-e*t,r,i);X(i,s(.025),.108,.048,.005,rd,.013),X(i,s(-.055),.046,.048,.004,0xe1e2d4,.013),X(t,Q(.155*e,.473,d+.038,-1,.21),.282,.039,.013,K,.004)}else for(let e of[-1,1]){let r=Q(.548*e,u,d,-1,.108);if(tm(t,r,.366,.188,.012,-.014,.013,a),Z(n,r,.366,.188,.012,.007,.006,Y,3,.013),X(t,r,.35,.175,.008,K,.016),X(i,Q(e*l,u,d,-1,.108),.274,.16,.009,p,.024),X(i,Q(e*.689,u,d,-1,.108),.069,.158,.008,rd,.024),Z(n,Q(e*l,u,d,-1,.108),.282,.168,.009,.004,.008,J,3,.021),!a)for(let t of[-1,1])n.pipe(r(e*.175,.062*t,.015),r(e*.175,.062*t,.023),.004,Y,7)}if(o.lights===2)for(let t of[-1,1])im(e,.269*t)}function om(e){let{paint:t,trim:n,metal:r,decals:i,emissive:a,brakes:o,reversing:s,classic:c,wagon:l,size:u,low:d}=e,f=l?2.201:c?2.291:2.304,p=l?.318:0,m=Q(0,.615,f,1,p);if(l){let e=Q(0,.611,f-.005,1,p);Z(n,e,1.117,.371,.022,.004,.002,K,3,.009),Z(t,e,.665,.191,.022,.014,-.008,0xeeefed,4,.014),n.box(0,.754,2.156,.264,.052,.084,q,[-.31,0,0],.009),em(i,Q(0,.757,2.202,1,.318),.202,.027,ed(265,904,201,41)),r.box(0,.455,2.273,.14,.043,.036,Y,[-.21,0,0],.005),n.box(0,.45,2.292,.104,.016,.014,K),r.pipe([0,.481,2.275],[0,.481,2.291],.012,J,10)}else{let a=(e,t,n)=>[e,t,u.rear+.028+n];ad(n,[a(-.668,.795,-.031),a(-.669,.747,-.018),a(-.644,.722,0),a(-.421,.722,.002),a(-.336,.722,.005),a(.34,.722,.005),a(.627,.722,.002),a(.654,.735,-.007),a(.671,.792,-.031)],.0037,K,5);let o=Q(0,.769,u.rear+.019);r.pipe(o(0,0,-.017),o(0,0,.006),.014,J,12),n.box(...o(0,0,.007),.004,.016,.002,K);let s=Q(.473,.764,u.rear+.022,1,.246);X(r,s,.254,.041,.005,Y,.006),em(i,s,.241,.033,ed(265,904,201,41),.009),c&&!e.coachbuilt?(tm(n,m,1.453,.235,.03,-.064,.005,d),X(n,m,1.441,.218,.021,1909287,.005),Z(r,m,1.453,.235,.03,.011,.01,J,4,.005),Z(r,m,.558,.148,.011,.005,.01,Y,3,.018)):c||(Z(t,m,.654,.197,.017,.018,-.019,0xf1f2f3,3,.002),Z(t,m,.616,.169,.012,.007,-.006,0xd9dadc,2,-.013))}if(!e.coachbuilt)for(let e of[-1,1]){let t=l?.662:c?.521:.526,i=(n,r,i)=>m(e*(t+n),r,i-(l?.013:0)),u=l?.17:c?.341:.382,f=l?.261:c?.166:.174;tm(n,i,u+.016,f+.016,.016,-.058,.015,d),X(n,i,u+.016,f+.016,.016,K,.013),Z(c?r:n,i,u+.011,f+.011,.016,.007,.009,c?J:nd,3,.015),X(n,i,u-.004,f-.004,.009,4328978,.024);let p=(e,t,n,r,a,o=G)=>X(e,(e,r,a)=>i(e+t,r+n,a),r,a,.005,o,.029,d?1:3);if(l)p(o,0,.083,.144,.071),p(o,-.039,-.041,.068,.168),p(a,.035,-.014,.071,.11,rd),p(s,.035,-.099,.07,.05);else if(c){if(p(a,.113,0,.092,.143,rd),p(o,-.034,.046,.19,.054),p(s,-.006,-.014,.134,.059),p(o,-.102,-.017,.052,.101),p(o,-.031,-.058,.189,.026),!d){X(n,(e,t,n)=>i(e-.195,t,n),.061,.157,.009,nd,.023);for(let e=-3;e<=3;e++)r.box(...i(-.198,e*.019,.026),.036,.003,.005,Y)}}else p(o,0,.04,.356,.072),p(a,.102,-.039,.152,.074,rd),p(s,-.033,-.039,.109,.074),p(o,-.137,-.039,.081,.074,0xbec2c5),Z(r,i,u-.006,f-.006,.011,.003,.002,Y,3,.023);if(!d)for(let e of[-1,1])r.pipe(i(e*(u*.5-.008),0,.021),i(e*(u*.5-.008),0,.031),.0039,Y,7)}}function sm(e){if(e.coachbuilt){let[,t,n]=e.size.lamp;if(em(e.decals,Q(0,t,n,-1,.055),.049,.077,ed(482,903,78,116),.041),e.cfg.lights===2)for(let t of[-1,1])im(e,.269*t);if(e.cfg.vinyl!==2){let t=e.size.nose;e.trim.pipe([.442,.29,-1.577],[.442,.281,t+.014],.012,id),e.metal.ring([.442,.248,t+.018],[0,0,1],.036,.008,0xde321c,14,5)}}else am(e);om(e);for(let t of[!0,!1])e.coachbuilt||nm(e,t),rm(e,t)}var cm=[`paint`,`trim`,`metal`,`emissive`,`brakes`,`reversing`,`beam`],lm=Float32Array.from({length:256},(e,t)=>new k().setRGB(t/255,0,0).convertSRGBToLinear().r);function um(e){let t=new DataView(e);if(t.getUint32(0)!==0x424c5431)throw Error(`Unknown panel library`);let n=[[],[],[]],r=6;for(let e=t.getUint16(4,!0);e>0;e--){let e=t.getUint8(r),i=t.getUint8(r+1),a=t.getUint8(r+2),o=t.getUint16(r+3,!0),s=t.getUint16(r+5,!0);r+=7;let c=r,l=r+14*o;if((r=l+s*2)>t.byteLength||!o||!s||s%3||!cm[i]||e<1||e>7||a>3)throw Error(`Broken panel`);for(let e=c+6;e<l;e+=14)if(!(t.getUint8(e)|t.getUint8(e+1)|t.getUint8(e+2)))throw Error(`Missing normal`);let u={v:t,kind:cm[i],flags:a,count:o,length:s,start:c,indices:l};for(let e=0;e<s;e++)if(t.getUint16(l+2*e,!0)>=o)throw Error(`Broken index`);for(let t=0;t<3;t++)e&1<<t&&n[t].push(u)}if(r!==t.byteLength||n.some(e=>cm.some(t=>!e.some(e=>e.kind===t))))throw Error(`Incomplete panel library`);return n}function dm(e,t){let n=new k(e.cfg.lights===1?0xd2eeff:0xffdfa0);for(let{v:r,kind:i,flags:a,count:o,length:s,start:c,indices:l}of t){if(a&1&&e.low||a&2&&e.cfg.vinyl===2)continue;let t=i===`beam`,u=t?e.emissive:e[i],d=u.p.length/3,f=c;for(let e=0;e<o;e++,f+=14){u.p.push(r.getInt16(f,!0)/1e4,r.getInt16(f+2,!0)/1e4,r.getInt16(f+4,!0)/1e4);let e=r.getInt8(f+6),i=r.getInt8(f+7),a=r.getInt8(f+8),o=1/Math.sqrt(e*e+i*i+a*a);u.n.push(e*o,i*o,a*o),t?u.col.push(n.r,n.g,n.b):u.col.push(lm[r.getUint8(f+9)],lm[r.getUint8(f+10)],lm[r.getUint8(f+11)]),u.uv.push(r.getUint8(f+12)/255,r.getUint8(f+13)/255)}for(let e=0;e<s;e++)u.idx.push(d+r.getUint16(l+2*e,!0))}}async function eh(){if(typeof DecompressionStream!=`function`)return null;let e=new AbortController,t=setTimeout(()=>e.abort(),7500);try{let t=await fetch(new URL(new URL(`coachwork-C4llhdIx.bin`,import.meta.url).href,``+import.meta.url),{signal:e.signal});if(!t.ok||!t.body)return null;let n=t.body.pipeThrough(new DecompressionStream(`gzip`));return um(await new Response(n).arrayBuffer())}catch{return null}finally{clearTimeout(t)}}function th(e,t,n,r,i={}){let a=new ut({vertexColors:!0,side:2,envMap:e,combine:1,reflectivity:n,color:t,shininess:r,specular:6714234,...i});return a.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <envmap_fragment>`,ur.envmap_fragment.replace(/reflectivity/g,`(reflectivity+(1.0-reflectivity)*0.76*pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),4.0))`))},a}function nh(){return M(256,512,e=>{let t=e.createImageData(256,512),n=t.data;for(let e=0;e<512;e++)for(let t=0;t<256;t++){let r=4*(e*256+t),a=Math.abs(t-128),o=Math.abs(e-256),s=Math.hypot(Math.max(0,a-56),Math.max(0,o-181)),c=1-i(6,68,s),l=1-i(5,20,Math.hypot(a-67,o-116));n[r]=n[r+1]=n[r+2]=255,n[r+3]=Math.round(255*Math.max(l,c))}e.putImageData(t,0,0)})}function rh(e,t){let n=new O({uniforms:{sunShift:{value:new A},steering:{value:new ri(1,0,1,0)}},transparent:!0,depthWrite:!1,vertexShader:`
      varying vec2 q;
      void main(){
        q=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec2 q;
      uniform vec3 sunShift;
      uniform vec4 steering;
      float contact(vec2 p,vec2 halfSize,float blur){
        vec2 d=max(vec2(0.),abs(p)-halfSize);
        return 1.-smoothstep(.0,blur*blur,dot(d,d));
      }
      void main(){
        vec2 floorPt=q-vec2(0.,${t.center});
        float soft=contact(floorPt+sunShift.xy,vec2(.55,1.57),.88);
        float ao=contact(floorPt,vec2(.382,1.485),.782);
        float front=q.y-${`(`+D[0]+`)`};
        float rear=q.y-${D[1]};
        bool turn=abs(front)<abs(rear);
        vec2 w=vec2(q.x-sign(q.x)*(turn?${s[0]}:${s[1]}),turn?front:rear);
        if(turn){
          vec2 sc=q.x<0.?steering.xy:steering.zw;
          w=vec2(dot(sc,w),dot(vec2(-sc.y,sc.x),w));
        }
        vec2 tire=w*vec2(5.9,4.52);
        float r2=dot(tire,tire);
        float tyre=1./(1.+r2*r2);
        float opacity=1.-(1.-.625*ao)*(1.-soft*sunShift.z)*(1.-.992*tyre);
        gl_FragColor=vec4(mix(vec3(.009,.015,.031),vec3(.001,.002,.005),tyre),opacity);
        #include <colorspace_fragment>
      }`}),r=new tt(3.92,5.98);r.rotateX(-Math.PI/2),r.translate(0,.018,t.center);let i=new ct(r,n);return i.renderOrder=1,e.add(i),i}function ih(e,n,r,i=!1,a=!1){let o=new j,s=new j,u=new j,d=h(n),f=l(d),p=g[d.paint][1],m=r.env,_=t(d.model),v=r.coachwork?.[d.model],y={paint:new N(th(m,p,.054,125,{specular:3951195})),trim:new N(F()),driver:new N(F()),metal:new N(th(m,0xffffff,.69,117,{specular:0x98a4ac})),size:_,glass:new N(th(m,1188152,.157,121,{transparent:!0,opacity:.798,depthWrite:!0,specular:3950418})),decals:new N(F({map:du(d,a?`far`:i),alphaTest:.42,alphaToCoverage:!0,polygonOffset:!0,polygonOffsetFactor:-.3,polygonOffsetUnits:-1})),emissive:new N(P()),brakes:new N(P({color:0xd62012})),reversing:new N(P({color:0xbfc5c8})),classic:d.model===1,wagon:d.model===2,coachbuilt:!!v,low:i,cfg:d};v&&d.vinyl!==2&&(y.printOnSteel={value:y.decals.mat.map});let b=sl(y,r);(function(e,t,n){e.customProgramCacheKey=()=>t?`baltym-twins`:`baltym-rect`,e.onBeforeCompile=e=>{e.uniforms.dusk=n.dusk,e.vertexShader=`varying vec2 lightUV;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
lightUV=uv;`),e.fragmentShader=`varying vec2 lightUV;uniform float dusk;
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
     vec2 p=lightUV-.5;
     float marker=1.-smoothstep(.32,.6,diffuseColor.g);
     float twin=${t?`1.`:`0.`};
     float roundLens=max(twin,step(.96,diffuseColor.r)*step(.35,diffuseColor.g)*(1.-step(.16,diffuseColor.b)));
     vec2 q=p*vec2(mix(1.57,1.,roundLens),1.);
     float rim=mix(max(abs(p.x),abs(p.y)),length(p),roundLens*(1.-marker));
     float bulb=exp(-52.*dot(q,q));
     vec2 grid=lightUV*mix(vec2(mix(19.,12.,roundLens),5.),vec2(8.,13.),marker);
     vec2 aa=clamp(1.-fwidth(grid),0.,1.);
     vec2 rib=cos(grid*6.283185)*aa;
     float r=length(q+vec2(.008*rib.x,.012*rib.y));
     float reflector=smoothstep(.05,.207,r)*(1.-smoothstep(.29,.367,r));
     float lip=1.-smoothstep(.009,.038+fwidth(r),abs(r-.367));
     float plate=.12+.34*reflector+.071*rib.x+.047*rib.y+.16*step(.02,-p.y);
     plate+=.37*(1.-smoothstep(.009,.043,abs(p.y+.194)))*smoothstep(.02,.4,abs(q.x));
     float beam=.21+.32*dusk+1.86*bulb;
     float seam=1.-smoothstep(.437,.518,rim);
     vec3 neutral=vec3(.72,.805,.87);
     vec3 lamp=mix(neutral,diffuseColor.rgb,.12+.23*dusk)*plate;
     lamp+=diffuseColor.rgb*beam*(.23+.67*reflector)+vec3(.58,.67,.71)*lip*.74;
     lamp=lamp*(.29+.71*seam)+vec3(1.35,1.26,1.13)*bulb;
     vec3 blinker=diffuseColor.rgb*(.71+.27*rib.x+.12*rib.y+.43*bulb)*(.26+.74*seam);
     float glint=1.-smoothstep(.01,.036+fwidth(p.y),abs(p.y-.315+.11*p.x));
     outgoingLight=mix(lamp,blinker,marker)+vec3(.145,.19,.24)*(glint+.53*smoothstep(.28,.48,p.y))*seam;
     #include <opaque_fragment>
  `)}})(y.emissive.mat,y.classic,r.ice),cl(y.brakes.mat),cl(y.reversing.mat);for(let e of[y.paint,y.trim,y.metal,y.glass,y.decals])ou(e.mat,r.ice);let x=su(u,d,r.ice);o.add(s),s.add(u),e.add(o),s.position.z=-D[0]-ee*(1-f.front);let S=new j;u.add(S);let C=cd(u,y,a?r.ice:null,!0),w,T,E,te=()=>{if(a){let e=y.decals.mat.map;y.decals.mat.map=du(d,!0),y.printOnSteel&&(y.printOnSteel.value=y.decals.mat.map),e.dispose()}rp(y),dp(y),sm(y),v&&dm(y,v);for(let e of Object.values(y)){if(!(e instanceof N))continue;let t=e.finish(S);e===y.driver&&(w=t,E=ap(t,e.joints),e.joints=null),e.p=e.n=e.col=e.idx=e.uv=null}T=sf(s,d,i?ou(F(),r.ice):function(e,t){let n=t?`steelTyre`:`sportTyre`,r=e[n]??(e[n]=ld(t)),i=new ut({side:2,vertexColors:!0,shininess:28,specular:2698545});return i.customProgramCacheKey=()=>`tyre-surface-v1`,i.onBeforeCompile=e=>{e.uniforms.tireMap={value:r},e.vertexShader=`varying vec3 wheelLocal;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
wheelLocal=position;`),e.fragmentShader=`varying vec3 wheelLocal;uniform sampler2D tireMap;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
     #include <color_fragment>
     float r=length(wheelLocal.yz);
     if(r>.208){
       float angle=atan(wheelLocal.z,wheelLocal.y)*.159154943;
       float band=clamp(.75-wheelLocal.x*2.27,.507,.993);
       float side=clamp((r-.196)*5.,.016,.49);
       float t=smoothstep(.27,.285,r);
       float pattern=texture2D(tireMap,vec2(angle+.5, t>.5?band:side)).r;
       float stud=smoothstep(.782,.989,pattern)*t;
       float cuts=mix(.27,1.4,smoothstep(.23,.66,pattern));
       diffuseColor.rgb=diffuseColor.rgb*cuts+vec3(.41,.425,.445)*stud;
     }
   `)},ou(i,e.ice),i}(r,d.wheels===4),i,y.metal.mat)};a?(S.visible=!1,C(!0)):te();let ne=null,re=i?null:oo(u,r),ie=rh(s,_);o.name=`ВАЗ-`+f.id;let ae=new A;return{group:o,coachbuilt:y.coachbuilt,body:u,cfg:d,shadow:ie,beams:x,center:s.position.z,windscreen:re,update(e,t,n,s=!1,l=0,f=null){b(e,l,f?.show),f&&re?.update(l,s,f,e),s&&!i&&(ne??(ne=ol(u,r,d))),ne?.update(e,s,f,l),w&&(w.visible=!s),y.decals.mat.visible=!s,y.glass.mat.visible=!s,o.position.set(e.x,0,e.z),o.rotation.y=-e.yaw;let p=c(e,d.springs);u.rotation.set(p.pitch,0,p.roll),u.position.y=p.y,ae.copy(t.position).sub(o.position);let m=ae.lengthSq();if(i){let e=f?.performance??2,n=a?[16,22,28][e]:e===0?20:32,r=(f?.px||0)*.5*t.projectionMatrix.elements[5],i=a?[68,51,42][e]:e===0?59:36,o=Math.max(n,r/i),s=m<(S.visible?o*1.085:o)**2;s&&!T&&(!f||f.detailBudget>0?(f&&f.detailBudget--,te()):s=!1),s!==S.visible&&(S.visible=s,C(!s))}T?.(e,S.visible&&!s),S.visible&&!s&&E?.(e);let h=Math.cos(e.yaw),g=Math.sin(e.yaw),_=Math.max(e.brake,e.hand);y.brakes.mat.color.set(_>.19?0xff4931:0xdc160d),y.reversing.mat.color.set(e.gear<0?0xfff9db:9149087);let v=r.ice.dusk.value;x.visible=!s&&m<115**2;let ee=x.material.uniforms;ee.brake.value=_,ee.cones.value=+((!f?.show||v>.22)&&(!a||m<5625)),ie.visible=m<9025&&!s;let D=ie.material.uniforms;D.sunShift.value.set(.47*(n.x*h+n.z*g),.47*(-n.x*g+n.z*h),(f?.performance===0?.38:.16)-.092*v),D.steering.value.set(Math.cos(e.steerL),Math.sin(e.steerL),Math.cos(e.steerR),Math.sin(e.steerR))},dispose(){re?.dispose(),ne?.dispose?.(),to(o)}}}var ah={x:0,z:0,vx:0,vz:0,v:0,off:0,yaw:0,roll:0,pitch:0,steerL:-.27,steerR:-.25,frontSpin:0,rearSpin:0,brake:0,hand:0,gear:1,speed:0,spin:0,beta:0},oh=[{name:`Рассвет`,tint:0xfff8f2,fog:0xced7de,sun:0xffdbac,power:2.03,top:0xe6f1ff,fill:1.94,snow:0xcbdbec,dir:[.71,.117,.703],flakes:.34},{name:`День`,tint:0xc7e7ff,fog:0xb0cfe3,sun:0xfff6e3,power:1.58,top:0xd7eeff,fill:2.32,snow:0xccdfef,dir:[.6,.41,-.82],flakes:.87},{name:`Закат`,tint:0xffbca1,fog:0xf2bfa4,sun:0xffad70,power:2.32,top:0xc8daff,fill:1.75,snow:0xcfc9e0,dir:[-.34,.11,-.93],flakes:.22},{name:`Ночь`,tint:3493240,fog:3491938,sun:0xa4c5ff,power:.57,top:0xc1d5ff,fill:.58,snow:3162462,dir:[-.71,.263,.68],flakes:.67},{name:`Сумерки`,tint:0x98bdd9,fog:5401993,sun:0xffe6ce,power:1.42,top:0xdceaff,fill:1.51,snow:0x9aafc8,dir:[-.59,.23,-.78],flakes:.36}];function sh(e){if(e!==`lake`){let t=new lr(new Uint8Array([...e===`nor_gl`?[128,128,255]:[132,132,132],255]),1,1);return t.needsUpdate=!0,t}let t=document.createElement(`canvas`);t.width=256,t.height=128;let n=t.getContext(`2d`),r=n.createLinearGradient(0,12,0,62);return r.addColorStop(0,`#5e82ac`),r.addColorStop(.7,`#c0d1df`),r.addColorStop(1,`#f4f3ec`),n.fillStyle=r,n.fillRect(0,0,256,128),new cr(t)}async function ch(e,t){let n;try{return await Promise.race([e.loadAsync(`./`+t+`.webp`),new Promise((e,t)=>{n=setTimeout(t,4500)})])}catch{return sh(t)}finally{clearTimeout(n)}}async function lh(){let e=new lt,[t,n,r]=await Promise.all([`lake`,`nor_gl`,`disp`].map(t=>ch(e,t)));t.colorSpace=rt,t.wrapS=et;for(let e of[n,r])e.wrapS=e.wrapT=et,e.anisotropy=1;let i={sky:t,normal:n,disp:r,glow:eo(),contact:nh()};for(let e of Object.values(i))e.userData.shared=!0;return i}function uh(e,t){let n=new A,r=new en(0xd3ecff,9608117,1.65),i=new nr(0xffd6a0,2),a=new nr(0xc1defe,.64);e.add(r,i,a);let o=new O({depthTest:!0,depthWrite:!1,side:1,uniforms:{panorama:{value:t.sky},uSun:{value:n},tint:{value:new k},fogTint:{value:new k},warm:{value:1},night:{value:0},twilight:{value:0}},vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,fragmentShader:`
      uniform sampler2D panorama;
      varying vec3 ray;
      uniform vec3 uSun,tint,fogTint;
      uniform float warm,night,twilight;
      float cellHash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float stars(vec2 sky){
        vec2 p=sky*vec2(163.,152.);
        vec2 cell=floor(p);
        float random=cellHash(cell);
        vec2 delta=fract(p)-.2-.6*vec2(cellHash(cell-4.1),cellHash(cell*.93+7.1));
        float size=.028+.091*pow(random,4.);
        float footprint=clamp(fwidth(p.y),.067,1.);
        float visibility=size/(size+footprint);
        return smoothstep(.891,1.,random)*(1.-smoothstep(0.,size+footprint*.82,length(delta)))*visibility;
      }
      void main(){
        vec3 d=normalize(ray);
        vec3 center=normalize(vec3(uSun.x,0.,uSun.z));
        float ang=atan(dot(d,vec3(-center.z,0.,center.x)),dot(d,center));
        float el=asin(clamp(d.y,-1.,1.));
        vec3 tex=texture2D(panorama,vec2(.604-ang*.15915494,.552+max(el,0.)*.281)).rgb;
        vec3 base=tex*tint*1.21;
        vec3 sky=mix(base, vec3(.20,.40,.71)*tint, smoothstep(.06,.59,d.y)*.47);
        float dl=distance(d,uSun);
        float strip=exp(-abs(el)*6.);
        sky+=vec3(.98,.32,.09)*strip*warm*(.04+.32*exp(-dl*2.));
        sky=mix(sky,fogTint,.76*(1.-smoothstep(-.05,.082,d.y)));
        float aa=max(.001,fwidth(dl)*.67);
        float size=mix(.017,.024,night);
        float disk=1.-smoothstep(size-aa,size+aa,dl);
        vec3 shine=vec3(1.,.53,.19);
        sky+=mix(shine,vec3(.6,.75,1.),night)*((exp(-dl*8.)*.74+exp(-dl*29.)*.8)*warm + .17*exp(-dl*11.));
        sky+=disk*vec3(2.,1.27,.86);
        sky+=vec3(1.,.61,.26)*exp(-length(vec2(ang*1.7,(d.y-uSun.y)*25.))*1.6)*warm*.13;
        if(twilight>.5) {
          float band=1.-smoothstep(.012,.59,d.y);
          vec3 blue=mix(vec3(.029,.082,.163),vec3(.158,.247,.338),band);
          float cloud=dot(tex,vec3(.26,.61,.13));
          sky=blue*(.65+.69*cloud)+tex*vec3(.054,.058,.062);
          sky+=vec3(.29,.127,.052)*exp(-abs(d.y-.055)*12.)*exp(-dl*1.75);
          sky=mix(sky,fogTint,.68*(1.-smoothstep(.0,.095,d.y)));
        }
        if(night>.5) {
          float lift=1.-smoothstep(.03,.62,d.y);
          vec3 dark=mix(vec3(.002,.005,.019),vec3(.021,.05,.117),lift);
          dark+=tex*vec3(.018,.025,.042)*(.55+.45*lift);
          // A quiet band of winter sky, fixed to the horizon as the camera turns.
          float band=.265+.096*sin(ang*3.+.8)+.042*sin(ang*7.-.61)+.018*sin(ang*14.);
          float curtain=.5+.21*sin(ang*13.)+.09*cos(ang*23.)+.035*sin(ang*71.+d.y*5.);
          float glow=exp(-max(d.y-band,0.)*6.-abs(min(d.y-band,0.))*37.);
          dark+=vec3(.012,.079,.071)*glow*curtain*(.5+.5*cos(ang-1.));
          dark+=vec3(.66,.79,1.)*stars(vec2(ang,el))*.81*smoothstep(.09,.37,d.y);
          sky=mix(dark,fogTint,.72*(1.-smoothstep(.005,.148,d.y)));
          sky+=vec3(.33,.56,1.)*(.084*exp(-dl*4.)+.24*exp(-dl*22.)+.35*exp(-dl*58.));
          float detail=.83+.10*sin(d.z*411.+sin(d.x*233.))*cos(d.y*265.);
          sky=mix(sky,vec3(.86,.93,1.)*detail+.135,disk);
        }
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`}),s=new ct(new sn(1,32,16),o);s.renderOrder=20,s.frustumCulled=!1,e.add(s);let c=new ni(128,{generateMipmaps:!0,minFilter:or});t.env=c.texture,t.env.userData.shared=!0;let l=new tr(.15,1100,c);function u(t=0){let s=oh[t];e.fog=new li(s.fog,[.00365,.00451,.00372,.00515,.00528][t]),e.background=new k(s.fog),n.set(...s.dir).normalize(),i.color.set(s.sun),i.intensity=s.power,i.position.set(n.x,Math.max(.31,n.y),n.z).normalize().multiplyScalar(150),a.position.set(-n.x,.4,-n.z).multiplyScalar(80),r.color.set(s.top),r.intensity=s.fill,a.intensity=t===3?.42:.64;let c=o.uniforms;c.tint.value.set(s.tint),c.fogTint.value.set(s.fog),c.warm.value=[.63,.18,1.08,0,.08][t],c.night.value=+(t===3),c.twilight.value=+(t===4)}return u(0),{sun:n,set:u,sky:s,capture:l,cube:c}}var dh=g.map(([,e])=>new k(e));function eg(e,t,n,r,i){e.set(-n/r,t/r,t/i,n/i)}function tg(e,n,r,a,o=0){let s=e.carLight.value[n],c=e.headSpot.value[n],l=t(r),u=(a.x-s.x)*s.z+(a.z-s.y)*s.w,d=u>0,[f,p,m]=d?l.lamp:l.tailLamp,h=s.x-m*s.z-a.x,g=s.y-m*s.w-a.z,_=Math.sqrt(h*h+g*g),v=dh[o]??dh[0],y=(s.x-a.x)**2+(s.y-a.z)**2,b=i(.62,4.6,y)*(1-i(961,4225,y));e.coats.value[n].set(v.r,v.g,v.b,b);let x=(d?1:-1)*(u+m)/Math.max(.01,_),S=i(.01,.57,x)*(1-i(23,47,_));if(c.set(0,0,0,0),!S||a.y<=0)return;let C=a.y/(a.y+p);c.set(a.x+C*h,a.z+C*g,C*f,(d?1:-1)*S);let w=_/(a.y+p);eg(e.headAxes.value[n],h/_,g/_,.086+C*.112+_*.006,.17+Math.min(2.4,.065*w+.012*w*_))}function ng(e,t,n,r,i,a){let o=t.y/(t.y+.53),s=t.x+(n.x-t.x-.28*n.z)*o,c=t.z+(n.y-t.z-.28*n.w)*o;if(a.set(0,0,0),i){e.iceX=s,e.iceZ=c;return}let l=e.iceX-s,u=e.iceZ-c;if(!(l*l+u*u<2.25))return;let d=r.elements;a.set(d[0]*l+d[8]*u,d[1]*l+d[9]*u,d[3]*l+d[11]*u)}var rg=class{constructor(){this.local=[],this.visible=[]}update(e,t,n,r){let a=this.local,o=this.visible;a.length=o.length=0;let s=n.position;n.updateMatrixWorld();let c=n.matrixWorldInverse.elements,l=n.projectionMatrix.elements,u=r.dusk.value;for(let n of e){let e=(n.x-t.x)**2+(n.z-t.z)**2;if(n.d2=e,a.length<3||e<a[2].d2){let t=Math.min(a.length,2);for(;t&&e<a[t-1].d2;)a[t]=a[t-1],t--;a[t]=n}if(u<=.2||s.y<=0)continue;let r=n.x-s.x,d=n.z-s.z,f=s.y/(n.h+s.y),p=f*r,m=f*d,h=-(c[2]*p-c[6]*s.y+c[10]*m);if(h<.01)continue;let g=l[0]*(c[0]*p-c[4]*s.y+c[8]*m)/h-l[8];if(Math.abs(g)>1.65)continue;let _=l[5]*(c[1]*p-c[5]*s.y+c[9]*m)/h-l[9],v=Math.sqrt(r*r+d*d),y=(1-i(.89,1.65,Math.abs(g)))*(1-i(.94,2.7,Math.abs(_)))*(1-i(56,165,v))/(1+157e-6*v*v+.16*g*g);if(!y||v<.02||o.length>=5&&y<=o[4].brightness)continue;n.brightness=y,n.range=v,n.project=f;let b=Math.min(o.length,4);for(;b&&y>o[b-1].brightness;)o[b]=o[b-1],b--;o[b]=n}for(let e=0;e<2;e++){let t=a[e],n=r.fixtures.value[e];t?n.set(t.x,t.h,t.z):n.set(0,120,0)}let d=o[4]?.brightness||0;r.towers.value=Math.min(4,o.length);for(let e=0;e<r.towers.value;e++){let t=o[e],n=t.range,a=t.project,c=t.x-s.x,l=t.z-s.z,u=n*a,f=t.brightness*i(0,.056,t.brightness-d);r.towerSpot.value[e].set(s.x+a*c,s.z+a*l,f,+!!t.cool),eg(r.towerAxes.value[e],c/n,l/n,.073+.48*a+.016*u,.59+.173*u+Math.min(9,.057*u*n/(t.h+s.y)))}}},ig=e=>(e?.layers.enable(2),e),ag=`
 uniform highp sampler2DShadow localDepth;
 uniform mat4 sunProjection;
 uniform vec2 penumbra;
 float castShade(vec3 worldPoint){
    if(penumbra.y<=0.)return 0.;
    vec3 co=(sunProjection*vec4(worldPoint,1.)).xyz*.5+.5;
    float fade=1.-smoothstep(.36,.497,max(abs(co.x-.5),abs(co.y-.5)));
    if(fade<=.001)return 0.;
    co.z-=.00042;
    // Four rotated PCF taps, each using the depth texture's bilinear compare.
    vec2 p=vec2(.879,.43)*penumbra.x;
    vec2 q=vec2(-p.y,p.x);
    float visibility=texture(localDepth,co+vec3(p,0.))+texture(localDepth,co-vec3(p,0.))+
       texture(localDepth,co+vec3(q,0.))+texture(localDepth,co-vec3(q,0.));
    return penumbra.y*fade*(1.-visibility*.25);
 }`,og=class{constructor(){let e=new rr(1,1,er);e.compareFunction=515,e.minFilter=e.magFilter=oe,this.target=new ar(1,1,{depthTexture:e,generateMipmaps:!1}),this.camera=new di(-1,1,1,-1,.25,152),this.camera.layers.set(2),this.depthMaterial=new nt({side:2,colorWrite:!1}),this.uniforms={localDepth:{value:e},sunProjection:{value:new ot},penumbra:{value:new oi}},this.light=new A,this.center=new A}disable(){this.uniforms.penumbra.value.y=0}draw(e,t,n){if(!n){this.disable();return}let{renderer:r,scene:i,show:a}=e,o=this.camera,s=e.lighting.sun,c=n===2?1280:768,l=a?11:n===2?28:20,u=2*l/c,d=this.uniforms.sunProjection.value;this.light.set(s.x,Math.max(.31,s.y),s.z).normalize();let f=a?0:Math.min(6.2,t.speed*.29),p=this.center.set(t.x+Math.sin(t.yaw-t.beta)*f,0,t.z-Math.cos(t.yaw-t.beta)*f);o.position.copy(this.light).multiplyScalar(76),o.lookAt(0,0,0),o.updateMatrixWorld(),p.applyMatrix4(o.matrixWorldInverse),p.x=Math.round(p.x/u)*u,p.y=Math.round(p.y/u)*u,p.applyMatrix4(o.matrixWorld),o.position.add(p),o.left=o.bottom=-l,o.right=o.top=l,o.updateProjectionMatrix(),o.updateMatrixWorld(),d.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),this.target.setSize(c,c);let m=i.overrideMaterial;i.overrideMaterial=this.depthMaterial,r.setRenderTarget(this.target),r.render(i,o),r.setRenderTarget(null),i.overrideMaterial=m,this.uniforms.penumbra.value.set((a?1.64:1.18)/c,[.46,.38,.48,.19,.26][e.theme])}};function sg(){return M(1024,1024,(e,t,r)=>{let i=v(432);e.fillStyle=`#7f0000`,e.fillRect(0,0,t,r);for(let n=0;n<14e3;n++){let n=i()*t,a=i()*r,o=i()**4*10+.7;e.fillStyle=`rgba(`+(i()<.54?255:0)+`,0,0,`+(.03+i()*.22)+`)`,e.fillRect(n,a,o*.5,o*.6)}e.lineCap=`round`;for(let a=0;a<178;a++){let a=i()*t,o=i()*r,s=i()*n,c=Math.cos(s),l=Math.sin(s),u=20+i()**2*234,d=(i()-.5)*u*.16,f=2+Math.floor(i()*6);for(let t=0;t<f;t++){let n=t*1.97+i()*1.84,r=i()*.56,s=Math.min(1,r+.16+i()*.71);e.beginPath();for(let t=0;t<7;t++){let f=r+(s-r)*t/6,p=n+d*f*f+.34*i();e.lineTo(a+c*f*u-l*p,o+l*f*u+c*p)}e.lineWidth=.54+i()*.76,e.strokeStyle=`rgba(178,255,0,`+(.11+i()*.52)+`)`,e.stroke()}}function a(t,n,r,o,s){for(let c=0;c<o;c++){let l=1-c/o,u=(3+i()*24)*Math.min(s,1.4);r+=(i()-.5)*.87;let d=Math.sin(r)*u,f=Math.cos(r)*u;e.beginPath(),e.moveTo(t,n),e.lineTo(t+d,n+f),e.lineWidth=.55+s*l*2.3,e.strokeStyle=`rgba(28,0,88,`+.59*l+`)`,e.stroke(),e.lineWidth=.41+s*l*.7,e.strokeStyle=`rgba(198,255,0,`+.82*l+`)`,e.stroke(),t+=d,n+=f,s>1&&i()<.32&&a(t,n,r+(i()<.5?-1:1)*(.61+i()),6,s*.42)}}for(let e=0;e<11;e++){let e=90+i()*(t-180),o=90+i()*(r-180),s=i()*n;a(e,o,s,12,1.62),a(e,o,s+Math.PI*.92,9,1.15),a(e,o,s+Math.PI*1.35,6,.83)}for(let a=0;a<108;a++){let a=i()*t,o=i()*r;for(let t=0;t<19;t++){let t=i()*n,r=i()**2*24,s=.36+1.98*i()**4;e.beginPath(),e.arc(a+Math.cos(t)*r,o+Math.sin(t)*r,s,0,n),e.fillStyle=`rgba(206,235,0,`+(.08+.45*i())+`)`,e.fill()}}for(let a=0;a<18;a++){let a=380+i()*1700,o=i()*n,s=i()*t+Math.cos(o)*a,c=i()*r+Math.sin(o)*a;for(let t=0;t<6;t++)e.beginPath(),e.arc(s,c,a+t*2.5,0,n),e.strokeStyle=`rgba(90,0,255,`+(.047+i()*.15)+`)`,e.lineWidth=1+i()*4,e.stroke()}},{srgb:!1,repeat:!0})}var cg=`
  uniform mat4 uMatrix;
  varying vec2 vUv;
  varying vec3 p;
  varying vec4 refl;
  void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    vUv=uv;
    refl=uMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,lg=`
  varying vec2 vUv;
  varying vec3 p;
  varying vec4 refl;
  uniform sampler2D scratches, snowNormal, heightTex, mirrorTex;
  uniform vec3 sun, snowColor,fogColor,sunTint;
  uniform float surface,mirrorPower,haze;
  ${au}
  ${ag}
  uniform vec3 poles, rink, fixtures[2];
  uniform float clock;

  
  uniform int towers;
  uniform float glints,held;
  uniform vec3 shifts[4];
  uniform vec4 coats[4],towerSpot[4],towerAxes[4],headSpot[4],headAxes[4];
  vec2 localSpot(vec2 d,vec4 axis){
    return vec2(dot(d,axis.xy),dot(d,axis.zw));
  }
  float filament(vec2 q){
    float r2=dot(q,q);
    float center=1./(1.+r2);
    return center*(.18+.82*center);
  }
  // A two-height approximation to the reflected floor pan and beltline.
  // On low settings the ice shader needs no second scene render. On other
  // tiers the same mask keeps a bright tower from shining through a car.
  vec4 chassisReflection(vec2 p, vec2 noise, out vec3 shift){
    shift=vec3(0.);
    vec4 body=vec4(0.);
    vec2 slope=(p-cameraPosition.xz)/max(.33,cameraPosition.y);
    vec2 low=p+.207*slope+.107*noise;
    vec2 high=p+.59*slope+.179*noise;
    for(int i=0;i<4;i++){
      if(i>=lightsOn)break;
      vec4 car=carLight[i];
      vec2 right=vec2(-car.w,car.z);
      vec2 d=low-car.xy;
      vec2 e=high-car.xy;
      vec2 bed=vec2(dot(d,right),dot(d,car.zw)+.28);
      vec2 belt=vec2(dot(e,right),dot(e,car.zw)+.28);
      vec2 engine=max(abs(bed)-vec2(.51,1.53),0.);
      vec2 skin=max(abs(belt)-vec2(.439,1.515),0.);
      float under=1.-smoothstep(.0,.59,dot(engine,engine));
      float panel=1.-smoothstep(.0,.73,dot(skin,skin));
      float visible=max(under,panel)*coats[i].w;
      if(visible>body.w){
        if(held>.5)shift=shifts[i]*smoothstep(.0,.54,visible);
        float paint=panel*(1.-.83*under);
        vec3 shade=vec3(.013,.022,.039)*(1.-.58*dusk);
        body=vec4(shade+coats[i].rgb*paint*(.64-.33*dusk),visible);
      }
    }
    return body;
  }
  vec3 iceGlints(vec2 p, vec2 flurry, float occlusion){
    vec3 light=vec3(0.);
    for(int i=0;i<4;i++){
      if(i>=towers)break;
      vec4 spot=towerSpot[i];
      vec2 d=localSpot(p-spot.xy,towerAxes[i])+flurry;
      float glare=filament(d);
      vec3 lamp=mix(vec3(1.,.61,.297),vec3(.64,.819,1.),spot.w);
      light+=mix(lamp,vec3(1.),glare*.46)*glare*spot.z*dusk*3.85;
    }
    light*=1.-.95*occlusion;
    for(int i=0;i<4;i++){
      if(i>=lightsOn)break;
      vec4 spot=headSpot[i];
      if(spot.w==0.)continue;
      vec4 ax=headAxes[i];
      vec2 d=localSpot(p-spot.xy,ax)+flurry*.83;
      vec2 space=localSpot(vec2(-carLight[i].w,carLight[i].z)*spot.z,ax);
      float streak=filament(d+space)+filament(d-space);
      vec4 bulb=beam[i];
      vec3 lit=spot.w>0.?
        mix(vec3(1.,.805,.571),vec3(.52,.815,1.),bulb.x)*bulb.y*(.73+1.65*dusk):
        vec3(1.,.029,.007)*(.183+.53*dusk+.96*bulb.z)+vec3(.89,.86,.635)*bulb.w;
      light+=lit*(abs(spot.w)*streak);
    }
    return light;
  }


  // Overlapping headlights can easily exceed the display's white point.
  // A smooth shoulder leaves the dark lake and the falloff of one beam
  // intact while preserving the colour and texture between two cars.
  vec3 exposeSnow(vec3 color){
    if(dusk<.5)return color;
    vec3 over=max(color-.46,vec3(0.));
    return color-over*over/(over+.54);
  }

  void main(){
    vec3 cam=cameraPosition-p;
    float dist=length(cam);
    vec3 eye=cam/max(.001,dist);
    vec2 q=p.xz;
    vec2 tiny=texture2D(snowNormal,q*.53).xy*2.-1.;
    vec2 n=texture2D(snowNormal,q*.0881).xy*2.-1.;
    float flake=texture2D(heightTex,q.yx*.066).r;
    float h=texture2D(heightTex,q*.0165).r;
    vec3 snowN=normalize(vec3(tiny.x*.76+n.x,1.,-(tiny.y*.76+n.y)));
    float lit=dot(sun,snowN)*.59+.748;
    vec3 diffuse=snowColor*(.95+.29*(flake-.47)+.24*(h-.55))*lit;
    float fog=1.-exp(-haze*haze*dist*dist);
    vec3 shade=1.-vec3(1.,.87,.68)*castShade(p);
    // Beyond the banks there is no exposed ice. Skip the mirror, cracks,
    // stud marks and specular work for the entire snow-covered lake.
    if(surface<.5){
      vec3 plain=diffuse*shade+lightSpill(p,snowN,1.)*(.72+.45*flake);
      gl_FragColor=vec4(mix(exposeSnow(plain),fogColor,fog),1.);
      #include <colorspace_fragment>
      return;
    }

    vec3 grain=texture2D(scratches,q*.082).rgb;
    vec3 micro=texture2D(scratches,mat2(.203,.174,-.174,.203)*q+vec2(.41,.09)).rgb;
    float edge=abs(vUv.x*2.-1.);
    float worn=texture2D(scratches,vUv*vec2(.92,1.26)).b;
    // Hoarfrost collects at the snowbank and in shallow hollows. A thin
    // film remains translucent. Packed tyre lanes expose the darker ice.
    float crust=.56*flake+.38*h+.045*grain.r+.03*micro.r+tiny.y*.21;
    float bank=smoothstep(.49,.99,edge);
    float powder=smoothstep(.458,.826,crust+.272*bank);
    if(surface>1.5)powder=smoothstep(.405,.804,crust)*.87;
    float outside=0.;
    if(surface>2.5) {
      vec2 margin=abs(q)-rink.xy+rink.z;
      outside=length(max(margin,vec2(0.)))+min(max(margin.x,margin.y),0.)-rink.z;
      powder=mix(.68*powder+grain.b*.045,1.,smoothstep(-3.6,.5,outside+flake*1.2));
    }
    if(surface<1.5)powder=max(powder,smoothstep(.87,1.,edge));
    float strata=clamp(.31+.77*(flake-.50)+.47*(h-.5)+.24*grain.b,.0,1.);
    vec2 tilt=n*(.039+strata*.073)+tiny*(.022+.058*strata);
    vec3 iceN=normalize(vec3(tilt.x,1.,tilt.y));
    vec3 base=snowColor*mix(vec3(.075,.15,.274),vec3(.504,.65,.811),strata);
    base*=1.+.54*(grain.r-.5)+.33*(micro.r-.5);
    float view=clamp(dot(eye,iceN),0.,1.);
    float fres=(1.-view)*(1.-view)*(1.-view);
    vec2 broken=tilt*14.4+(vec2(grain.r,micro.r)-.5)*1.19;
    vec4 hull=vec4(0.);
    vec3 shift=vec3(0.);
    if(glints>.5 && (mirrorPower<.5 || towers>0 || held>.5))
      hull=chassisReflection(q,broken,shift);
    vec3 reflection=fogColor;
    float polish=.428+.47*fres-.19*strata;
    if(mirrorPower>.5){
      vec2 st=(refl.xy+shift.xy)/max(refl.w+shift.z,.0001);
      // Ripple-free distortion fixed to the ice. Use the mip chain for
      // roughness instead of a separate full-screen blur on each frame.
      st+=(iceN.xz+vec2(micro.r-.5,grain.r-.5)*.052)*vec2(.378,.615);
      vec2 crop=min(st,1.-st);
      polish*=smoothstep(-.005,.033,min(crop.x,crop.y));
      float lod=1.17+powder*1.68+strata*3.36+.48*grain.r;
      reflection=textureLod(mirrorTex,clamp(st,.003,.997),lod).rgb;
    }
    vec3 R=reflect(-eye,iceN);
    float sunD=max(dot(R,sun),0.);
    float spec=pow(sunD,102.)*.47+pow(sunD,420.)*.86+pow(sunD,14.)*.136;
    vec3 ice=mix(base,reflection,polish*mirrorPower);
    ice+=sunTint*spec*(.5+micro.r*.44)*(1.05-.53*strata);
    float highlights=(grain.g+.35*micro.g);
    ice+=vec3(.31,.41,.47)*highlights*(1.+spec*.65-.82*dusk);
    ice*=1.-.21*grain.b-.092*micro.b;
    if(surface<1.5) {
      // Bands follow the track. Pairs of ruts polish the ice, with a rim
      // of loose snow that breaks up across each side of the wheel path.
      float path=vUv.x+.097*sin(vUv.y*1.42)+.052*sin(vUv.y*.73+1.);
      float width=clamp(fwidth(path),.001,.058);
      float gap=abs(abs(path-.50)-.029)+.0019*tiny.x;
      float second=abs(abs(path-.624+.027*cos(vUv.y*2.1))-.031);
      float groove=min(gap,second);
      float rut=1.-smoothstep(.003,.013+width,groove);
      float lip=1.-smoothstep(.0,.006+width,abs(groove-.009));
      float sharp=1.-smoothstep(.002,.025,width);
      ice*=1.-.24*worn-(.098*rut-.054*lip)*sharp*(.43+grain.r);
      powder=clamp(powder*(1.-.38*rut*sharp)+lip*sharp*(.006+.041*flake),0.,1.);
    }
    if(surface>2.5){
      // Polished wheel paths, with separate braking patches and arcs.
      float radial=length(vec2(abs(q.x)-116.,q.y+1.));
      float r=radial+.54*sin(q.x*.25)+.29*sin(q.y*.41);
      float lane=1.-smoothstep(3.,12.,abs(r-32.));
      float skid=1.-smoothstep(.09,.38,abs(mod(r+.11*grain.r,1.51)-.75));
      float straight=1.-smoothstep(.1,.24,abs(mod(q.x+q.y*.021+grain.b*.042,1.516)-.75));
      float chute=(1.-smoothstep(7.,12.,abs(q.x)))*smoothstep(45.,94.,q.y);
      ice*=1.-(lane*(.09+.19*skid)+chute*.21*straight)*(.68+.55*flake);
      powder*=1.-lane*.53-.31*chute;
    }
    vec3 finalColor=mix(ice,diffuse,powder*mix(.86,1.,powder));
    if(surface>2.5){
      float foot=mod(q.x+11.,22.)-11.;
      float pool=length(vec2(foot,(q.y-136.)*.68));
      float lamp=1.-smoothstep(2.,18.,pool);
      vec2 tower=vec2(abs(q.x)-13.,q.y-96.);
      lamp+=1.-smoothstep(0.,15.,length(tower));
      lamp+=exp(-.4*abs(tower.x+iceN.x*14.))*exp(-.065*abs(tower.y))*(.6+grain.r);
      finalColor+=vec3(1.,.67,.32)*poles.z*lamp*(.67+.32*flake);
    }
    if(surface>.5 && surface<1.5){
      // Pole positions are periodic along the centreline. Their soft spill and
      // long, broken highlights need no per-pole lighting or extra render pass.
      float s=vUv.y*24.+6.;
      float ds=mod(s+poles.x*.5,poles.x)-poles.x*.5;
      float dx=(1.-edge)*poles.y;
      float pool=1.-smoothstep(1.,13.2,length(vec2(ds,(dx-2.)*1.06)));
      float glint=exp(-abs(ds)*.12)*exp(-abs(dx-2.+n.x*3.1)*.82)*(.32+grain.r+.33*grain.g);
      finalColor+=vec3(1.,.69,.37)*poles.z*(pool*.28+glint);
      float lip=1.-smoothstep(.0,2.13,dx-1.6+tiny.x*.55);
      finalColor*=1.-.29*lip;
    }
    finalColor*=shade;
    if(glints>.5){
      float gloss=hull.w*(1.-.91*powder);
      finalColor=mix(finalColor,hull.rgb,gloss*mix(.481+.24*fres,.09,mirrorPower));
      vec3 gleam=iceGlints(q,broken,hull.w);
      finalColor+=gleam*(.27+.89*grain.r+.53*micro.r)*(1.-.91*powder);
    }
    vec3 litPool=lightSpill(vec3(q.x+.039*tiny.x, p.y,q.y+.039*tiny.y),iceN,1.);
    finalColor+=litPool*(.246+.57*grain.r+.52*powder+.47*highlights+.315*flake);
    gl_FragColor=vec4(mix(exposeSnow(finalColor),fogColor,fog),1.);
    #include <colorspace_fragment>
  }`;function ug(e,t,n,r){e.scratches=sg(),e.scratches.anisotropy=1,e.scratches.userData.shared=!0,e.poles={value:[new A(0,120,0),new A(0,120,0)]};let i={clock:{value:0},fixtures:e.poles,scratches:{value:e.scratches},snowNormal:{value:e.normal},heightTex:{value:e.disp},mirrorTex:{value:n.rt.texture},uMatrix:{value:n.matrix},sun:{value:t.sun},surface:{value:0},snowColor:{value:new k},fogColor:{value:new k},sunTint:{value:new k},haze:{value:.003},...function(){let e=()=>Array.from({length:4},()=>new ri);return{carLight:{value:e()},beam:{value:e()},blocker:{value:e()},lightsOn:{value:0},dusk:{value:0}}}(),...function(){let e=()=>({value:Array.from({length:4},()=>new ri)});return{coats:e(),shifts:{value:Array.from({length:4},()=>new A)},held:{value:0},headSpot:e(),headAxes:e(),towerSpot:e(),towerAxes:e(),towers:{value:0},glints:{value:1}}}(),...e.sunShadow.uniforms,poles:{value:new A},rink:{value:new A},mirrorPower:{value:1}};e.ice=i;let a=new O({uniforms:i,vertexShader:cg,fragmentShader:lg,side:2}),o=new O({uniforms:{...i,surface:{value:1}},vertexShader:cg,fragmentShader:lg,side:2}),s=new ct(new tt(1700,1700),a);s.rotation.x=-Math.PI/2,s.renderOrder=8,r.add(s);let c=new ct(new dn,o);return c.renderOrder=7,r.add(c),{road:c,ground:s,set:function(e,t,n){let a=oh[t],l=e.arena&&!n;if(i.surface.value=n?2:l?3:0,l&&i.rink.value.set(e.width/2,e.depth/2,e.radius),s.position.set(n?0:e.cx,n||l?0:-.064,n?0:e.cz),i.snowColor.value.set(a.snow),i.fogColor.value.set(a.fog),i.haze.value=r.fog.density,i.sunTint.value.set(a.sun).multiplyScalar(t===3?.34:1),i.dusk.value=[.18,0,.38,1,.68][t],i.lightsOn.value=i.towers.value=0,i.poles.value.set(e.spacing*(t>=3?1:2),e.half+1.72,[.024,.024,.105,.276,.183][t]),c.visible=!n&&!l,c.visible){let t=new N(o),n=(t,n)=>{let r=e.at(t*e.ds,(e.half+1.72)*n);return[r.x,0,r.z]};for(let r=0;r<e.n;r++){let i=r*e.ds/24,a=(r+1)*e.ds/24;t.quad(n(r,-1),n(r,1),n(r+1,1),n(r+1,-1),0xffffff,[[0,i],[1,i],[1,a],[0,a]])}c.geometry.dispose(),c.geometry=t.make()}},light:function(e,t,r,a=0){ru(i,a,e,t.cfg,t.center),tg(i,a,t.cfg.model,r.position,t.cfg.paint),n.enabled&&ng(t,r.position,i.carLight.value[a],n.matrix,!i.held.value,i.shifts.value[a])},uniforms:i}}var dg=class{constructor(e,t){this.renderer=e,this.scene=t,this.rt=new ar(512,256,{minFilter:or,generateMipmaps:!0}),this.cam=new nn,this.matrix=new ot,this.dir=new A,this.enabled=!0,this.restore=[],this.dirty=!0}resize(e,t,n){let r=Math.min(1,(n?1024:560)/Math.max(e,t)),i=Math.max(2,Math.round(e*r)),a=Math.max(2,Math.round(t*r));(this.rt.width!==i||this.rt.height!==a)&&(this.rt.setSize(i,a),this.dirty=!0)}draw(e,t,n){if(!this.enabled)return;let r=this.cam,i=this.dir;r.position.copy(e.position),r.position.y*=-1,e.getWorldDirection(i),i.y*=-1,r.up.set(0,1,0).applyQuaternion(e.quaternion),r.up.y*=-1,r.lookAt(i.add(r.position)),r.projectionMatrix.copy(e.projectionMatrix),r.projectionMatrix.elements[8]*=-1,r.projectionMatrixInverse.copy(r.projectionMatrix).invert(),r.updateMatrixWorld(),this.matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),this.matrix.multiply(r.projectionMatrix).multiply(r.matrixWorldInverse);let a=this.restore,o=this.renderer.getRenderTarget();for(let e of t)e?.visible&&(a.push(e),e.visible=!1);n?.visible&&(a.push(n),n.visible=!1);try{this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,r),this.dirty=!1}finally{this.renderer.setRenderTarget(o);for(let e of a)e.visible=!0;a.length=0}}};function e_(e,t,n,r=1,i=1){let a=[[-.48,-.085],[-.16,.017],[.08,.124],[.31,.38],[.58,.595],[1.02,.69],[1.58,.55],[2.13,.31],[3.32,.123],[4.95,-.118]],o=t.length-1,s=a.length,c=e.p.length/3,l=v(198+Math.round(t[0].rx*30)),u=new ue(1,0),d=[];for(let u=0;u<o;u++){let f=t[u],p=(.78+n()*.23+.145*Math.sin(f.s*.56)+.09*Math.sin(f.s*.204))*r;for(let t=0;t<s;t++){let[r,l]=a[t],d=(r+(n()-.5)*.228)*i;e.p.push(f.x+d*f.rx,l*p*(.88+.21*n()),f.z+d*f.rz);let m=.885+.13*n();if(e.col.push(m,m,m),e.uv.push(0,0),t<s-1){let n=c+u*s+t,r=c+(u+1)%o*s+t;e.idx.push(n,r,n+1,r,r+1,n+1)}}if(l()<(o>300?.29:.56)){let e=1+Math.floor(l()*5);for(let t=0;t<e;t++){let e=l()*.78-.63,t=l()*1.27-.63,n=.046+l()**2*.151;d.push([f.x+e*f.rx-t*f.rz,Math.max(0,e*.49)+.02,f.z+e*f.rz+t*f.rx,n])}}}let f=(t,n)=>new A().fromArray(e.p,(c+(t+o)%o*s+n)*3),p=e.opticalIndices??(e.opticalIndices=[]),m=o>500?3:2,h=[0,3,5,7,9];for(let e=0;e<o;e+=m){let t=c+e*s,n=c+(e+m>=o?0:e+m)*s;for(let e=1;e<h.length;e++){let r=h[e-1],i=h[e];p.push(t+r,n+r,t+i,n+r,n+i,t+i)}}for(let t=0;t<o;t++)for(let n=0;n<s;n++){let r=f(t+1,n).sub(f(t-1,n)),i=f(t,Math.min(s-1,n+1)).sub(f(t,Math.max(0,n-1))),a=r.cross(i).normalize();a.y<0&&a.negate(),e.n.push(a.x,a.y,a.z)}for(let[t,n,r,i]of d)e.add(u,0xfafcff,t,n,r,[.37,l()*6.28,0],new A(1.2*i,.66*i,i));u.dispose()}var t_=5,n_=class{constructor(e){this.position=e.attributes.position,this.pressure=e.attributes.uv.setUsage(cn),this.pressure.array.fill(0),this.cells=new Map,this.changed=!1;let t=this.position;for(let e=0;e<t.count;e++){if(t.getY(e)<-.045)continue;let n=Math.floor(t.getX(e)/t_)*2048+Math.floor(t.getZ(e)/t_),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(e)}}clear(){this.changed&&(this.pressure.array.fill(0),this.pressure.clearUpdateRanges(),this.pressure.needsUpdate=!0,this.changed=!1)}press(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw),r=e.spec?.bodyOffset||0,a=e.x-t*r,o=e.z+n*r,s=this.position,c=this.pressure,l=0,u=0,d=0;for(let r=Math.floor((a-3.12)/t_);r<=Math.floor((a+3.12)/t_);r++)for(let f=Math.floor((o-3.12)/t_);f<=Math.floor((o+3.12)/t_);f++){let p=this.cells.get(r*2048+f);if(!p)continue;let m=1/0,h=-1;for(let r of p){let f=s.getX(r)-a,p=s.getZ(r)-o,g=Math.abs(f*t-p*n)-.5*(e.spec?.bodyLength??4.13),_=Math.abs(f*n+p*t)-.832,v=Math.max(g,_);if(v>.57)continue;let y=1-i(-.13,.34,v),b=1-i(0,.29,Math.abs(v-.28));if(y<=c.getX(r)+.004&&b<=c.getY(r)+.008)continue;let x=(y-c.getX(r))*Math.min(1,s.getY(r)*6);x>l&&(l=x,u=s.getX(r),d=s.getZ(r)),c.setXY(r,Math.max(y,c.getX(r)),Math.max(b,c.getY(r))),m=Math.min(m,r),h=r}h>=m&&(c.addUpdateRange(m*2,(h-m+1)*2),c.needsUpdate=!0,this.changed=!0)}return l>.042?{x:u,z:d,strength:l}:null}},r_=1385017,i_=4477286,$=0xeff6ff,a_=0xf64412,o_=0xffcf7a,s_=2542018,c_=1845300,l_=[`БОЛЬШОЙ  ЛЁД`,`СТОЯНКА`,`ЗМЕЙКА`,`КАФЕ  •  ЧАЙ`,`ТЁПЛЫЙ БОКС`,`ОЗЕРО БАЛТЫМ`];function u_(){return M(1024,1024,(e,t,n)=>{for(let[n,r]of l_.entries()){let i=n*124;e.fillStyle=n===1?`#1360ab`:n===2?`#116768`:`#101e35`,e.fillRect(0,i,t,124),e.fillStyle=`#ff5819`,e.fillRect(0,i,9,124),e.fillRect(t-9,i,9,124);for(let n of[-1,1]){e.save(),e.translate(t/2+n*445,i),e.transform(1,0,-.32,1,0,0);for(let t=0;t<3;t++)e.fillStyle=t%2?`#ff7545`:`#fa4211`,e.fillRect(32*t-23,9,19,106);e.restore()}e.font=`88px "Russo One", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#fafaff`,e.fillText(r,512,i+68,740)}e.clearRect(0,744,t,280),e.font=`94px "Russo One", sans-serif`,e.fillStyle=`#e0f1fc`;for(let t=0;t<p.length;t++)e.fillText(String(t+1).padStart(2,`0`),(t%10+.5)*102,817+Math.floor(t/10)*134,96)})}function d_(e){let t=new N(P({map:u_(),alphaTest:.46}));return{text:function(e,n,r,i,a,o,s=1,c=0){let l=(e,t)=>[n+Math.cos(c)*e*s*a,r+t*o,i+Math.sin(c)*e*s*a],u=1-(e*124+2)/1024,d=u-.1171875;t.quad(l(-.5,-.5),l(.5,-.5),l(.5,.5),l(-.5,.5),0xffffff,[[0,d],[1,d],[1,u],[0,u]])},number:function(e,n){let r=e%10*102/1024,i=1-(752+Math.floor(e/10)*134)/1024,a=.116,o=100/1024;t.quad(n(-.7,-3.06),n(.7,-3.06),n(.7,-4.4),n(-.7,-4.4),0xb6cede,[[r,i-a],[r+o,i-a],[r+o,i],[r,i]])},finish:()=>t.finish(e.root)}}function e1(e){let{plain:t,root:n}=e,r=new N(P({toneMapped:!1})),i=[];for(let e of[0,-13,13,-51.4,51.4]){let n=Math.abs(e)>25,a=n?4.52:5.28,o=96+(n?2:0)+.4;if(e===0)for(let e of[-1,1])t.box(e*1.24,5.79,o-.22,.125,.72,.12,i_);t.box(e,a,o,3.98,1.02,.29,c_,null,.094),t.box(e,a+.53,o,4.04,.084,.58,$);for(let n=0;n<4;n++){let s=e+.94*(n-1.5);t.pipe([s,a,o+.135],[s,a,o+.29],.414,396564,18),t.pipe([s,a,o+.29],[s,a,o+.33],.378,i_,18);let c=r.p.length/3;r.pipe([s,a,o+.325],[s,a,o+.348],.334,c_,20);let l=r.p.length/3;r.pipe([s,a,o+.347],[s,a,o+.366],.25,i_,16),i.push({start:c,inner:l,end:r.p.length/3,k:n})}}let a=r.finish(n).geometry.attributes.color,o=-1;n.userData.signal=e=>{if(e!==o){o=e;for(let{start:t,inner:n,end:r,k:o}of i)for(let i=t;i<r;i++){let t=i>=n;o>=e?a.setXYZ(i,.019,.025,t?.06:.034):e===5?a.setXYZ(i,t?.31:.003,1,t?.6:.28):a.setXYZ(i,1,t?.13:.012,t?.04:.001)}a.needsUpdate=!0}},n.userData.signal(0)}function t1(e,t){let{plain:n,lit:r,shade:i,tires:a,flag:o,lamp:s}=e;for(let e of m){let t=e.x,c=e.z;i(t,c,3.8,3);let l=Math.abs(t)===13;if(a(t,c,l?2.15:1.85),o(t,c,t<0?.31:2.85,l?1.08:1.37,t<0?0:1),!l)s(t,c,8.8);else{for(let e of[-1,1])n.pipe([t+.28*e,.6,c],[t+.28*e,6.61,c],.085,r_,7);for(let e=0;e<8;e++)n.pipe([t+(e%2?.28:-.28),1.32+.63*e,c],[t-(e%2?.28:-.28),1.95+.63*e,c],.052,i_,6);for(let e=0;e<3;e++)r.box(t,2.04+.38*e,c,.73,.194,.742,e%2?$:a_);for(let e of[-1,1])n.pipe([t,5.25,c],[t-Math.sign(t)*2.84,6.45,c+e*.295],.081,i_),r.box(t,6.18,c+.38*e,.833,.206,.257,o_)}}for(let e of[-1,1]){n.pipe([-13.48,6.54,96+e*.28],[13.48,6.54,96+e*.28],.126,i_),n.pipe([-13.48,7.48,96+e*.28],[13.48,7.48,96+e*.28],.093,i_);for(let t=0;t<26;t++)n.pipe([-13+t,6.58+t%2*.9,96+e*.28],[-12+t,7.48-t%2*.9,96+e*.28],.048,i_,5);t.text(e>0?0:1,0,6.95,96+e*.425,15.9,2.07,e);for(let t of[-1,1])for(let n=0;n<4;n++)r.box(t*(8.58+.55*n),6.49,96+e*.318,.34,.18,.18,e>0?s_:o_)}n.box(0,6.95,96,16.03,2.142,.8,r_),n.box(0,8.04,96,16.06,.115,.858,$);let c=(e,t,i,a,o)=>{let s=Math.ceil(Math.hypot(i-e,a-t)/1.06),c=n=>[e+(i-e)*n,o-4*n*(1-n)*1.02,t+(a-t)*n];for(let e=0;e<s;e++){let t=c(e/s),i=c((e+1)/s);n.pipe(t,i,.021,c_,4),n.box(t[0],t[1]-.077,t[2],.056,.15,.056,c_),r.pipe([t[0],t[1]-.092,t[2]],[t[0],t[1]-.276,t[2]],.078,e%7?o_:0xff7644,6,.064)}};for(let e of[-1,1])c(13*e,96,52*e,98,6.41);for(let e=-3;e<=3;e++){let t=e*22;s(t,141,8.83),e<3&&c(t,141,t+22,141,6.8),Math.abs(e)<3&&(o(t-2,140.69,.16,1.35,e%2?1:0),o(t+2,140.69,3.05,1.35,e%2?0:1))}for(let e of[-1,1]){let i=e*11;n.box(i,1.79,146,16.6,3.72,6.55,e<0?7751482:3226965),n.box(i,3.67,146,17.39,.27,7.45,c_),n.box(i,3.9,146,17.48,.257,7.46,$,null,.105);for(let t=-2;t<=2;t++){let a=i+3.17*t;if(e>0){n.box(a,1.34,142.68,2.94,2.94,.088,6911113);for(let e=0;e<6;e++)n.box(a,.266+.423*e,142.614,2.94,.032,.04,i_)}n.box(a,1.97,142.566,2.8,1.3,.058,c_);for(let e=-1;e<=1;e++)r.box(a+.886*e,1.97,142.519,.82,1.06,.066,e?0xffcd74:0xffe7a3);r.box(a,3.33,142.2,2.68,.078,.228,o_)}n.box(i,4.63,143.67,10.08,1.38,.44,r_),t.text(e<0?3:4,i,4.63,143.427,10,1.29,-1);for(let t=0;t<3;t++){let i=e*(28+t*9);n.box(i,1.046,147,5,.173,2.19,r_),r.box(i,1.27,145.98,4.8,.22,.19,e>0?s_:a_),n.box(i,2.587,147,6.37,.237,4.21,e>0?r_:a_),n.box(i,2.751,147,6.37,.112,4.21,$);for(let e of[-1,1])for(let t of[-1,1])n.box(i+e*2.7,1.25,147+1.73*t,.065,2.51,.076,c_)}}}function n1(e,t,r){let i=new N(F({transparent:!0,depthWrite:!1,opacity:.52,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));i.mat.forceSinglePass=!0,ou(i.mat,r.ice);function a(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw);return(r,i)=>[e.x+r*n-i*t,.011,e.z+r*t+i*n]}let o=(e,t,n,r,a,o)=>i.quad(e(t,n),e(t+r,n),e(t+r,n+a),e(t,n+a),o);for(let[e,n]of p.entries()){let r=a(n);for(let e of[-1,1])o(r,e*1.701-.063,-2.77,.126,5.78,$),o(r,e===1?.8:-1.77,-2.85,.97,.184,s_);o(r,-1.764,2.76,3.52,.164,$),t.number(e,r)}for(let e of[0,-32,32]){let t=a({x:e,z:95,yaw:0});for(let e=0;e<3;e++)for(let n of[-1,1]){let r=6+e*2.41;i.quad(t(0,r),t(2.71*n,r+1.43),t(2.71*n,r+2.17),t(0,r+.75),e===0?a_:$)}}for(let e of[-1,1])for(let t=0;t<5;t++)o(a({x:0,z:0,yaw:0}),e*6.113-.113,40+t*9,.226,3.7,$);function s(e,t,n,r,a,o){let s=(t,n)=>[e.x+Math.cos(t)*n,.008,e.z+Math.sin(t)*n];i.quad(s(n,t),s(n,t+a),s(r,t+a),s(r,t),o)}for(let e of w)for(let t=0;t<128;t++){let r=n/128;for(let n of[e.r-8,e.r+8])s(e,n,t*r,(t+.77)*r,.265,t%8<2?a_:$);t%2==0&&s(e,e.r,t*r,(t+1)*r,.21,$),s(e,4,t*r,(t+1)*r,.87,t%16>=8?a_:$)}for(let e of x)for(let t=0;t<24;t++)s(e,1.04,t*n/24,(t+1)*n/24,.215,t%8<4?$:s_);i.finish(e.root,{renderOrder:12})}function r1(e,t,r){let i=v(17012),{plain:a,lit:o,flag:s,tires:c,stake:l,lamp:u,hills:d,shade:f,cone:p}=t,m=d_(t),h=[];for(let t=0;t<=e.n*2;t++){let n=t*e.ds/2;h.push({...e.edge(n),s:n})}e_(d,h,i,1.25);let g=Math.ceil(e.length/10);for(let t=0;t<g;t++){let n=e.at(e.length*t/g,.34);l(n.x,n.z,1.56,t%5?0xe24a16:2591672),t%4==1&&p(n.x,n.z,1.3);let r=e.at(e.length*t/g,1.95);r.z>136&&Math.abs(r.x)<82||(t%5==0&&u(r.x,r.z,8.4),t%7==1&&s(r.x,r.z,r.yaw-1.35,1.61,t%2))}for(let e of w){let{x:t,z:r}=e;f(t,r,6,6);for(let e=0;e<6;e++)c(t+Math.cos(e*n/6)*.84,r+Math.sin(e*n/6)*.84,1.26);u(t,r,7.6),s(t+.66,r,0,1.25,t<0?0:1),s(t-.66,r,Math.PI,1.25,t>0?0:1)}t.markers.push(...x);for(let e of[-95,0,95]){let t=-141;a.box(e,3.88,t,14.2,2.31,.34,r_);for(let n of[-1,1])a.box(e+n*5,.97,t,.28,4.5,.28,i_);m.text(e===0?2:5,e,3.88,-140.803,14,2.19),o.box(e,2.667,-140.94,14,.078,.13,s_)}return n1(t,m,r),t1(t,m),e1(t),m.finish(),t.finish()}function i1(e,t,n){if(!t.length)return;let r=[],i=[],a=[];for(let{x:e,z:n,h:o}of t)for(let t=0;t<2;t++){let s=r.length/3;for(let[a,s]of[[-1,0],[1,0],[1,1],[-1,1]])r.push(e,o,n),i.push(a,s,t);a.push(s,s+1,s+2,s+2,s+3,s)}let o=new dn;o.setAttribute(`position`,new un(r,3)),o.setAttribute(`corner`,new un(i,3)),o.setIndex(a);let s=new O({transparent:!0,depthWrite:!1,blending:2,side:2,forceSinglePass:!0,uniforms:{dusk:n.dusk,clock:n.clock},vertexShader:`
      attribute vec3 corner;
      uniform float dusk;
      varying vec2 st;
      varying vec3 power;
      void main() {
        vec3 ray=cameraPosition-position;
        float range=length(ray);
        float light=smoothstep(.0,.58,dusk)*(1.-smoothstep(66.,239.,range));
        float height=corner.y;
        float spread=1.+.0035*range;
        vec4 mv;
        if(corner.z<.5) {
          st=vec2(corner.x,2.*height-1.);
          mv=viewMatrix*vec4(position,1.);
          mv.xy+=vec2(8.,6.)*spread*st;
          mv.z+=min(.82,range*.05);
        } else {
          st=corner.xy;
          vec2 right=vec2(ray.z,-ray.x)/max(.01,length(ray.xz));
          vec3 p=position;
          p.xz+=right*corner.x*mix(5.9,1.04,height);
          p.y=mix(.018,position.y-.11,height);
          mv=viewMatrix*vec4(p,1.);
          light*=1.-smoothstep(37.,104.,range);
        }
        power=vec3(light,corner.z,dot(position.xz,vec2(.65,.173)));
        gl_Position=projectionMatrix*mv;
        if(light<.001)gl_Position=vec4(-2.,0.,0.,1.);
      }`,fragmentShader:`
      uniform float clock;
      varying vec2 st;
      varying vec3 power;
      void main() {
        float a;
        if(power.y<.5) {
          vec2 q=st*vec2(1.33,1.);
          float r2=dot(q,q);
          float core=.86/(1.+r2*1300.);
          float haze=.32/(1.+r2*11.);
          float streak=.26/(1.+abs(st.y)*169.)*(1.-smoothstep(.04,.91,abs(st.x)));
          a=(core+haze)*(1.-smoothstep(.17,1.,r2))+streak;
        } else {
          float eddy=sin(st.x*4.1+st.y*3.3+power.z-clock*.49);
          float side=1.-smoothstep(.02,.98,abs(st.x+.036*eddy));
          float fall=smoothstep(.0,.26,st.y)*(.46+st.y*.49);
          a=side*side*fall*(.131+.025*eddy);
        }
        vec3 amber=mix(vec3(1.,.73,.43),vec3(1.,.93,.79),smoothstep(.08,.8,a));
        gl_FragColor=vec4(amber,a*power.x);
      }`}),c=new ct(o,s);return c.frustumCulled=!1,c.renderOrder=4,e.add(c),c}function a1(e,t,n=x){let r=new N(ou(F(),t.ice)),i=n.map(({x:t,z:n,scale:i})=>{let a=r.p.length/3,o=i||1,s=i?.068*o:.086,c=i?.141*o:.188,l=i?.144*o:.211,u=i?.04*o:.046,d=i?.35*o:.595;e.shade(t,n,d*2.44,d*2.15),e.plain.box(t,s*.56,n,d,s,d,1580585);for(let e=0;e<(i?3:4);e++){let a=l-e*u;r.pipe([t,s+e*c,n],[t,s+(e+1)*c,n],a,(e+ +!!i)%2?0xff4211:0xfff6e7,i?8:10,a-u)}return{x:t,z:n,base:s,start:a,end:r.p.length/3,lean:0,velocity:0,dx:0,dz:1}}),a=ig(r.finish(e.root)),{position:s,normal:c}=a.geometry.attributes;s.setUsage(cn),c.setUsage(cn);let l=s.array.slice(),u=c.array.slice();a.geometry.boundingSphere.radius+=1;function d(e,t){let n=e.x-t.x,r=e.z-t.z;if(Math.abs(n)>3||Math.abs(r)>3)return!1;let i=Math.sin(t.yaw),a=Math.cos(t.yaw),o=n*i-r*a+(t.spec?.bodyOffset||0),s=n*a+r*i;if(Math.abs(o)>(t.spec?.bodyLength||4.14)*.5+.13||Math.abs(s)>.98)return!1;if(e.lean<.15){let n=Math.hypot(t.vx,t.vz);e.dx=n>.4?t.vx/n:i,e.dz=n>.4?t.vz/n:-a,e.velocity=Math.max(e.velocity,Math.min(31,9+n))}return!0}function f(e,t,n,r,i){let a=n[r*3],o=n[r*3+1],s=n[r*3+2];i&&(a-=e.x,o-=e.base,s-=e.z);let c=a*e.dx+s*e.dz,l=Math.sin(e.lean),u=Math.cos(e.lean),d=c*(u-1)+o*l;a+=d*e.dx,s+=d*e.dz,o=o*u-c*l,i&&(a+=e.x,o=Math.max(.024,o+e.base),s+=e.z),t.setXYZ(r,a,o,s)}return(e,t,n,r)=>{let a=!1;for(let p of i){let i=p.lean,m=d(p,t);for(let e=0;!m&&e<n.length;e++)m=d(p,n[e]);if(r&&(p.lean=m?1.48:0,p.velocity=0),!m&&!i&&p.lean===0)continue;let h=m?1.48:0,g=Math.ceil(e*120);for(let t=0;t<g;t++){let t=e/g;p.velocity+=((h-p.lean)*(m?1150:138)-p.velocity*(m?46:11))*t,p.lean=o(p.lean+p.velocity*t,-.38,1.52)}if(!m&&Math.abs(p.lean)<.003&&Math.abs(p.velocity)<.025&&(p.lean=p.velocity=0),i!==p.lean){a=!0;for(let e=p.start;e<p.end;e++)f(p,s,l,e,!0),f(p,c,u,e,!1);s.addUpdateRange(p.start*3,(p.end-p.start)*3),c.addUpdateRange(p.start*3,(p.end-p.start)*3)}}a&&(s.needsUpdate=c.needsUpdate=!0)}}function o1(e){let t=[];for(let n=2;n<e.gates;n+=2){let r=(n-.12)*e.spacing,i=e.at(r),a=Math.sign((i.x-e.cx)*Math.cos(i.yaw)+(i.z-e.cz)*Math.sin(i.yaw))||1;for(let i of[a,-a]){let a=e.at(r,i*(e.half+15+n*11%16));if(Math.hypot(a.x-e.cx,a.z-e.cz)>181)continue;let o=e.nearest(a.x,a.z);if(!(o.s<34||e.length-o.s<18)&&!(Math.hypot(a.x-o.x,a.z-o.z)<e.half+13)&&!t.some(({x:e,z:t})=>Math.hypot(a.x-e,a.z-t)<63)){t.push({...a,side:i});break}}}return t}function s1(e,{plain:t,lit:n,shade:r},i){let a=2371652,o=0xf6f3e7,s=7701130;for(let[c,l]of o1(e).entries()){let{x:e,z:u,yaw:d,side:f}=l,p=Math.cos(d),m=Math.sin(d),h=(t,n,r)=>[e+t*m+r*p*f,n-.061,u-t*p+r*m*f],g=(e,n,r,i)=>t.pipe(h(...e),h(...n),r,i,5),_=(e,n,r,i,a,o,s)=>t.box(...h(e,n,r),o,a,i,s,[0,-d,0]),v=(e,t,n,i)=>{let[a,,o]=h(e,0,t);r(a,o,n,i,-.051)};function y(e,r,c,l){let u=(t,n,i)=>h(e+t*c,n*c,r+i*c),d=1.44,f=[[-1.44,-1.44],[d,-1.44],[d,d],[-1.44,d]],p=u(0,2.57,0);v(e,r,6.25*c,6*c);for(let e=0;e<4;e++){let[r,d]=f[e],[m,h]=f[(e+1)%4],g=(e,t,n)=>u((r+(m-r)*e)*n,t,(d+(h-d)*e)*n);t.quad(g(0,0,1.13),g(1,0,1.13),g(1,.24,1),g(0,.24,1),a),t.quad(g(0,.24,1),g(1,.24,1),g(1,.54,.98),g(0,.54,.98),l);let _=g(.5,1.33,1.079),v=[g(0,.54,.98),g(1,.54,.98),g(1,2.04,.858),g(0,2.04,.858)];for(let e=0;e<4;e++){let n=v[(e+1)%4];t.tri(v[e],n,_,e%2?o:0xd8e0e5),t.pipe(v[e],_,.013*c,s,4)}let y=g(0,2.17,.795),b=g(1,2.17,.795);t.quad(v[3],v[2],b,y,l),t.tri(y,b,p,0xe9eff2),t.pipe(g(0,2.04,.858),g(0,.02,1.68),.011,a,4),t.pipe(g(0,.23,1),g(0,2.04,.858),.023*c,l,5);let x=(e,t,n,r,i)=>e.quad(g(.5-t,n,1.099),g(.5+t,n,1.099),g(.5+t,r,1.059),g(.5-t,r,1.059),i);x(t,.161,1.28,1.78,a),x(n,.136,1.329,1.74,i>=3?0xffba5e:i===2?0xffd99a:8886435)}let m=u(-.7,2.32,.65);t.pipe(m,u(-.7,3.09,.65),.056*c,a,6),t.pipe(u(-.7,3.015,.65),u(-.7,3.13,.65),.115*c,s,6)}let b=[0xee581f,1867920,0xf3a726,2318492][c%4];y(0,0,1,b),c%2||y(-4.47,2.44,.78,2713492),v(3.61,.41,2.81,2.54),_(3.61,.117,.41,1.82,.207,.66,a),_(3.36,.351,.41,.67,.36,.48,b),_(3.36,.557,.41,.69,.08,.51,o);for(let e of[-1,1])g([4.51,.125,.41+e*.29],[5.67,.014,.64],.016,s),g([2.76,.218,.41+e*.23],[3.66,1.21,.41+e*.31],.014,a);g([2.93,0,-1.06],[2.93,1.68,-1.06],.028,s);for(let e=0;e<9;e++)g([2.84,.063*e,-1.06],[3.02,.063*e+.046,-1.06],.038,2255522);g([2.93,1.36,-1.06],[3.21,1.36,-1.06],.017,a),g([3.21,1.31,-1.06],[3.21,1.5,-1.06],.031,b);let x=c%2?6058841:2641015;v(-2.84,-1.56,2.26,1.65),_(-2.84,.22,-1.52,.49,.45,.39,a);for(let e of[-1,1]){let t=-2.84+e*.13;g([t,.48,-1.51],[t,.45,-1.86],.109,x),g([t,.45,-1.86],[t,.09,-1.95],.101,a),_(t,.065,-2.027,.176,.142,.325,a),g([t,.958,-1.59],[t,.693,-1.946],.089,x)}g([-2.84,.51,-1.52],[-2.84,1.004,-1.651],.233,x),g([-2.84,1.014,-1.67],[-2.84,1.219,-1.727],.152,a),g([-2.84,1.179,-1.71],[-2.84,1.277,-1.72],.153,b),g([-2.706,.73,-1.94],[-2.6,.59,-2.66],.009,a)}}var c1=1122096,l1=0xf3f5ff,u1=0xfa481d,d1=2569033,e0=0xabb9c7;function t0(e,{plain:t,lit:n,banner:r,shade:i,flag:a,tires:o}){let s=e.at(18,-e.half-9.5),c=Math.cos(s.yaw),l=Math.sin(s.yaw),u=(e,t,n)=>[s.x+e*c+n*l,t,s.z+e*l-n*c],d=(e,n,r,i,a,o,c,l=t)=>l.box(...u(e,n,r),i,a,o,c,[0,-s.yaw,0]),f=(e,n,r,i,a=r,o=7)=>t.pipe(u(...e),u(...n),r,i,o,a),p=(e,t,n,i,a)=>r.quad(u(e,t,n-i*.5),u(e,t,n+i*.5),u(e,t+a,n+i*.5),u(e,t+a,n-i*.5),l1);function m(e,r){let a=u(0,3.91,e),[s,,c]=u(0,0,e);i(s,c,7.2,8.2,-.051);let l=[[-2.7,-3.12],[2.7,-3.12],[2.7,3.12],[-2.7,3.12]];for(let n=0;n<4;n++){let[i,o]=l[n],[s,c]=l[(n+1)%4],f=u(i,2.73,o+e),p=u(s,2.73,c+e),m=u((i+s)*.5,2.63,(o+c)*.5+e);t.tri(f,m,a,r),t.tri(m,p,a,r),t.quad(f,p,u(s,2.25,c+e),u(i,2.25,o+e),c1),d(i*.964,1.23,e+o*.965,.068,2.62,.068,e0),d(i*.964,.13,e+o*.965,.22,.3,.22,d1)}d(-2.56,1.21,e,.066,2.56,5.93,d1),d(-1.06,.47,e,1.16,.91,3.52,c1),d(-1.06,.91,e,1.2,.093,3.66,e0),d(-.46,.72,e,.033,.19,3.48,u1),p(2.71,2.264,e,3.59,.447),d(1.09,2.46,e,.052,.055,3.83,0xffde98,n);for(let t of[-1,1]){let[n,,r]=u(1.31,0,e+2.38*t);o(n,r,1.29)}}m(1.57,u1),m(8.32,1723516);let h=-5.25,[g,,_]=u(.18,0,h);i(g,_,5.87,7.65,-.05),d(0,1.33,h,3.47,2.79,5.64,c1),d(0,1.3,h,3.5,.21,5.67,u1),d(0,3.21,h,3.55,1.92,5.85,3429227),d(0,2.38,h,3.6,.46,5.96,e0),d(0,3.93,h,4.12,.31,6.47,c1),d(0,4.16,h,4.32,.22,6.69,l1);for(let e=-2;e<=2;e++)if(d(1.795,3.186,h+e*1.413,.079,1.22,.066,c1),e===2||e===-2)for(let t=-1;t<=1;t++)d(t*1.64,3.185,h+e*1.48,.088,1.22,.12,c1);d(1.785,3.644,h,.024,.117,5.64,0xffde9d,n),p(1.74,1.48,h,5.32,.67),f([.93,4.26,-6.75],[.93,6.77,-6.75],.033,c1,.017),f([-.26,4.26,-6.75],[-.26,6.31,-6.75],.046,c1,.028),d(.93,6.79,-6.75,.092,.117,.09,0xff3322,n);for(let e of[-8.64,-1.77,5,11.8]){let[t,,n]=u(2.77,0,e);a(t,n,s.yaw-Math.PI*.46,1.29,e>2?0:1)}function v(e,t,n,r=0){let a=2437188,o=1841952,[s,,c]=u(e,0,t);i(s,c,1.14,1.3,-.046);for(let i of[-1,1]){let s=t+.118*i;f([e,.89,s],[e,.08,s+.04*i],.111,a,.078),d(e+.043,.021,s+.04*i,.28,.155,.181,o);let c=r&&i<0?[e+.245,1.78,s-.38]:[e+.276,1.054,s+.087*i],l=[e+.026,r&&i<0?1.47:1.12,s+.182*i];f([e,1.341,s+.066*i],l,.096,n,.091),f(l,c,.094,n,.069),d(...c,.139,.142,.14,o)}f([e,.78,t],[e,1.392,t],.243,n,.226,9),f([e,.958,t],[e,1.019,t],.246,l1,.246,9),f([e,1.239,t],[e,1.282,t],.239,l1,.237,9),f([e,1.33,t],[e,1.481,t],.192,a,.15),f([e,1.414,t],[e,1.678,t],.113,0xb87855,.124),f([e,1.595,t],[e,1.711,t],.144,c1,.101),d(e+.116,1.575,t,.043,.065,.218,d1)}for(let e=0;e<6;e++){let t=-6.5+e*3.19;d(4.82,.476,t,.23,1.054,3.22,e%2?l1:u1),d(4.82,.99,t,.31,.15,3.24,l1),d(4.82,.557,t,.26,.14,3.22,c1)}v(3.73,-5.91,u1,1),v(3.52,-4.77,0xfeac25),v(3.75,2.31,3499922),v(3.42,3.15,u1),v(3.74,9.17,0xfcc927)}var n0=1318963,r0=2503233,i0=0xfa3d17,a0=0xe2ebf1,o0=1449252;function s0(e,t,n,r,i,a,o=`#f8fafc`){e.font=i+`px "Russo One", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=o,e.save(),e.translate(n,r),e.transform(1,0,-.16,1,0,0),e.fillText(t,0,0,a),e.restore()}function c0(){return M(1024,512,e=>{for(let t=0;t<2;t++){e.save(),e.translate(0,t*256),e.fillStyle=t?`#ff451a`:`#142033`,e.fillRect(0,0,1024,256),e.fillStyle=t?`#cb230a`:`#293649`;for(let t=0;t<4;t++)e.beginPath(),e.moveTo(45*t,256),e.lineTo(124+45*t,0),e.lineTo(155+45*t,0),e.lineTo(30+45*t,256),e.fill();s0(e,t?`ДРИФТ`:`БАЛТЫМ`,601,139,182,747),e.restore()}})}function l0(){return M(2048,256,e=>{e.fillStyle=`#111d2e`,e.fillRect(0,0,2048,256),e.fillStyle=`#ff491e`,e.fillRect(0,232,2048,24);for(let t=0;t<6;t++)for(let n=0;n<7;n++){e.fillStyle=(n+t)%2?`#fffdf5`:`#111d2e`;for(let r of[0,1775])e.fillRect(r+n*39,t*39,39,39)}uu(e,362,63,2.38,`#ff4514`),s0(e,`БАЛТЫМ`,944,134,171,589),s0(e,`ДРИФТ`,1482,134,173,454,`#ff5125`)})}function u0(e,t,n=!1){e.flags??(e.flags=c0()),e.flags.userData.shared=!0,e.gate??(e.gate=l0()),e.gate.userData.shared=!0;let r=new j;r.userData.lamps=[];let i=[],a=new N(F()),o=new N(P()),s=new N(F({map:e.flags})),c=new N(F({map:e.gate,side:0,transparent:!0,depthWrite:!1})),l=new N(function(e){let{snowNormal:t,heightTex:n,snowColor:r,sun:i,sunTint:a,fogColor:o,haze:s,carLight:c,beam:l,blocker:u,lightsOn:d,dusk:f}=e.ice;return new O({side:2,vertexColors:!0,uniforms:{...e.sunShadow.uniforms,snowNormal:t,heightTex:n,snowColor:r,sun:i,sunTint:a,fogColor:o,haze:s,carLight:c,beam:l,blocker:u,lightsOn:d,dusk:f,fixtures:e.ice.fixtures},vertexShader:`
      varying vec3 p,n,col;
      varying vec2 compaction;
      void main(){
        p=position;
        compaction=uv;
        // Snow bulges along the lip, then settles when the car runs over it.
        float ridge=uv.y*(1.-uv.x);
        p.y-=max(0.,p.y-.013)*.86*uv.x;
        p.y+=ridge*.081;
        n=normal;
        col=color;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      varying vec3 p,n,col;
      varying vec2 compaction;
      uniform sampler2D snowNormal,heightTex;
      uniform vec3 snowColor,sun,sunTint,fogColor;
      uniform vec3 fixtures[2];
      uniform float haze;
      ${au}
      ${ag}
      void main(){
        vec2 q=p.xz+p.y*vec2(.21,.39);
        vec2 micro=texture2D(snowNormal,q*.51).xy*2.-1.;
        vec2 grain=texture2D(snowNormal,q*.165).xy*2.-1.;
        float h=texture2D(heightTex,q*.282).r;
        vec3 face=normalize(cross(dFdx(p),dFdy(p)));
        vec3 normal=normalize(mix(n,face,.72*max(compaction.x,compaction.y)));
        vec3 slope=normalize(normal+vec3(micro.x+grain.x,0.,micro.y+grain.y)*(.72-.3*compaction.x));
        float light=dot(slope,sun);
        float ao=.69+.32*smoothstep(.0,.36,p.y+.26*(h-.49));
        vec3 snow=snowColor*col*ao*(.88+.33*h);
        snow*=vec3(.68,.74,.85)+sunTint*(.065+.47*max(0.,light))+.13*light;
        snow*=1.-.20*compaction.x+.16*compaction.y*(1.-compaction.x);
        snow*=1.-vec3(1.,.87,.68)*castShade(p);
        if(dusk>.23){
          for(int i=0;i<2;i++){
            vec3 light=fixtures[i]-p;
            float d2=dot(light,light);
            float pool=1.-smoothstep(42.,258.,d2);
            float incidence=max(.0,dot(slope,normalize(light)));
            snow+=vec3(.23,.14,.069)*pool*dusk*(.27+.73*incidence)*ao;
          }
        }
        snow+=lightSpill(p,normal,.44)*(.5+h);
        float d=length(cameraPosition-p);
        gl_FragColor=vec4(mix(snow,fogColor,1.-exp(-haze*haze*d*d)),1.);
        #include <colorspace_fragment>
      }`})}(e));s.mat.onBeforeCompile=t=>{t.uniforms.clock=e.ice.clock,t.vertexShader=`uniform float clock;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
      float freeEdge=clamp((fract((1.-uv.y)*2.)-.01)/.98,0.,1.);
      float gust=clock*3.06+dot(position.xz,vec2(.29,.16))-uv.x*5.;
      float curl=sin(gust)+.35*sin(gust*2.16+uv.x*12.);
      transformed+=vec3(.036*curl,.012*sin(gust),.086*curl)*freeEdge*freeEdge;`)};for(let t of[a,s,c])ou(t.mat,e.ice);let u=new N(P({transparent:!0,opacity:.27,depthWrite:!1,map:e.contact})),d=oh[t],f=t>=3;u.mat.forceSinglePass=!0;function p(e,t,n,r,i=.009){let a=n*.5,o=r*.5;u.quad([e-a,i,t-o],[e+a,i,t-o],[e+a,i,t+o],[e-a,i,t+o],3557211)}return{root:r,plain:a,lit:o,flags:s,banner:c,shade:p,cone:function(e,t,r=1){if(n)i.push({x:e,z:t,scale:r});else{a.box(e,.045*r,t,r*.35,.067*r,r*.35,o0);for(let n=0;n<3;n++)a.pipe([e,(.068+.141*n)*r,t],[e,(.209+.141*n)*r,t],(.144-n*.04)*r,n===1?0xfffdfa:i0,7,(.104-n*.04)*r);p(e,t,+r,.75*r)}},flag:function(e,t,n,r=1,i=1){a.pipe([e,.05,t],[e,4.51*r,t],.031*r,r0,6);let o=(i,a)=>{let o=r*(i*.879+Math.sin(a*4.91+.39)*a*.094);return[e+o*Math.cos(n)+i*.09*Math.sin(a*8),(.77+3.7*a-i*i*.245*a)*r,t+o*Math.sin(n)+Math.cos(a*4.43)*i*r*.13]},c=(e,t)=>[t*.992+.004,1-(i+e*.98+.01)*.5];for(let e=0;e<8;e++){let t=e/8,n=(e+1)/8;s.quad(o(0,t),o(1,t),o(1,n),o(0,n),0xffffff,[c(0,t),c(1,t),c(1,n),c(0,n)])}p(e,t,1.44,.88)},tires:function(e,t,n=1){for(let r=0;r<3;r++){let i=n*(.346-.009*r),o=e+Math.sin(r*6)*.1;a.pipe([o,r*.193*n,t],[o,n*(r*.193+.18),t],i,r===1?3681580:2172720,12),a.pipe([o,n*(r*.193+.18),t],[o,n*(r*.193+.193),t],i*.91,r===2?a0:1316637,12)}a.pipe([e,.58*n,t],[e,.586*n,t],.182*n,o0,12),p(e,t,1.72*n,1.42*n)},stake:function(e,t,n=1,r=i0){a.box(e,n*.5,t,.055,n,.055,5858420),o.box(e,n*.84,t,.092,n*.32,.093,r),o.box(e,n*.827,t,.094,n*.056,.095,0xffffed)},lamp:function(e,t,n=7.8){let i=f&&e<0;r.userData.lamps.push({x:e,z:t,h:n,cool:i}),a.pipe([e,0,t],[e,n,t],.088,r0,7,.045),a.box(e,n+.1,t,1.64,.31,.34,o0),a.box(e,n+.276,t,1.67,.054,.38,a0);for(let r of[-1,1])o.box(e+r*.412,n-.04,t,.717,.222,.368,i?0xe0eeff:f?0xfff9e1:0xffebbf),a.pipe([e,n-.83,t],[e+r*.62,n,t],.026,r0,5);a.box(e,.6,t,.47,1.2,.47,i0),a.box(e,1.025,t,.48,.106,.48,0xfefefe)},hills:l,markers:i,finish:()=>{i.length&&(r.userData.bend=a1({root:r,shade:p,plain:a},e,i));for(let e of[a,o,s,c]){let t=ig(e.finish(r));n&&nu(t)}let d=l.finish(r);return n?r.userData.snow=new n_(d.geometry):d.geometry.attributes.uv.array.fill(0),nu(d,18,l.opticalIndices),u.finish(r,{renderOrder:1}),n&&t===1||i1(r,r.userData.lamps,e.ice),r},wx:d}}function d0(e,t,n=e.theme){let r=u0(t,n,!0);if(e.arena)return r1(e,r,t);let{plain:a,lit:o,banner:s,shade:c,cone:l,flag:u,stake:d,tires:f,lamp:p,hills:m}=r,h=v(136+e.id),g=(t,n,r=0)=>e.at(t,n*(e.half+r));for(let t of[-1,1]){let r=[];for(let n=0;n<=e.n*2;n++){let i=n*e.ds*.5,a=g(i,t);r.push({...a,rx:t*Math.cos(a.yaw),rz:t*Math.sin(a.yaw),s:i})}e_(m,r,h,1.1);for(let n=0;n<Math.ceil(e.length/10);n++){let r=n*e.length/Math.ceil(e.length/10);if(r<6||r>e.length-5)continue;let i=g(r,t,n%4==1?-.56:.22);n%4==1?l(i.x,i.z,1.22):d(i.x,i.z,1.24,t<0?0xff4818:2324414)}for(let r=0;r<e.gates;r++){let i=r*e.spacing;if(r>0){let e=g(i,t,.6);u(e.x,e.z,e.yaw+(t===1?0:Math.PI),.775,(r+1)%2)}if(r%2==0||n>=3){let e=g(i-6,t,3);p(e.x,e.z,6.86+h()*2.4)}}}for(let t of e.clips){let e=t.side,n=t.s;for(let t=-3;t<=3;t++){let r=g(n+t*2,e,-.29);if(d(r.x,r.z,1.23,0xffb21a),t<3){let i=g(n+(t+1)*2,e,-.29);o.quad([r.x,.23,r.z],[i.x,.23,i.z],[i.x,.45,i.z],[r.x,.45,r.z],t%2?0xff7821:0xffce4c)}}for(let t=-1;t<=1;t++){let r=g(n+t*4.1,e,1),i=r.yaw+e*1.04,s=(e,t,n=.03)=>[r.x+Math.cos(i)*e-n*Math.sin(i),t,r.z+Math.sin(i)*e+Math.cos(i)*n];a.box(r.x,.8,r.z,.085,1.65,.081,n0),a.quad(s(-1.55,.92,0),s(1.55,.92,0),s(1.55,2.32,0),s(-1.55,2.32,0),n0);for(let t=-1;t<=1;t++){let n=(n,r)=>s(t*.97-n*e,r);o.quad(n(-.43,1.06),n(-.04,1.06),n(.45,1.62),n(.06,1.62),0xff6124),o.quad(n(-.43,2.18),n(-.04,2.18),n(.45,1.62),n(.06,1.62),0xff6124)}}}t0(e,r),s1(e,r,n);let _=e.at(0),y=_.x,b=_.z,x=e.half+.6,S=(e,t,n=0)=>[y+Math.cos(_.yaw)*e+Math.sin(_.yaw)*n,t,b+Math.sin(_.yaw)*e-Math.cos(_.yaw)*n];for(let e of[-1,1]){let t=S(e*x,0);a.box(t[0],2.955,t[2],.72,5.91,.79,n0),a.box(t[0],1.125,t[2],.87,2.25,.91,i0),a.box(t[0],2.024,t[2],.88,.123,.94,a0);for(let t=0;t<4;t++){let n=g(-4.8-t*4.63,e,1.02);u(n.x,n.z,n.yaw+Math.PI*(e<0),1.05,t%2);let r=g(4+t*4,e,-.46);l(r.x,r.z,1.2)}let n=g(-2,e,-.14);f(n.x,n.z,1.28)}let C=Math.sin(_.yaw),w=-Math.cos(_.yaw);s.mat.onBeforeRender=(e,t,n)=>{let r=n.position,a=Math.abs((r.x-y)*C+(r.z-b)*w),o=i(1.9,3.16,r.y);s.mat.opacity=1-o*(1-i(5.5,11.8,a))};let T=(...e)=>{let t=s.uv.length;s.box(...e);for(let e=t;e<s.uv.length;e+=2)s.uv[e]=58/2048,s.uv[e+1]=1-19/256};T(y,5.915,b,2*x+.72,1.52,.74,n0,[0,-_.yaw,0]);for(let e of[-1,1]){let t=(t,n)=>S(t,n,-.398*e);s.quad(t(-6*e,5.18),t(6*e,5.18),t(6*e,6.642),t(-6*e,6.642),0xffffff);for(let e of[-1,1])for(let n=0;n<3;n++)T(...t(e*(6.56+n*.63),5.946),.31,.314,.04,8650671,[0,-_.yaw,0])}let E=Math.ceil(e.width/.58);for(let t=0;t<E;t++)for(let n=0;n<2;n++){let r=(t/E-.5)*e.width,i=((t+1)/E-.5)*e.width,o=(e,t)=>S(e,.014,t*.56);a.quad(o(r,n),o(i,n),o(i,n+1),o(r,n+1),(t+n)%2?0xd5dfe8:3359832)}return r.finish()}function ev(e){let t=u0(e,0),{plain:r,lit:i,cone:a,tires:o,flag:s,stake:c,lamp:l,hills:u}=t,d=v(17),f=[];for(let e=0;e<=246;e++){let t=n*e/246,r=22+6*Math.cos(4*t-.8)+5*Math.cos(t);f.push({s:e,rx:Math.cos(t),rz:Math.sin(t),x:r*Math.cos(t),z:r*Math.sin(t)})}e_(u,f,d,1.08,1.18);for(let[e,t]of[8,10,12,22,27,30,38,40,43,46,49,51,54,57,60,65,69,71,74,77,81,83,87,100,124,145,151,155,160,176,179,182,189,197,209,221,225,231,235].entries()){let n=f[t],r=n.x-n.rx*1.64,i=n.z-n.rz*1.64;[30,40,43].includes(t)||(e%7==0?o(r,i,1.35):e%4==1?s(r,i,2.68,1.05,e%3==0?0:1):a(r,i,1.28))}for(let e=0;e<2;e++)s(18+e*2.71,6.2+e*2.75,2.78,.94-e*.12,1-e%2),s(-1.3-e*2.5,12.7+e*1.06,2.38,1-e*.06,1-e%2);l(22,1,7.8),l(-11.4,12,7.1);for(let e of[-1,1])for(let t=0;t<8;t++)a(e*(11.8-.81*t),-6.6+t*.89,.91+d()*.19);return t.finish()}function tv(){return M(1024,1024,e=>{let t=v(116),n=[`#784e3b`,`#405063`,`#755039`,`#58362c`,`#977060`,`#3d4b55`,`#746358`,`#633f39`];for(let r=0;r<8;r++){e.save(),e.translate(r%2*512,Math.floor(r/2)*256),e.beginPath(),e.rect(0,0,512,256),e.clip(),e.fillStyle=n[r],e.fillRect(0,0,512,256);for(let t=0;t<20;t++)e.fillStyle=`rgba(20,19,31,.34)`,e.fillRect(0,t*13,512,3),e.fillStyle=`rgba(253,228,208,.10)`,e.fillRect(0,t*13+3,512,2);let i=e.createLinearGradient(0,0,0,256);i.addColorStop(0,`rgba(11,24,35,.88)`),i.addColorStop(.38,`rgba(20,31,43,.13)`),i.addColorStop(.87,`rgba(23,34,43,.23)`),i.addColorStop(1,`rgba(19,29,47,.87)`),e.fillStyle=i,e.fillRect(0,0,512,256);for(let t of[15,483])e.fillStyle=`#abaaa9`,e.fillRect(t,0,13,256);for(let n=0;n<3;n++){let i=64+153*n;if(r%2==0&&n===1){e.fillStyle=`#24272d`,e.fillRect(i-6,62,92,165),e.fillStyle=`#7b503d`,e.fillRect(i+1,71,78,156),e.fillStyle=`#322c2a`,e.fillRect(i+6,137,9,6),e.fillStyle=`#47546a`,e.fillRect(i+12,83,56,43),e.fillStyle=`#c3d1da`,e.fillRect(i-22,220,124,11),e.fillRect(i-30,234,140,13);continue}e.fillStyle=`#271f25`,e.fillRect(i-8,66,96,119),e.fillStyle=`#c6b4a2`,e.fillRect(i-5,69,90,109);let a=t()>.28,o=e.createLinearGradient(i,74,i,170);if(o.addColorStop(0,a?`#ffedb3`:`#71889d`),o.addColorStop(1,a?`#e58b36`:`#2e4157`),e.fillStyle=o,e.fillRect(i,74,80,99),e.fillStyle=`#483832`,e.fillRect(i+40-2,74,4,99),e.fillRect(i,101,80,4),e.fillStyle=`#352d29`,e.fillRect(i-12,179,104,8),e.fillStyle=`#e4effa`,e.fillRect(i-10,168,100,12),a){let t=e.createRadialGradient(i+38,117,5,i+38,117,95);t.addColorStop(0,`rgba(255,177,76,.4)`),t.addColorStop(1,`rgba(255,125,25,0)`),e.fillStyle=t,e.fillRect(i-58,20,190,190)}}e.fillStyle=`#43393a`,e.fillRect(0,243,512,13),e.restore()}})}function nv(e,t,n,r,{x:i,z:a,w:o,l:s,h:c,i:l,snow:u,timber:d}){let f=v(l*1087+52);for(let r of[-1,1]){t.box(i+o*.26*r,c+o*.12,a,o*.654,.44,s+1.3,u,[0,0,-r*.48]),t.box(i+o*.26*r,c+o*.12-.31,a,o*.64,.21,s+1.12,4863538,[0,0,-r*.48]),t.tri([i-o*.5,c-.09,a+s*.5*r],[i+o*.5,c-.09,a+s*.5*r],[i,c+o*.24,a+s*.5*r],d);let p=(t,n,r,i,a)=>{let o=a%2*.5,s=1-Math.floor(a/2)*.25;e.quad(t,n,r,i,0xffffff,[[o+.003,s-.247],[o+.497,s-.247],[o+.497,s-.003],[o+.003,s-.003]])},m=a+s*.5*r,h=i+o*.5*r;if(p([i-o/2,-.1,m],[i+o/2,-.1,m],[i+o/2,c,m],[i-o/2,c,m],l%4*2),p([h,-.1,a-s/2],[h,-.1,a+s/2],[h,c,a+s/2],[h,c,a-s/2],l%4*2+1),l%3==1&&r>0){let e=c+o*.305;t.box(i+o*.18,e-.67,a-.81,.62,1.73,.84,6768962),t.box(i+o*.18,e+.26,a-.81,.8,.17,1.04,u)}let g=Math.hypot(i,a);for(let e=0;e<4;e++){let t=r*(9+e*3.7+f()*2),o=f()*9.6-2,s=i+(-t*a+o*i)/g,c=a+(t*i+o*a)/g,l=Math.floor(f()*5),u=(l+.006)/6,d=(l+.994)/6,p=6+f()*10,m=p*.208,h=m*a/g,_=-m*i/g;n.quad([s-h,-.67,c-_],[s+h,-.67,c+_],[s+h,p,c+_],[s-h,p,c-_],[0x9ca9b9,0x9ca9b9,0xffffff,0xffffff],[[u,0],[d,0],[d,1],[u,1]])}}let p=o*.97,m=s*.91;r.quad([i-p,-.041,a-m],[i+p,-.041,a-m],[i+p,-.041,a+m],[i-p,-.041,a+m],1715520)}function rv(){let e=v(7866),t=M(1536,768,t=>{t.lineCap=`round`;let n=(e,n,r,i,a,o)=>{t.lineWidth=a,t.strokeStyle=o,t.beginPath(),t.moveTo(e,n),t.lineTo(r,i),t.stroke()};for(let r=0;r<6;r++){if(t.save(),t.translate(r*256,0),t.beginPath(),t.rect(3,0,250,768),t.clip(),r<4){let t=[`#172f39`,`#1e4145`,`#1b3540`,`#243b44`],i=[`#819aac`,`#b5c6d7`,`#e0edf2`,`#eaf5f7`],a=[.93,.7,.3,.96][r],o=[.77,1,.81,.99][r];n(128,27,128,747,7,`#4f4845`),n(125,27,125,747,1.5,`#d4dcdf`);for(let s=0;s<81;s++){let c=(r===2?583:697)-s*(r===2?6.86:8.3),l=128+3*Math.sin(s/16),u=(c/692)**.77;for(let s of[-1,1]){let d=(.31+.68*e())*u*122*o,f=(.25+e()*.41)*d+8;n(l,c,l+d*s,c+f,2+u*4,t[r]);let p=e()<a;for(let r=0;r<27;r++){let a=r/27,o=l+d*a*s,m=c+f*a+Math.sin(a*3.14)*11,h=5+e()*19*(1.25-a*.75)*Math.min(1,u+.35),g=s*(1+e()*13);if(n(o,m-5,o+g,m+h,2+e()*5,t[Math.floor(e()*4)]),p||e()<.4){let t=3+e()*4;n(o-1,m-3,o+g,m-3+h*.56,t,i[0]),n(o-2,m-6,o+g,m-7+h*.55,t*.83,i[p?1+Math.floor(e()*3):1])}}}}n(128,8,128,72,4,`#839499`),n(126,8,126,72,2,`#effaff`)}else{let t=(r,i,a,o,s)=>{let c=r+Math.sin(a)*o,l=i-Math.cos(a)*o;n(r,i,c,l,Math.max(.93,s*1.28),s<3?`#475963`:`#494746`),s>1&&n(r-1,i-2,c-1,l-1,s*.84,`#d7e1e8`),s>0&&(t(c,l,a+(e()-.5)*.72,o*.82,s-1),t(c,l,a+(e()-.5)*1.33,o*.74,s-1))};for(let r=0;r<3;r++){let i=48+r*77,a=323+e()*213,o=(e()-.5)*44;n(i,740,i+o,740-a,7,`#374650`),n(i-2,740,i+o-2,740-a,4,`#c7d4de`);for(let n=0;n<21;n++){let r=.39+.59*n/20;t(i+o*r,740-a*r,(n%2?1:-1)*(.18+e()*.89),27+e()*25,4)}}}t.restore()}});return t.userData.shared=!0,t}function iv(e,t=0){let r=new j,i=v(320+t);e.forest??(e.forest=rv());let a=new N(P({map:e.forest,alphaTest:.38,alphaToCoverage:!0})),o=new N(F()),s=new N(P({map:tv()})),c=new N(P({map:e.contact,transparent:!0,depthWrite:!1,opacity:.52}));c.mat.forceSinglePass=!0,a.mat.onBeforeCompile=t=>{t.uniforms.solar=e.ice.sun,t.uniforms.dusk=e.ice.dusk,t.vertexShader=`uniform vec3 solar;uniform float dusk;
`+t.vertexShader.replace(`#include <color_vertex>`,`#include <color_vertex>
      vec3 sight=normalize((modelMatrix*vec4(position,1.)).xyz-cameraPosition);
      float silhouette=max(.0,dot(sight,solar));
      float tips=pow(silhouette,6.)*uv.y*uv.y;
      float lit=clamp(dot(normalize(normal.xz),solar.xz)*.36+.67,.0,1.);
      vColor.rgb*=mix(vec3(.33,.43,.58),vec3(.81,.87,.93),uv.y)*(.74+.44*lit);
      vColor.rgb+=vec3(.64,.294,.084)*tips*(1.-dusk*.84);
      `)},s.mat.onBeforeCompile=t=>{t.uniforms.dusk=e.ice.dusk,t.fragmentShader=`uniform float dusk;
`+t.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
      float pane=smoothstep(.38,.91,sampledDiffuseColor.r)*smoothstep(.11,.36,sampledDiffuseColor.r-sampledDiffuseColor.b);
      diffuseColor.rgb+=vec3(1.,.422,.106)*pane*dusk*1.9;`)},r.userData.adjust=e=>{a.mat.color.set([0xecf6ff,0xe7edf7,0xffdfcb,4545400,6718112][e]),s.mat.color.set([0xf4eff0,0xe9f4ff,0xffe3d8,6649481,8624819][e])};let l=new N(F()),u=new N(P()),d=0xd0ddeb,f=e=>247+18*Math.sin(e*6)+22*Math.sin(e*4-4);function p(e,t){return t===0?0:t===1?1.23:t===2?5+3.4*Math.sin(3*e)+2*Math.sin(7*e):17+12*Math.sin(3*e+.92)+6*Math.cos(e*12)+3*Math.sin(e*19.1)}for(let e=0;e<4;e++){let r=[631,635,746,986][e],s=[0,12,50,113][e];for(let o=0;o<r;o++){let c=n*(o+i()*.8)/r,l=f(c)+i()*16+s,u=p(c,e)-1.2,d=Math.floor(i()*6),m=(.45+.55*i())*(d>3?16:21)*(1+Math.sin(17*c)*.22),h=m*(.224+.158*i()),g=Math.cos(c)*l,_=Math.sin(c)*l,v=Math.sin(c)*h,y=-Math.cos(c)*h,b=(d+.003)/6,x=(d+.997)/6,S=new k().setScalar(.55+i()*.43).multiplyScalar(t===3?.34:1),C=S.clone().multiplyScalar(.48);a.quad([g-v,u,_-y],[g+v,u,_+y],[g+v,u+m,_+y],[g-v,u+m,_-y],[C,C,S,S],[[b,0],[x,0],[x,1],[b,1]])}let c=(t,r)=>{let i=n*t/188,a=f(i)+s+(r?14:-19);return[Math.cos(i)*a,r?p(i,e)+1.6:-.32,Math.sin(i)*a]};for(let t=0;t<188;t++)o.quad(c(t,0),c(t+1,0),c(t+1,1),c(t,1),e===0?d:8032415)}for(let e=0;e<47;e++){let t=n*e/47+(i()-.5)*.093,r=f(t)-6-i()*16;if([0,3,4,5,8].includes(e%9))continue;let o=r*Math.cos(t),u=r*Math.sin(t),p=5+i()*6,m=6+i()*7,h=2.6+i()*2.5,g=[7357753,9001025,5400691,5583921,3752267][e%5];nv(s,l,a,c,{x:o,z:u,w:p,l:m,h,i:e,snow:d,timber:g})}for(let e of[-1.37,1.24]){let t=228*Math.cos(e),n=228*Math.sin(e);for(let e=0;e<9;e++){let r=e%2?0xf4e5e1:0xd23c29;l.pipe([t,e*5,n],[t,e*5+5,n],.79-e*.065,r,6,.72-e*.065)}u.box(t,45,n,.61,.59,.65,0xff3830);for(let e of[-1,1])l.pipe([t,35,n],[t+34*e,.1,n+12*e],.04,5390408,3)}return s.finish(r),c.finish(r),o.finish(r),nu(a.finish(r),63),nu(l.finish(r),54),u.finish(r),r}var av={depthWrite:!1,transparent:!0};function ov(e,t){let n=14e3,r=v(752),i=new dn,a=new Float32Array(n*3),s=new Float32Array(n*2);for(let e=0;e<n;e++){let t=e%3==0?14:36;for(let n=0;n<3;n++)a[e*3+n]=r()*t;s[e*2]=t,s[e*2+1]=r()}i.setAttribute(`position`,new ii(a,3)),i.setAttribute(`seeds`,new ii(s,2));let c=new O({...av,uniforms:{...t,clock:{value:0},height:{value:1},motion:{value:new A},street:{value:new A}},vertexShader:`
      ${au}
      uniform float clock,height;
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
        if(dist<.66||pos.y<.027||dot(p,p)>width*width*.25){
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
      }`,fragmentShader:`
      varying vec4 snow;
      varying vec4 tint;
      void main(){
        vec2 d=(gl_PointCoord-.5)*snow.z;
        vec2 len=snow.xy;
        float ratio=clamp(dot(d,len)/max(.0001,dot(len,len)),-.5,.5);
        float metric=length(d-len*ratio)/snow.w;
        float falloff=1.-smoothstep(.03,1.07,metric);
        gl_FragColor=vec4(tint.rgb,tint.a*falloff);
      }`}),l=new tn(i,c);l.frustumCulled=!1,l.renderOrder=12,e.add(l);let u=780;return l.onBeforeRender=e=>{let t=e.getRenderTarget();c.uniforms.height.value=t?t.height:u},{snow:l,update(e,t,r,a,s){let l=c.uniforms;l.clock.value+=e,u=o(r,440,1620),l.motion.value.set(a?.vx||0,0,a?.vz||0),s?l.street.value.set(s.x,s.h,s.z):l.street.value.set(0,120,0),i.setDrawRange(0,Math.floor(n*o(t)))}}}function sv(){let e=v(35);return M(128,128,(t,n,r)=>{for(let n=0;n<170;n++){let n=e()*6.28,r=e()**1.17*47,i=64+Math.cos(n)*r,a=64+Math.sin(n)*r,o=t.createRadialGradient(i,a,0,i,a,6+e()*15);o.addColorStop(0,`rgba(255,255,255,.39)`),o.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=o,t.fillRect(i-24,a-24,48,48)}})}var cv=class{constructor(e,t,n=540){let r=new st;r.setAttribute(`position`,new un([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),r.setIndex([0,1,2,0,2,3]);let i=sv();i.anisotropy=1;let a=new O({...av,uniforms:{...t,uMap:{value:i},reflected:{value:0},hue:{value:new k}},vertexShader:`
        ${au}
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
          if(alpha<.003 || d<.55)gl_Position=vec4(-2.,0.,0.,1.);
        }`,fragmentShader:`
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
            a=1.-smoothstep(.251,.492,rim);
            color*=.69+.55*smoothstep(-.15,.12,tex.y-.7*tex.x);
          }else {
            float cloud=texture2D(uMap,tex+.5).a;
            float end=1.-smoothstep(.095,.246,dot(tex,tex));
            a=cloud*end*smoothstep(.0,.099,state.x);
            color*=.87+.19*cloud;
          }
          gl_FragColor=vec4(color,a*state.y);
          #include <colorspace_fragment>
        }`});this.material=a,this.group=new ct(r,a),this.group.frustumCulled=!1,this.group.renderOrder=8,e.add(this.group),this.count=n,this.queue=Array.from({length:n},()=>({alive:!1})),this.position=new le(new Float32Array(n*3),3).setUsage(cn),this.data=new le(new Float32Array(n*4),4).setUsage(cn),r.setAttribute(`dustCenter`,this.position),r.setAttribute(`data`,this.data),this.reset()}reset(){for(let e of this.queue)e.alive=!1;this.index=0,this.rnd=v(23866),this.fumes=new WeakMap,this.emitters=new WeakMap,this.group.geometry.instanceCount=0}particle(){let e=this.queue[this.index];return this.index=(this.index+1)%this.count,e.alive=!0,e.age=0,e.step=null,e.rot=this.rnd()*6.28,e.kind=0,e.bounced=!1,e}exhaust(e,n,r,i,a,s,c,l){let u=o(((e.rpm||900+e.speed*180)-900)/5200),d=(this.fumes.get(l)||0)+n*(19+12*u)*Math.sqrt(r);this.fumes.set(l,d%1);let f=this.rnd;for(let r=0;r<Math.floor(d);r++){let o=this.particle(),l=t(c),p=l.pipe,m=l.tail+s,h=n*(r+f())/Math.floor(d),g=1.44+u*1.4+f()*.56;o.kind=2,o.step=h,o.x=e.x+p*a-m*i-e.vx*h,o.z=e.z+p*i+m*a-e.vz*h,o.y=.202-l.tail*e.pitch+p*e.roll-.009*(e.spec?.trim??0),o.vx=.53*e.vx-i*g+.25*(f()-.5),o.vz=.53*e.vz+a*g+.24*(f()-.5),o.vy=.085+f()*.13,o.size=.104+f()*.09,o.grow=.72+.48*f(),o.ttl=1.23+f()*.67,o.alpha=.166+.07*f()+.095*u}}scatter(e,t,n){let r=this.rnd,i=Math.min(27,Math.ceil((5+e.strength*24)*n));for(let n=0;n<i;n++){let i=this.particle(),a=n%3!=0,o=e.x-t.x,s=e.z-t.z;i.kind=+!!a,i.x=e.x+(r()-.5)*.51,i.z=e.z+(r()-.5)*.51,i.y=.09+r()*.23,i.vx=.21*t.vx+o*r()*.75+(r()-.5)*3,i.vz=.21*t.vz+s*r()*.75+(r()-.5)*3,i.vy=a?1.2+3.95*r():.35+r()*.84,i.size=a?.047+r()*.143:.48+r()*.48,i.grow=a?0:1.35,i.ttl=a?1.1+r()*.32:1+r()*.58,i.alpha=a?.97:.47}}emit(e,t,n=1,r=null,i=0,a=0,c=e){if(t<=0||n<=0)return;let l=Math.sin(e.yaw),u=Math.cos(e.yaw),d=this.rnd;this.exhaust(e,t,n,l,u,i,a,c),r&&e.speed>.92&&this.scatter(r,e,n);let f=o(Math.abs(e.beta)*1.45+e.hand*.65),p=o(e.off),m=o(f*.74+e.spin*.58+p*.94),h=o(e.speed/9)*(.083+m);if(!h)return;let g=this.emitters.get(c);g||(g={tail:0,phase:0},this.emitters.set(c,g));let _=218*h*t*n,v=Math.floor(g.tail+_);g.tail+=_-v;for(let n=0;n<v;n++){let r=this.particle(),a=g.phase++,o=a%2?1:-1,c=d()>=.063*f+.32*p,l=o*(s[+c]+.052+.041*d()),u=D[+c]+.074+i,h=a%3!=0,y=.41+.59*m,b=o*(.58+d()*1.77)-(c?.117:.036)*e.v,x=(c?2.7+e.spin*3.05:.58)*(.63+.76*d())*y,S=(v-1-n+g.tail)/_*t,C=e.yaw-(e.r||0)*S,w=Math.cos(C),T=Math.sin(C);r.step=S,r.x=e.x+l*w-u*T-e.vx*S,r.y=.064,r.z=e.z+l*T+u*w-e.vz*S,r.vx=.5*e.vx+b*w-x*T,r.vz=.5*e.vz+b*T+x*w,r.vy=h?(1.28+d()*3.18)*y:(.78+d()*1.59)*y,r.size=h?.017+.044*d()**2:.221+.237*d(),r.grow=h?0:(2.16+1.44*d())*y,r.ttl=h?.57+d()*.45:.81+d()*.68,r.alpha=h?.73+.24*d():(.196+d()*.279)*y,r.kind=+!!h}}tick(e,t,n=!0){let r=0;for(let t of this.queue){if(!t.alive)continue;let i=t.step??e;if(t.step=null,t.age+=i,t.age>t.ttl||t.y<0){t.alive=!1;continue}let a=t.age/t.ttl;if(t.x+=(t.vx+t.age*.43)*i,t.y+=t.vy*i,t.z+=t.vz*i,t.kind===1)t.vy-=i*9.81,t.y<.01&&!t.bounced&&(t.y=.017,t.vy*=-.25,t.vx*=.55,t.vz*=.55,t.bounced=!0);else if(t.kind===2){let e=Math.exp(-i*2.24);t.vx=t.vx*e+Math.sin(t.rot+t.age*2.6)*i*.58,t.vz=t.vz*e+Math.cos(t.rot-t.age*2.4)*i*.54,t.vy+=i*.54}else{let e=Math.exp(-i*1.51);t.vx=(t.vx-.78)*e+.78,t.vz=(t.vz-.19)*e+.19,t.vy*=Math.exp(-i*2.24)}n&&(this.position.setXYZ(r,t.x,t.y,t.z),this.data.setXYZW(r,t.size+t.age*t.grow,t.alpha*(1-a)*(t.kind===1?1:1-.43*a),t.rot+(t.kind===1?8.9:.56)*t.age,t.kind),r++)}n&&(this.group.geometry.instanceCount=r,r&&(this.position.needsUpdate=!0,this.data.needsUpdate=!0),this.group.material.uniforms.hue.value.set([0xfff8ee,0xf4fbff,0xffe4cd,0x99b4dc,0xd8ebff][t]))}},lv=class{constructor(e,t){this.capacity=6144,this.count=0,this.top=0,this.previous=new Map;let n=new dn,r=this.position=new ii(new Float32Array(this.capacity*12),3).setUsage(cn),i=this.fade=new ii(new Float32Array(this.capacity*16),4).setUsage(cn),a=[];for(let e=0;e<this.capacity;e++){let t=e*4;a.push(t,t+1,t+3,t+3,t+1,t+2)}n.setAttribute(`position`,r),n.setAttribute(`fade`,i),n.setIndex(a);let o=new O({...av,side:2,uniforms:{now:{value:0},dusk:t.dusk},vertexShader:`
        uniform float now;
        attribute vec4 fade;
        varying vec4 imprint;
        void main(){
          float corner=mod(float(gl_VertexID),4.);
          imprint=vec4((corner==1.||corner==2.)?1.:-1.,
            fade.x*(1.-smoothstep(7.,17.,now-fade.y)),fade.z,fade.w);
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,fragmentShader:`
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
          float grooves=1.-smoothstep(.015,.068+aa,abs(x-.245));
          float stride=imprint.z*8.6+.63*x;
          float tread=1.-smoothstep(.0,.19,abs(fract(stride)-.5));
          float detail=(1.-smoothstep(.19,.74,fwidth(stride)))*(1.-imprint.w*.86);
          float ink=(.67+.135*imprint.w+.07*ripple)-(grooves*.41+tread*.32)*detail;
          vec3 ice=mix(vec3(.13,.24,.34),vec3(.030,.070,.14),dusk);
          vec3 lip=mix(vec3(.924,.981,1.),vec3(.465,.58,.72),dusk);
          float start=smoothstep(.0,.68,imprint.z);
          gl_FragColor=vec4(mix(ice,lip,ridge),imprint.y*start*(core*ink+(.31+.19*ripple)*ridge));
        }`});o.forceSinglePass=!0,this.mesh=new ct(n,o),this.mesh.renderOrder=2,this.mesh.frustumCulled=!1,e.add(this.mesh),this.clear()}clear(){this.top=0,this.count=0,this.previous.clear(),this.now=0,this.mesh.geometry.setDrawRange(0,0)}push(e,t,n=0){let r=this.previous.get(t),i=r?Math.hypot(e.x-r.x,e.z-r.z):0;if(r&&i<.16)return;let a=Math.cos(e.yaw),c=Math.sin(e.yaw),l={x:e.x,z:e.z,wheels:[]},u=o(Math.abs(e.beta)+e.spin*.68+e.hand*.67),d=i>.1&&i<2.85;for(let t=0;t<4;t++){let i=t%2==0?-1:1,o=t>1,f=D[+o]+n,p=e.x+i*s[+o]*a-c*f,m=e.z+i*s[+o]*c+a*f,h=e.yaw+(o?0:i<0?e.steerL:e.steerR),g=.17*Math.cos(h),_=.17*Math.sin(h),v={x:p,z:m,dx:g,dz:_,length:0};if(l.wheels.push(v),!d)continue;let y=r.wheels[t],b=this.top*4,x=this.position;v.length=y.length+Math.hypot(p-y.x,m-y.z);let S=o?.2+.32*u:.102+.106*u;x.setXYZ(b,y.x-y.dx,.011,y.z-y.dz),x.setXYZ(b+1,y.x+y.dx,.011,y.z+y.dz),x.setXYZ(b+2,p+g,.011,m+_),x.setXYZ(b+3,p-g,.011,m-_);for(let e=0;e<4;e++)this.fade.setXYZW(b+e,S,this.now,e<2?y.length:v.length,u);this.top=(this.top+1)%this.capacity,this.count=Math.min(this.capacity,this.count+1)}if(d){let e=(this.top||this.capacity)-4;this.position.addUpdateRange(e*12,48),this.fade.addUpdateRange(e*16,64),this.dirty=!0}this.previous.set(t,l)}tick(e){this.now+=e,this.mesh.material.uniforms.now.value=this.now,this.dirty&&(this.position.needsUpdate=!0,this.fade.needsUpdate=!0,this.mesh.geometry.setDrawRange(0,this.count*6),this.dirty=!1)}};function uv(e,t){let n=v(1673),r=[],i=[],a=[];for(let e=0;e<82;e++){let t=n(),o=n(),s=n(),c=e%3==0?68:220,l=r.length/3;for(let e=0;e<=6;e++){for(let n=0;n<2;n++)r.push(t,s,o),i.push(2*e/6-1,n,c);let n=l+2*e;e&&a.push(n-2,n,n+1,n-2,n+1,n-1)}}let o=new dn;o.setAttribute(`position`,new un(r,3)),o.setAttribute(`corner`,new un(i,3)),o.setIndex(a);let s={value:0},c=new O({uniforms:{...t,density:s},transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,vertexShader:`
      ${au}
      uniform float clock,density;
      uniform vec3 sun,snowColor,sunTint,fogColor;
      attribute vec3 corner;
      varying vec2 st;
      varying vec4 tint;
      varying vec2 wind;
      void main(){
        float size=corner.z;
        float seed=position.y;
        float phase=seed*57.+clock*.53;
        float power=size<100.?.52:1.;
        vec2 velocity=vec2(1.77+.7*seed,.47);
        vec2 origin=position.xz*size+velocity*clock;
        vec2 delta=mod(origin-cameraPosition.xz+size*.5,size)-size*.5;
        float dist=length(delta);
        vec2 dir=delta/max(.01,dist);
        vec2 right=vec2(-dir.y,dir.x);
        float width=power*(11.+18.*seed);
        float wave=sin(phase+corner.x*4.);
        float height=power*(.93+1.69*seed+.31*wave);
        vec2 q=cameraPosition.xz+delta+right*width*corner.x;
        vec3 world=vec3(q.x,corner.y*height+.019,q.y);
        float gain=smoothstep(4.2,12.,dist)*(1.-smoothstep(.32,.495,dist/size));
        float scatter=pow(max(0.,dot(dir,sun.xz)),6.);
        vec3 back=mix(fogColor,snowColor,.52)+sunTint*scatter*(.49-.36*dusk);
        vec3 head=lightSpill(world,vec3(0.,1.,0.),1.);
        float lit=min(1.,head.r+head.b);
        st=corner.xy;
        wind=vec2(seed+corner.x*1.44-clock*.049,corner.y*.22+phase*.016);
        tint=vec4(back+head*.95,gain*density*(.71+.56*seed+lit*1.62));
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,fragmentShader:`
      uniform sampler2D heightTex;
      varying vec4 tint;
      varying vec2 wind,st;
      void main(){
        float coarse=texture2D(heightTex,wind).r;
        float fine=texture2D(heightTex,wind*2.89+vec2(.31,.013)).r;
        float cloud=smoothstep(.255,.696,coarse*.63+fine*.37);
        float band=smoothstep(.0,.14,st.y)*(1.-smoothstep(.16,.91,st.y-.32*(coarse-.42)));
        band*=1.-smoothstep(.23,.97,abs(st.x));
        gl_FragColor=vec4(tint.rgb,tint.a*band*(.13+.96*cloud));
        #include <colorspace_fragment>
      }`}),l=new ct(o,c);return l.frustumCulled=!1,l.renderOrder=6,e.add(l),{mesh:l,update(e,t,n){s.value=[.16,.23,.16,.29,.19][t]*(n?.56:1),o.setDrawRange(0,[30,62,82][e]*6*6)}}}var dv=new A,ey=class{constructor(e,t=`auto`,n={}){this.opts=n,this.renderer=new ir({canvas:e,antialias:!0,alpha:!1,powerPreference:`high-performance`}),this.eyes=new ra(e),this.chase=new na,this.renderer.info.autoReset=!1,this.quality=t,this.mobile=matchMedia(`(pointer:coarse)`).matches,this.auto=this.mobile?1:2,this.resScale=1,this.sampleTime=0,this.frames=0,this.lowFrames=this.fastFrames=this.upgradeDelay=0,this.overruns=0,this.scene=new ti,this.cam=new nn(52,1,.085,1100),this.lakeLights=new rg,this.closeLamps=this.lakeLights.local,this.mirror=new dg(this.renderer,this.scene),this.angle=-.83,this.orbitTarget=this.angle,this.age=0,this.foes=new Map,this.visitors=[],this.film=new te,this.parking=new b,this.resize()}async init(){let e=eh(),t=this.maps=await lh(),n=this.scene;this.panelsReady=e.then(e=>{e&&(t.coachwork=e,this.show&&this.driver&&!this.driver.coachbuilt&&(this.config=null,this.setCar(this.driver.cfg)))}),this.rearCamera=new nn(24,3.5,.21,800),this.rearCamera.layers.set(1),this.rearCamera.userData.opticalView=2,this.mirror.cam.userData.opticalView=1,this.rearBuffer=new ar(336,96),t.rear=this.rearBuffer.texture,t.rear.userData.shared=!0,this.lastRear=-1,this.cabinLight=t.cabinLight=new ea,this.sunShadow=t.sunShadow=new og,this.renderer.initRenderTarget(this.sunShadow.target),this.lighting=uh(n,t),this.ice=ug(t,this.lighting,this.mirror,n),this.shore=iv(t),n.add(this.shore),this.pad=ev(t),n.add(this.pad),this.flakes=ov(n,t.ice),this.spray=new cv(n,t.ice),this.traces=new lv(n,t.ice),ll(n),this.driftSnow=uv(n,t.ice),this.show=null,this.mirrorHidden=[this.ice.road,this.ice.ground,this.traces.mesh,this.spray.group,this.flakes.snow,this.driftSnow.mesh]}get performance(){return this.quality===`auto`?this.auto:this.quality===`high`?2:+(this.quality===`medium`)}setQuality(e){this.quality=e,this.auto=this.mobile?1:2,this.resScale=1,this.frames=0,this.sampleTime=0,this.lowFrames=this.fastFrames=this.upgradeDelay=0,this.overruns=0,this.sizeDirty=!0}resize(e=!0){let t=innerWidth,n=innerHeight;if(!t||!n)return;this.sizeDirty=!1,this.viewport={width:t,height:n};let r=this.performance,i=this.mobile&&this.quality===`auto`,a=[84e4,162e4,i?194e4:338e4][r],o=Math.max(.55,Math.min(Math.max(devicePixelRatio,[1,1.09,1.36][r]),[1.22,1.83,i?2.08:2.35][r],Math.sqrt(a/(t*n)))*this.resScale),s=this.renderer.domElement;(s.width!==Math.floor(t*o)||s.height!==Math.floor(n*o)||o!==this.renderer.getPixelRatio())&&this.renderer.setDrawingBufferSize(t,n,o),this.cam.aspect=t/n,this.cam.clearViewOffset(),this.mirror.resize(t,n,r===2),this.mirror.enabled!==r>0&&(this.mirror.dirty=!0),this.mirror.enabled=r>0,this.px=n*o,this.mirrorSkip=0,e&&(this.first=!0)}setLocation(e,t=!0,n=e.theme){let r=this.show!==t||this.theme!==n||!t&&e!==this.track;if(this.track=e,this.show=t,this.mirror.cam.layers.set(+!t),!r)return;this.clearRivals(),this.age=0,this.overruns=0,this.first=!0,this.angle=this.orbitTarget=-.835,this.dragged=!1,this.traces.clear(),this.spray.reset(),this.theme=n,this.lighting.set(n),this.ice.set(e,n,t),this.shore.userData.adjust(n);let i=e.arena&&!t?1.36:1;this.shore.scale.set(i,1,i),this.shore.position.set(t?0:e.cx,0,t?0:e.cz),this.pad.visible=t,t||this.built===e&&this.builtTheme===n||(this.route&&to(this.route),this.route=d0(e,this.maps,n),ll(this.route),this.builtTheme=n,this.built=e,this.scene.add(this.route)),this.route&&(this.route.visible=!t),this.driver&&(this.driver.group.visible=!1);let a=this.lighting.capture;this.ice.uniforms.mirrorPower.value=0,this.flakes.snow.visible=!1,this.driftSnow.mesh.visible=!1,this.sunShadow.disable(),a.position.set(0,1.12,0),a.update(this.renderer,this.scene),this.flakes.snow.visible=!0,this.driftSnow.mesh.visible=!0,this.driver&&(this.driver.group.visible=!0),this.mirrorSkip=0}setCar(e){let t=JSON.stringify(e);(t!==this.config||this.maps.coachwork&&!this.driver?.coachbuilt)&&(this.config=t,this.driver?.dispose(),this.driver=ih(this.scene,e,this.maps),this.mirrorSkip=0)}prepareCabin(e,t){if(this.driver.ready||this.show||(this.driver.ready=!0,t===3))return;let n=this.renderer;n.setScissor(0,0,1,1),n.setScissorTest(!0);try{this.render(0,e,[],3)}finally{n.setScissorTest(!1),n.setScissor(0,0,this.viewport.width,this.viewport.height),this.eyes.active=!1,this.first=!0}}clearRivals(){for(let e of this.foes.values())e.dispose();this.foes.clear()}introduce(e,t){this.foes.get(e)?.dispose(),this.foes.set(e,ih(this.scene,t,this.maps,!0,!!this.track?.arena))}remove(e){this.foes.get(e)?.dispose(),this.foes.delete(e)}showcase(e,t=!1){if(this.inspection)return this.inspection.place(e);let n=this.cam,{width:i,height:a}=this.viewport,o=i/a,s=o<.94,c=this.orbitTarget+(this.dragged?0:.054*Math.sin(this.age*.27));this.angle=y(this.angle,c,10,e);let l=s?.024:t?a<530?-.213:-.183:.177,u=s?t?-.235:-.018:t?-.041:.021,d=t?6.8:6.55,f=s?t?5.42:5.03:t?Math.max(8.29,4.23*o):Math.max(7.18,3.91*o);n.fov=2*Math.atan(f/(2*d*o))/r;let p=t?.196:.124;n.position.set(Math.sin(this.angle)*d,.66+d*p,-Math.cos(this.angle)*d),n.up.set(0,1,0),n.lookAt(0,.69,.254),n.setViewOffset(i,a,-l*i,-u*a,i,a),n.updateMatrixWorld()}follow(e,t,n,r){let a=this.cam,s=this.first||this.lastMode!==t;a.clearViewOffset();let l=innerWidth/innerHeight<.94,u=this.chase.sample(e,t===1,n,s),d=this.chase.speed,f=Math.sin(u),p=-Math.cos(u),m=e.impact*Math.sin(this.age*37)*.029;if(a.up.set(0,1,0),t===3)this.eyes.update(this,e,n,s);else if(t===2){let t=e.yaw-ta(e)*.27,n=c(e,this.driver.cfg.springs),r=Math.sin(e.yaw),i=-Math.cos(e.yaw);a.position.set(e.x+r*.67+i*.244,1.228+n.y+n.pitch*.74+m,e.z+i*.67-r*.244),a.lookAt(a.position.x+Math.sin(t)*13,.37,a.position.z-Math.cos(t)*13),a.fov=(l?85:68)+d*8,a.rotateZ(-n.roll*.74)}else{let c=t===1,u=0,h=0,g=0,_=0,v=0,b=i(.8,.47,innerWidth/innerHeight);for(let t of r){let n=t.x-e.x,r=t.z-e.z,a=1-i(7,14,Math.hypot(n,r)),s=n*f+r*p,c=(r*f-n*p)*a*(1-i(5,12,Math.abs(s)));v=Math.max(v,c),_=Math.min(_,c),u=Math.max(u,a*o(-s-4,0,3.4)),h=Math.max(h,a*i(.8,3.4,-s)),g=Math.max(g,a*i(.8,3.4,s))}this.reach=s?u:y(this.reach,u,u>this.reach?6:2.6,n),this.behind=s?h:y(this.behind,h,h>this.behind?3.4:1.8,n),this.ahead=s?g:y(this.ahead,g,2.5,n);let x=o((_+v)*.36,-2,2)*b,S=i(1.75,6,v-_)*b;this.pairPan=s?x:y(this.pairPan,x,3.4,n),this.pairWidth=s?S:y(this.pairWidth,S,3.2,n);let C=this.behind,w=this.ahead*(1-C),T=(c?8.4:5.73)+d*1.12+(l?1.28:0)+(this.mobile?.55:0)+(c?2.5:5.15)*C+this.reach*(l?.6:.99)+.26*w+2.9*this.pairWidth,E=c?11.42+d*1.84+1.32*C:3.06+d*.48+(l?.86:0)+1.85*C+.75*w+1.15*this.pairWidth,ee=(c?3.43:2.76)+(l?1.36:0)+d*1.03-(c?5.14:5.58)*C-this.reach*.35-.28*w,te=e.x-p*this.pairPan,D=e.z+f*this.pairPan;if(a.position.set(te-f*T,E+m,D-p*T),a.lookAt(te+f*ee,.61+m*.38,D+p*ee),a.fov=(c?56:60)+d*5+(l?15:0),a.rotateZ(c?0:-e.roll*.19),this.mobile||l){let e=c?.038:l?.062+.022*b:.041;a.setViewOffset(innerWidth,innerHeight,0,e*innerHeight,innerWidth,innerHeight)}}a.updateProjectionMatrix(),a.updateMatrixWorld(),this.lastMode=t}project(e){return dv.set(e.x,1.96,e.z).project(this.cam),dv.z<0||dv.z>=1||Math.abs(dv.x)>.95||Math.abs(dv.y)>.97?null:{x:(dv.x*.5+.5)*this.viewport.width,y:(.5-dv.y*.5)*this.viewport.height}}wake(e,t){let n=this.performance===0;e.wake(t,(e,t,r)=>{let i=3;for(let a of t){let t=this.foes.get(a.id);if(!(!t||(a.x-e.x)**2+(a.z-e.z)**2>4225)&&(this.spray.emit(a,r,n?.41:.64,null,t.center,t.cfg.model,t),this.traces.push(a,a.id,t.center),!--i))break}this.traces.push(e,`self`,this.driver.center),this.spray.emit(e,r,n?.57:1,null,this.driver.center,this.driver.cfg.model,this.driver),this.spray.tick(r,this.theme,!1),this.traces.tick(r)})}render(e,t=ah,n=[],r=0,a=!1,o=e){innerWidth!==this.viewport.width||innerHeight!==this.viewport.height?this.resize():this.sizeDirty&&this.resize(!1),this.age+=e,this.ice.uniforms.clock.value=this.age,this.eyes.active=r===3&&!this.show;let s=this.performance,c=this.cam;this.show?this.showcase(e,a):r===7&&this.track.arena?(this.parking.place(c,t,n,e),this.lastMode=r):r>=4?(this.film.update(this,t,n,r,e),this.lastMode=r):this.follow(t,r,r===3?o:e,n);let l=this.first||this.mirror.dirty||this.opticalMode!==r;this.opticalMode=r;let u=s>0&&(l||s===2||++this.mirrorSkip%2==0);this.ice.uniforms.mirrorPower.value=+this.mirror.enabled,this.ice.uniforms.held.value=+(this.mirror.enabled&&!u),this.lakeLights.update((this.show?this.pad:this.route).userData.lamps,t,c,this.ice.uniforms),this.driver.update(t,c,this.lighting.sun,r===3&&!this.show,e,this),this.ice.light(t,this.driver,c);let d=this.show?null:this.route.userData.snow;this.show||(this.route.userData.bend?.(e,t,n,this.first),this.route.userData.signal?.(t.signal||0));let f=this.track?.arena,p=this.visitors;this.detailBudget=1,p.length=0;for(let e of this.foes.values())e.group.visible=!1;for(let e of n){let n=this.foes.get(e.id);if(!n)continue;let r=(e.x-t.x)**2+(e.z-t.z)**2;r>(f?310:150)**2||(n.group.visible=!0,n.pose=e,n.range=r,n.priority=r*(n.lit?.86:1),p.push(n))}f&&p.sort((e,t)=>e.priority-t.priority);for(let t=0;t<p.length;t++){let n=p[t],r=n.pose;if(n.update(r,c,this.lighting.sun,!1,e,this),n.lit=t<3&&(!f||n.range<4225),n.lit&&this.ice.light(r,n,c,t+1),f&&n.range>(s===0?66:95)**2)continue;let a=(s===0?.41:.64)*(f?1-.85*i(21,87,Math.sqrt(n.range)):1);this.spray.emit(r,e,a,d?.press(r),n.center,n.cfg.model,n),this.traces.push(r,r.id,n.center)}iu(this.ice.uniforms),this.show||this.traces.push(t,`self`,this.driver.center),this.traces.tick(e),this.driftSnow.update(s,this.theme,this.show),this.flakes.update(e,oh[this.theme].flakes*[.34,.77,1][s],this.px,this.show||r>3?null:t,this.show?null:this.closeLamps[0]),this.spray.emit(t,e,s===0?.57:1,d?.press(t),this.driver.center,this.driver.cfg.model,this.driver),this.spray.tick(e,this.theme);let m=this.renderer;if(m.info.reset(),(l||s!==1||!u||e>.032||this.eyes.active)&&this.sunShadow.draw(this,t,s),this.eyes.active&&this.cabinLight.draw(this,t,s),u){let e=this.eyes.active?this.driver.group:this.show?this.driver.shadow:null;this.mirror.draw(c,this.mirrorHidden,e)}if(r===3&&!this.show&&(this.first||this.age<this.lastRear||(s===1?!u:this.age-this.lastRear>=(s===2?.015:.078)))){this.lastRear=this.age;let e=this.rearCamera,n=Math.sin(t.yaw),r=Math.cos(t.yaw);e.position.set(t.x-.64*n,1.276,t.z+.64*r),e.lookAt(e.position.x-n*15,.52,e.position.z+r*15),this.driver.group.visible=!1,this.ice.uniforms.glints.value=0,this.ice.uniforms.mirrorPower.value=0;let i=this.spray.material.uniforms;i.reflected.value=1,m.setRenderTarget(this.rearBuffer),m.render(this.scene,e),m.setRenderTarget(null),this.ice.uniforms.glints.value=1,this.ice.uniforms.mirrorPower.value=+!!this.mirror.enabled,this.driver.group.visible=!0,i.reflected.value=0}m.render(this.scene,c),this.first=!1}adapt(e){if(e<=0||this.quality!==`auto`)return;if(this.overruns=e>=.1?(this.overruns||0)+1:0,this.overruns>=4&&(this.auto>0||this.resScale>.731)){this.auto=0,this.resScale=.73,this.lowFrames=this.fastFrames=this.sampleTime=this.frames=0,this.upgradeDelay=6,this.sizeDirty=!0;return}if(this.age<1.2||(this.sampleTime+=Math.min(.12,e),this.frames++,this.sampleTime<1.6))return;let t=this.frames/this.sampleTime;this.sampleTime=this.frames=0,this.upgradeDelay=Math.max(0,this.upgradeDelay-1);let n=this.mobile&&this.auto?49:this.auto?43:36;if(this.lowFrames=t<n?this.lowFrames+1:0,this.fastFrames=t>56&&!this.upgradeDelay?this.fastFrames+1:0,(this.lowFrames>=2||t<24)&&(this.auto>0||this.resScale>.731))this.mobile&&this.auto>0&&t>=36&&this.resScale>.83?this.resScale=Math.max(.82,this.resScale-.09):this.auto>0?(this.auto--,this.resScale=this.auto===0?1:Math.min(1,this.resScale+.06)):this.resScale=Math.max(.73,this.resScale-.09),this.upgradeDelay=10;else if(this.fastFrames>=6&&(this.auto<2||this.resScale<.999))this.resScale<.999?this.resScale=Math.min(1,this.resScale+.09):this.auto++;else return;this.fastFrames=this.lowFrames=0,this.sizeDirty=!0}};export{ey as World};