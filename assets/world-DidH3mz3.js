const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./service-BKIBWBZr.js","./three-BZ5fIfJR.js","./preload-helper-asBOp_A3.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-BLXQ4ufn.js";import{$t as t,Ar as n,Cr as r,En as i,Er as a,Gt as o,Jt as s,Nr as c,P as l,Pr as u,Qt as d,Sr as f,Tn as p,Xt as m,Yt as h,Zt as g,_,bn as v,cr as y,d as b,en as x,f as S,g as C,h as w,hr as T,jr as E,kr as D,lr as O,m as k,mr as A,nn as j,p as M,rn as ee,t as te,tn as ne,u as re,ur as ie,wr as N,xr as ae,z as oe}from"./preload-helper-asBOp_A3.js";import{$ as se,A as ce,B as le,C as ue,D as de,E as P,F as fe,G as pe,H as me,I as he,J as ge,K as _e,L as et,M as tt,N as nt,O as rt,P as it,Q as at,R as ot,S as st,T as ct,U as lt,V as ut,W as dt,X as ft,Y as pt,Z as mt,_ as ht,a as gt,at as _t,b as en,c as tn,ct as nn,dt as rn,et as an,f as on,g as sn,h as cn,i as ln,it as un,j as dn,k as fn,l as pn,lt as F,m as mn,n as hn,nt as gn,o as _n,p as I,q as er,r as tr,rt as nr,s as rr,st as ir,t as ar,tt as or,u as sr,ut as cr,v as lr,w as ur,x as dr,y as fr,z as pr}from"./three-BZ5fIfJR.js";import{C as mr,D as hr,E as gr,T as _r,_ as ei,a as ti,b as ni,c as ri,d as ii,f as ai,g as oi,h as si,i as ci,k as li,l as ui,m as di,o as fi,p as pi,r as mi,s as hi,u as gi,v as _i}from"./frame-rate-CxLGFJRv.js";function L(e,t,n,{srgb:r=!0,repeat:i=!1}={}){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`),e,t);let o=new sr(a);return r&&(o.colorSpace=ft),i&&(o.wrapS=o.wrapT=pt),o.anisotropy=4,o}var ea=[[0,0],[1,0],[1,1],[0,1]],ta=new I,na=new F,ra=new F,ia=new it,aa=new F(0,1,0),oa=new F(1,1,1),R=class{constructor(e){this.mat=e,this.p=[],this.n=[],this.col=[],this.uv=[],this.idx=[]}face(e,t=0xffffff,n=ea){let r=this.p.length/3,i=e[0],a=e[1],o=e[2];na.set(a[0]-i[0],a[1]-i[1],a[2]-i[2]),ra.set(o[0]-i[0],o[1]-i[1],o[2]-i[2]).cross(na).normalize().negate();for(let r=0;r<e.length;r++)this.p.push(...e[r]),ta.set(Array.isArray(t)?t[r]:t),this.col.push(ta.r,ta.g,ta.b),this.n.push(ra.x,ra.y,ra.z),this.uv.push(...n[r]||ea[0]);for(let t=1;t<e.length-1;t++)this.idx.push(r,r+t,r+t+1);return this}quad(e,t,n,r,i,a){return this.face([e,t,n,r],i,a)}tri(e,t,n,r,i){return this.face([e,t,n],r,i)}add(e,t,n=0,r=0,i=0,a=null,o=oa){let s=this.p.length/3,c=e.attributes,l=a?.isQuaternion?a:new er().setFromEuler(new en(...a||[0,0,0])),u=new fe().compose(new F(n,r,i),l,o);ia.getNormalMatrix(u),ta.set(t);for(let e=0;e<c.position.count;e++)na.fromBufferAttribute(c.position,e).applyMatrix4(u),ra.fromBufferAttribute(c.normal,e).applyMatrix3(ia).normalize(),this.p.push(na.x,na.y,na.z),this.n.push(ra.x,ra.y,ra.z),this.col.push(ta.r,ta.g,ta.b),this.uv.push(c.uv.getX(e),c.uv.getY(e));if(e.index)for(let t of e.index.array)this.idx.push(s+t);else for(let e=0;e<c.position.count;e++)this.idx.push(s+e);return this}box(e,t,n,r,i,a,o,s=null,c=0){return c>0?this.add(new hn(r,i,a,1,c),o,e,t,n,s):this.add(sa,o,e,t,n,s,new F(r,i,a))}pipe(e,t,n,r,i=7,a=n,o=!1){let s=new F(...e),c=new F(...t),l=c.clone().sub(s),u=s.lerp(c,.5),d=new cn(a,n,l.length(),i,1,o);return this.add(d,r,u.x,u.y,u.z,new er().setFromUnitVectors(aa,l.normalize()))}ring(e,t,n,r,i,a=24,o=6){return this.add(new _t(n,r,o,a),i,...e,new er().setFromUnitVectors(new F(0,0,1),new F(...t).normalize()))}make(){let e=new pn;for(let[t,n,r]of[[`position`,this.p,3],[`normal`,this.n,3],[`color`,this.col,3],[`uv`,this.uv,2]])e.setAttribute(t,new st(n,r));return e.setIndex(this.idx),e.computeBoundingSphere(),e}finish(e,t={}){if(!this.p.length)return;let n=new he(this.make(),this.mat);return Object.assign(n,t),e.add(n),n}},sa=new rr(1,1,1);function z(e={}){return new et({side:2,vertexColors:!0,...e})}function ca(e={}){return new pr({side:2,vertexColors:!0,...e})}function la(e,t,n,r,i,a=1,o=0xffffff,s=1){let c=new he(new pe(n,r),new et({map:t,transparent:!0,opacity:a,color:o,blending:s,depthWrite:!1,side:0}));return c.rotation.x=-Math.PI/2,c.position.y=i,e.add(c),c}function ua(){return L(128,128,e=>{let t=e.createRadialGradient(64,64,0,64,64,64);for(let[e,n]of[[0,1],[.045,.88],[.16,.52],[.42,.2],[.68,.07],[1,0]])t.addColorStop(e,`rgba(255,255,255,`+n+`)`);e.fillStyle=t,e.fillRect(0,0,128,128)})}function da(e){let t=new Set,n=new Set,r=new Set;e.traverse(e=>{e.geometry&&!e.isSprite&&t.add(e.geometry),e.material&&n.add(e.material),e.material?.map&&!e.material.map.userData.shared&&r.add(e.material.map),e.isInstancedMesh&&e.dispose()});for(let e of[...t,...n,...r])e.dispose();e.removeFromParent(),e.clear()}var B=`#fff9e8`,fa=`#101a28`,pa=`#ff381a`,ma=(e,t,...n)=>{e.beginPath(),e.moveTo(...n[0]);for(let t=1;t<n.length;t++)e.lineTo(...n[t]);e.closePath(),e.fillStyle=t,e.fill()},ha=(e,t,n,r,i,a=B,o=1200,s=!1)=>{e.save(),e.fillStyle=a,e.textAlign=`center`,e.textBaseline=`middle`,e.font=i+`px "Russo One", Arial, sans-serif`,e.translate(n,r),s&&e.transform(1,0,-.17,1,0,0),e.fillText(t,0,0,o),e.restore()};function ga(e,t,n,r,i){e.save(),e.translate(t,n),e.scale(r,r);for(let t=0;t<3;t++){let n=34*t;ma(e,i,[n,40],[n+26,0],[n+51,0],[n+25,40])}e.restore()}function _a(e,t=!1){let n=t===`far`?.25:t?.5:1;return L(2048*n,1024*n,t=>{t.scale(n,n);let r=String(e.number).padStart(2,`0`),i=e.paint===1||e.paint===4,a=i?pa:B,o=e.paint===7||e.paint===5;for(let n=0;n<2;n++){t.save(),t.translate(0,384*n),t.beginPath(),t.rect(0,0,2048,384),t.clip(),n&&(t.translate(2048,0),t.scale(-1,1));let s=(e,r,i,a,o,s,c=!0)=>{t.save(),t.translate(r,i),n&&t.scale(-1,1),ha(t,e,0,0,a,o,s,c),t.restore()};if(e.vinyl===0)ma(t,fa,[-30,303],[950,296],[1390,-5],[2050,-5],[2050,103],[1810,106],[1410,362],[-30,350]),ma(t,a,[-20,265],[916,258],[1295,-20],[1467,-20],[1008,310],[-20,320]),ma(t,a,[1050,309],[1488,-3],[1545,-3],[1097,309]),ma(t,i?B:`#ff9b26`,[1124,310],[1575,-8],[1631,-8],[1176,310]),ma(t,a,[1198,310],[1434,147],[1388,239],[1306,310]),s(`URAL`,1588,64,67,B,228),s(`ICE SERIES`,1616,113,21,B,132),s(`БАЛТЫМ`,1044,314,28,B,266),s(`DRIFT`,1240,314,28,`#ffb52d`,160),ga(t,148,82,.61,a),s(`RACING`,183,125,19,a,82);else if(e.vinyl===1){ma(t,fa,[0,157],[2048,123],[2048,225],[0,258]);for(let e of[0,111])ma(t,a,[0,143+e],[2048,109+e],[2048,119+e],[0,153+e]);s(`ЖИГУЛИ`,1186,183,59,B,333)}else if(e.vinyl===3){let e=D(2026);for(let n=0;n<68;n++){let r=1880*e(),i=430*e();ma(t,[`#020e2b`,`#6812dd`,`#00dedb`,`#d4ee51`,B,`#1b1741`][n%6],[r,i],[r+20+250*e(),i-25],[r+390,i-370*e()])}s(`СЕВЕР`,1180,191,76,B,260)}e.vinyl!==2&&(t.fillStyle=fa,t.beginPath(),t.roundRect?t.roundRect(655,79,246,208,10):t.rect(655,79,246,208),t.fill(),t.fillStyle=B,t.fillRect(661,111,234,170),s(`ICE DRIFT`,777,97,24,B,192),s(r,775,211,174,fa,211),s(`SPORT`,555,119,36,o?B:a,115),s(`BALTYM`,570,157,23,o?B:a,106),t.fillStyle=a,t.fillRect(519,139,104,3),s(`LADA`,394,60,32,a,120),s(`URAL    •    66`,646,314,22,B,172));let c=D(300+n);for(let e=0;e<3500;e++){let e=c()*2048,n=384-255*c()**4;t.fillStyle=`rgba(217,227,235,`+(.12+c()*.33)+`)`,t.fillRect(e,n,.6+c()*3,1+c()*4)}t.restore()}let s=_r(e),c=e.plate>1,l=e.plate===3?`#ffcf68`:c?`#eaf5ff`:fa;t.fillStyle=c?l:`#12151b`,t.fillRect(0,768,560,122),t.fillStyle=c?`#111520`:`#f6f6ee`,t.fillRect(5,773,550,112),t.fillStyle=l,t.fillRect(420,773,5,112),ha(t,s[0],49,839,74,l),ha(t,s.slice(1,4),177,835,108,l,194),ha(t,s.slice(4),345,839,74,l,125),ha(t,gr(e),485,814,64,l,108),ha(t,`RUS`,461,863,23,l,55);for(let[e,n]of[`white`,`#214f9b`,`#d12d2d`].entries())t.fillStyle=n,t.fillRect(497,850+e*8,42,8);e.strip?(t.save(),t.translate(575,768),fi(t,e.strip),t.restore()):(t.fillStyle=fa,t.fillRect(575,768,1465,124),ga(t,754,790,1.87,pa),ha(t,`БАЛТЫМ`,1254,841,103,B,536,!0),ha(t,`ДРИФТ`,1700,841,103,`#ff5730`,400,!0)),t.fillStyle=fa,t.fillRect(575,904,1465,119),ha(t,`URAL`,1001,972,102,B,338,!0),ha(t,`ICE`,1334,972,102,`#ff5b34`,235,!0),ha(t,`SERIES`,1720,972,102,B,493,!0),ha(t,r,135,982,117,`#fff2a8`,203,!0),t.fillStyle=`#14181f`,t.fillRect(262,901,208,48),ha(t,[`ЖИГУЛИ  2105`,`LADA  1600`,`ЛАДА  2104`,`ЖИГУЛИ  2101`][e.model],365,927,32,`#d6d6ce`,194),t.fillStyle=e.model===1?`#90221f`:`#192232`,t.fillRect(477,901,88,122),t.strokeStyle=`#ece8dc`,t.lineWidth=5,t.beginPath(),t.moveTo(513,922),t.lineTo(513,978),t.lineTo(493,989),t.lineTo(547,989),t.lineTo(554,973),t.stroke(),ma(t,`#fbf8ed`,[519,919],[548,955],[519,967])})}function eo(e,t,n,r){return[[e/2048,1-(t+r)/1024],[(e+n)/2048,1-(t+r)/1024],[(e+n)/2048,1-t/1024],[e/2048,1-t/1024]]}function to(e,t,n){let r=(t+1.715)/4.01;return e>0&&(r=1-r),[Math.min(.999,Math.max(.001,r)),1-((e>0?384:0)+Math.max(2,Math.min(382,384*(.895-n)/.755)))/1024]}function V(e,t,{tint:n=null,uv:r=null,columns:i=null}={}){let a=e.p.length/3,o=t.length,s=t[0].length,c=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],l;for(let u=0;u<o;u++){let d=i?.(u),f=[];for(let l=0;l<(d?.length??s);l++){let p=d?d[l]:l;i&&f.push([p,e.p.length/3]);let m=t[u][p],h=c(t[u][Math.min(p+1,s-1)],t[u][Math.max(0,p-1)]),g=c(t[Math.min(u+1,o-1)][p],t[Math.max(0,u-1)][p]),_=h[1]*g[2]-h[2]*g[1],v=h[2]*g[0]-h[0]*g[2],y=h[0]*g[1]-h[1]*g[0],b=Math.hypot(_,v,y)||1,x=n?n(m,p,u):1;if(e.p.push(...m),e.n.push(_/b,v/b,y/b),e.col.push(x,x,x),e.uv.push(...r?r(m,p,u):[p/(s-1),u/(o-1)]),p&&u&&!i){let t=a+u*s+p,n=t-1,r=n-s,i=r+1;e.idx.push(r,i,n,i,t,n)}}if(i&&l){let t=0,n=0;for(;t+1<l.length||n+1<f.length;){let r=l[t][1],i=f[n][1];n+1===f.length||t+1<l.length&&l[t+1][0]<=f[n+1][0]?e.idx.push(r,l[++t][1],i):e.idx.push(r,f[++n][1],i)}}l=f}}var H=0xffffff,U=856601,W=1777702,no=3159611,G=0xc3cbd0,K=8621461,ro=0xe6791b,io=0xa91314;function ao(e,t,n,r=H,i=6){for(let a=1;a<t.length;a++)e.pipe(t[a-1],t[a],n,r,i,n,!0)}function oo(e,t,n,r=3){let i=[];for(let a=0;a<4;a++){let o=(a===0||a===3?1:-1)*(e*.5-n),s=(a<2?1:-1)*(t*.5-n);for(let e=0;e<=r;e++){let t=(a+e/r)*Math.PI*.5;i.push([o+Math.cos(t)*n,s+Math.sin(t)*n])}}return i}function q(e,t,n,r,i,a=H,o=0,s=3){let c=oo(n,r,i,s),l=c.map(([e,t])=>[.5+e/n,.5+t/r]);e.face(c.map(([e,n])=>t(e,n,o)),a,l)}function J(e,t,n,r,i,a,o,s,c=3,l=0){let u=e=>oo(n-2*e,r-2*e,Math.max(4e-4,i-e),c).map(([n,r])=>t(n,r,l+o*e/a)),d=u(0),f=u(a);for(let t=0;t<d.length;t++){let n=(t+1)%d.length;e.quad(d[t],d[n],f[n],f[t],s)}}var so=(e,t)=>2+Number(e>0)+2*Number(t),Y=(e,t,n)=>e.piece?.(t,n)??e,co=e=>e<0?`L`:`R`,lo=.346,uo=.00335,fo=e=>-.567-.022*n(.63,.48,e),po=[[.224,.812],[.251,.812],[.264,.847],[.296,.867],[.368,.888],[.467,.926],[.553,.975],[.604,1.026],[.633,1.077],[.655,1.142],[.669,1.2],[.693,1.223],[.737,1.231],[.784,1.24],[.844,1.245],[.882,1.245]];function mo(e,t){let n=1;for(;n<e.length-1&&t>e[n][0];)n++;let[i,o]=e[n-1],[s,c]=e[n];return a(o,c,r((t-i)/(s-i)))}var ho=e=>mo(po,e),go=(e,t)=>e?[.34935,ho(t)-uo]:[fo(t)+uo,.34264999999999995],_o=(e,t,n)=>[t[0]+e*n,t[1],t[2]],es=(e,t)=>e.map(e=>e[t<0?e.length+t:t]);function ts(e,t,r,i,o){let s=([,e])=>a(.41,1,n(.205,.484,e)),c=([,e,t])=>to(r,t,e),l=e.cfg.vinyl!==2;e.printOnSteel&&l?V(t.paint,i,{tint:s,columns:o,uv:e=>{let[t,n]=c(e);return[2+t,n]}}):(V(t.paint,i,{tint:s,columns:o}),l&&V(t.decals,i,{uv:c,columns:o}))}function ns(e,t,n,r=.013){V(e.paint,[n,n.map(e=>_o(t,e,-r))],{tint:(e,t,n)=>n?.22:.74})}function rs(e,t,n,r,i){if(!e.classic)return;let a=(e,t,a)=>{V(e,t.map(([e,t])=>i.map(i=>n.sideAt(r,n.crease(i)+t,i,e))),{tint:(e,t,n)=>a[n]})};a(t.trim,[[-.001,-.014],[.009,-.012],[.01,.011],[-.001,.014]],[.004,.01,.016,.006]),a(t.metal,[[.007,-.009],[.016,-.006],[.018,.004],[.008,.008]],[.14,.55,.95,.36])}function is(e,t,r,i,o){let s=Y(e,so(r,i),(i?`Rear`:`Front`)+` door · `+co(r)),c=i?1.101:.222,l=o.map(e=>{let[o,s]=go(i,e),l=n(.7,.757,e),u=[o,o+.0048,o+.024,a(o,s,.34),a(o,s,.56),...[-.106,-.079,-.043,0,.044,.079,.102].map((e,t)=>a(a(o,s,.64+t*.05),c+e,l)),s-.013,s-.0048,s];return u.map((i,a)=>{let l=(i-o)/(s-o),d=.0232*l*(1-l)*n(.251,.46,e)*n(.875,.715,e),f=.0116*n(1,.62,Math.hypot((i-c)/.105,(e-.802)/.052)),p=a===0||a===u.length-1?.0036:a===1||a===u.length-2?6e-4:0;return t.sideAt(r,e,i,d-f-p-.004*n(.272,.252,e))})});ts(e,s,r,l,e=>o[e]<.751?[0,1,2,4,12,13,14]:null);for(let e of[es(l,0),es(l,-1),l[0]])ns(s,r,e);let[u,d]=go(i,t.crease(.1));rs(e,s,t,r,[u+.004,a(u,d,.52),d-.004]);let f=l[l.length-1];V(s.paint,[f,f.map(([e,t,n])=>[e-r*.008,t+.009,n]),f.map(([,e,t])=>[r*.745,e+.011,t])])}function as(e,t,n,r,i){let{sideAt:o,crease:s,height:c}=n,l=[0,.139,.157,.225,.266,.52,.88,.965,1].map(e=>i.map(([t,n])=>o(r,a(n,s(t),e),t))),u=[0,.095,.38,.683,.904,1].map(e=>i.map(([t])=>o(r,a(s(t),c(t),e),t)));return ts(e,t,r,l),ts(e,t,r,u),[...l,...u.slice(1)]}var os=e=>[.252,.258,.264,.276,.296,.306,.323,.336,.346,.365,.384,.467,.553,.604,.633,.655,.669,.693,e-.016,e,e+.013,.753,.768,.788,.809,.828,.844,.86,.875];function ss(e,t,n,i){let{classic:o,size:s}=e,c=` · `+co(n),l=Y(e,0,`Front wing`+c),u=Y(e,0,`Rear quarter`+c),d=Y(e,0,`Sill`+c),f=os(t.crease(0)),p=as(e,l,t,n,i.slice(0,24)),m=as(e,u,t,n,i.slice(42)),h=(e,r,i=0)=>t.sideAt(n,r,e,i),g=(e,t)=>{let n=1;for(;n<e.length-1&&e[n][1]<t;)n++;let i=e[n-1],o=e[n],s=r((t-i[1])/(o[1]-i[1]));return i.map((e,t)=>a(e,o[t],s))},_=es(p,-1),v=es(m,0),y=(e,t)=>[...new Set([...e,...t.map(e=>e[1])])].sort((e,t)=>e-t).filter((e,t,n)=>!t||e-n[t-1]>31e-5),b=y([.224,.246,...f],_).map(e=>{let t=fo(e)-uo;return[g(_,e),h(t-.019,e),h(t-.0048,e,-5e-4),h(t,e,-.0036)]});ts(e,l,n,b),ns(l,n,es(b,-1));let x=i.slice(32,43).map(([e,t])=>[t,e]),S=y([.224,.246,...f,...x.map(([e])=>e)],v),C=i.slice(32,43).map(([e,t])=>h(e,t)),w=S.map(e=>{let t=ho(e)+uo,n=mo(x,e);return[h(t,e,-.0036),h(t+.0048,e,-5e-4),h(a(t,n,.47),e),e<v[0][1]?g(C,e):g(v,e)]});ts(e,u,n,w),ns(u,n,es(w,0)),is(e,t,n,!1,f),is(e,t,n,!0,f);let T=[p[0].slice(0,4),[b[0][0],b[0][b[0].length-1],w[0][0],w[0][w[0].length-1]],m[0].slice(-7)];for(let e of T)V(d.trim,[e,e.map(([,e,t])=>[n*.526,e+.008,t])],{tint:()=>.012});let E=[.224,.237,.244,.247].map(e=>[h(fo(e)-uo,e),h(ho(e)+uo,e)]);V(d.paint,E,{tint:()=>.54}),d.trim.box(.759*n,.218,.083,.053,.028,1.616,U),d.metal.box(.782*n,o?.238:.244,.084,.013,o?.021:.009,1.616,o?G:K);let D=[.246,...f];for(let e of[fo,()=>lo,ho])V(d.trim,[-.012,.012].map(t=>D.map(n=>h(e(n)+t,n,-.009))),{tint:()=>.004});V(d.trim,[.238,.27].map(e=>[h(fo(e),e,-.008),h(ho(e),e,-.008)]),{tint:()=>.004}),rs(e,l,t,n,[s.front+.101,-1.435,-1.28,-1.075,-.825,-.576]);let O=n>0?[[1.238,1.54,1.77,1.81],[1.822,1.96],[1.978,2.015,s.rear-.084]]:[[1.238,1.54,1.77,2.015,s.rear-.084]];for(let r of O)rs(e,u,t,n,r);let k=(e,t,n)=>h(-1.515+e,.642+t,n);return q(l.trim,k,o?.121:.113,.046,.008,U,.004,2),q(l.metal,k,.106,.036,.007,o?G:K,.007,2),q(l.emissive,k,.092,.028,.006,ro,.011,2),n>0&&cs(e,t),{front:es(p,0),rear:es(m,-1)}}function cs(e,t){let n=Y(e,0,`Fuel filler · R`),r=e.wagon?1.829:1.894,i=e.wagon?.718:.724,a=(e,n,a)=>t.sideAt(1,i+n,r+e,a),o=[[-.061,.056],[.061,.056],[.072,.052],[.076,.042],[.076,.021],[.076,.01],[.076,0],[.076,-.014],[.076,-.042],[.073,-.052]],s=o.concat(o.map(([e,t])=>[-e,-t]),[o[0]]),c=(e,t)=>s.map(([n,r])=>a(n*e,r*e,t));V(n.trim,[c(1.04,.0025),c(.936,.0036)],{tint:()=>.005}),V(n.paint,[c(.961,.003),c(.917,.0054)]),ts(e,n,1,[.049,.038,.024,.012,.001,-.012,-.023,-.039,-.049].map(e=>[-1,0,1].map(t=>a(t*(Math.abs(e)>.045?.06:.069),e,.005)))),n.trim.box(...a(-.064,-.021,.008),.005,.02,.006,W)}var ls=(e,t,n,r=0)=>[e*(.762-(t-.89)*.213+r),t,n];function us(e,t){return e.flatMap(([n,r],i)=>{let o=([e,o])=>{let s=t[i]/Math.hypot(e-n,o-r);return[a(n,e,s),a(r,o,s)]},[s,c]=o(e[(i+e.length-1)%e.length]),[l,u]=o(e[(i+1)%e.length]);return[0,.333,.667,1].map(e=>[n+(s-n)*(1-e)**2+(l-n)*e*e,r+(c-r)*(1-e)**2+(u-r)*e*e])})}function ds(e,t,n,r,i,a=!1){let o=us(i,[.019,.017,a?.038:.058,a?.072:.038]),s=us(r,[.006,.006,.026,a?.048:.022]),c=o.map(([e,t],n)=>{let r=([n,r],i)=>{let a=i/Math.hypot(n-e,r-t);return[(r-t)*a,(e-n)*a]},i=r(o[(n+o.length-1)%o.length],-1),a=r(o[(n+1)%o.length],1),s=Math.max(.76,1+i[0]*a[0]+i[1]*a[1]);return[(i[0]+a[0])/s,(i[1]+a[1])/s]}),l=e=>[...e,e[0]],u=(e,t)=>l(o.map(([r,i],a)=>ls(n,r+c[a][0]*e,i+c[a][1]*e,t))),d=e=>l(s.map(([t,r])=>ls(n,t,r,e))),f=d(.006);V(t.paint,[d(e.workshop?-.027:-.008),f,u(-.012,.009),u(-.003,.003)]),V(t.trim,[u(-.015,.005),u(-.011,.014),u(.004,.015),u(.011,-.003)],{tint:(e,t,n)=>[.005,.018,.009,.003][n]}),e.classic&&V(t.metal,[u(-.009,.014),u(-.004,.018),u(0,.014)],{tint:(e,t,n)=>[.22,.92,.42][n]}),t.glass.face(o.map(([e,t])=>ls(n,e,t,-.003)),H),e.workshop&&(V(t.trim,[d(-.027),u(-.014,-.021),u(.01,-.01),u(.011,-.003)],{tint:(e,t,n)=>[.012,.019,.01,.004][n]}),V(t.trim,[d(-.028),d(-.032).map(([e,t,n])=>[e,t+.003,n])],{tint:()=>.003}))}function fs(e,t,n){let r=Y(e,so(t,n),`Window `+(n?`Rear`:`Front`)+` · `+co(t)),[i,a]=go(n,.875);ds(e,r,t,[[.882,i],[.882,a],[1.297,n?e.wagon?1.095:1.051:a],[1.297,n?i:-.262]],n?[[.906,.381],[.906,1.202],[1.27,e.wagon?1.069:1.024],[1.277,.381]]:[[.905,-.517],[.905,.307],[1.277,.307],[1.271,-.217]],!n);let o=(e,n,r,i,a,o,s,c)=>e.pipe(ls(t,i,n,s),ls(t,a,r,s),o,c,6,o,!0);if(n&&!e.wagon||!n&&e.classic){let i=n?.933:-.223;o(r.trim,i,i-.006,.901,1.277,.009,.004,U),e.classic&&o(r.metal,i,i-.006,.901,1.277,.0047,.014,G),n||(r.metal.box(...ls(t,.95,i-.017,.007),.016,.014,.044,K),r.trim.box(...ls(t,.95,i-.038,.011),.017,.016,.017,U))}else n||r.trim.quad(...[[.902,-.531],[.902,-.419],[1.008,-.419],[1.008,-.442]].map(([e,n])=>ls(t,e,n,.012)),U);let s=(e,n)=>[i+.006,a-.006].map(r=>ls(t,e,r,n));if(V(r.trim,[s(.874,.003),s(.88,.023),s(.891,.019),s(.894,.001)],{tint:()=>.007}),V(e.classic?r.metal:r.paint,[s(.879,.022),s(.883,.026),s(.886,.018)],{tint:(e,t,n)=>[.45,.97,.76][n]}),n&&e.cfg.vinyl!==2){let e=[[1.089,.416],[1.089,.721],[1.237,.721],[1.237,.416]].map(([e,n])=>ls(t,e,n,.001));r.decals.face(t<0?e:[e[1],e[0],e[3],e[2]],H,eo(16,903,236,117))}}function ps(e,t){let n=Y(e,0,`Pillars · `+co(t)),r=e.size,i=(e,n,r=0)=>ls(t,e,n,r),a=(e,t,n,r,a,o=H,s=0)=>e.quad(...[t,n,r,a].map(([e,t])=>i(e,t,s)),o),o=e.wagon?1.095:1.051;if(a(n.paint,[.864,-.732],[.865,-.587],[1.307,-.266],[1.32,-.344]),a(Y(e,0,`Rain channel · `+co(t)).paint,[1.298,-.323],[1.298,r.roof+.021],[1.321,r.roof+.02],[1.321,-.341],H,-.004),a(n.trim,[.839,.313],[.839,.375],[1.312,.374],[1.312,.314],U,-.035),a(n.trim,[.858,-.576],[.858,-.537],[1.303,-.225],[1.303,-.274],U,-.028),a(n.trim,[.858,1.215],[.858,1.26],[1.31,o+.009],[1.31,o-.036],U,-.028),e.wagon){let a=r.rearFoot+.044,s=r.roof+.024;ds(e,n,t,[[.858,1.269],[.826,a],[1.319,s],[1.304,o+.011]],[[.897,1.295],[.891,a-.149],[1.263,s-.125],[1.271,1.143]]),n.trim.pipe(i(.869,1.27,.011),i(.84,a-.092,.011),.008,W,6)}else a(n.paint,[.868,1.263],[.856,1.663],[1.322,1.259],[1.306,o+.008]);fs(e,t,!1),fs(e,t,!0)}var ms=e=>(e?.layers.enable(2),e),hs=`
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
 }`,gs=class{constructor(){let e=new ht(1,1,ir);e.compareFunction=515,e.minFilter=e.magFilter=tt,this.target=new rn(1,1,{depthTexture:e,generateMipmaps:!1}),this.camera=new me(-1,1,1,-1,.25,152),this.camera.layers.set(2),this.depthMaterial=new ot({side:2,colorWrite:!1}),this.light=new F,this.uniforms={localDepth:{value:e},sunProjection:{value:new fe},penumbra:{value:new nn},panelBias:{value:0},panelSun:{value:this.light}},this.center=new F}disable(){this.parked=null,this.uniforms.penumbra.value.y=0}draw(e,t,n){if(!n){this.disable();return}let{renderer:r,scene:i,show:a}=e,o=a&&e.inspection&&e.driver?.swing;if(o&&!e.first&&this.parked===e.driver.group.id&&this.version===o.revision&&this.tier===n&&this.theme===e.theme)return;this.parked=o?e.driver.group.id:null,this.version=o?.revision,this.tier=n,this.theme=e.theme;let s=this.camera,c=e.lighting.sun,l=e.tuned&&!a&&n===1,u=n===2?1280:l?640:768,d=o?7.25:a?11:n===2?28:l?16:20,f=2*d/u;this.uniforms.panelBias.value=1.78*f;let p=this.uniforms.sunProjection.value;this.light.set(c.x,Math.max(.31,c.y),c.z).normalize();let m=a?0:Math.min(l?4.7:6.2,t.speed*.29),h=this.center.set(Math.sin(t.yaw-t.beta)*m,0,-Math.cos(t.yaw-t.beta)*m);s.position.copy(this.light).multiplyScalar(76),s.lookAt(0,0,0),s.updateMatrixWorld(),h.applyMatrix4(s.matrixWorldInverse),h.x=Math.round(h.x/f)*f,h.y=Math.round(h.y/f)*f,h.applyMatrix4(s.matrixWorld),h.x+=t.x,h.z+=t.z,s.position.add(h),s.left=s.bottom=-d,s.right=s.top=d,s.updateProjectionMatrix(),s.updateMatrixWorld(),p.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),this.target.setSize(u,u);let g=i.overrideMaterial;i.overrideMaterial=this.depthMaterial;let _=r.getRenderTarget?.()??null;try{r.setRenderTarget(this.target),r.render(i,s)}finally{r.setRenderTarget(_),i.overrideMaterial=g}this.uniforms.penumbra.value.set((a?1.64:1.18)/u,[.46,.38,.48,.19,.26][e.theme])}};function _s(e,t,n,r=null){e.face(n[0].slice().reverse(),t);let i=n.at(-1);e.face([i.at(-1),...i.slice(0,-1)],t);for(let i=0;i<n[0].length;i++){let a=(i+1)%n[0].length,o=r?.[i];if(n.length>2&&!o&&t===0xffffff)V(e,[n.map(e=>e[a]),n.map(e=>e[i])]);else for(let r=1;r<n.length;r++){let s=n[r-1],c=n[r];(o||e).quad(s[i],s[a],c[a],c[i],o?W:t)}}}function ec(e,t,n,r,i){_s(e,t,[n-r/2,n+r/2].map(e=>i.map(([t,n])=>[e,t,n])))}function tc(e,t,r,i){let a=t.height(i),o=Math.abs(r)/t.sideAt(1,a,i)[0],s=Math.max(0,(e.size.rear-i)/(e.size.rear-e.size.rearFoot+.043));return a+(e.classic?.023:.017)*(1-o*o)+.002*(1-s)**22+.006*n(.009,.13,s)*n(.84,.794,o)*n(.42,.799,o)}function nc(e){return e?[-1,-.8,0,.8,1]:[-1,-.966,-.9,-.8,-.58,-.3,0,.3,.58,.8,.9,.966,1]}function rc(e,t,n){let r=n?[[.024,-.009],[.219,-.009],[.212,.008],[.143,.025],[.039,.106],[.012,.118],[-.001,.113],[.009,.066]]:[[.023,-.009],[.144,-.009],[.143,.004],[.114,.013],[.046,.056],[.024,.059],[.015,.052],[.018,.037]],i=nc(e.low).map(n=>{let i=n*(e.classic?.652:.659),a=n**6;return r.map(([n,r])=>{let o=e.size.rear-n-a*(.057-n*.22);return[i,tc(e,t,i,o)+(r>0?r*(1-.72*a):r),o]})});_s(e.paint,H,i,n?null:{4:e.trim,5:e.trim,6:e.trim})}function ic(e){let t=t=>e.size.roof+(1.303-t)*(e.size.rearFoot-e.size.roof)/.439+.03;for(let n of[-1,1]){let r=.605*n;if(ec(e.trim,W,r,.028,[[1.194,t(1.194)-.038],[1.278,t(1.278)-.038],[1.278,t(1.278)],[1.194,t(1.194)]]),!e.low)for(let n of[1.204,1.268])e.metal.pipe([r,n,t(n)-.004],[r,n+.003,t(n)+.004],.006,K,6)}return t}function ac(e,t,n){let r=e.size.roof,i=t?.251:.175,a=t?.037:-.006,o=nc(e.low).map(e=>{let t=e*.641,n=1.357-.018*e**2,o=r+i-.031*e**6;return[[t,n-.011,r+.052],[t,n+.003,r+.045],[t,n+.012,r+.067],[t,n+.015+a,o-.023],[t,n+.012+a,o],[t,n-.002+a,o],[t,n-.017,r+.105]]});_s(t?e.paint:e.trim,t?H:W,o,t?{4:e.trim}:null);for(let i of[-1,1])ec(t?e.paint:e.trim,t?H:W,.605*i,.017,[[1.216,n(1.216)-.007],[1.256,n(1.256)-.007],[1.338,r+.064],[t?1.361:1.338,r+(t?.18:.13)],[1.245,r+.137]])}function oc(e,t,n){let r=r=>tc(e,t,.46,n+r);for(let t of[-1,1]){let i=t*.46;if(ec(e.trim,W,i,.058,[[r(-.109)-.007,n-.109],[r(-.109)+.009,n-.109],[r(-.041)+.012,n-.041],[r(.026)+.009,n+.026],[r(.026)-.007,n+.026]]),!e.low)for(let t of[-.094,.011])e.metal.pipe([i,r(t)+.007,n+t],[i,r(t)+.016,n+t],.008,K,6)}return r}function sc(e,t,n,r){let i=e.wagon?e.size.roof+.22:e.size.rear-.107,a=e.wagon?null:oc(e,t,i),o=e.wagon?1.418:a(-.045)+(n?.232:.184),s=(e.wagon?.692:.748)+(n?.023:0),c=n?[[0,0,1],[.09,.041,.76]]:[[0,0,1]];for(let[t,r,a]of c){let c=[[-.007,-.105],[.003,-.093],[.01,-.054],[.025,.072],[.031,.1],[.022,.1],[-.002,.04],[-.022,-.046],[-.019,-.09]],l=!n||t>0,u=[-s,s].map(e=>c.map(([n,s])=>[e,o+t+a*n,i+r+a*s]));_s(l?e.paint:e.trim,l?H:no,u,{4:e.trim})}for(let t of[-1,1]){let l=t*(e.wagon?.605:.46),u=t=>e.wagon?[1.257-t*.042,r(1.257-t*.042)-.006]:[a(-.08+t*.078)+.005,i-.08+t*.078],d=e=>[o-.008+e*.24,i+e];ec(e.trim,no,l,.013,[u(0),d(-.063),d(-.03),u(.32)]),ec(e.trim,no,l,.013,[u(.64),d(.012),d(.041),u(1)]),ec(e.trim,U,l,.043,[[o-.032,i-.069],[o-.015,i-.069],[o+.006,i+.046],[o-.011,i+.046]]);let f=n?.09:0,p=n?.026:0;if(ec(e.trim,U,t*(s+.003),.01,[[o-.021,i-.116],[o+.014,i-.116],[o+.04+f,i-.041],[o+.061+f,i+.104+p],[o+.04+f,i+.121+p],[o-.028,i+.094],[o-.047,i-.067]]),!e.low)for(let[n,r,a]of c)for(let c of[-.061,.036]){let l=e=>[t*(s+e),o+n+c*.14*a,i+r+c*a];e.metal.pipe(l(.004),l(.013),.006,K,6)}}}function cc(e,t){if(e.custom?.spoiler){let n=e.wagon?ic(e):null;if(e.custom.spoiler===1){if(e.wagon)return ac(e,!1,n);let r=nc(e.low).map(n=>{let r=n*.65,i=e.size.rear-.024-.043*n**6,a=tc(e,t,r,i);return[[r,a-.008,i-.059],[r,a+.01,i-.057],[r,a+.047,i+.017],[r,a+.045,i+.026],[r,a+.012,i+.013],[r,a-.007,i]]});_s(e.trim,W,r);return}sc(e,t,!0,n);let r=e.wagon?e.size.roof+.22:e.size.rear-.107,i=e.wagon?1.418:tc(e,t,.46,r-.045)+.232;for(let t of[-1,1])ec(e.metal,K,t*.283,.012,[[i,r-.052],[i+.1,r-.026],[i+.093,r+.066],[i,r+.037]]);return}let n=e.cfg.wing;if(n===1)return;let r=e.wagon?ic(e):null;n===2||n===4?sc(e,t,n===4,r):e.wagon?ac(e,n===3,r):rc(e,t,n===3)}function lc({size:e,cfg:t},n){let r=t.kit===2,i=t.kit===3,a=t.shell===3?.032:t.shell?.015:0,o=n?e.nose:e.tail,s=n?-1:1,c=i?.302:r?.145:.184,l=e.half+.008+a,u=s*(o-(n?-1.565:i?e.rear-.216:1.751)),d=e=>-.013*(Math.abs(e)/.72)**4,f=(e,t,n=0)=>[e,t,o+s*(d(e)+n)];return{front:n,race:r,snow:i,z:o,dir:s,foot:c,corner:l,length:u,at:f,row:(e,t,n=!1)=>{let r=Math.max(0,t),i=1/(1-12*Math.min(0,t)),a=e=>.72+(l-.72+e)*i,c=[f(.72,e,t),[a(-.045+r*.21),e,o+s*(t-.013-.01*i)],[a(-.017+r*.53),e,o+s*(t-.013-.028*i)],[a(r*.77),e,o+s*(t-.013-.056*i)],[a(r*.78),e,o-s*(u-.015)],[a(-.006+r*.78),e,o-s*(u+t*.12)],[.73,e,o-s*(u+.003+t*.25)]];return n?c:[...c.map(([e,t,n])=>[-e,t,n]).reverse(),...[-.51,-.293,0,.293,.51].map(n=>f(n,e,t)),...c]}}}var uc=e=>({tint:()=>e});function dc(e,t){let{trim:n,paint:r,metal:i,size:a,low:o}=e,{front:s,race:c,snow:l,z:u,dir:d,at:f,row:p}=t,m=Math.abs(u-(s?a.front:a.rear))+.018,h=e.classic?.435:e.wagon&&!s?.427:.447,g=(e,t,n=1,r=!1)=>V(e,t.map(([e,t])=>r?p(e,t).slice(1,-1):p(e,t)),uc(n)),_=[[h-.007,-m],[h,-.032],[h-.004,-.013],[h-.014,-.003],[h-.026,0],[.329,0],[.313,-.004],[.302,-.017]];if(l&&_.push([.304,-m]),g(l?n:r,o?_.filter((e,t)=>t!==2&&t!==4&&t!==6):_,l?.021:1),!c&&!l)g(n,[[.35,-.002],[.354,.004],[.377,.005],[.382,-.002]],.016,!0);else if(l){let e=[-.71,-.55,-.28,0,.28,.55,.71];V(i,[[.33,-.001],[.334,.005],[.4,.005],[.405,-.001]].map(([t,n])=>e.map(e=>f(e,t,n))),uc(.31))}for(let e of[-1,1]){if(!o){let t=(t,n)=>i.pipe(f(t*e,n,.001),f(t*e,n,.01),.008,K,6);l&&t(.35,.366),t(l?.66:.691,c?.395:.366),c&&(t(.673,.346),n.pipe(f(e*.691,.395,.005),f(e*.673,.346,.005),.005,U,5))}if(!s){let t=l?.367:.331,r=f(e*.555,t,l?.011:.005);n.box(r[0],t,r[2]-.008,.183,.038,.016,U),n.box(r[0],t,r[2]+.001,.164,.026,.004,io)}}if(s)for(let e of[-1,1])n.box(e*.212,.367,u-.007,.062,.088,.023,W)}function fc(e,t){let{paint:n,trim:r,low:i}=e,{at:a,race:o,foot:s}=t,c=s+(o?.045:.032),l=o?.392:.356,u=o?.481:.46,d=[0,l,u,.67,.72],f=[0,l+.039,u-.019,.638,.72],p=o?-.003:-.021;for(let e of[-1,1])for(let t of[1,3]){let r=(n,r)=>[t,t+1].map(t=>a(e*(d[t]+n*(f[t]-d[t])),.302+n*(c-.302),r));V(n,[r(0,-.017),r(.24,-.009),r(1,p)])}for(let e of[-1,0,1]){let t=e?[e*u,e*.67]:[-l,l],n=e?[e*(u-.019),e*.638]:[-f[1],f[1]],s=(e,r)=>t.map((t,i)=>a(t+e*(n[i]-t),.302+e*(c-.302),-.017+e*(p+.017)-r)),d=e=>{let[t,n]=s(0,e),[r,i]=s(1,e);return[t,n,i,r,t]};V(r,[d(0),d(.036)],uc(.019)),r.face(d(.036).slice(0,4),U);let m=i?1:e?2:o?4:3;for(let t=1;t<=m;t++){let n=t/(m+1),[i,a]=s(n,.011),[o,c]=s(n+.068,.019);r.quad(i,a,c,o,e?3686730:4739419)}if(!e&&!i)for(let e of[-.25,-.125,0,.125,.25])r.quad(a(e,c,-.026),a(e+.008,c,-.026),a(e+.008,.302,-.038),a(e,.302,-.038),W)}let m=[[.302,-.017],[.302+.24*(c-.302),-.009],[c,p]];for(let e of[-1,1])V(n,m.map(([n,r])=>t.row(n,r,!0).map(([t,n,r])=>[e*t,n,r])));V(n,[[c,p],[c-.011,o?.008:-.014],[s+.014,o?.012:-.008],[s+.006,-.001]].map(([e,n])=>t.row(e,n))),o&&V(r,[[s+.014,.009],[s+.012,.034],[s-.003,.035],[s-.005,-.056]].map(([e,n])=>t.row(e,n).slice(1,-1)),uc(.012))}function pc(e,t){let{paint:n,trim:r,size:i}=e,{at:a,race:o,foot:s,row:c}=t,l=i.pipe,u=[-.72,-.6,-.54,-.48,-.29,0,l-.096,l-.075,l-.059,l-.038,l,l+.038,l+.059,l+.075,l+.096,.65,.72],d=e=>{let t=Math.abs(e-l),n=t<.06?.27-6*t*t:t<.08?s+.036:s;return Math.max(n,o&&Math.abs(e)<=.54?s+.045:s)},f=(e,t,n)=>a(e,.302+(d(e)-.302)*t,n),p=(e,t)=>u.map(n=>f(n,e,t)),m=[[0,-.017],[.18,-.012],[.9,-.021],[1,-.027],[1,-.086]];V(o?r:n,m.map(([e,t])=>p(e,t)),uc(o?.023:1));for(let e of[-1,1])V(n,m.map(([t,n])=>c(.302+(s-.302)*t,n,!0).map(([t,n,r])=>[e*t,n,r])));if(o)for(let e=-4;e<=4;e++){let t=e*.117;if(Math.abs(t-l)<.096)continue;let n=e=>[[t+e,s+.062,i.tail-.16],[t+e,s+.092,i.tail-.04],[t+e,s+.06,i.tail-.004],[t+e,s,i.tail-.014],[t+e,s+.027,i.tail-.16]],a=n(-.006),o=n(.006);r.face(a,W),r.face(o.slice().reverse(),W),V(r,[[...a,a[0]],[...o,o[0]]],uc(.011))}}function mc(e,t){let{paint:n,trim:r,cfg:i,size:a}=e,o=i.kit===2,s=a.half+(i.shell===3?.037:i.shell?.015:.002),c=o?.145:.184,l=[-.714,-.673,-.568,-.27,.28,.586,.756,.835,.881],u=(e,n)=>l.map(r=>{let i=Math.max(0,Math.abs(r-.083)-.5)/.31;return[t*(s+n+(o?.022:.01)*i**2),e+.012*i**2,r]}),d=[u(.268,-.108),u(.263,-.018),u(.254,-.007),u(c+.035,o?-.003:0),u(c+.021,o?.016:.004),u(c+.009,.003),u(c+.009,-.082)];V(n,d);for(let e of[0,l.length-1])n.face(d.map(t=>t[e]),H);o&&V(r,[u(c+.016,.003),u(c+.014,.023),u(c,.023),u(c,-.064)],uc(.012))}function hc({metal:e,trim:t,size:n,low:r}){V(e,[[.282,.027],[.271,.024],[.183,.109],[.168,.156],[.166,.49]].map(([e,t],r)=>[-1,-.966,-.88,0,.88,.966,1].map(i=>[(.517-r*.03)*i,e+(Math.abs(i)===1?.03:0),n.nose+t])),uc(.255));for(let i of[-1,1]){if(t.box(i*.335,.269,n.nose+.067,.043,.089,.039,W),!r)for(let e of[.09,.18,.27,.36]){let r=(t,r)=>[i*(e+t),r,n.nose+.0215+(.271-r)*.966];t.quad(r(-.014,.249),r(.014,.249),r(.014,.202),r(-.014,.202),W)}e.pipe([i*.338,.268,n.nose+.037],[i*.338,.268,n.nose+.018],.009,K,6)}}function gc(e){let t=e.custom||{};if(t.lip&&!t.noFront){let n=Y(e,0,30),{row:r,foot:i,snow:a}=lc(e,!0),o=!e.cfg.kit||a?.189:i-.002,s=!e.cfg.kit||a?.326:i+.028,c=t.lip===1?.052:.084;if(V(n.trim,[r(s,-.011),r(o+.024,.012),r(o+.016,c),r(o,c),r(o,-.042)],uc(.018)),t.lip===2)for(let t of[-1,1]){let r=t*.73,i=e.size.nose;n.paint.quad([r,o,i-.075],[r,o+.015,i-.075],[r,o+.106,i+.073],[r,o+.009,i+.073],H),n.metal.pipe([r,o+.015,i-.075],[r,o+.106,i+.073],.005,K,5)}}if(e.cfg.kit){for(let n of[!0,!1]){if(n?t.noFront:t.noRear)continue;let r=Y(e,0,n?30:31),i=lc(e,n);dc(r,i),i.snow?n&&hc(r):n?fc(r,i):pc(r,i)}if(e.cfg.kit!==3)for(let t of[-1,1])mc(Y(e,0,t<0?`Sill · L`:`Sill · R`),t)}}function _c({classic:e,wagon:t,size:i}){let a=e=>r((-.672-e)/(-.672-i.front)),o=e=>r((e-1.52)/(i.rear-1.52)),s=n=>.875-(e?.073:.086)*a(n)**2-.024*a(n)**9-(t?.028:.058)*o(n)**1.48-.019*o(n)**11,c=t=>(e?.721:.733)-.044*a(t)**2-.014*o(t)**2;return{height:s,crease:c,sideAt:function(l,u,d,f=0){let p=a(d),m=o(d),h=c(d),g=r((u-h)/(s(d)-h)),_=r((h-u)/.51),v=.012*p**2+.026*p**21+.017*m**2+.024*m**18,y=(e?.042:.039)*g**2.8+.009*g,b=.0085*n(.376,.336,u)*n(.301,.336,u),x=(e?.003:.0075)*n(.105,.026,h-u)*n(0,.022,h-u),S=i.half-v-.009*_-.03*_**3-y-b-x-.006*n(h,h-.016,u)-.004*n(h,h+.017,u),C=(.117*r((.694-u)/.51)+.009*g**6)*p**10,w=(t?.154*r((u-.372)/.485):.062*r((.624-u)/.38)+.018*g**4)*m**9;return[l*(S+f),u,d+C-w]}}}function el(e,t,i,o,s,c){let{cfg:l,low:u,classic:d,trim:f,metal:p,paint:h}=e,g=l.shell===1||e.custom?.arches===2,_=l.shell===2,v=m[+o],y=[],b=[],x=[],S=[],C=[],w=[];for(let[e,c]of s){let s=r((c-.28)/.337)*.031,u=(n,r)=>t.sideAt(i,c-n*s,v+e*(1-.085*n),r),f=t.crease(v+e)-(d?.017:.009)-c,p=l.shell===3?1.36:1;if(s&&(p=Math.min(p,Math.max(.02,f/s))),o&&e<0)for(;p>.06&&v+e*(1+.085*p)<go(!0,c+p*s)[1]+.018;)p*=.85;let m=o?.13+.87*n(.073,.24,Math.abs(e)):1,h=u(-p,.005),g=u(m,.002),T=hi(l,c),E=(e,t)=>[i*t,a(h[1],g[1],e),a(h[2],g[2],e)];y.push(h),b.push(E(.09,Math.abs(h[0])+.003)),x.push(E(_?.53:.44,T-(_?.011:.004))),S.push(E(.71,T)),C.push(E(1,T-.003)),w.push(g)}let T={tint:()=>.006};V(f,[c,u?b:y],T),u||V(f,[y,b],T);let E=u?[b,S,C]:[b,x,S,C];V(g?f:h,E,{tint:(e,t,n)=>(g?.024:1)*(n?1:.59)}),e.custom?.arches===1&&!u&&ao(p,S,.0028,K,4);for(let e of[0,s.length-1]){let t=[c[e],...E.map(t=>t[e]),w[e]];u||t.splice(1,0,y[e]),f.face(t,W)}if(!u&&!_)for(let e of[2,4,7,10,13,16,18]){let[t,n,r]=S[e],a=t+i*.004;f.pipe([t-i*.004,n,r],[a,n,r],.009,U,6,.006,!0);let o=[];for(let e=0;e<6;e++){let t=e*Math.PI/3;o.push([a,n-i*.006*Math.sin(t),r+.006*Math.cos(t)])}p.face(o,K)}return{lip:C,inside:w}}function tl(e,t,i,a){let o=i>0?` · R`:` · L`,s=Y(e,0,(a?`Rear`:`Front`)+` arch`+o),{paint:c,trim:l,metal:u,classic:d,low:f,cfg:p}=s,{sideAt:h}=t,g=m[+a],_=a?.658:.694,v=[[.406,.224],[.385,.258],[.369,.319],[.346,.402],[.318,_-.153],[.285,_-.099],[.244,_-.059],[.199,_-.033],[.139,_-.014],[.078,_-.004]];if(d)for(let e=4;e<v.length;e++)v[e][1]+=.012*(1-(e-4)/6);let y=[...v.map(([e,t])=>[-e,t]),[0,_],...v.slice().reverse()];function b(e,t){return y.map(([a,o])=>h(i,o-e*r((o-.28)/.337)*.031,g+a*(1-.085*e),t+n(.26,.52,o)*.005*e))}let S=b(0,0),C,w;if(p.shell)({lip:C,inside:w}=el(s,t,i,a,y,S));else{let t=b(1,.019);V(c,f?[S,t]:[S,b(.37,.012),b(.78,.018),t]),C=b(1.13,.018),V(d?u:c,[t,C],{tint:()=>d?.64:.77}),w=b(1.16,.004),!f&&d&&(e.coachbuilt?V(u,[b(.84,.021),b(.982,.024),b(1.08,.021)],{tint:(e,t,n)=>[.39,.94,.49][n]}):ao(u,t,.004,G,4))}let T=e.workshop&&!a,E=w.map(([,e,t])=>[i*.526,e+n(.32,.45,e)*(T?.005:.09),t]),D=[C,w,E];T&&D.push(E.map(([e,t,r])=>[e-i*.003,t-.013-.153*n(.26,.58,t),r])),V(l,D,{tint:(e,t,n)=>[.009,.004,.002,.003][n]});let O=ri(p);if(e.workshop&&p.wheels===4&&O){let t=Y(e,0,(a?`Rear drum`:`Front disc`)+o),n=(e,t=0,n=0)=>[i*(x[+a]+e),.299+t*.035,g+n*.035];t.metal.pipe(n(.022),n(.03+O),.073,K,20,.069);for(let e of[-1,1])for(let r of[-1,1])t.metal.pipe(n(.029+O,e,r),n(.044+O,e,r),.006,G,6)}let k=p.kit===3,A=k?0xd82719:p.vinyl===0?0x9f251c:1317153,j=.706+O,M=g+.38;if(f)l.box(i*j,.18,M,.205,.207,.013,A,[.11,0,0]),k&&l.box(i*j,.113,M+.001,.191,.018,.002,H,[.11,0,0]);else{let e=[[.279,.088],[.245,.101],[.188,.103],[.111,.103],[.09,.101],[.081,.095],[.078,.084]],t=(e,t,r=0)=>[i*(j+e),t,M+.11*(t-.18)+.034*n(.207,.078,t)+r-.006*(e/.102)**2],r=n=>e.map(([e,r])=>[-r,-.049,0,.049,r].map(r=>t(r,e,n))),a=r(-.005),o=r(.005),s=new I(A),c=l.col.length;for(let e of[a,o])V(l,e,{tint:(e,t,n)=>[.37,.54,.94,1,.91,.81,.61][n]*(t===0||t===4?.8:1)});let d=e=>[...e[0],...e.slice(1).map(e=>e[4]),...e[e.length-1].slice(0,4).reverse(),...e.slice(0,-1).reverse().map(e=>e[0])];V(l,[d(a),d(o)],{tint:()=>.44});for(let e=c;e<l.col.length;e+=3)l.col[e]*=s.r,l.col[e+1]*=s.g,l.col[e+2]*=s.b;k&&V(l,[.106,.123].map(e=>[-.095,-.049,0,.049,.095].map(n=>t(n,e,.008))),{tint:()=>.79});for(let e of[-.052,0,.052])V(l,[[.203,.003],[.142,.004],[.098,.002]].map(([n,r])=>[t(e-r,n,.004),t(e,n,.009),t(e+r,n,.004)]),{tint:()=>p.vinyl===0?.032:.008});l.box(i*j,.245,M+.008,.201,.026,.012,W);for(let e of[j-.067,j+.065])u.pipe([i*e,.242,M+.01],[i*e,.242,M+.018],.006,K,6)}return y.map(([e,t])=>[g+e,t])}function nl(e,t,r){let{paint:i,trim:o,decals:s,metal:c,classic:l,cfg:u,size:d,low:f}=e,{height:p,crease:m,sideAt:h}=t,g=[[d.front,.267],[d.front+.025,.247],[d.front+.084,.232],...tl(e,t,r,!1),...[-.677,-.57,-.3,.05,.333,.58,.76,.844].map(e=>[e,.224]),...tl(e,t,r,!0),[1.79,.236],[1.939,.231],[d.rear-.187,.237],[d.rear-.078,.246],[d.rear-.027,.261],[d.rear,.285]];if(e.coachbuilt&&!f)return ss(e,t,r,g);let _=(f?[0,.123,.203,.349,.69,1]:[0,.053,.139,.157,.199,.225,.266,.42,.67,.88,.965,1]).map(e=>g.map(([t,n])=>h(r,a(n,m(t),e),t))),v=(f?[0,.29,.81,1]:[0,.087,.29,.548,.787,.93,1]).map(e=>g.map(([t])=>h(r,a(m(t),p(t),e),t)));function y(t){let o=([,e])=>a(.42,1,n(.21,.487,e)),c=u.vinyl!==2,l=([,e,t])=>to(r,t,e);e.printOnSteel&&c?V(i,t,{tint:o,uv:e=>{let[t,n]=l(e);return[2+t,n]}}):(V(i,t,{tint:o}),c&&V(s,t,{uv:l}))}y(_),y(v);let b=[_[0].slice(0,4),_[0].slice(23,33),_[0].slice(-7)];for(let e of b)V(o,[e,e.map(([,e,t])=>[r*.526,e+.008,t])],{tint:()=>.012});if(o.box(.759*r,.218,.083,.053,.028,1.616,U),c.box(.782*r,.244,.084,.013,l?.021:.009,1.616,l?G:K),l){let e=[[d.front+.101,-1.435,-1.28,-1.075,-.825,-.571],[-.557,.31,.338],[.354,1.213]];r>0?e.push([1.231,1.54,1.77,1.806],[1.826,1.959],[1.982,2.015,d.rear-.084]):e.push([1.231,1.54,1.77,2.015,d.rear-.084]);for(let t of e){let e=t.map(e=>h(r,m(e),e,.005));ao(o,e,.012,U,5),ao(c,e.map(([e,t,n])=>[e+r*.011,t+.002,n]),.0085,G,6)}}let x=(e,t=.0037)=>ao(o,e.map(([e,t])=>h(r,t,e,.002)),t,1973024,4),S=(e,t)=>[[e,.881],[e,.834],[e,.773],[e,m(e)],[e,.719],[e,.686],[e,.617],[t,.484],[t,.405],[t,.362],[t,.344],[t,.335],[t,.323],[t,.305],[t,.276],[t,.259]];if(x([...S(-.567,-.589),[-.575,.251],[-.546,.249],[.814,.249]]),x(S(.346,.346)),x([[1.245,.879],[1.245,.843],[1.24,.784],[1.231,.737],[1.228,.719],[1.223,.693],[1.202,.67],[1.146,.655],[1.08,.633],[1.031,.604],[.978,.553],[.927,.467],[.891,.368],[.886,.346],[.88,.324],[.868,.296],[.849,.264],[.814,.249]]),!e.coachbuilt)for(let e of[.222,1.101]){let t=(t,n,i)=>h(r,.802+n,e+t,i);q(o,t,.165,.058,.009,U,.006),J(l?c:o,t,.172,.063,.011,.006,.006,l?G:3225144,2,.003),J(c,t,.156,.051,.006,.004,-.001,l?G:K,2,.01),c.box(r*(l?.811:.816),.816,e,.019,.018,.139,l?G:K,null,f?0:.004),f||(o.box(r*(l?.818:.823),.81,e,.008,.006,.133,W),c.box(r*.81,.79,e,.005,.004,.091,K))}e.coachbuilt||((e,t,n)=>{let i=h(r,t,e,.006);c.pipe([i[0]-r*.01,t,e],[i[0]+r*.003,t,e],n,G,f?8:14),f||o.box(i[0]+r*.004,t,e,.002,n*1.18,.0033,U)})(.268,l?.762:.703,.011);let C=(e,t,n)=>h(r,.642+t,-1.515+e,n);if(q(o,C,l?.121:.113,.046,.008,U,.004,2),q(c,C,.106,.036,.007,l?G:K,.007,2),q(e.emissive,C,.092,.028,.006,ro,.011,2),r>0){let t=e.wagon?1.829:1.894,n=e.wagon?.718:.724,i=(e,i,a)=>h(r,n+i,t+e,a);for(let e of[-1,1])ao(o,[[-.061,.056],[.061,.056],[.072,.052],[.076,.042],[.076,.021],[.076,.01],[.076,0],[.076,-.014],[.076,-.042],[.073,-.052],[.061,-.056]].map(([t,n])=>i(e*t,e*n,.002)),.0026,U,4);o.box(...i(-.065,-.025,.009),.004,.017,.004,W)}if(!e.coachbuilt&&!f&&!e.wagon){let e=(e,t,n)=>h(r,.653+t,2.046+e,n);q(c,e,.095,.034,.007,G,.004,2),q(o,e,.086,.024,.004,io,.007,2)}return{ridge:v[v.length-1],front:[..._,...v.slice(1)].map(e=>e[0]),rear:[..._,...v.slice(1)].map(e=>e[e.length-1])}}function rl(e,t,i){let{paint:o,metal:s,trim:c,classic:l,low:u,size:f}=e,p=i?f.front:f.rear,m=i?d.z+.025:f.rearFoot-.043,h=i?1:-1,g=(u?[0,.048,.164,.51,.85,1]:[0,.018,.048,.098,.164,.29,.51,.68,.81,.896,.969,1]).map(e=>a(p,m,e)),_=u?[-1,-.94,-.823,-.61,0,.61,.823,.94,1]:[-1,-.978,-.952,-.94,-.928,-.902,-.827,-.816,-.796,-.65,-.4,-.19,0,.19,.4,.65,.796,.816,.827,.902,.928,.94,.952,.978,1];function v(e,a,o=0){let s=t.height(a),[c,,u]=t.sideAt(1,s,a),d=Math.abs(e),f=r((a-p)/(m-p)),g=(l?.023:.017)*(1-d**2),_=(i?l?.011:.008:.006)*n(.009,.13,f)*n(1,.85,f)*n(.84,.794,d)*n(.42,.799,d),v=(1-f)**22;return[e*c,s+g+_+o+v*.002,u-h*.014*(1-e*e)*v]}if(e.coachbuilt&&!u)return _.map(e=>v(e,p));V(o,g.map(e=>_.map(t=>v(t,e))));for(let t of[-1,1])if(ao(c,g.map(e=>v(.94*t,e,.001)),.0029,2498338,4),i){let n=l?19:16;for(let e=0;e<n;e++){let n=t*(.145+e*.0128),r=(e,t)=>v(n/.763,m-t,e);c.quad(r(.002,.082),r(.002,.151),r(.002,.151).map((e,t)=>t===0?e+.0064:e),r(.002,.082).map((e,t)=>t===0?e+.0064:e),U)}if(!u){let[n,r,i]=v(.353*t,-.767,.002);if(c.box(n,r,i,.021,.008,.014,W),e.cfg.vinyl!==2){let[e,n,r]=v(.873*t,p+.144);s.pipe([e,n,r],[e,n+.009,r],.019,G,12),c.box(e,n+.012,r,.01,.006,.05,W,[0,t*.28,0])}}}return(!i||l)&&ao(c,_.filter(e=>Math.abs(e)<=.94).map(e=>v(e,m-h*(i?.055:.087),.002)),.0025,U,4),_.map(e=>v(e,p))}function il(e,t,r,i){let{paint:o,classic:s,wagon:c}=e,l=r?t.front:t.rear,u=e.low?[-1,-.975,-.92,-.49,-.419,0,.419,.49,.92,.975,1]:[-1,-.992,-.975,-.946,-.89,-.61,-.517,-.49,-.468,-.438,-.37,0,.37,.438,.468,.49,.517,.61,.89,.946,.975,.992,1],d=l.map(([e,t,i],a)=>{let o=n(.18,.41,t);return u.map(a=>{let l=.025*(1-Math.abs(a)**13),u=(r?0:s?.024:c?.018:.022)*n(.513,.389,Math.abs(a))*n(.435,.522,t)*n(.799,.72,t),d=r?.024*n(.45,.53,t)*n(.766,.724,t)*n(.997,.896,Math.abs(a)):0,f=l*(.59+.41*o)-u-d;return[e*a,t,i+(r?-f:f)]})});for(let e=0;e<d.length;e++){let t=e/(d.length-1);for(let n of d[e])n[1]-=Math.max(0,1-t*3)*.022*(1-Math.abs(n[0])**4)}if(i){let e=i.length;d[d.length-1]=u.map(t=>{let n=t*i[e-1][0],r=0;for(;r+1<e&&i[r+1][0]<=n;)r++;let o=i[r],s=i[r+1]||o;return o.map((e,t)=>a(e,s[t],(n-o[0])/(s[0]-o[0]||1)))})}if(r&&e.coachbuilt&&!e.low){let t=d[d.length-1];for(let e of t){let t=n(.72,.697,Math.abs(e[0]));e[1]-=.022*t,e[2]+=.021*t}V(e.trim,[t,t.map(([e,t,n])=>[e,t+.006,n+.016])],{tint:()=>.004})}!r&&e.cutRear?e.cutRear(e,d):V(o,d,{tint:([e,t])=>.69+.31*n(.24,.53,t)}),V(o,[d[0],d[0].map(([e,t,n])=>[e*.91,t+.003,n+(r?.1:-.15)])],{tint:()=>.34})}function al({trim:e,metal:t,low:n,size:r,workshop:i}){if(i){e.box(0,.243,.283,.903,.088,1.912,U);for(let t of[-1,1])e.box(t*.367,.285,-1.074,.086,.094,.971,1909547)}else e.box(0,.237,.221,1.127,.121,3.55,U);if(i||e.box(0,.46,-1.118,1.196,.539,.965,U),i||e.box(0,.485,1.696,1.187,.48,.857,U),e.box(0,i?.34:.408,i?.21:.074,i?.158:.271,i?.15:.223,i?1.57:1.982,U),e.box(0,i?.271:.308,.298,i?1.332:1.474,i?.115:.141,2.028,U),i||e.box(0,.658,1.209,1.361,.296,.556,1316891),i||e.box(0,.393,1.894,1.505,.297,.321,U),!i){for(let r of m)if(e.pipe([-.694,.297,r],[.694,.297,r],.038,3159873,9),e.box(0,.265,r,.275,.201,.169,U,null,n?0:.042),!n)for(let n of[-1,1])e.pipe([n*.365,.195,r+.036],[n*.683,.192,r],.024,W,7),t.pipe([n*.544,.226,r],[n*.57,.563,r],.024,K,7)}}function ol({trim:e,metal:t,low:n,size:r}){let{pipe:i,tail:a}=r;e.pipe([i,.235,1.681],[i,.231,a-.258],.081,4739160,14),t.pipe([i,.229,a-.319],[i,.211,a-.019],.034,7963274,16,.036,!0),t.ring([i,.211,a-.019],[0,0,1],.035,.0031,G,n?12:22,4),e.pipe([i,.218,a-.15],[i,.211,a-.026],.033,658191,16)}function sl(e){gc(e);let t=_c(e);nl(e,t,-1);let n=nl(e,t,1);il(Y(e,0,`Front apron`),n,!0,rl(e,t,!0)),il(Y(e,0,`Rear apron`),n,!1,e.wagon?null:rl(e,t,!1)),al(Y(e,0,`Running gear`)),ol(Y(e,0,`Silencer`)),cc(Y(e,6,`Rear spoiler`),t)}var cl=1053980,ll=3423561,ul=0xbec9d3,dl=7634827,fl=0xd62d19,pl=0xc98d49,ml=2171946,hl=[null,{metal:3591167,fabric:1201322,seam:0xc9f0ff},{metal:0xffbd4b,fabric:9904702,seam:0xffcb70}],gl=e=>hl[e]??null,_l=[461584,0xe58925,0xc3cdd5,0x9b161e],eu=[-.101,.642,.119],tu=.305,nu=.76,ru=.034;function iu(e,t,n,r){e.pipe([t,n-.001,r],[t,n+.004,r],.005,ul,6)}function au(e,t,n,r,i){let a=i?.metal??fl;e.box(t,n+.004,r,.132,.01,.124,i?.fabric??ll),e.pipe([t,n+.006,r],[t,n+.02,r],.046,a,16,.041),e.pipe([t,n+.02,r],[t,n+.023,r],.036,cl,16),e.pipe([t,n+.023,r],[t,n+.036,r],.021,dl,12,.012);for(let i of[-1,1]){let o=t+i*.052;for(let t of[-.049,.049])iu(e,o,n+.009,r+t);e.box(o,n+.014,r,.011,.013,.067,a),e.pipe([o,n+.021,r-.027],[o,n+.021,r+.027],.004,ul,6);for(let t=-2;t<=2;t++){let i=r+t*.008;e.pipe([o,n+.021,i-.002],[o,n+.021,i+.002],.0056,cl,7,.0056,!0)}}}function ou(e,t){e.pipe([0,.011,.001],[0,.077,.018],.01,t?.metal??ul,12,.007),e.pipe([0,.037,.0077],[0,.044,.0095],.013,t?.fabric??fl,10),e.pipe([0,.068,.016],[0,.081,.019],.012,ll,8)}function su(e,[t,n,r],i){let a=i?.metal??fl;e.box(t,n-.026,r+.062,.047,.009,.209,ll),e.box(t,n+.005,r+.065,.041,.055,.009,a);for(let i of[-1,1]){e.box(t+i*.014,n-.006,r,.006,.038,.039,a);for(let a of[-.033,.155])iu(e,t+i*.014,n-.021,r+a)}e.pipe([t-.02,n,r],[t+.02,n,r],.007,ul,8);let o=(i,a,o,s,c=10)=>e.pipe([t,n+.034,r+i],[t,n+.034,r+a],o,s,c);o(.001,.051,.004,ul,8),o(.032,.059,.01,cl),o(.053,.135,.014,dl,12);for(let e of[.07,.127])o(e,e+.006,.0165,ll);o(.134,.144,.009,pl,6),e.pipe([t,n+.042,r+.094],[t,n+.057,r+.094],.007,pl,6),e.pipe([t,n+.054,r+.094],[t+.026,n+.054,r+.094],.004,ll,7),e.pipe([t+.026,n+.054,r+.094],[t+.039,n-.035,r+.119],.003,cl,7),e.pipe([t,n+.034,r+.143],[t,n-.029,r+.184],.004,cl,7)}function cu(e,t){let n=t?.metal??fl;e.box(0,.025,0,.017,.066,.019,n),e.pipe([-.011,.034,0],[.011,.034,0],.0058,ul,7);for(let t of[-1,1])e.pipe([0,.052,t*.008],[0,.161,-.018+t*.006],.0056,n,7,.0048);e.pipe([0,.153,-.017],[0,.179,-.021],.011,ul,10),e.pipe([0,.174,-.021],[0,.277,-.032],.015,t?.fabric??ml,16,.014);for(let t of[.177,.273]){let r=-.021-(t-.174)*.107;e.pipe([0,t-.004,r+4e-4],[0,t+.003,r-3e-4],.016,n,16)}for(let n=0;n<6;n++){let r=.193+n*.012,i=-.021-(r-.174)*.107;e.pipe([0,r,i],[0,r+.002,i-21e-5],.0154,t&&(n===0||n===5)?t.seam:cl,12,.0154,!0)}e.pipe([0,.276,-.032],[0,.282,-.033],.014,cl,14,.011)}var lu=class{constructor(){let e=new ht(1,1,ir);e.compareFunction=515,e.minFilter=e.magFilter=tt,this.target=new rn(1,1,{depthTexture:e,generateMipmaps:!1}),this.uniforms={trimShade:{value:e},trimView:{value:new fe},softness:{value:new nn}},this.cam=new me(-1.09,1.09,1.09,-1.09,.2,5.8),this.cam.layers.set(3),this.focus=new F,this.direct=new F}draw(e,t,n){let r=e.renderer,i=e.scene,a=this.cam;if(!n){r.initRenderTarget(this.target),this.uniforms.softness.value.set(0,0);return}let o=n===2?512:320;this.target.setSize(o,o);let s=this.focus.set(t.x,.954,t.z),c=e.closeLamps?.[0],l=this.direct;e.theme>=3&&c?l.set(c.x,c.h,c.z).sub(s):l.copy(e.lighting.sun),l.y=Math.max(.24,l.y),a.position.copy(l.normalize()).multiplyScalar(3).add(s),a.lookAt(s),a.updateMatrixWorld(),this.uniforms.trimView.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),this.uniforms.softness.value.set(1/o,e.theme>=3?-1:1);let u=i.overrideMaterial;i.overrideMaterial=e.sunShadow.depthMaterial,r.setRenderTarget(this.target),r.render(i,a),r.setRenderTarget(null),i.overrideMaterial=u}};function uu(e,t,i,a,o,s,c,l,u){if(!u){e.reach=e.behind=e.ahead=e.pairPan=e.pairWidth=e.pairHold=0;return}let d=0,f=0,p=0,m=0,h=0;for(let e of i){if(e.stale||e.finished||e.parked)continue;let i=e.x-t.x,s=e.z-t.z,c=1-n(7,15,Math.hypot(i,s));if(!c)continue;let l=i*a+s*o,u=(s*a-i*o)*c*(1-n(5,12,Math.abs(l)));h=Math.max(h,u),m=Math.min(m,u),d=Math.max(d,c*r(-l-4,0,3.4)),f=Math.max(f,c*n(.8,4.5,-l)),p=Math.max(p,c*n(.8,4.5,l))}let g=r((m+h)*.36,-2,2)*s,_=n(1.75,6,h-m)*s;if(d||f||p||_||g)e.pairHold=.18;else if(!l&&e.pairHold>0){let t=Math.min(c,e.pairHold);e.pairHold-=t,c-=t}else e.pairHold=0;e.reach=l?d:N(e.reach,d,2.25,c),e.behind=l?f:N(e.behind,f,f>e.behind?2.65:1.65,c),e.ahead=l?p:N(e.ahead,p,2.15,c),e.pairPan=l?g:N(e.pairPan,g,2.35,c),e.pairWidth=l?_:N(e.pairWidth,_,2.35,c)}function du(e){return e.beta*n(1.45,6.8,e.speed)*n(-3.4,2.1,e.u)}var fu=class{turn(e,t,n,r){if(r||this.target===void 0)return this.target=this.yaw=e,this.velocity=0,e;if(!(t>0))return this.yaw;let i=n?14.5:20,a=E(e-this.target)/t,o=2*a/i,s=E(this.yaw-this.target)+o,c=this.velocity-a+i*s,l=Math.exp(-i*t),u=s+t*c;return this.yaw=E(e-o+u*l),this.velocity=a+(c-i*u)*l,this.target=e,this.yaw}sample(e,t,n,i){let a=e.yaw-.78*du(e),o=r(e.speed/32);return this.speed=i||this.speed===void 0?o:o+(this.speed-o)*Math.exp(-n*6.15),this.turn(a,n,t,i)+(t?.055:.012)*r(this.velocity,-1.4,1.4)}},pu=class{constructor(e,t={}){this.lookX=0,this.lookY=0,this.left=this.right=!1,this.active=!1;let n=null,i=()=>{this.lookX=this.lookY=0,n=null,this.left=this.right=!1};window.addEventListener(`blur`,i),window.addEventListener(`keydown`,e=>{!this.active||e.repeat||e.metaKey||e.altKey||e.ctrlKey||[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.target.tagName)||((e.code===`BracketLeft`||!t.manual&&e.code===`KeyQ`)&&(this.left=!0),(e.code===`BracketRight`||!t.manual&&e.code===`KeyE`)&&(this.right=!0))}),window.addEventListener(`keyup`,e=>{(e.code===`BracketLeft`||e.code===`KeyQ`)&&(this.left=!1),(e.code===`BracketRight`||e.code===`KeyE`)&&(this.right=!1)}),e.addEventListener(`pointerdown`,t=>{this.active&&!n&&t.button===0&&(n={id:t.pointerId,x:t.clientX,y:t.clientY},e.setPointerCapture(t.pointerId))}),e.addEventListener(`pointermove`,e=>{e.pointerId===n?.id&&this.active&&(this.lookX=r((n.x-e.clientX)*3.4/innerWidth,-1.56,1.56),this.lookY=r((e.clientY-n.y)*1.42/innerHeight,-.65,.39))});for(let t of[`pointercancel`,`pointerup`,`lostpointercapture`])e.addEventListener(t,e=>{n?.id===e.pointerId&&i()})}moving(){return Math.abs(this.pan-this.lookX-1.18*(Number(this.right)-Number(this.left)))>5e-4||Math.abs(this.peek-this.lookY)>5e-4}update(e,t,i,a){let o=e.cam,s=e.opts,c=n(1.22,.5,o.aspect),l=n(2.3,9,t.speed),u=s.motion===!1?0:1,d=(e,t,n)=>a?t:N(e,t,n,i),{roll:f,pitch:p,y:m}=ee(t,e.driver.cfg.springs);this.lean=d(this.lean,f*u,7.8),this.surge=d(this.surge,p*u,6.5),this.pan=d(this.pan,this.lookX+1.18*(Number(this.right)-Number(this.left)),13.1),this.peek=d(this.peek,this.lookY,12.1),this.gaze=d(this.gaze,du(t)*(.49+.23*c),10.1);let h=t.yaw-this.gaze+this.pan,g=Math.sin(t.yaw),_=Math.cos(t.yaw),v=-.313-this.lean*.29+.024*Math.sin(this.pan),y=(s.seat??1)-1,b=1.168-.008*c-.008*y,x=.268+y*.064+.48*this.surge-.033*Math.abs(Math.sin(this.pan)),S=v*Math.cos(f)-b*Math.sin(f),C=v*Math.sin(f)+b*Math.cos(f),w=C*Math.sin(p)+x*Math.cos(p)+e.driver.center,T=r(t.impact+t.nudge*.26),E=(Math.sin(e.age*31.5)+.52*Math.sin(e.age*42.6))*(48e-5*l+.0022*t.off+.012*T)*u,D=C*Math.cos(p)-x*Math.sin(p)+m+E;o.position.set(t.x+_*S-g*w,D,t.z+g*S+_*w);let O=-.191+.024*y+.04*c+.72*p-.17*this.surge+this.peek;o.lookAt(o.position.x+Math.sin(h),D+Math.tan(O),o.position.z-Math.cos(h)),o.rotateZ(f*.79-.23*this.lean);let k=r(t.speed/35);this.fov=d(this.fov,66.5+23*c+y*2+k*4*u,4.6),o.fov=this.fov}};function mu(e){let t=new P,n=[],r=[],i=1055268,a=3228499,o=0xf4501f,s=7968682,c=1053466,l=0xe0f6ff;function u(e,t,i,a,o,s=!1){let c=new I(o),l=[];for(let t=0;t<e.attributes.position.count;t++)l.push(c.r,c.g,c.b);e.setAttribute(`color`,new st(l,3)),e.translate(t,i,a),(s?r:n).push(e)}function d(e,t,n,r,i,a,o,s=!1,c=0){let l=new rr(r,i,a);c&&l.rotateX(c),u(l,e,t,n,o,s)}function f(e,t,n){let r=(r,i,a,o)=>u(new cn(r,r,i,16,1,i<.01),e,t+a,n,o);r(.328,.155,0,c);for(let e of[-1,1])r(.32,.021,e*.087,1646118),r(.302,.01,e*.101,2369846);r(.22,.017,.108,i);for(let e=-1;e<2;e++)r(.329,.009,e*.042,396048)}for(let e of[-8.6,4.6]){let t=Math.sign(e);d(e,2,0,.14,4.1,13,2108472);for(let n=-34;n<35;n++)d(e-t*.08,2,n*.183,.03,4,.028,3228494);for(let n of[-5.7,-2.8,.4,3.8,5.6])d(e-t*.135,2,n,.2,4,.18,i),d(e-t*.24,1,n,.02,2,.19,o),d(e-t*.254,2.4,n,.03,.77,.063,l,!0);for(let n of[.22,1.08,1.16,2.75,3.42])d(e-t*.15,n,0,.16,.053,12,n===1.16?o:a)}d(0,2,-8.6,17.3,4,.2,i),d(0,3.85,0,9.3,.16,13,726563),d(0,3.18,5.45,9.2,1.46,.14,a);for(let e=0;e<13;e++)d(0,2.5+e*.106,5.29,9,.032,.17,i);for(let e of[-1,1]){let t=e*3.48;d(e*4.05,1.32,5.45,1.22,2.8,.19,2372934),d(t,1.4,5.24,.21,2.8,.22,i),d(t,1.15,5.11,.075,2.3,.025,0xff6821,!0),d(t,1.18,5.09,.025,2.2,.025,0xffe6c6,!0);for(let t of[-4.6,-1.7,1.24,4.25])d(0,3.63,t,9.3,.25,.125,a),d(0,3.48,t,9.3,.051,.23,i),d(e*2.85,3.245,t,2.65,.11,.24,i),d(e*2.85,3.18,t,2.55,.032,.175,l,!0)}d(0,2.45,5.2,7.1,.09,.13,o),d(0,2.394,5.23,6.81,.036,.095,l,!0);for(let e of[-1.76,-.68,.4,1.48,2.56]){d(3.92,.49,e,.64,.78,1.062,1253164);for(let t=0;t<6;t++){let n=.208+t*.117;d(3.58,n,e,.064,.109,1.01,e===.4?a:0xb62911),d(3.535,n+.024,e,.036,.014,.84,8623008)}d(3.91,.944,e,.9,.085,1.078,a);for(let t of[-1,1])d(3.75,.082,e+t*.42,.105,.15,.082,c)}d(4.21,1.665,.42,.14,1.27,5.35,1122090);for(let e of[1.12,1.63,2.16])d(4.07,e,.42,.09,.048,5.38,s);for(let e=0;e<21;e++){let t=-2.03+e*.105,n=.19+e*.008;d(3.98,1.58-n*.5,t,.042,n,.036,s),d(3.98,1.58-n,t,.047,.093,.041,e%2?o:2655139)}for(let e=0;e<12;e++){let t=1.55+e*.114,n=.14+e%3*.06;d(4.01,1.025+n*.5,t,.11,n,.08,e%4==0?o:e%4==1?1332623:s),d(4.01,1.04+n,t,.04,.05,.04,0xeedcd0)}for(let e=0;e<4;e++){let t=-1.87+e*.57;d(4.04,1.93,t,.41,.474,.552,3953250),d(3.826,1.938,t,.011,.425,.515,i),d(3.81,1.8,t,.03,.025,.3,s)}d(3.94,2.78,.42,.65,.14,5.49,i),d(3.8,2.705,.42,.29,.037,5.42,l,!0),d(3.59,2.76,.42,.038,.045,5.42,0xff6327,!0);for(let[e,t,n]of[[3.46,3.82,6],[2.81,4.17,4],[2.45,3.57,3],[3.22,-2.97,5],[-3.79,4.16,5]])for(let r=0;r<n;r++)f(e,.105+.212*r,t);u(new _t(.23,.059,10,30).rotateY(Math.PI/2),3.88,1.6,3.43,0xe0440f);for(let e=0;e<4;e++)u(new _t(.15+e*.009,.019,8,28).rotateY(Math.PI/2),3.81,1.58,3.43,o);for(let e of[-2.26,2.26]){d(e,1.56,2.73,.19,3.1,.25,2702675),d(e,1,2.585,.1,2,.042,0xf55017),d(e,2.54,2.585,.09,.91,.032,l,!0),d(e,.09,2.73,.33,.18,.52,i);for(let t=0;t<4;t++)d(e,.44+.136*t,2.55,.15,.046,.023,0xffcb49)}for(let e of[-1.45,1.45]){d(e,.006,0,.094,.009,5.42,o),d(e*1.065,.007,0,.027,.009,5.42,0xfce2b0),d(e*.804,.006,-2.69,.67,.009,.085,o);for(let t=0;t<11;t++)d(e*1.27,.005,t*.48-2.46,.23,.007,.063,9150381)}for(let e=-6;e<=6;e++)d(e*1.4,.003,0,.015,.004,12,1122864),d(0,.003,e*1.4,9.15,.004,.015,1122864);for(let[e,i]of[[n,new le({vertexColors:!0,shininess:28,specular:790550})],[r,new et({vertexColors:!0})]]){let n=ar(e);t.add(new he(n,i));for(let t of e)t.dispose()}let p=document.createElement(`canvas`);p.width=1024,p.height=272;let m=p.getContext(`2d`);m.fillStyle=`#061728`,m.fillRect(0,0,p.width,p.height),m.transform(1,0,-.17,1,54,0);for(let e=0;e<3;e++)m.fillStyle=[`#7b3923`,`#c44c1f`,`#ff6426`][e],m.fillRect(24+42*e,31,28,210);m.fillStyle=`#ecf7ff`,m.font=`142px "Russo One", Arial`,m.fillText(`БАЛТЫМ`,180,138,818),m.fillStyle=`#ff6622`,m.font=`86px "Russo One", Arial`,m.fillText(`ДРИФТ`,184,239);for(let e=0;e<11;e++)for(let t=0;t<2;t++)(e+t)%2==0&&m.fillRect(570+37*e,165+37*t,37,37);let h=new sr(p);h.colorSpace=ft,h.anisotropy=4;let g=new he(new pe(2.7,.67),new et({map:h}));g.position.set(3.89,1.61,1.18),g.rotation.y=-Math.PI*.5,t.add(g);let _=document.createElement(`canvas`);_.width=_.height=128;let v=_.getContext(`2d`),y=v.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.7],[.32,.34],[.54,.15],[1,0]])y.addColorStop(e,`rgba(255,255,255,`+t+`)`);v.fillStyle=y,v.fillRect(0,0,128,128);let b=new sr(_);function x(e,n,r,i,a,o,s){let c=new gn(new nr({map:b,color:o,opacity:s,transparent:!0,depthWrite:!1,blending:2}));c.scale.set(i,a,1),c.position.set(e,n,r),t.add(c)}for(let e of[-3.48,3.48])x(e,1.51,4.99,.64,3.58,0xff6913,.76),x(e,2.4,5.08,1.79,.65,0xff8937,.55);x(3.42,2.73,.52,5.34,.32,0xff6515,.58),x(3.42,2.63,.34,4.52,.74,8965375,.32),x(1.34,2,4.84,5.8,4.45,0xa8ddff,.24),x(4.05,1.16,-.55,3.41,.2,6806015,.51),x(2.28,2.56,2.4,.51,1.75,9036543,.79),x(3.69,1.23,-.81,1.86,.13,4249855,.76),x(3.61,1.06,1.37,2.94,.075,0xff7315,.86);let S=new lr(0x9addff,1.25);S.position.set(4,4,1),t.add(S);let C=new lr(0xff994d,.85);return C.position.set(-2,3,5),t.add(C),e.add(t),t}function hu(){let e=1024,t=D(8165),n=new Uint8Array(e*512*4);for(let r=0;r<3950;r++){let i=t()*e,a=t()*512,o=.54+t()**4*(r<326?5.96:2.17),s=1+t()**3*.85,c=t(),l=Math.max(0,Math.floor(i-o-1)),u=Math.min(e,Math.ceil(i+o+1)),d=Math.max(0,Math.floor(a-o-1)),f=Math.min(512,Math.ceil(a+s*o+1)),p=(t()-.5)*.36;if(o>3.2){let r=8+t()*42,s=o*.39,l=(t()-.5)*.12;for(let t=0;t<r&&Math.floor(a)+t<512;t++){let o=i+t*l+.44*Math.sin(t*.23),u=s*(1-t/r)+.46;for(let i=Math.max(0,Math.floor(o-u));i<Math.min(e,o+u);i++){let s=((Math.floor(a)+t)*e+i)*4,l=Math.max(-1,Math.min(1,(i+.5-o)/u)),d=131*(1-.8*t/r)*(1-l*l);d<=n[s+3]||(n[s]=128+112*l,n[s+1]=144,n[s+2]=255*c,n[s+3]=d)}}}for(let t=d;t<f;t++)for(let r=l;r<u;r++){let l=(t+.5-a)/(o*(t>a?s:1)),u=(r+.5-i)/o+p*l,d=Math.hypot(u,l);if(d>1+.43/o)continue;let f=Math.min(1,.52+(1-d)*o*1.4),m=(t*e+r)*4;f*255<=n[m+3]||(n[m]=Math.round(128+113*u/Math.max(1,d)),n[m+1]=Math.round(128+113*l/Math.max(1,d)),n[m+2]=Math.round(255*c),n[m+3]=Math.round(f*255))}}let r=new sn(n,e,512);return r.generateMipmaps=!0,r.minFilter=nt,r.magFilter=tt,r.userData.shared=!0,r.needsUpdate=!0,r}var gu=`
 varying vec2 panel;
 varying vec3 worldPoint;
 varying float front;
 void main(){
   worldPoint=(modelMatrix*vec4(position,1.)).xyz;
   panel=uv;front=color.r;
   gl_Position=projectionMatrix*viewMatrix*vec4(worldPoint,1.);
 }`,_u=`
 varying vec2 panel;
 varying vec3 worldPoint;
 varying float front;
 uniform sampler2D grain,heightMap,beads,sceneCopy;
 uniform vec4 motor;
 uniform vec3 sun,snowLight,lightColor;
 uniform vec3 lamps[3];
 uniform vec2 invBuffer;
 uniform float inside,lens,dusk;
 const float park=${ai}, span=${si}, stroke=${di};
 float arc(vec2 q,float x,float from,float to,out float ring,out float delay,out float streak){
   vec2 radial=q-vec2(x,${pi});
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
    vec2 q=vec2((panel.x-.5)*1.5,panel.y*${ii});
    vec3 V=normalize(worldPoint-cameraPosition);
    vec2 frostUV=q*vec2(.95,1.14);
    vec2 micro=texture2D(grain,frostUV*1.39).xy*2.-1.;
    float noise=texture2D(heightMap,frostUV*3.11+micro*.035).r;
    float clump=texture2D(heightMap,frostUV*.91).r;
    float fuzz=micro.y*.13+micro.x*.22+(noise-.46)*.8+(clump-.49)*.54;
    float distEdge=min(min(panel.y,1.-panel.y),min(panel.x,1.-panel.x)*1.5);
    float clean=0.,delay=9.,seam=0.,marks=0.;
    if(front>.5){
      distEdge=min(min(q.y,${ii}-q.y),mix(${d.half},${d.upper},panel.y)-abs(q.x));
      float a,b,ta,tb,sa,sb;
      float left=arc(q,${gi[0].join(`,`)},a,ta,sa);
      float right=arc(q,${gi[1].join(`,`)},b,tb,sb);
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
    // A defroster nozzle warms the front side panes. Frost collects
    // chiefly along their outer seal and above the lower weather strip.
    float corner=smoothstep(.319,.496,abs(panel.x-.5))*(1.-smoothstep(.04,.31,panel.y));
    float chilled=min(1.,.19+edge*.78+corner*.66);
    if(front<.5)snow=clamp(.003+.38*edge+.065*chilled*smoothstep(.12,.37,fuzz),0.,.94);
    // Accumulation is strongest at the parked blades and the window seals.
    snow=clamp(snow+max(.0,.108-panel.y)*(1.-clean)*(2.3+5.6*noise),0.,.99);
    vec4 drop=texture2D(beads,panel);
    float covered=drop.a*(1.-smoothstep(.0,.089,drop.b-settled*.87-.026));
    covered*=mix(1.,smoothstep(.046,.49,delay),clean);
    if(clean<.25)covered=drop.a;
    float pearl=(1.-clean)*smoothstep(.59,.72,powder+.21*fuzz);
    snow=clamp(snow+pearl*mix(.113*chilled,.26,front),.0,.97);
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
      opacity=snow*mix(.46,.57,front)+min(.178,drops*mix(.117*chilled,.22,front));
    }
    gl_FragColor=vec4(max(color,vec3(0.)),clamp(opacity,0.,1.));
 }`;function ed(e,[t,n,r]){let i=new P,a=new R(ca());i.position.set(t,pi,-.008);let o=2699835,s=527380;a.pipe([0,0,0],[0,0,-.024],.0125,o,14),a.pipe([0,0,-.023],[0,0,-.028],.006,7897226,8);let c=(n+r)/2;a.pipe([0,0,-.014],[c*.76,.018,-.025],.0055,o,7),a.pipe([c*.76,.018,-.025],[c,0,-.025],.0048,s,6),a.box(c,0,.001,r-n,.009,.01,s);for(let e of[-1,1]){a.pipe([c,0,-.023],[c+e*.147,0,-.01],.0045,o,6);for(let t of[-1,1])a.pipe([c+e*.147,0,-.01],[c+e*.147+t*.076,0,-.003],.003,s,4);a.box(c+e*.13,0,-.016,.013,.011,.01,4213079)}return a.box(c,0,-.024,.042,.016,.015,s),a.finish(i),e.add(i),i}function td(e,n){let r=new P;r.position.set(0,d.y,d.z),r.rotation.x=Math.atan2(d.run,d.rise),e.add(r);let i=gi.map(e=>ed(r,e)),a=new oi;n.beads??(n.beads=hu());let o={motor:{value:new cr},beads:{value:n.beads},grain:{value:n.normal},heightMap:{value:n.disp},sun:n.ice.sun,snowLight:{value:new I},lightColor:{value:new I},inside:{value:0},dusk:n.ice.dusk,invBuffer:{value:new nn},sceneCopy:{value:n.glow},lens:{value:0},lamps:{value:[new F,new F,new F]}},s=new R(new at({uniforms:o,vertexColors:!0,vertexShader:gu,fragmentShader:_u,side:2,forceSinglePass:!0,transparent:!0,depthWrite:!1})),c=(e,t)=>[e,d.y+d.rise*t+.002,d.z+d.run*t-.002],l=(e,t)=>[.5+e/1.5,t];s.quad(c(-d.half,0),c(d.half,0),c(d.upper,1),c(-d.upper,1),0xffffff,[l(-d.half,0),l(d.half,0),l(d.upper,1),l(-d.upper,1)]);for(let e of[-1,1]){let n=(t,n)=>[(.762-(t-.89)*.213+.0025)*e,t,n];s.face(t.map(([e,t])=>n(e,t)),0)}let u=s.finish(e,{renderOrder:17});u.layers.set(0);let f,p=new nn,m=!1;u.onBeforeRender=e=>{o.lens.value=0,m&&!e.getRenderTarget()&&(e.getDrawingBufferSize(p),f&&f.image.width===p.x&&f.image.height===p.y||(f?.dispose(),f=new ur(p.x,p.y),f.magFilter=f.minFilter=tt,o.invBuffer.value.set(1/p.x,1/p.y),o.sceneCopy.value=f),e.copyFramebufferToTexture(f),o.lens.value=1)};let h;return{motor:a,linkage:r,pane:u,dispose(){f?.dispose()},update(e,t,n,r){let s=gg[n.theme],c=n.opts.wipers!==!1&&!n.show;r.wipe!==void 0&&!a.override?a.seek(r.wipe,r.wet):a.step(e,c,s.flakes);for(let e of i)e.rotation.z=a.angle;if(o.motor.value.set(a.phase,a.age,s.flakes,n.age),n.theme!==h&&(h=n.theme,o.snowLight.value.set(s.snow).convertLinearToSRGB().multiplyScalar(n.theme===3?1.27:.99),o.lightColor.value.set(s.sun).convertLinearToSRGB()),o.inside.value=+t,m=t&&n.performance===2,u.visible=t||!n.show&&n.performance>0,t){let e=n.closeLamps;for(let t=0;t<3;t++){let n=e?.[t],r=o.lamps.value[t];n?r.set(n.x,n.h,n.z):r.set(0,-300,0)}}}}}function nd(e,t,n,r){let i={value:0},a=new R(new at({vertexColors:!0,transparent:!0,depthWrite:!1,uniforms:{tint:{value:n},dusk:r.ice.dusk,sun:r.ice.sun,elapsed:i,lamps:r.poles},vertexShader:`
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
      }`}));t.updateMatrix();let o=(e,n,r=!1)=>{let i=(i,a)=>r?[e+i*n,.886+a*n,-.23]:new F(e+i*n,a*n,.0105).applyMatrix4(t.matrix).toArray();a.quad(i(-1,-1),i(1,-1),i(1,1),i(-1,1),r?0xffffff:0)};for(let e of[-.08,.08])o(e,.068);for(let e of[-.198,.198])o(e,.037);o(.24,.032,!0),a.finish(e,{renderOrder:10});let s=[564,798,995,1368,1034];return e=>{i.value=s[e.theme]*60+e.age}}var rd=[0xffaa54,0xa9eaff,9565888],id=e=>rd[e]??rd[0],ad=592912,od=8817296,sd=[0,0,1];function cd(e,t,n,r,i){let a=i===0,o=i===1,s=i>=2;e.save(),e.translate(t,n),e.scale(r/200,r/200);let c=e.createRadialGradient(0,10,31,0,0,199);c.addColorStop(0,`#191d23`),c.addColorStop(.74,`#0b1016`),c.addColorStop(.918,`#20272c`),c.addColorStop(1,`#020507`),e.fillStyle=c,e.beginPath(),e.arc(0,0,200,0,Math.PI*2),e.fill();let l=s?12:a?40:36,u=s?6:a?5:4,d=s?164:248;e.shadowColor=`#feffe7`,e.shadowBlur=s?6:5,e.textAlign=`center`,e.textBaseline=`middle`,a&&(e.beginPath(),e.arc(0,0,174,((.8-.5)*d-90)*ae,(.5*d-90)*ae),e.lineWidth=19,e.strokeStyle=`#ec2412`,e.shadowColor=`#fe1c0b`,e.stroke());for(let t=0;t<=l;t++){let n=(t/l-.5)*d*ae,r=t%u===0,c=a&&t>=32||s&&t>10;e.save(),e.rotate(n),e.shadowColor=c?`#ee220b`:`#fff8d8`,e.shadowBlur=r?8:4,e.fillStyle=c?`#ff3921`:r?`#fffff5`:`#d0d7d7`;let f=s?r?12:6:r?6:3;if(e.fillRect(-f/2,-182,f,r?25:13),r){e.translate(0,s?-111:-134),e.rotate(-n),e.font=s?`bold 42px Arial`:`bold 29px Arial`;let r=s?[[`50`,`90`,`130`],[`0`,`4`,`8`]][i-2][t/6]:o?t*5:t*2;e.fillText(String(r),0,0)}e.restore()}e.shadowColor=`#fffce7`,e.fillStyle=`#dfebdd`,e.font=s?`bold 31px Arial`:`bold 19px Arial`,e.fillText([`× 100   об/мин`,`км/ч`,`°C`,`кгс/см²`][i],0,s?60:-46),s||(e.font=`bold 14px Arial`,e.fillStyle=`#d8d6c9`,e.fillText(`ВАЗ`,0,65),a?(e.strokeStyle=`#ffa393`,e.lineWidth=4,e.beginPath(),e.arc(0,113,17,0,Math.PI*2),e.stroke(),e.font=`bold 25px Arial`,e.fillText(`P`,0,114),e.fillStyle=`#9d9d90`,e.font=`bold 17px Arial`,e.fillText(`−    +`,0,152)):(e.fillStyle=`#03060c`,e.shadowBlur=0,e.fillRect(-82,86,164,41))),e.shadowBlur=0;let f=e.createLinearGradient(0,-200,0,16);f.addColorStop(0,`rgba(179,215,255,.24)`),f.addColorStop(1,`rgba(91,161,201,0)`),e.fillStyle=f,e.beginPath(),e.arc(0,0,185,3.1,6.5),e.fill(),e.restore()}function ld(){return L(1024,768,e=>{e.fillStyle=`#080b10`,e.fillRect(0,0,1024,768),cd(e,256,256,249,0),cd(e,768,256,249,1),cd(e,128,640,125,2),cd(e,384,640,125,3),e.fillStyle=`#fdffe9`,e.shadowBlur=6,e.shadowColor=`#fff7d5`,e.font=`600 31px Arial`,e.textAlign=`center`;for(let[t,n]of[`◖≡`,`❄`,`△`,`▤`,`◉`].entries())e.fillText(n,563+101*t,563);e.font=`bold 43px monospace`,e.textAlign=`left`,e.fillText(`БАЛТЫМ`,546,640),e.fillText(`96.6`,879,640),e.font=`bold 21px Arial`,e.fillText(`FM   1`,764,639),e.fillStyle=`#afa997`,e.fillRect(540,658,466,2);for(let t=0;t<62;t++)e.fillRect(543+t*7.54,664,3,t%6==0?13:6);e.fillStyle=`#fdffe9`,e.font=`bold 20px Arial`,e.fillText(` 1          2          3          4          5          6 `,567,721)})}var ud=(e,t,n,r)=>[[e/1024,1-(t+r)/768],[(e+n)/1024,1-(t+r)/768],[(e+n)/1024,1-t/768],[e/1024,1-t/768]],dd=(e,t,n,r,i,a,o,s=0xffffff)=>e.quad([t-i/2,n-a/2,r],[t+i/2,n-a/2,r],[t+i/2,n+a/2,r],[t-i/2,n+a/2,r],s,o);function fd(e,t,n,i,a){let o=a>=2,s=o?.039:.071;t.pipe([i,0,-.014],[i,0,0],s+.004,ad,40),t.ring([i,0,.001],sd,s,.0031,od,48,6),t.ring([i,0,.004],sd,s-.004,.0021,1975338,48,5);let c=s-.005,l=o?256:512,u=o?(a-2)*l+128:a*l+256,d=o?640:256,f=[],p=[];for(let e=0;e<48;e++){let t=Math.cos(e*Math.PI/24),n=Math.sin(e*Math.PI/24);f.push([i+c*t,c*n,.003]),p.push([(u+t*l*.48)/1024,1-(d-n*l*.48)/768])}n.face(f,0xffffff,p);let m=new R(z()),h=o?.0016:.0021;m.face([[-h,-c*.29,.005],[h,-c*.29,.005],[h*.34,c*.892,.005],[-h*.34,c*.892,.005]],0xff5824),m.box(0,-c*.19,.006,h*2.72,c*.18,.002,9864823),m.pipe([0,0,.006],[0,0,.008],c*.116,2500915,14),m.pipe([0,0,.008],[0,0,.009],c*.071,1382689,14);let g=m.finish(e);return g.position.x=i,e=>{g.rotation.z=(.5-r(e))*(o?164:248)*ae}}function pd(e,t){let n=new R(z({map:L(96,704,e=>{e.textAlign=`center`,e.textBaseline=`middle`,e.font=`bold 51px monospace`;for(let t=0;t<2;t++){e.fillStyle=t?`#fffbe1`:`#151922`,e.fillRect(t*48,0,48,704),e.fillStyle=t?`#10151b`:`#fffbe1`;for(let n=0;n<11;n++)e.fillText(n%10,24+48*t,n*64+32)}})}));for(let e=0;e<6;e++){let t=.08+(e-2.5)*.00854,r=e===5?.5:0;dd(n,t,-.035,.00435,.00796,.0121,[[r+.017,.01],[r+.483,.01],[r+.483,.1],[r+.017,.1]])}let i=n.finish(e).geometry.attributes.uv,a=-1;return e=>{if(n.mat.color.copy(t.mat.color),a===e)return;a=e;let o=Math.max(0,e)/100,s=r((o%1-.95)*20),c=Math.floor(o)%1e6,l=!0;for(let e=5;e>=0;e--){let t=c%10,n=t+(l?s:0);for(let t=0;t<4;t++)i.setY(e*4+t,1-(n+(t<2?.98:.02))/11);l=l&&t===9,c=Math.floor(c/10)}i.needsUpdate=!0}}function md(e,t,n,r){let i=new P;e.add(i),i.position.set(-.328,.902,-.245),i.rotation.x=-.247;let a=new R(t(+(n.model===1))),o=new R(z({map:ld()}));a.box(0,0,-.025,.506,.179,.041,n.model===1?8734756:593429,null,.013),a.box(0,.093,-.068,.535,.021,.194,2106412,[.01,0,0],.009),a.box(0,.081,.014,.508,.006,.014,3949129);for(let e of[-1,1]){a.box(e*.252,-.001,-.051,.023,.188,.139,1514532,null,.009);for(let t of[-.067,.068])a.pipe([e*.229,t,-.008],[e*.229,t,.001],.003,od,8)}let s=fd(i,a,o,-.08,0),c=fd(i,a,o,.08,1),l=fd(i,a,o,-.198,2),u=fd(i,a,o,.198,3),d=pd(i,o),f=new R(z());f.ring([-.08,-.037,.006],sd,.0064,.0015,0xff2b09,18,5),f.box(-.08,-.037,.006,.006,.007,.001,0xff3514);let p=f.finish(i),m=new R(z());for(let e=0;e<3;e++)m.box(-.01+e*.01,.063,.004,.0056,.004,.002,0xff4313);let h=m.finish(i),g=new R(z());g.box(-.008,-.052,.005,.006,.0038,.001,7536529),g.box(.008,-.052,.005,.006,.0038,.001,6737663),g.finish(i),a.finish(i),o.finish(i);let _=nd(e,i,o.mat.color,r),v=new R(o.mat),y=new R(z()),b=new R(t(0)),x=new P;e.add(x),x.position.set(.047,.796,-.242),x.rotation.x=-.184,b.box(0,-.063,-.051,.313,.253,.096,1448739,null,.017);for(let e=0;e<5;e++){let t=(e-2)*.047;b.box(t,.032,.002,.042,.033,.022,526861,null,.005),dd(v,t,.032,.014,.025,.017,ud(513+e*101,513,100,65))}b.box(0,-.033,.003,.268,.072,.025,2895926,null,.007),b.box(0,-.033,.013,.259,.063,.014,329739,null,.004),dd(v,.004,-.024,.022,.172,.034,ud(526,581,493,102)),dd(v,.002,-.053,.022,.161,.013,ud(553,691,411,43));for(let e of[-.108,.109])b.pipe([e,-.029,.018],[e,-.029,.037],.018,4344144,24),b.ring([e,-.029,.037],sd,.015,.0017,9015448,20,5),b.pipe([e,-.029,.035],[e,-.029,.04],.014,ad,20),y.box(e-.004,-.02,.041,.002,.005,.001,0xff8d35);b.box(0,-.099,.002,.245,.045,.041,ad);for(let e=0;e<2;e++)b.box(0,-.09-e*.019,.022,.197,.006,.006,4673112),b.box(-.061+.092*e,-.09-e*.019,.029,.023,.012,.012,2435637),y.box(-.061+.092*e,-.09-e*.019,.035,.014,.002,.002,e?0xe3491f:6070738);b.finish(x),v.finish(x),y.finish(x),o.mat.map.anisotropy=4;let S=new I(0xfff9ea),C=new I,w=0,T=0,E=0;return(e,t,n,r)=>{let i=(e,t,i)=>r||!n?t:N(e,t,i,n);w=i(w,e.rpm||920,19),E=i(E,e.speed*3.6,25),T=i(T,.24+w*67e-6,6.2),s(w/8e3),c(E/180),l(.476+.02*(1-Math.exp(-t.age/22))+.023*e.throttle),u(T),p.visible=e.hand>.11,h.visible=e.rpm>6350,o.mat.color.copy(S).lerp(C.set(id(t.opts.tint)),[.38,.1,.68,1,.88][t.theme]),t.theme===3&&o.mat.color.multiplyScalar(1.29),_(t),d(e.mileage??t.metres??0)}}var hd=790549,gd=2632756,_d=1317152,ef=0xa2a3a4,tf=[0,0,1],nf=.162;function rf(e,t,n,r){let i=new se;i.moveTo(.029,-.02),i.lineTo(.089,-.015),i.lineTo(.146,-.019),i.lineTo(.161,-.024),i.lineTo(.161,.024),i.lineTo(.111,.014),i.lineTo(.038,.023),i.lineTo(.029,-.02);for(let e of[.066,.094,.121]){let t=new lt;t.absarc(e,.001,.0077,0,f,!0),i.holes.push(t)}let a=new dr(i,{depth:.004,bevelEnabled:!0,bevelSegments:2,bevelSize:.001,bevelThickness:8e-4,curveSegments:6});for(let i=0;i<t;i++){let t=r===3?(i+.5)*Math.PI/2:[-.16,Math.PI+.16,Math.PI*1.5][i];e.add(a,[n?9273453:5528935,0xd5c39c,1514016,4030374][r],0,0,-.008,[0,0,t])}a.dispose()}function af(e){let t=L(192,192,t=>{t.fillStyle=`#10141b`,t.fillRect(0,0,192,192),t.strokeStyle=`#ff6234`,t.lineWidth=5,t.beginPath(),t.arc(96,96,85,0,f),t.stroke(),t.textAlign=`center`,t.fillStyle=`#f8e7ce`,t.font=`italic 87px "Russo One", Arial`,t.fillText(String(e.number).padStart(2,`0`),94,122,138),t.font=`bold 19px Arial`,t.fillText(`БАЛТЫМ`,96,151)}),n=new he(new on(.023,32),new et({map:t,color:0xabb1b6}));return n.position.z=.018,n}function of(e,t,n){let r=new P;e.add(r);let i=new R(t),a=n.model===1,o=a?0xe8b759:n.model===2?6343669:0xfa6824,s=(e,t,n,r,a=n)=>i.pipe([0,0,e],[0,0,t],n,r,32,a);s(-.116,-.049,.031,hd,.04);for(let e=0;e<6;e++)s(-.075+e*.006,-.072+e*.006,.041,gd);s(-.042,.003,.043,hd);let c=n.steering||0,l=[a?3025191:gd,0xaf5727,0xce2321,0xf0f3f5][c];rf(i,c===1?2:c===3?4:3,a,c),i.ring([0,0,0],tf,nf,c===1?.013:.016,l,96,12),i.ring([0,0,.009],tf,.149,.0017,527121,72,5),i.ring([0,0,.009],tf,.175,.0014,1382173,84,5);for(let e=0;e<118;e++){let t=e*f/118,n=.151;i.box(n*Math.cos(t),n*Math.sin(t),.0117,.0034,.0044,92e-5,c?[0,4988944,0xffdb94,1216471][c]:e%2==0?0xb25834:8475716,[0,0,t+(e%2?.42:-.42)])}for(let e of[-1,1]){let t=e*.147;i.pipe([t,.034,-.002],[t,.014,.001],.013,gd,14,.019),i.pipe([t,.014,.001],[t,-.031,.001],.019,gd,14,.014)}for(let e of[-.011,.011])i.pipe([e-.002,.1617,0],[e+.002,.1617,0],.0165,_d,14);i.pipe([-.009,.162,0],[.009,.162,0],.0168,[o,0xecc17c,0xffffff,36036][c],18),s(.002,.009,.043,a?4340023:2304049),i.ring([0,0,.01],tf,.041,.0017,6251888,40,5),s(.008,.015,.029,hd),i.ring([0,0,.016],tf,.025,.0017,ef,28,4);for(let e=0;e<6;e++){let t=(e+.5)*f/6,n=.034*Math.cos(t),r=.034*Math.sin(t);i.pipe([n,r,.008],[n,r,.013],.0039,ef,8),i.pipe([n,r,.013],[n,r,.0134],.0019,hd,6)}return i.finish(r),r.add(af(n)),r}var sf=new or(1,12,7);function cf(e,t,n,i){let a=[0xeb531f,0xffc258,2477564,2110741,7550105][i],o=[4609126,0xed281e,0xe2f7ff,0xa7ef31,0xff599e][i],s=new P;e.add(s);let c=new R(n),l=(e,n,r,i,a,o,s,l=0,u=0,d=0)=>c.add(sf,s,e*t,n,r,[l,u*t,d*t],new F(i,a,o));l(.011,-.006,.024,.039,.048,.0195,_d,-.16,.15,.03),l(.021,-.011,.034,.03,.041,.014,o,-.23,.19,-.31);for(let e=0;e<4;e++){let t=.029-e*.0182,n=1-e*.039,r=e===0?-.003:e===3?-.004:0,a=i&&e<3?o:e%2?2304562:2567734;l(.015+r,t,.024,.026*n,.0104,.0115,a,-.02,-.37,.095-e*.024),l(.024+r,t,.003,.012*n,.0103,.0225,a,.03,-.09),l(.008+r,t,-.015,.02*n,.0093,.0106,1382944,.05,.22),l(-.009+r,t,-.012,.011,.009,.01,_d,.05,.26),l(.024+r,t,.023,.012,.0066,.0095,4278096,-.18,-.29)}l(-.009,.001,.027,.015,.031,.014,2435891,-.12,-.45,.48),l(-.021,.024,.018,.0124,.024,.0118,gd,-.49,-.18,.24),l(-.024,.039,.008,.011,.014,.011,_d,-.43,-.12,.13),l(.012,-.046,.05,.031,.04,.025,i?o:2107186,-.56,.16,.21);for(let e of[0,1,2])l(.004+e*.006,-.009,.049,.0021,.012,.0025,e===2?a:0xa1a8af,-.17,.08,-.46);for(let e=0;e<3;e++)c.box(.013*t,-.053-e*.005,.07+e*.003,.053,.003,.0035,e===1?a:1185567,[-.57,.14*t,.08*t]);c.finish(s);let u=new R(n);u.pipe([0,0,0],[0,1,0],.059,1844273,16,.038),u.pipe([0,.85,0],[0,1.02,0],.041,3160131,16,.034),u.pipe([0,.872,0],[0,.887,0],.041,a,16,.04),u.pipe([0,.825,0],[0,.838,0],.042,0xa9afb6,16);for(let e=0;e<4;e++){let t=.1+e*.158;u.pipe([0,t,0],[0,t+.13,0],.062-t*.016,2239030,14,.05-t*.014)}let d=u.finish(e),f=new R(n);f.pipe([0,0,0],[0,1,0],.066,2239030,16,.059),f.pipe([0,.24,0],[0,.73,0],.065,2634301,16,.064),f.pipe([0,.61,0],[0,.666,0],.066,4344662,16);let p=f.finish(e),m=new R(n);m.add(sf,2370872,0,0,0,null,new F(.061,.063,.061));let h=m.finish(e),g=new F(.171*t,-.057,.506),_=new F,v=new F,y=new F(0,1,0),b=new F,x=new F,S=(e,t,n)=>{x.copy(n).sub(t),e.position.copy(t),e.scale.y=x.length(),e.quaternion.setFromUnitVectors(y,x.normalize())};return(e,n,i)=>{let a=e+(t<0?Math.PI-.095:.095),o=Math.cos(a)*nf,c=Math.sin(a)*nf;s.position.set(o,c,.001),n>0&&(s.position.lerp(i,n),s.position.z+=.075*Math.sin(Math.PI*n)),s.rotation.set(-.36*n,t*n*.51,e*.56*(1-n)),b.set(.012*t,-.065,.057).applyQuaternion(s.quaternion).add(s.position),x.copy(b).sub(g);let l=Math.max(.04,x.length());x.multiplyScalar(1/l),v.set(.32*t,-1,-.06),v.addScaledVector(x,-v.dot(x)).normalize();let u=(.297**2-.306**2+l*l)/(2*l),f=Math.sqrt(Math.max(4e-4,.297**2-u**2));_.copy(g).addScaledVector(x,u).addScaledVector(v,f),_.x=t*r(_.x*t,.141,.226),h.position.copy(_),S(p,g,_),S(d,_,b)}}function lf(e,t){let n=new R(t);for(let e of[-1,1]){let t=-.329+.105*e,r=[t,.595,-.173],i=[t-.019*e,.615,.32];n.pipe(i,r,.099,2107703,18,.078),n.pipe([t-.011*e,.61,.193],[t-.002*e,.597,-.126],.095,2305597,18,.083),n.pipe([t-.013*e,.7,.17],[t,.676,-.128],.003,5265766,6),n.add(sf,2107703,...r,null,new F(.078,.077,.087)),n.pipe(r,[t,.396,-.386],.077,1910322,15,.049);for(let e=0;e<3;e++)n.pipe([t,.625-e*.012,-.239-e*.007],[t,.615-e*.012,-.243-e*.007],.039,2107702,10);n.pipe([t,.393,-.41],[t,.463,-.531],.048,1185824,14,.043)}let r=n.finish(e);return e=>{r.position.z=-.011*e.brake-.003*e.throttle}}function uf(e,t,n,i,a){let o=new P;e.add(o),o.position.set(-.329,.882,-.108),o.rotation.x=-.34;let s=of(o,t,n),c=new P;o.add(c);let l=new P;e.add(l);let u=lf(l,t),d=cf(c,-1,t,n.gloves||0),f=cf(c,1,t,n.gloves||0),p=0,m=0,h=0,g=0,_=0,v=new F,y=new F,b=o.quaternion.clone().invert(),x=(e,t,n,r)=>e.set(0,n,r).applyQuaternion(t.quaternion).add(t.position).sub(o.position).applyQuaternion(b);return(e,t,o,b)=>{let S=-(e.steerL+e.steerR)*2.27;if(p=b||!o?S:N(p,S,33,o),s.rotation.z=p,l.visible=c.visible=t.show&&t.storeView?t.storeView===`gloves`:t.opts.hands!==!1,!c.visible)return;u(e);let C=.98*Math.tanh(p/.98);h=b||!o?C:N(h,C,24,o),b&&(g=0),g=e.shift>0?.17:Math.max(0,g-o);let w=r(e.hand*2.6),T=g>0?1:w;(m=b?T:N(m,T,T>m?23:14,o))<.001&&(m=0),w>0?_=g>0?N(_,1,30,o):1:g>0&&(_=N(_,0,28,o)),m&&(n.shifter===1?x(v,i,.143-ru,.028-.3*ru):x(v,i,.143,.028),n.hydro===1?x(y,a,.224,-.026):x(y,a,.171,-.115),v.lerp(y,_)),d(h,0),f(h,m,v)}}function df(e,t){let n={...e.cabinLight.uniforms,interiorGrain:{value:e.normal},glowColor:{value:new I},rgbGlow:{value:new I(t||0)},cold:{value:new I},carFrame:{value:new cr},outside:{value:new F},poleLight:{value:new F},dusk:e.ice.dusk},r=(e=0)=>new at({vertexColors:!0,side:2,uniforms:{...n,timber:{value:e}},vertexShader:`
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
        uniform vec3 glowColor,cold,outside,poleLight,rgbGlow;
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
          float line=max(.0,1.-abs(p.y-.804)*7.);
          float led=max(.0,1.-min(abs(p.z+.207),abs(abs(p.x)-.671))*5.);
          color+=rgbGlow*(sq(line*led)*.21+sq(1.-footwell)*.15)*(.42+.58*dusk);
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`}),i=new I(6388116),a=new I(4740714);return{material:r,update(t,r){let o=Math.sin(t.yaw),s=Math.cos(t.yaw);n.carFrame.value.set(t.x,t.z,s,o);let c=r.lighting.sun;n.outside.value.set(c.x*s+c.z*o,Math.max(.31,c.y),-c.x*o+c.z*s).normalize();let l=r.closeLamps?.[0];if(l){let e=l.x-t.x,r=l.z-t.z;n.poleLight.value.set(e*s+r*o,l.h,-e*o+r*s)}else n.poleLight.value.set(0,120,0);n.cold.value.copy(i).lerp(a,e.ice.dusk.value),n.glowColor.value.set(id(r.opts.tint)).multiplyScalar([.18,.04,.48,1.18,.86][r.theme])}}}var X=2567478,ff=4014665,pf=1383202,Z=461584,mf=0xb6bdc3,hf=[0,0,1];function gf(e,t,n,r,i=.127,a=.061,o=!1){if(o){let i=a*.62;e.pipe([t,n,r-.01],[t,n,r+.004],i,Z,28),e.ring([t,n,r+.005],hf,i,.005,5396055,26,5);for(let a=-3;a<=3;a++){let o=a*i*.25;e.box(t,n+o,r+.006,Math.sqrt(i*i-o*o)*1.93,.003,.005,ff,[-.12,0,0])}e.box(t,n,r+.012,.004,i*1.92,.006,ff)}else{e.box(t,n,r-.012,i,a,.036,ff,null,.007),e.box(t,n,r+.006,i-.009,a-.009,.008,Z);for(let o=-2;o<=2;o++)e.box(t,n+o*a*.154,r+.012,i-.012,.003,.009,5198680,[-.25,0,0]);for(let o of[-.31,-.13,.13,.31])e.box(t+o*i,n,r+.012,.002,a-.014,.006,X);e.box(t-.013,n,r+.018,.02,.006,.012,0xb2b1af,null,.002)}}function _f(e,t,n){let r=n.model===1||n.model===3;e.box(0,.748,-.457,1.458,.127,.389,pf,null,.026);for(let t of[-1,1]){e.box(t*.392,.386,-.08,.535,.021,.986,1317155),e.box(t*.398,.4,-.274,.481,.013,.523,988703);for(let n=0;n<21;n++)e.box(t*.398+(n-10)*.021,.408,-.273,.006,.006,.467,2369585)}e.box(0,.512,-.56,1.39,.307,.118,pf);for(let[t,n,r]of[[-.493,.065,.063],[-.35,.069,.068],[-.209,.047,.106]]){e.pipe([t,.69,-.47],[t,.482,-.433],.009,mf,8),e.box(t,.472,-.431,n,r,.021,3422270,[-.42,0,0],.008);for(let r=-2;r<=2;r++)e.box(t,.48+r*.01,-.415-r*.005,n-.01,.004,.004,Z,[-.42,0,0])}e.box(0,.866,-.491,1.468,.081,.312,X,null,.02);for(let[t,n]of[[.336,.792],[-.666,.124]])e.box(t,.863,-.345,n,.084,.195,X,null,.016),e.box(t,.847,-.262,n,.017,.051,ff,null,.006);e.box(-.328,.895,-.443,.535,.202,.267,pf,null,.027),e.box(-.328,.977,-.384,.52,.04,.213,X,[.037,0,0],.016),e.box(-.329,.756,-.307,.554,.134,.187,1053723,null,.024),e.box(-.329,.729,-.242,.193,.129,.122,X,null,.021),e.pipe([-.329,.791,-.281],[-.329,.865,-.136],.045,pf,22);for(let t of[-1,1]){e.pipe([-.33,.832,-.167],[-.33+t*.166,.841,-.174],.008,2698546),e.pipe([-.33+t*.14,.841,-.174],[-.33+t*.185,.844,-.164],.012,pf,12,.014),e.pipe([-.33+t*.161,.843,-.17],[-.33+t*.164,.843,-.169],.0127,0xc2c6c9,12);for(let n=-6;n<=6;n++){let r=t*.357+n*.031;e.box(r,.908,-.561,.023,.003,.059,Z,[-.07,-.08*t,0]),e.box(r,.909,-.56,.022,.002,.003,ff)}e.box(t*.564,.73,-.255,.017,.038,.024,Z),e.pipe([t*.564,.737,-.241],[t*.564,.737,-.236],.004,mf,6)}if(e.pipe([-.589,.996,-.304],[-.069,.996,-.304],.002,ff,5),e.box(.416,.777,-.249,.382,.128,.053,Z,null,.014),e.box(.416,.777,-.221,.368,.116,.015,X,null,.006),e.box(.416,.749,-.212,.349,.007,.008,4870228),e.box(.416,.804,-.209,.055,.02,.01,pf),e.pipe([.416,.804,-.205],[.416,.804,-.198],.009,mf,12),e.box(.416,.804,-.197,.002,.009,.002,Z),e.box(.42,.622,-.231,.429,.022,.125,X,[-.21,0,0],.007),e.box(.42,.634,-.172,.427,.026,.014,ff),r){if(n.model===3){e.box(.406,.788,-.207,.365,.111,.006,3420723),e.box(.406,.817,-.202,.365,.015,.005,mf);for(let t=0;t<13;t++)e.box(.426+t*.011,.772,-.202,.004,.039,.004,Z)}else t.box(.406,.788,-.207,.365,.111,.006,7881512);e.pipe([.204,.717,-.199],[.607,.717,-.199],.003,mf,5),e.pipe([.204,.847,-.199],[.607,.847,-.199],.003,mf,5)}gf(e,-.65,.837,-.249,.103,.068,r),gf(e,.656,.837,-.249,.103,.068,r);for(let t of[-.002,.119])gf(e,t,.898,-.251,.113,.064,r);e.pipe([.24,.886,-.261],[.24,.886,-.234],.034,Z,30),e.ring([.24,.886,-.233],hf,.033,.002,9147030,32);for(let t=0;t<12;t++){let n=t*f/12;e.box(.24+.027*Math.sin(n),.886+.027*Math.cos(n),-.232,.002,.004,.001,mf,[0,0,-n])}}function ep(e,t,n,r){let i=n*.719,a=r?6435871:3817803;e.box(i,.63,-.14,.065,.477,.963,X,null,.02),e.box(i,.854,-.121,.089,.049,.932,1383201,null,.015),e.box(i,.889,-.092,.069,.026,.821,3160129,null,.011),e.box(i,.881,-.115,.048,.009,.869,Z),e.box(i-n*.041,.704,-.134,.015,.181,.883,pf,null,.006),t.box(n*.667,.816,-.14,.009,.036,.871,a);for(let t of[.785,.847])e.pipe([n*.66,t,-.573],[n*.66,t,.297],.0031,0x9ba2ac,6);for(let t=0;t<21;t++)e.box(n*.676,.692,-.54+t*.041,.005,.114,.003,ff),e.box(n*.679,.53,-.54+t*.041,.004,.075,.003,ff);e.box(n*.656,.652,-.032,.066,.049,.324,ff,null,.015);for(let t of[-.15,.092])e.pipe([n*.666,.668,t],[n*.607,.73,t+.026],.018,3027769,9),e.pipe([n*.607,.728,t+.026],[n*.604,.728,t+.026],.007,9804710,6);e.box(n*.61,.734,-.006,.037,.032,.268,X,null,.014),e.box(n*.662,.742,-.285,.02,.069,.139,Z,null,.009),e.pipe([n*.651,.728,-.336],[n*.628,.754,-.245],.008,mf,9),e.pipe([n*.655,.722,-.333],[n*.646,.727,-.334],.016,7830916,10),e.pipe([n*.684,.663,-.347],[n*.65,.663,-.347],.028,4343628,16),e.pipe([n*.651,.663,-.347],[n*.638,.597,-.289],.009,r?mf:ff,8),e.pipe([n*.638,.597,-.289],[n*.603,.597,-.289],.016,3159356,14),e.pipe([n*.712,.876,.164],[n*.712,.927,.164],.006,mf,7),e.pipe([n*.712,.909,.164],[n*.712,.929,.164],.01,Z,9);let o=(e,t,r=0)=>[n*(.735-(e-.89)*.213+r),e,t];e.quad(o(.856,-.716),o(.856,-.541),o(1.33,-.181),o(1.33,-.319),pf),e.pipe(o(.896,-.545),o(1.307,-.201),.015,Z,8),e.pipe(o(.897,-.556),o(.897,.315),.014,Z,8),e.box(n*.711,.65,.776,.062,.515,.96,pf,null,.022),e.box(n*.682,.858,.753,.046,.089,.912,X,null,.008),t.box(n*.651,.818,.748,.014,.031,.899,a),e.pipe([n*.648,.787,.307],[n*.648,.787,1.192],.002,mf,6),e.box(n*.638,.698,.716,.054,.06,.352,ff,null,.014),e.box(n*.663,.715,.477,.026,.065,.139,Z,null,.012),e.pipe([n*.652,.704,.442],[n*.631,.725,.514],.007,mf,8),e.box(n*.648,1.281,.735,.06,.066,.936,X,null,.012),e.pipe([n*.554,.432,.307],[n*.554,1.276,.307],.032,pf,14),e.pipe([n*.553,1.009,.307],[n*.553,1.024,.307],.033,Z,14),e.pipe([n*.554,1.271,.313],[n*.212,1.095,.534],.036,X,12),e.pipe([n*.703,.879,-.688],[n*.605,1.321,-.279],.031,1514532,12,.023),e.pipe([n*.711,.884,-.659],[n*.612,1.329,-.252],.013,ff,9),e.pipe([n*.625,1.296,-.309],[n*.626,1.298,.374],.042,X,10),e.box(n*.684,1.076,.332,.056,.443,.124,pf,[0,0,.21*n],.015),e.box(n*.602,1.265,.066,.042,.099,.301,1712165,null,.011),e.pipe([n*.584,1.234,-.016],[n*.584,1.234,.138],.013,ff,10);for(let t of[-.016,.138])e.pipe([n*.584,1.234,t],[n*.625,1.271,t],.012,pf,9)}function tp(e,t){let n=t===1?8527658:2370357,r=1185825,i=t===1?0xffc530:0xc5361c,a=.345;e.box(a,.838,.214,.435,.511,.132,r,[.2,0,0],.045),e.box(a,.86,.153,.315,.419,.1,n,[.2,0,0],.032),e.box(a,1.143,.257,.239,.196,.144,r,[.2,0,0],.043),e.box(a,1.143,.192,.17,.143,.026,n,[.2,0,0],.011);for(let t=0;t<9;t++)e.box(a,.692+t*.032,.065+t*.0065,.239,.006,.009,X,[.2,0,0],.002);for(let o of[-1,1]){let s=a+o*.173;t&&e.box(a+o*.157,1.113,.185,.093,.166,.222,n,[.087,o*.209,0],.024),e.box(s,.844,.106,.09,.384,.158,r,[.2,.18*o,0],.037),e.box(s,.648,.042,.098,.107,.367,r,[0,0,0],.036),e.pipe([s,.694,-.119],[s,.697,.171],.003,ff,6),e.pipe([s,.696,-.002],[s,1.013,.066],.003,ff,6),e.box(a+o*.091,1.02,.125,.095,.042,.022,Z,[.21,0,0],.011);let c=(e,t,n)=>[a+o*e,t,n];e.quad(c(.064,1.026,.112),c(.11,1.026,.112),c(.135,.71,.042),c(.083,.71,.042),i),e.quad(c(.083,.71,.042),c(.135,.71,.042),c(.095,.641,-.052),c(.047,.641,-.052),i),e.box(a+o*.1,.878,.079,.05,.044,.009,Z,[.2,0,o*.083],.003),e.box(a+o*.1,.878,.072,.044,.022,.006,ff,[.2,0,o*.083]),e.box(a+o*.1,.878,.068,.032,.009,.003,mf,[.2,0,o*.083])}e.box(a,.644,-.05,.106,.034,.055,Z,null,.012),e.pipe([a,.635,-.046],[a,.666,-.053],.029,0xd84224,16)}function np(e,t,n,r,i){let a=-.077,o=-.171;t.box(a,1.258,-.18300000000000002,.213,.068,.023,Z,null,.01),t.pipe([a,1.282,-.188],[a,1.348,-.142],.008,Z,9),t.box(a,1.316,-.144,.059,.038,.04,X,null,.007),t.box(-.105,1.221,-.17600000000000002,.019,.008,.012,2173235);let s=new R(new at({uniforms:{behind:{value:n.rear},drops:{value:n.beads},dusk:n.ice.dusk},side:2,vertexShader:`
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
      }`}));s.quad([-.176,1.231,o],[.022000000000000006,1.231,o],[.022000000000000006,1.285,o],[-.176,1.285,o],0xffffff,[[.988,.03],[.012,.03],[.012,.97],[.988,.97]]);for(let e of[-1,1]){let t=j(r,e),n=(n,r)=>[t.x-e*.008+n*Math.cos(t.angle),t.y+.001+r,t.z+.041+r*.034-n*Math.sin(t.angle)],a=e<0?.988:.49,o=e<0?.51:.012;if(i===1){let e=Array.from({length:20},(e,t)=>[Math.cos(f*t/20),Math.sin(f*t/20)]);s.face(e.map(([e,t])=>n(e*.052,t*.052)),0xffffff,e.map(([e,t])=>[(a+o)*.5+(o-a)*.29*e,.5+.44*t]));continue}let c=i===2?.025:.032;s.quad(n(-.059,-c),n(.059,-c),n(.059,c),n(-.059,c),0xffffff,[[a,.06],[o,.06],[o,.94],[a,.94]])}s.finish(e)}function rp(e,t,n){let i=new P;e.add(i),i.position.set(.001,1.224,-.176),i.scale.setScalar(.76);let a=new R(t);a.pipe([0,0,0],[0,-.05,0],.001,3154978,5),a.ring([0,-.054,0],hf,.005,.001,9803675,12,4),a.box(0,-.084,0,.036,.054,.005,Z,null,.004),a.finish(i);let o=new R(z({map:L(128,192,e=>{e.fillStyle=`#182738`,e.fillRect(0,0,128,192),e.strokeStyle=`#ae5623`,e.lineWidth=7,e.strokeRect(0,0,128,192),e.fillStyle=`#ff6d2b`;for(let t=0;t<3;t++)e.fillRect(21+30*t,14,25,16);e.fillStyle=`#fff7d4`,e.textAlign=`center`,e.font=`italic bold 70px Arial`,e.fillText(String(n.number).padStart(2,`0`),64,109,108),e.font=`bold 19px Arial`,e.fillText(`УРАЛ`,64,145)}),color:9342347}));o.quad([-.017,-.109,.003],[.017,-.109,.003],[.017,-.059,.003],[-.017,-.059,.003]),o.finish(i);let s=0,c=0,l=0,u=0;return(e,t,n,a)=>{n&&(s=c=l=u=0);let o=Math.max(1,Math.ceil(t*120)),d=t/o;for(let t=0;t<o;t++)c+=d*(58*(r(-e.roll*9,-.59,.59)-s)-4.3*c),u+=d*(58*(r(-e.pitch*11,-.5,.5)-l)-4.5*u),s+=d*c,l+=d*u;i.rotation.set(a?l:0,s*.4,a?s:0)}}function ip(e,t,n){let r=new P;e.add(r);let i=hr(n),a=n.model===1||n.model===3,o=df(t,li[i.neon]),s=o.material(),c=new R(s),l=new R(o.material(+(n.model===1)));_f(c,l,n),tp(c,i.interior);for(let e of[-1,1])ep(c,l,e,a);np(r,c,t,a,i.mirrors),c.box(0,1.337,.277,1.306,.065,1.105,2106412),c.box(0,1.314,-.273,1.256,.057,.058,X,[-.1,0,0],.014),c.pipe([-.617,1.283,-.289],[.617,1.283,-.289],.009,Z,8);for(let e of[-1,1])c.box(e*.352,1.309,-.083,.419,.026,.155,X,[.16,0,0],.011),c.box(e*.352,1.293,-.117,.217,.006,.072,Z),c.box(e*.333,.55,.185,.415,.144,.48,Z,null,.039),c.box(e*.35,.593,.112,.293,.084,.413,pf,null,.031);c.box(0,.536,.118,.256,.155,.668,1382688,null,.02),c.box(0,.621,.016,.189,.038,.179,2436402,null,.012);let u=new R(s),d=gl(n.shiftSkin),f=n.shifter===1,p=f?ru:0;if(f)au(c,-.005,.64,-.016,d),ou(u,d);else{u.pipe([0,0,0],[0,.132,.032],.009,d?.metal??mf,10),d&&c.pipe([-.005,.64,-.016],[-.005,.647,-.016],.072,d.metal,16,.07);for(let e=0;e<5;e++){let t=e*.012;u.pipe([0,t,t*.21],[0,t+.016,(t+.016)*.21],.067-.009*e,d?.fabric??X,15,.053-.01*e)}}let m=n.knob||0,h=_l[m],g=[.032,.035,.025,.021][m],_=e=>[0,e-p,.043+(e-p-.165)*.3],v=(e,t,n,r,i=n)=>u.pipe(_(e),_(t),n,r,20,i);if(v(.113,.146,m===1?.019:g*.84,h,g),v(.146,.164,g,m?h:4344142,.022),v(.164,.165,.019,1251100),m&&v(.109,.116,.023,m===3?0xe9bc59:mf),m===3||m===2){for(let e=0;e<6;e++){let t=.119+e*.005;v(t,t+.002,g*(.9+e*.025),m===3?Z:7371653)}m===3&&v(.145,.15,.023,0xe9bc59)}let y=u.finish(r);y.position.set(-.005,f?.661:.644,-.016);let b=L(128,128,e=>{e.fillStyle=[`#20242b`,`#522c15`,`#122339`,`#47101d`][m],e.fillRect(0,0,128,128),e.fillStyle=e.strokeStyle=`#fff5d3`,e.lineWidth=5,e.textAlign=`center`,e.font=`bold 28px Arial`;for(let t=0;t<3;t++){let n=30+34*t;e.fillText(1+2*t,n,40),e.fillText(t===2?`R`:2+2*t,n,109),e.fillRect(n-2,46,5,38)}e.fillRect(30,62,68,5)}),x=new he(new on(.0161,32),new et({map:b,color:9671050}));x.rotation.x=-Math.PI/2+(f?Math.atan(.3):0),x.position.set(0,.1657-p,.043-p*.3),y.add(x);let S=new R(s),C=gl(n.leverSkin),w=n.hydro===1;if(w)su(c,eu,C),cu(S,C);else{if(S.pipe([0,0,0],[0,.13,-.081],.011,C?.metal??mf,10),S.pipe([0,.088,-.055],[0,.205,-.128],.017,C?.fabric??X,14),S.pipe([0,.189,-.119],[0,.201,-.127],.018,C?.metal??0xc03922,14),C)for(let e of[.092,.105,.179])S.pipe([0,e,-.624*e],[0,e+.003,-.624*(e+.003)],.0176,C.seam,14,.0176,!0);S.pipe([0,.205,-.128],[0,.214,-.134],.009,mf,14)}let T=S.finish(r);w?T.position.fromArray(eu):T.position.set(-.11,.562,.132),c.finish(r),l.finish(r);let E=md(r,o.material,n,t),D=uf(r,s,n,y,T),O=rp(r,s,n);r.traverse(e=>{e.isGroup&&(e.renderOrder=-2),e.isMesh&&!e.material.isMeshBasicMaterial&&!e.material.transparent&&e.layers.enable(3)});let k=!1,A=0,j=0;return{group:r,update(e,t,n,i){r.visible=t;let a=!k||n?.first;if(k=t,!t)return;o.update(e,n),E(e,n,i,a),O(e,i,a,n.opts.motion!==!1);let s=e.gear,c=s<0?-.22:s<3?.15:s<5?0:-.15,l=s%2==0||s<0?.22:-.22;A=a?c:N(A,c,15,i),j=a?l:N(j,l,14,i);let u=f?nu:1;y.rotation.set(j*u,0,A*u),T.rotation.x=e.hand*(w?tu:.53),D(e,n,i,a)}}}function ap(e,t){let n=[];function r(e,r,i,a,o,s,c,l,d,f){let p=u(t,e);if(!p)return;let m=.12+.88*p/7;n.push({beam:e<=2||e>=7,side:e===0||e===9?0:Math.sign(r),x:r,y:i,z:a,ix:1/o,iy:1/s,iz:1/c,dx:l*m,dy:d*m,dz:f*m,depth:m,lean:r<0?-.28:.23})}r(0,0,.48,e.front,.94,.57,.68,0,.018,.082),r(9,.02,.465,e.rear,.94,.563,.695,0,.014,-.081);for(let t of[-1,1]){let n=Number(t>0);r(1+n,t*.708,.562,e.front,.548,.464,.765,-t*.053,-.011,.091),r(3+n,t*e.half,.552,-.177,.27,.369,.527,-t*.086,.011,.008*t),r(5+n,t*e.half,.576,.73,.27,.352,.461,-t*.079,.009,-.011*t),r(7+n,t*.729,.564,e.rear,.59,.465,.912,-t*.051,-.013,-.089)}return n}function op(e,t){let{position:n,normal:r,wear:i}=e,a=n.array,o=r.array;if(!e.home){if(!t.length)return;e.home=a.slice(),e.normals=o.slice()}let s=e.home;a.set(s),o.set(e.normals),i&&i.array.fill(0);for(let e of t){let{x:t,y:n,z:r,ix:c,iy:l,iz:u,dx:d,dy:f,dz:p,depth:m,lean:h}=e;for(let g=0;g<s.length;g+=3){let _=(s[g+2]-r)*u;if((_>=1||_<=-1)&&(!e.beam||Math.abs(s[g+2]-r)>.74))continue;let v=(s[g]-t)*c,y=(s[g+1]-n)*l,b=1-v*v-y*y-_*_;if(e.beam){let t=Math.sign(p),n=(s[g+2]-r)*t;if(n>.74||s[g+1]>1.01)continue;let c=Math.max(0,Math.min(1,(n-.135)*1.7)),l=Math.max(0,Math.min(1,(s[g+1]-.79)*4.7)),u=1-l*l*(3-2*l),h=1-c*c*(3-2*c),_=e.side?.5+e.side*s[g]*.59:.9+.055*s[g],v=1-(s[g+1]-.45)*.39,y=_*v*h*u,x=c*(1-c),S=1/(1+(c-.35)*(c-.35)*94),C=m*x*(.041+.098*S);a[g]+=d*y,a[g+1]+=f*y+_*C*u,a[g+2]+=p*y;let w=(e.side?.59*e.side:.055)*v*h*u,T=_*h*(-.39*u-v*l*(1-l)*28.2),E=-_*v*t*10.2*u*x,D=m*1.7*t*_*u*((1-2*c)*(.041+.098*S)-18.424*(c-.35)*S*S*x),O=(o[g]*d+o[g+1]*f+o[g+2]*p)/Math.max(.4,1+w*d+T*f+E*p),k=o[g]-O*w,A=o[g+1]-O*T,j=o[g+2]-O*E-D*o[g+1],M=1/Math.sqrt(k*k+A*A+j*j);o[g]=k*M,o[g+1]=A*M,o[g+2]=j*M,i&&b>0&&(i.array[g/3]=Math.max(i.array[g/3],Math.round(255*b*m)));continue}if(b<=0)continue;let x=(y+h*(v+_)+.09)*5.4,S=1/(1+x*x),C=.74+.26*S,w=b*b*C;a[g]+=d*w,a[g+1]+=f*w,a[g+2]+=p*w;let T=-.52*5.4*b*b*x*S*S,E=-4*b*C,D=(E*v+h*T)*c,O=(E*y+T)*l,k=(E*_+h*T)*u,A=(o[g]*d+o[g+1]*f+o[g+2]*p)/Math.max(.245,1+D*d+O*f+k*p),j=o[g]-D*A,M=o[g+1]-O*A,ee=o[g+2]-k*A,te=1/Math.sqrt(j*j+M*M+ee*ee);o[g]=j*te,o[g+1]=M*te,o[g+2]=ee*te,i&&(i.array[g/3]=Math.max(i.array[g/3],Math.round(255*b*m)))}}n.needsUpdate=r.needsUpdate=!0,i&&(i.needsUpdate=!0),t.length||(e.home=e.normals=null)}var sp=class{constructor(e,t){this.size=e,this.paint=t,this.parts=[],this.bits=0}attach(e){let t=e.geometry,{position:n,normal:r}=t.attributes;if(!n||!r)return;let i={position:n,normal:r};e.material===this.paint&&(i.wear=new tn(new Uint8Array(n.count),1,!0),t.setAttribute(`wear`,i.wear)),this.parts.push(i),this.bits&&op(i,ap(this.size,this.bits))}set(e){if(e=c(e),this.bits===e)return;this.bits=e;let t=ap(this.size,e);for(let e of this.parts)op(e,t)}};function cp(e,t){let n={value:.12},i={value:0};t.poles??(t.poles={value:[new F(0,120,0),new F(0,120,0)]});for(let r of[`paint`,`glass`,`metal`]){let a=e[r].mat,o=a.onBeforeCompile,s=a.customProgramCacheKey(),c=r===`paint`&&!!e.printOnSteel,l=r===`paint`&&!e.workshop;a.customProgramCacheKey=()=>s+`-winter-`+r+(c?`-print`:``)+(l?`-pressed`:``),a.onBeforeCompile=function(a,s){o.call(this,a,s),l&&(a.vertexShader=`attribute float wear; varying float panelWear;
`+a.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
panelWear=wear;`),a.fragmentShader=`varying float panelWear;
`+a.fragmentShader),c&&(a.uniforms.livery=e.printOnSteel,a.vertexShader=`varying vec2 wrapUV;
`+a.vertexShader.replace(`#include <uv_vertex>`,`#include <uv_vertex>
wrapUV=uv;`),a.fragmentShader=`varying vec2 wrapUV; uniform sampler2D livery;
`+a.fragmentShader.replace(`#include <color_fragment>`,`
          #include <color_fragment>
          if(wrapUV.x>1.99){
            vec4 printColor=texture2D(livery,wrapUV-vec2(2.,0.));
            diffuseColor.rgb=mix(diffuseColor.rgb,printColor.rgb*vColor.rgb,printColor.a);
          }`)),Object.assign(a.uniforms,{salt:n,inGarage:i,iceGrain:{value:t.disp},poles:t.poles,winterSun:t.ice.sun,winterTint:t.ice.sunTint}),a.vertexShader=`varying vec3 localPanel;
`+a.vertexShader.replace(`#include <project_vertex>`,`
       #include <project_vertex>
       localPanel=position;
     `),a.fragmentShader=`
       uniform float salt,inGarage;
       uniform vec3 poles[2];
       uniform vec3 winterSun,winterTint;
       uniform sampler2D iceGrain;
       varying vec3 localPanel;
     `+a.fragmentShader.replace(`#include <opaque_fragment>`,`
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
          float rear=step(1.022,p.z)*(1.-smoothstep(.64,.715,abs(p.x)));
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
          snow=thaw*(.129+.28*salt)+.026*smoothstep(.55,.77,grit);
          snow+=rear*(.017+salt*.084)*(.67+dust)*(1.-heat);
          outgoingLight=mix(outgoingLight,vec3(.24,.115,.067),line*.43);
          outgoingLight+=vec3(.02,.036,.058)*smoothstep(.28,.88,dust)*(1.-heat)*rear;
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
       // The frozen lake is the second source of indirect light. The
       // narrow strip between it and the spruce line moves with the eye.
       float fill=1.-.78*smoothstep(.71,1.,dusk);
       float heading=reflected.x*.806+reflected.z*.592;
       float bankSky=reflected.y+.056*heading*reflected.x;
       float lightGap=.36+.64*heading*heading;
       ${r===`metal`?`
          // The horizontal band of dark spruce and bright ice moves through
          // every folded edge. Thin silver strips stay dark on the underside.
          float brightLip=smoothstep(.012,.05,abs(reflected.y-.045));
          float sunEdge=pow(max(.0,dot(reflected,winterSun)),225.);
          float whiteIce=exp(-abs(reflected.y+.094)*12.);
          vec3 silver=outgoingLight*(.63+.33*max(0.,wn.y))*(1.-.75*skyline);
          silver+=daylight*(vec3(.209,.248,.302)*(whiteIce+.44*brightLip*rimLight)
             +winterTint*(.28*silhouette+sunEdge));
          outgoingLight=silver*(.32+.68*vColor.rgb);
          snow*=.36;
        `:r===`glass`?`
          float rim=1.-smoothstep(.002,.102,min(y,1.-y));
          outgoingLight*=.43+.29*rimLight;
          // A sloped gradient under the upper seal, with the reflected
          // pale horizon streak broken up at the pillars.
          float pane=bankSky+.148*(y-.44)+.025*p.z;
          float veil=smoothstep(.026,.115,pane)*(1.-smoothstep(.23,.56,pane));
          float streak=1.-smoothstep(.006,.042,abs(pane-.114));
          outgoingLight+=fill*lightGap*vec3(.142,.201,.269)*(.61*veil+.24*streak)*(.53+rimLight);
          outgoingLight+=daylight*vec3(.106,.154,.22)*(.54*rimLight+.19*max(0.,reflected.y));
          outgoingLight*=1.-.31*rim;
          outgoingLight+=daylight*winterTint*silhouette*.17;
          // The lock-side reflection brightens towards the edge. Preserve
          // visibility through both panes into the seats at normal angles.
          float sliver=1.-smoothstep(.0,.065,abs(reflected.y-.21));
          outgoingLight+=daylight*sliver*vec3(.024,.035,.049);
          diffuseColor.a=clamp(diffuseColor.a+.24*rimLight+.13*rim-.14*inGarage,0.,1.);
        `:`
          // Curved lacquer over a deeper base coat. Reflected sky reads as
          // one long, interrupted highlight along the swage above each door.
          float upward=smoothstep(-.075,.115,reflected.y);
          float flank=smoothstep(.59,.777,abs(p.x));
          float archShade=flank*(1.-smoothstep(.015,.086,abs(length(vec2(arch,p.y-.296))-.334)));
          float shoulder=smoothstep(.62,.77,p.y)*(1.-smoothstep(.81,.882,p.y));
          float bodyAO=.3*archShade+.23*(1.-smoothstep(.21,.44,p.y))+.32*flank*shoulder*max(0.,-wn.y);
          vec3 pearl=vec3(.11,.146,.204)*(.26+rimLight)*(.49+.51*upward);
          // Indirect bounce from the ice keeps coloured lacquer saturated in
          // blue hour shadows, with the sky highlights confined to the clearcoat.
          vec3 pigment=diffuseColor.rgb;
          float chroma=max(max(pigment.r,pigment.g),pigment.b)-min(min(pigment.r,pigment.g),pigment.b);
          vec3 bounce=pigment*(.17+.22*dusk)*(.79+.21*flank)*fill;
          vec3 untinted=outgoingLight;
          // Preserve the saturation of the pigmented layer beneath white
          // specular reflections. Dark pigments keep a small sky return.
          vec3 coat=min(untinted,pigment*(.74+.32*upward)+.026+.148*rimLight);
          outgoingLight=mix(untinted,coat,.874)*vec3(1.,.968,.966)+bounce;
          outgoingLight*=(1.-bodyAO)*(.847+.153*upward);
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
          vec3 excess=max(outgoingLight-pigment-.014-.061*rimLight,vec3(0.));
          outgoingLight-=excess*excess/(excess+.027+.095*rimLight);
          outgoingLight*=1.-.245*chroma*(1.-clamp(pigment*2.5,.0,1.));
          // Long breaks in the tree line leave strips of bright ice and
          // skylight in the clear coat. Use the reflected direction, so
          // they slide around a wheel arch and bend over the rolled seams.
          float strip=bankSky+.045*p.x+.018*p.z;
          float arc=.67*(p.y-.628)+.032*p.z*p.z;
          float iceBand=1.-smoothstep(.0,.18,abs(strip+arc+.137));
          float skyBand=smoothstep(.072,.152,strip)*(1.-smoothstep(.184,.47,strip));
          float gleam=fill*(.57+.43*lightGap)*(.23+.92*rimLight+.13*inGarage);
          float wet=(1.-.89*snow)*(.37+.63*smoothstep(.2,.59,p.y));
          float crown=smoothstep(.48,.93,wn.y);
          float topGlare=1.-smoothstep(.007,.104,abs(strip-.218+.144*p.x));
          // The rolled lip above the swage catches a fine strip of sky.
          // The broader lobe follows the crown of each stamped panel.
          float edgeY=p.y-.72+.008*p.z*p.z-.025*heading;
          float ridge=(1.-smoothstep(.002,.022+fwidth(p.y),abs(edgeY)))*flank;
          float cove=flank*(1.-smoothstep(.0,.069,abs(edgeY+.035)));
          float contour=1.-smoothstep(.005,.04,abs(strip-.141));
          outgoingLight*=1.-(.121+.17*rimLight)*skyline-.18*cove;
          vec3 clear=vec3(.101,.144,.203)*iceBand+vec3(.173,.207,.27)*skyBand;
          clear+=vec3(.246,.288,.352)*crown*topGlare;
          float canopy=smoothstep(1.29,1.36,p.y);
          float roofLight=1.-smoothstep(.001,.088,abs(bankSky-.141+.162*p.x+.062*p.z));
          clear+=vec3(.405,.467,.554)*canopy*roofLight*crown;
          clear+=vec3(.212,.234,.253)*(.68*contour+.43*ridge*(1.+heading*.46));
          outgoingLight+=wet*gleam*clear;
          outgoingLight+=winterTint*fill*wet*(silhouette*silhouette*.49+.081*ridge*lightGap);`:``}
       ${l?`
          // Only compressed paint gets bare-metal flecks. Keep the marks
          // anchored in the panel and fade subpixel scratches with distance.
          if(panelWear>.036){
            float k=smoothstep(.036,.83,panelWear);
            float line=(p.y+.093*p.z-.051*p.x+.008*grit)*57.;
            float chip=smoothstep(.54,.77,.49*grit+.51*dust);
            float rub=(1.-smoothstep(.015,.135,abs(fract(line)-.5)))*smoothstep(.41,.66,grit);
            vec3 primer=mix(vec3(.052,.039,.035),vec3(.37,.41,.45),chip)*(.22+.78*daylight);
            outgoingLight*=1.-.26*k;
            outgoingLight=mix(outgoingLight,primer,min(.9,k*(.42*chip+.68*rub)));
          }`:``}
       #include <opaque_fragment>
     `)}}return(e,t,a)=>{if(i.value=+!!a,a){n.value=.08;return}let o=.111+r(e.off*.76+e.spin*.43+Math.abs(e.beta)*.46)*r(e.speed/9)*.572;n.value=N(n.value,o,o>n.value?1.12:.067,t)}}function lp(e){e.customProgramCacheKey=()=>`baltym-lenses`,e.onBeforeCompile=e=>{e.vertexShader=`varying vec2 lensUV;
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
   `)}}function up(e,t,n,r=!1){e.customProgramCacheKey=()=>(t?`baltym-twins`:`baltym-rect`)+(r?`-socket`:``),e.onBeforeCompile=e=>{e.uniforms.dusk=n.dusk,r&&(e.uniforms.lightsOn=n.lightsOn),e.vertexShader=`varying vec2 lightUV;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
lightUV=uv;`),e.fragmentShader=(r?`uniform int lightsOn;
`:``)+`varying vec2 lightUV;uniform float dusk;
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
     // The square lamps have silvered outer wings beyond the central
     // reflector. Their horizontal flutes stay legible next to the bulb.
     float wing=(1.-roundLens)*smoothstep(.125,.42,abs(p.x));
     plate+=wing*(.26+.29*dusk+.13*rib.y+.1*rib.x);
     plate+=.37*(1.-smoothstep(.009,.043,abs(p.y+.194)))*smoothstep(.02,.4,abs(q.x));
     float beam=.21+.32*dusk+1.86*bulb;
     float seam=1.-smoothstep(.437,.518,rim);
     vec3 neutral=vec3(.72,.805,.87);
     vec3 lamp=mix(neutral,diffuseColor.rgb,.12+.23*dusk)*plate;
     lamp+=diffuseColor.rgb*beam*(.23+.67*reflector)+vec3(.58,.67,.71)*lip*.74;
     lamp=lamp*(.29+.71*seam)+vec3(1.35,1.26,1.13)*bulb;
     vec3 blinker=diffuseColor.rgb*(.71+.27*rib.x+.12*rib.y+.43*bulb)*(.26+.74*seam);
     ${r?`if(lightsOn==0){
       lamp=neutral*(.063+.46*plate)*(.3+.7*seam)+vec3(.105,.127,.14)*lip;
       blinker*=.55;
     }`:``}
     float glint=1.-smoothstep(.01,.036+fwidth(p.y),abs(p.y-.315+.11*p.x));
     outgoingLight=mix(lamp,blinker,marker)+vec3(.145,.19,.24)*(glint+.53*smoothstep(.28,.48,p.y))*seam;
     if(lightUV.x>1.5) outgoingLight=diffuseColor.rgb*(1.12+.32*dusk);
     #include <opaque_fragment>
  `)}}function dp(e){e.traverse(e=>{e.layers.isEnabled(0)&&e.layers.enable(1)})}var fp=new fe,pp=new ct,mp=new F;function hp(e,t,n){let r=new Map;for(let i=0;i<t.length;i+=3){let a=t[i],o=Math.floor(e.getX(a)/n),s=Math.floor(e.getZ(a)/n),c=o*65536+s,l=r.get(c);l||(l={box:new _n,faces:[],mask:0},r.set(c,l));for(let n=i;n<i+3;n++)l.faces.push(t[n]),l.box.expandByPoint(mp.fromBufferAttribute(e,t[n]))}let i=Array.from(r.values());for(let e of i)e.box.min.y=Math.min(-.12,e.box.min.y),e.box.max.y+=.13,e.faces=new t.constructor(e.faces);return i}function gp(e,t=25,n=null){if(!e||e.geometry.index.count<2400)return;let r=e.geometry,i=r.index.array,a=hp(r.attributes.position,i,t),o=n?.length?new i.constructor(n):null,s=o?hp(r.attributes.position,o,t):a,c=o?.length??i.length,l=e.layers.isEnabled(2),u=[0,i.length,i.length+c,i.length+2*c],d=[-1,-1,-1,-1],f=new i.constructor(u[3]+(l?i.length:0)),p=new tn(f,1).setUsage(fr);r.setIndex(p),e.onBeforeRender=(t,n,i)=>{let o=i.layers.isEnabled(2)&&l?3:i.userData.opticalView||0,c=o===1||o===2?s:a,m=1<<o;fp.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse).multiply(e.matrixWorld),pp.setFromProjectionMatrix(fp);let h=d[o]<0;for(let e of c)pp.intersectsBox(e.box)!==!!(e.mask&m)&&(e.mask^=m,h=!0);let g=u[o];if(h){let e=g;for(let t of c)t.mask&m&&(f.set(t.faces,e),e+=t.faces.length);d[o]=e-g,e>g&&(p.addUpdateRange(g,e-g),p.needsUpdate=!0)}r.setDrawRange(g,d[o])}}function _p(e,t,n,i,a,o=hr(i)){let{frontLamps:s,rearLamps:c}=o,l=Math.sin(n.yaw),u=-Math.cos(n.yaw);e.carLight.value[t].set(n.x-a*l,n.z-a*u,l,u),e.beam.value[t].set(+(i.lights===1),s?0:i.lights===2?1.38:1,r(Math.max(n.brake,n.hand)),c?-1:+(n.gear<0)),e.lightsOn.value=t+1}function em(e){let t=e.lightsOn.value;for(let n=0;n<t;n++){let r=e.carLight.value[n],i=e.blocker.value[n];i.set(0,40,0,0);for(let a=0;a<t;a++){if(n===a)continue;let t=e.carLight.value[a],o=t.x-r.x,s=t.y-r.y,c=o*r.z+s*r.w-1.73-.28*(r.z*t.z+r.w*t.w),l=s*r.z-o*r.w;if(c<=.34||c>=i.y||c>20)continue;let u=Math.abs(r.z*t.z+r.w*t.w),d=Math.abs(r.z*t.w-r.w*t.z),f=.83*u+2.06*d;Math.abs(l)>f+1.36+.27*c||i.set(l,c,f,.83*d+2.06*u)}}}var tm=`
uniform vec4 carLight[4], beam[4],blocker[4];
uniform int lightsOn;
uniform float dusk;
vec3 lightSpill(vec3 p, vec3 n, float ground) {
  vec3 power=vec3(0.);
  // At the 34 m range limit the upper edge is below 2 m. No cone
  // reaches the treetops, high flakes or the top of a banner.
  if(p.y>=2.)return power;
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
      if(z>=reach || p.y>=1.06+.028*z)continue;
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
    } else if(s< -1.78 && s> -9. && x<4. && bulb.w>=0.){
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
}`;function nm(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();return e.customProgramCacheKey=()=>r+`-lamps`,e.onBeforeCompile=function(e,r){n.call(this,e,r);for(let n of[`carLight`,`beam`,`blocker`,`lightsOn`,`dusk`])e.uniforms[n]=t[n];e.vertexShader=`varying vec3 lampPoint;
`+e.vertexShader.replace(`#include <project_vertex>`,`
        #include <project_vertex>
        vec4 samplePoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          samplePoint=instanceMatrix*samplePoint;
        #endif
        lampPoint=(modelMatrix*samplePoint).xyz;`),e.fragmentShader=`varying vec3 lampPoint;
`+tm+`
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
      vec3 wlNormal=inverseTransformDirection(normal,viewMatrix);
      outgoingLight+=(diffuseColor.rgb*.78+.035)*lightSpill(lampPoint,wlNormal,0.);
      #include <opaque_fragment>`)},e}function rm(e,t,n){let r=hr(t),i=new pn,{lamp:a,tailLamp:o}=ne(t.model),s=[],c=[],l=[];for(let e=0;e<3;e++){if(e===2?r.rearLamps:r.frontLamps)continue;let[t,n,i]=e===2?o:a;for(let r of[-1,1]){let a=s.length/3;for(let[a,o]of[[-1,0],[1,0],[1,1],[-1,1]])s.push(t*r,n,i+(e===2?.039:-.053)),c.push(a,o,e);l.push(a,a+1,a+2,a,a+2,a+3)}}i.setAttribute(`position`,new st(s,3)),i.setAttribute(`corner`,new st(c,3)),i.setIndex(l);let u=new at({uniforms:{dusk:n.dusk,color:{value:new I([0xffe9c7,0xb8e6ff,0xffd38f][t.lights])},power:{value:t.lights===2?1.24:1},brake:{value:0},cones:{value:1}},transparent:!0,depthWrite:!1,blending:2,side:2,forceSinglePass:!0,vertexShader:`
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
      }`}),d=new he(i,u);return d.frustumCulled=!1,d.renderOrder=5,e.add(d),d}function im(e,t,n,r,i){let a=nm(e.mat.clone(),i);a.color.set(0xffffff);let o=e.mat.color,s=new R(a);for(let[i,a]of[t,e,n,r].entries()){let t=s.p.length/3;s.p.push(...a.p),s.n.push(...a.n);for(let e of a.idx)s.idx.push(t+e);for(let t=0;t<a.col.length;t+=3){let n=a.col;a===e?s.col.push(n[t]*o.r,n[t+1]*o.g,n[t+2]*o.b):s.col.push(n[t],n[t+1],n[t+2]),s.uv.push(0,i)}}let c=a.onBeforeCompile,l=a.customProgramCacheKey();return a.customProgramCacheKey=()=>l+`-crowd`,a.onBeforeCompile=function(e,t){c.call(this,e,t),e.uniforms.stopTint={value:r.mat.color};let n=`varying float carPart;
`;e.vertexShader=n+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
carPart=uv.y;`),e.fragmentShader=n+`uniform vec3 stopTint;
`+e.fragmentShader.replace(`#include <specularmap_fragment>`,`#include <specularmap_fragment>
if(carPart<.5)specularStrength*=.13;`).replace(`#include <opaque_fragment>`,`
        if(carPart>1.5) outgoingLight=diffuseColor.rgb*(carPart>2.5?stopTint:vec3(1.));
        #include <opaque_fragment>
      `)},s}function am(e,t,n=null,r=!1){let{size:i,classic:a,wagon:o,cfg:s}=t,c=t.custom||{},l=t.low||r,u=new R(t.paint.mat),f=new R(t.trim.mat),p=new R(t.decals.mat),h=new R(t.emissive.mat),g=new R(t.brakes.mat),_=i.front,v=i.rear,y=d.z,b=y+d.run,x=i.roof,S=i.rearFoot,C=[[_,.772],[y,.886],[1.41,.886],[v-(o?.129:.013),o?.828:.798]],w=.246,T=(e,t)=>[[-.396,w],[-.316,t-.125],[-.208,t-.031],[0,t],[.213,t-.034],[.317,t-.125],[.396,w]].map(([t,n])=>[t+e,n]),E=[[_+.084,w],...T(m[0],.644),...T(m[1],.613),[v-.049,w]],D=(e,t)=>[[t,e[1],e[0]],[-t,e[1],e[0]]];V(u,[[b-.032,1.319],[b+.085,1.38],[.44,1.398],[x-.092,1.377],[x+.02,1.324]].map(e=>D(e,.666)));for(let e of[-1,1]){let t=C.map(([t,n])=>[e*.76,n,t]),n=C.map(([t])=>[e*.808,.736-.035*Math.max(0,-t-.68)-.061*Math.max(0,t-1.49),t]),r=E.map(([t,n])=>[e*.793,n,t]),a=E.map(([t])=>[e*.808,.743-.035*Math.max(0,-t-.68)-.061*Math.max(0,t-1.49),t]),c=e=>V(u,e),d=[[t,n],[r,a]];for(let t of d)c(t),l&&s.vinyl!==2&&V(p,t,{uv:([,t,n])=>to(e,n,t)});u.quad(n[0],a[0],r[0],[e*.79,w,_+.055],H),u.quad(n[n.length-1],a[a.length-1],r[r.length-1],[e*.777,.357,v],H);let h=(t,n)=>[e*(.76-.23*(n-.89)),n,t];if(u.quad(h(y,.866),h(S,.866),h(x,1.332),h(b-.035,1.332),H),l){let t=(t,n,r,i)=>{let a=(t,n)=>[e*(.773-.23*(n-.89)),n,t];f.quad(a(t,.9),a(n,.9),a(r,1.279),a(i,1.279),1911352)};t(-.543,.292,.29,-.219),t(.382,1.222,o?1.056:.97,.382),o&&t(1.285,S-.133,x-.148,1.134)}if(f.box(e*.849,.969,-.492,.146,.085,.063,W),s.kit===1||s.kit===2){let t=s.kit===2?.145:.184,n=i.half+(s.shell===3?.045:s.shell?.026:.012);u.box(e*(n-.045),(.27+t)/2,.08,.09,.27-t,1.606,H)}for(let t=0;t<2;t++){let n=e*ui(s,t),r=m[t];if(s.shell){let n=T(r,t?.613:.644),i=(t,i,a)=>n.map(([n,o])=>[e*t(o),o+(o>w?a:0),r+(n-r)*i]),a=s.shell===1;V(a?f:u,[i(()=>.798,1.12,.06),i(e=>hi(s,e),1.04,.029),i(e=>hi(s,e)-.005,1,0)],{tint:()=>a?.021:1})}s.kit===3&&f.box(n,.172,r+.38,.209,.218,.015,0xd82719),f.pipe([n-e*.099,.296,r],[n+e*.103,.296,r],.296,W,12),l&&(f.pipe([n+e*.102,.296,r],[n+e*.108,.296,r],.168,[0xbdbfc0,4540236,9921331,G,0x999ba0,0xed507f,0xa2e9ff,0xd9e1eb,0xdeb66e][s.wheels],10),f.pipe([n+e*.108,.296,r],[n+e*.111,.296,r],.073,5527389,6))}}f.box(0,.32,.071,1.184,.208,3.278,U),V(u,C.slice(0,2).map(e=>D(e,.76))),o||V(u,C.slice(-2).map(e=>D(e,.76)));let O=(e,t,n,r,i,a)=>f.quad([-n,t,e],[n,t,e],[a,i,r],[-a,i,r],2109249);O(y,.879,.759,b-.031,1.332,.666),l&&s.strip&&p.quad([.659,1.251,-.413],[-.659,1.251,-.413],[-.638,1.316,-.358],[.638,1.316,-.358],H,eo(579,772,1455,115)),O(S,.843,.748,x+.018,1.334,.666);for(let e of[!0,!1]){let n=e?_:v,r=e?-1:1,d=e?C[0]:C[C.length-1];V(u,[[n-r*.055,.26],[n,.419],d].map(e=>D(e,.776)));let m=e?c.noFront:c.noRear;if(s.kit&&!m){let{foot:n,row:r,snow:i,race:a,at:o}=lc(t,e);V(i?f:u,[[n,-.01],[.393,0],[.437,-.065]].map(([e,t])=>r(e,t).filter((e,t)=>[1,3,6,9,12,15,17].includes(t))),{tint:()=>i?.026:1});let s=(e,t,n,r)=>f.quad(o(-e,t,.018),o(e,t,.018),o(e,t+n,.018),o(-e,t+n,.018),r);i?s(.7,.33,.072,9673379):a||s(.71,.352,.027,W),e&&!i&&s(a?.412:.37,n+.036,.09,U),!e&&a&&s(.711,n,.143,W)}else m||f.box(0,.378,e?i.nose+.045:i.tail-.045,1.641,.112,.094,a?G:7107710);if(e&&c.lip&&!m&&f.box(0,s.kit===2?.148:.194,i.nose-.011,1.586,.039,.127,W),!l)continue;if(s.tow){let t=(t,n,a)=>[ti(s,e)+t,n,(e?i.nose:i.tail)+r*a];f.quad(t(-.026,.368,.023),t(.026,.368,.023),t(.034,.21,.052),t(-.034,.21,.052),ci[s.tow])}let y=(e,t,n,r,i,a,o,s)=>e.quad([t-i,n-a,r],[t+i,n-a,r],[t+i,n+a,r],[t-i,n+a,r],o,s);if(e){if(f.box(0,.623,n-.021,1.462,.213,.032,U),y(p,0,.369,m?i.front-.018:i.nose-(s.kit?.029:.023),-.264,.058,H,eo(0,768,560,122)),c.frontLamps)continue;for(let e of[-1,1])y(h,e*i.lamp[0],.63,n-.049,a?.078:.148,.078,s.lights===1?0xd2eeff:0xffde98),a&&!i.early&&y(h,e*.45,.63,n-.049,.075,.075,0xe8ce98),m||(s.kit===3&&y(h,.099*e,.546,i.nose-.061,.076,.077,0xffcb67),s.lights===2&&y(h,(s.kit===3?.297:.269)*e,.546,i.nose-.061,.076,.077,0xffcb67))}else{if(!c.rearLamps)for(let e of[-1,1])y(g,e*(o?.65:i.early?.555:.515),.625,n+.034,o?.089:i.early?.121:.185,o?.123:i.early?.054:.085,H);y(p,0,.611,n+.026,.265,.059,H,eo(0,768,560,122))}}let k=c.spoiler?c.spoiler===2?4:0:s.wing,A=k===4;if(A||k===2){let e=o?x+.22:v-.107,t=o?1.418:(a?.849:.845)+(A?.232:.184),n=(o?1.384:1.496)+(A?.046:0);f.box(0,t,e,n,.026,.205,W,[-.15,0,0]),A&&u.box(0,t+.09,e+.041,n,.026,.156,H,[-.15,0,0]);for(let r of[-1,1]){let i=r*(o?.605:.46);f.quad([i,o?1.215:.791,e-.18],[i,o?1.215:.791,e-.052],[i,t,e+.05],[i,t,e-.048],U),A&&f.box(r*n/2,t+.045,e+.016,.012,.15,.22,U)}}else if(k!==1){let e=k===3;o?f.box(0,e?1.368:1.35,x+(e?.148:.11),1.282,.036,.315,W):u.box(0,e?.865:.827,v-(e?.11:.077),1.31,e?.115:.068,.187,H)}let j;if(l)j=n?[im(u,f,h,g,n).finish(e),p.finish(e)]:[u,f,p,h,g].map(t=>t.finish(e)).filter(Boolean);else{let t=u.p.length/3;u.p.push(...f.p),u.n.push(...f.n),u.col.push(...f.col),u.uv.push(...f.uv);for(let e of f.idx)u.idx.push(e+t);j=[u.finish(e)]}for(let[e,t]of j.entries())(n?e===0:!r||e<2)?t.layers.set(2):t.layers.disableAll(),r&&t.layers.enable(1);return e=>{for(let t of j)e?t.layers.enable(0):t.layers.disable(0)}}function om(e){let t=L(1536,256,(t,n,r)=>{let i=e=>`rgb(`+e+`,`+e+`,`+e+`)`;t.fillStyle=i(108),t.fillRect(0,0,n,r),t.save(),t.beginPath(),t.rect(0,0,n,128),t.clip();for(let e=-1;e<=48;e++)for(let n of[-1,1]){t.save(),t.translate(32*e,64),t.scale(1,n),n<0&&t.translate(11,0),t.beginPath(),t.moveTo(0,2),t.lineTo(25,2),t.lineTo(43,32),t.lineTo(17,32),t.closePath(),t.moveTo(19,36),t.lineTo(45,36),t.lineTo(47,57),t.lineTo(27,63),t.closePath(),t.fillStyle=i(153),t.fill(),t.strokeStyle=i(68),t.lineWidth=2,t.stroke(),t.strokeStyle=i(208),t.lineWidth=1.45,t.beginPath(),t.moveTo(2,4),t.lineTo(18,30),t.moveTo(21,37),t.lineTo(28,60),t.stroke(),t.strokeStyle=i(83),t.lineWidth=1.22;for(let e of[8,16,23,41,49]){let n=4+e*.48;t.beginPath(),t.moveTo(n,e),t.lineTo(n+7,e-2),t.lineTo(n+14,e+.5),t.lineTo(n+20,e-2),t.stroke()}if(e%2==0){let n=e%4==0?27:31,r=e%4==0?24:44;t.beginPath(),t.arc(n,r,3.1,0,Math.PI*2),t.fillStyle=i(65),t.fill(),t.beginPath(),t.arc(n,r,1.92,0,Math.PI*2),t.fillStyle=i(255),t.fill()}t.restore()}t.restore(),t.fillStyle=i(135),t.fillRect(0,128,n,128);for(let e of[143,151,219,221,239])t.fillStyle=i(93),t.fillRect(0,e,n,2),t.fillStyle=i(178),t.fillRect(0,e-1,n,1);for(let r=0;r<2;r++){let a=n*(.25+.5*r);t.textAlign=`center`,t.textBaseline=`middle`,t.font=`italic 39px "Russo One",Arial,sans-serif`,t.fillStyle=i(49),t.fillText(`БАЛТЫМ`,a+1,186),t.fillStyle=i(194),t.fillText(`БАЛТЫМ`,a,184),t.font=`bold 21px Arial,sans-serif`,t.fillStyle=i(184),t.fillText(e?`185/70 R13`:`195/55 R15`,a+222,186),t.fillText(`ICE  •  M + S`,a-224,186);for(let e=-5;e<=5;e++)t.fillRect(a-385+e*8,172,4,26)}},{srgb:!1,repeat:!0});return t.userData.shared=!0,t}function sm(e,t){let n=t?`steelTyre`:`sportTyre`,r=e[n]??(e[n]=om(t)),i=new le({side:2,vertexColors:!0,shininess:28,specular:2698545});return i.customProgramCacheKey=()=>`tyre-surface-v1`,i.onBeforeCompile=e=>{e.uniforms.tireMap={value:r},e.vertexShader=`varying vec3 wheelLocal;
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
   `),e.fragmentShader=e.fragmentShader.replace(`#include <opaque_fragment>`,`
      vec3 tyreUp=inverseTransformDirection(normal,viewMatrix);
      float daylight=1.-.74*dusk;
      float rimRadius=${t?`.17`:`.196`};
      float rimEdge=1.-smoothstep(.0005,.005+fwidth(r),abs(r-rimRadius));
      float face=smoothstep(.078,.106,wheelLocal.x);
      float glimmer=clamp(.53+.44*tyreUp.y,.05,1.);
      float depth=1.-smoothstep(.018,.048,wheelLocal.x);
      outgoingLight*=1.-.57*depth*(1.-smoothstep(.17,.193,r));
      outgoingLight+=daylight*rimEdge*face*vec3(.144,.187,.216)*(.12+glimmer);
      if(r>.211){
        float above=smoothstep(.042,.227,lampPoint.y);
        outgoingLight*=.43+.57*above;
        outgoingLight+=vec3(.008,.01,.015)*daylight*glimmer*above;
      }
      #include <opaque_fragment>
      `)},nm(i,e.ice),i}var cm=[0xf5f5ec,4474955,0xda9247,0xced4dc,0x999ba0,0xed507f,0xa2e9ff,0xd9e1eb,0xdeb66e],lm=[10,6,8,18,0,5,12,14,4],um=[.032,.045,.037,.023,0,.073,.032,.028,.068],dm=e=>e===1?16:e===2?12:8;function fm(e,t,n,r,i){let a=0xbcc0c3,o=9607583,s=4541781,c=[1,0,0];t(.105,.101,.199,2106666,.171,n,!0),t(-.04,.1,.17,s,.17,n,!0),t(.086,.099,.157,a,.172,n,!0),t(.041,.086,.153,o,.157,n,!0),t(.034,.04,.151,s),t(.04,.057,.15,a,.13,n,!0),t(.057,.076,.13,a,.109,n,!0),t(.076,.073,.109,o,.077,n,!0),t(.073,.066,.077,o,.069,n,!0),t(.064,.066,.071,a),e.ring([.1,0,0],c,.17,.0057,0xe6e8e7,n,5),e.ring([.083,0,0],c,.156,.003,7699845,n,4),i||e.ring([.073,0,0],c,.088,.002,0xd8dcdd,n,4);let l=dm(r);for(let t=0;t<l;t++){let n=t*f/l,r=Math.cos(n),a=Math.sin(n),o=(e,t,n)=>[.057-t*.87+n,r*(.131+t)-a*e,a*(.131+t)+r*e],s=l===8?.058:l===12?.038:.019;q(e,o,s,.016,.0075,987929,.0045,i?2:4),i||J(e,o,s+.006,.022,.01,.003,-.002,7503237,3,.005)}if(r===1||r===3)i&&t(.072,.109,.111,a,.065,n);else{t(.064,.081,.029,s),t(.081,.092,.026,2107185,.022,16);for(let t=0;t<4;t++){let n=f*t/4+.76,r=Math.cos(n),a=Math.sin(n),o=e=>[e,.049*r,.049*a];e.pipe(o(.066),o(.07),.016,5331555,10),e.pipe(o(.069),o(.082),.01,0xa2a9ac,6),i||e.pipe([.066,.048*a,.048*r],[.068,.048*a,.048*r],.004,2500650,6)}}}function pm(e){let t=new R(e);return V(t,[[.07,.115],[.08,.116],[.085,.113],[.087,.107],[.093,.106],[.105,.097],[.118,.071],[.123,.049],[.121,.046],[.121,.036],[.117,.034]].map(([e,t])=>Array.from({length:37},(n,r)=>[e,t*Math.cos(r*f/36),t*Math.sin(r*f/36)])),{tint:(e,t,n)=>[.11,.46,.37,.08,.48,.6,.72,.62,.27,.77,.32][n]}),t.pipe([.116,0,0],[.119,0,0],.034,1844273,30),t.make()}function mm(e){let t=e.uv.length,n=0xc23116,r=[[-.068,.125],[-.061,.112],[-.044,.101],[-.028,.096],[.028,.096],[.044,.101],[.061,.112],[.068,.125],[.064,.141],[.047,.158],[.026,.163],[-.026,.163],[-.047,.158],[-.064,.141]],i=(e,t)=>r.map(([n,r])=>[e,n*t,.131+(r-.131)*t]),a=i(.048,.864),o=[i(.026,.936),i(.03,1),i(.042,1),a];V(e,o.map(e=>[...e,e[0]]),{tint:(e,t,n)=>[.26,.7,1,.87][n]});let s=new I(n);for(let n=t*1.5;n<e.col.length;n+=3)e.col[n]*=s.r,e.col[n+1]*=s.g,e.col[n+2]*=s.b;e.face(a,n),e.face([...o[0]].reverse(),6168857),e.box(.011,0,.156,.058,.092,.021,9970961),e.box(-.009,0,.124,.024,.099,.054,4869719);for(let t of[-1,1]){let n=t*.036;e.pipe([.044,n,.128],[.053,n,.128],.012,9117973,9,.009),e.pipe([.052,n,.128],[.055,n,.128],.006,0xbcbabe,6)}e.box(.049,0,.133,.004,.044,.013,9185044);for(let t=-1;t<=1;t++)e.box(.051,t*.009,.133,.002,.004,.009,0xf1dbb5,[.32,0,0]);for(let n=t;n<e.uv.length;n+=2)e.uv[n]=-2}function hm(e,t,n,r=0,i=!1,a=0){let o=new R(t),s=[],c=0,l=e=>{s.push({name:e,start:c,end:o.idx.length}),c=o.idx.length},u=()=>{let e=o.make();return e.userData.sections=s,e},d=n?28:36,p=1711394,m=cm[e],h=1646118,g=0x9eabb1,_=[1,0,0],v=(e,t,n,r,i=n,a=d,s=!1)=>o.pipe([e,0,0],[t,0,0],n,r,a,i,s);if(v(-.105,-.081,.27,p,.298,d,!0),v(-.081,.075,.298,2501681,.298,d,!0),v(.075,.106,.298,p,.273,d,!0),v(.106,.111,.273,2106153,.239,d,!0),v(.111,.105,.239,p,.195,d,!0),v(-.105,-.096,.27,p,.192,d,!0),v(-.096,-.079,.192,h,.191,d,!0),n||(o.ring([.11,0,0],_,.214,.0025,3949383,d,4),o.ring([.109,0,0],_,.255,.002,3619648,d,4)),l(`Tyre`),e===4)fm(o,v,d,r,n);else{if(v(-.07,.101,.198,h,.198,d,!0),i?(v(-.087,-.07,.193,5593441,.198,d,!0),o.ring([-.087,0,0],_,.193,.0046,g,d,5)):v(-.087,-.056,.195,h),l(`Barrel`),v(.008,.022,.145,5659491),!n){for(let e=0;e<12;e++){let t=f*e/12,n=(e,n)=>[.0228,e*Math.cos(t+n),e*Math.sin(t+n)];o.quad(n(.089,0),n(.135,.12),n(.135,.146),n(.089,.03),4344150)}v(.021,.024,.088,5002078,.084,24,!0),o.ring([.023,0,0],_,.137,.0018,g,d,4)}if(v(.018,.046,.085,2633012),i){v(-.056-a,.012,.066,4278352,.084,24),v(.044,.063,.032,g,.028,24);for(let e=0;e<4;e++){let t=f*e/4+.76,n=e=>[e,.049*Math.cos(t),.049*Math.sin(t)];o.pipe(n(.045),n(.051),.011,g,10),o.pipe(n(.051),n(.068),.007,6842735,8,.005)}}l(`Rotor`),v(.042,.084,.058,m),v(.082,.094,.027,h),v(.052,.104,.187,m,.196,d,!0),o.ring([.105,0,0],_,.197,.009,m,d,5)}if(e===4)return l(`Rim`),u();let y=lm[e],b=um[e];for(let t=0;t<y;t++){let r=t*f/y,i=(e,t,n)=>[e,t*Math.cos(r)-n*Math.sin(r),t*Math.sin(r)+n*Math.cos(r)],a=e===7?.048:e===3?.028:e===6?-.02:0;if(e===8){let e=[i(.092,.044,-.029),i(.108,.159,-.037),i(.108,.159,.037),i(.092,.044,.029)],t=e.map(([e,t,n])=>[e-.021,t,n]);o.face(e,m);for(let n=0;n<4;n++)o.quad(e[n],e[(n+1)%4],t[(n+1)%4],t[n],8475430);for(let e of[-1,1])o.pipe(i(.095,.137,e*.021),i(.102,.182,e*.044),.015,m,7);o.quad(i(.094,.066,-.009),i(.11,.15,-.013),i(.11,.15,.013),i(.094,.066,.009),6964772);continue}if(!n){let e=[[.051,.082,.99],[.068,.09,1.04],[.119,.099,.71],[.171,.108,.84],[.191,.108,1.1]].map(([e,t,n])=>[[-.51,-.021],[-.51,-.006],[-.37,0],[-.12,8e-4],[.12,8e-4],[.37,0],[.51,-.006],[.51,-.021]].map(([r,o])=>i(t+o,e,r*b*n+a*(e-.05)/.14))),t=o.col.length;V(o,e,{tint:(e,t)=>[.35,.64,.94,1,1,.94,.64,.35][t]});let n=new I(m);for(let e=t;e<o.col.length;e+=3)o.col[e]*=n.r,o.col[e+1]*=n.g,o.col[e+2]*=n.b;continue}let s=[i(.083,.049,-b*.5),i(.106,.188,a-b*.44),i(.106,.188,a+b*.44),i(.083,.049,b*.5)];o.face(s,m);for(let e of[1,-1])o.quad(i(.06,.049,e*b*.5),i(.082,.188,a+e*b*.44),i(.106,.188,a+e*b*.44),i(.083,.049,e*b*.5),m)}for(let e=0;e<4;e++){let t=e*f/4+.76,r=.043*Math.cos(t),i=.043*Math.sin(t);o.pipe([.082,r,i],[.092,r,i],.009,h,6),n||o.pipe([.09,r,i],[.096,r,i],.0053,9476508,6)}if(!n){o.ring([.092,0,0],_,.026,.0028,0xc3c4c2,18,4),v(.092,.096,.016,4278090,.015,14);let t=Math.PI/y+(e===3?.132:0),n=(e,n)=>[e,n*Math.cos(t),n*Math.sin(t)];o.pipe(n(.075,.194),n(.102,.175),.0048,1645601,7),o.pipe(n(.099,.177),n(.106,.172),.0054,0xadbdc9,7)}return l(`Rim`),mm(o),l(`Caliper`),u()}function gm(e,t,n){let r=e.onBeforeCompile,i=e.customProgramCacheKey(),a=t===4,o=new I(a?9739426:cm[t]);e.customProgramCacheKey=()=>i+(a?`-pressed`:n?`-upright`:`-alloy`),e.onBeforeCompile=function(e,i){r.call(this,e,i),e.uniforms.wheelTint={value:o},e.uniforms.spokeArea={value:a?0:lm[t]*um[t]/f};let s=`varying vec4 rimSample;
`;e.vertexShader=s+`attribute float exposure;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
rimSample=vec4(position,exposure);`),n&&(e.vertexShader=`attribute vec2 upright;
`+e.vertexShader.replace(`#include <beginnormal_vertex>`,`
          #include <beginnormal_vertex>
          mat2 hub=mat2(upright,vec2(-upright.y,upright.x));
          if(uv.x< -1.)objectNormal.yz=hub*objectNormal.yz;
        `).replace(`rimSample=vec4(position,exposure);`,`
          rimSample=vec4(position,exposure);
          if(uv.x< -1.){transformed.yz=hub*transformed.yz;rimSample.w=0.;}
        `)),e.fragmentShader=s+`uniform vec3 wheelTint;uniform float spokeArea;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
        #include <color_fragment>
        float radius=length(rimSample.yz);
        // The inner barrel cuts off most of the skylight at the disc.
        float recess=1.-smoothstep(.012,.103,rimSample.x);
        float inside=1.-smoothstep(.17,.202,radius);
        diffuseColor.rgb*=1.-.48*recess*inside;
        if(rimSample.w>0. && rimSample.x>-.09 && radius<.19){
        ${a?`
          float slot=smoothstep(.111,.124,radius)*(1.-smoothstep(.139,.152,radius));
          diffuseColor.rgb=mix(diffuseColor.rgb,wheelTint,slot*rimSample.w);`:`
          float arc=clamp(spokeArea/max(radius,.04),.0,.9);
          float rotor=1.-smoothstep(.131,.151,radius);
          vec3 average=mix(vec3(.012+.055*rotor),wheelTint,arc*.9);
          float band=smoothstep(.046,.062,radius)*(1.-smoothstep(.181,.19,radius));
          diffuseColor.rgb=mix(diffuseColor.rgb,average,rimSample.w*band*.79);`}
        }
      `)}}function _m(e,t,r,i,a,o=!1){let s=[ui(t,0),ui(t,1)],c=t.wheels===4,l=c?dm(t.model):lm[t.wheels],u=hm(t.wheels,r,i,t.model,o,ri(t)),d=new fn(new Float32Array(4),1).setUsage(fr);u.setAttribute(`exposure`,d);let p=c?null:new fn(new Float32Array(8),2).setUsage(fr);p&&u.setAttribute(`upright`,p),gm(r,t.wheels,!!p);function h(t,n){let r=new dn(t,n,4);return r.instanceMatrix.setUsage(fr),r.boundingSphere=new an(new F(0,.299,0),1.92),e.add(r),r}let _=null;if(o&&p){let e=new pn,t=[],n=[];for(let[t,n]of Object.entries(u.attributes))e.setAttribute(t,n);for(let{name:e,start:r,end:i}of u.userData.sections){let a=e===`Caliper`||e===`Rotor`?n:t;for(let e=r;e<i;e++)a.push(u.index.array[e])}e.setIndex(n),u.setIndex(t),_=h(e,r),_.name=`Hubs`}let v=h(u,r);v.name=`Tyres`;let y=(t.model===1||t.model===3)&&c&&!i?h(pm(a),a):null,b=new en(0,0,0,`YXZ`),x=new fe,S=new fe,C=new fe().makeRotationY(Math.PI),w=new F(.88,1,1),T=e=>n(.14,.92,Math.abs(e)*l/(.298*f*86));return(e,t=!0,n=null)=>{if(n&&(v.boundingSphere.radius=1.92+1.25*n[0],y&&(y.boundingSphere.radius=v.boundingSphere.radius)),_&&(_.visible=t),v.visible=t,y&&(y.visible=t),!t)return;let r=(e.steerL+e.steerR)*.5,i=e.v+(e.r||0)*g*(1-(e.spec?.front??.535)),a=T((e.u||0)*Math.cos(r)+i*Math.sin(r)),o=T(e.wheel??(e.u||0)*(1-e.hand));for(let t=0;t<4;t++){let r=t>>1,i=t&1?1:-1;b.y=r?0:-(i<0?e.steerL:e.steerR),b.z=(r?.014:.066)*i,x.makeRotationFromEuler(b);let l=r?e.rearSpin:e.frontSpin;if(x.multiply(S.makeRotationX(l)),p){let e=r?-i:i;p.setXY(t,Math.cos(l)*e,-i*Math.sin(l)*e)}i<0&&x.multiply(C),c&&x.scale(w),_&&_.setMatrixAt(t,x.setPosition(i*s[r],.299,m[r])),x.setPosition(i*(s[r]+(n?.[0]||0)),.299,m[r]+(n?.[r+1]||0)),v.setMatrixAt(t,x),y?.setMatrixAt(t,x),d.setX(t,r?o:a)}_&&(_.instanceMatrix.needsUpdate=!0),p&&(p.needsUpdate=!0),y&&(y.instanceMatrix.needsUpdate=!0),v.instanceMatrix.needsUpdate=d.needsUpdate=!0}}function eh(e,t,n={}){let i=[],a=e.p.length/3;function o(t,n=1){let r=e.p.length/3;for(let o=a;o<r;o++){let r=typeof n==`function`?n(e.p[3*o+2]):n;i.push([o,t,r])}a=r}let s=857117,c=2569289,l=[1121321,0xed281e,0xe2f7ff,0xa7ef31,0xff599e][n.gloves||0],u=0xe2e8ea,d=0xd33a25,p=0x9e1614,m=t?8:20,h;function g(t,n,r,i,a,o=0){let s=[];for(let e=0;e<m;e++){let a=f*(e/m-.5),c=Math.cos(a);s.push([-.344+Math.sin(a)*n,t-o*Math.max(0,c),i-r*c])}if(h)for(let t=0;t<m;t++){let n=(t+1)%m,r=Math.cos(f*((t+.5)/m-.5));e.quad(h[t],s[t],s[n],h[n],typeof a==`function`?a(r):a)}h=s}if(g(1.007,.088,.103,-.025,s,.008),g(1.023,.113,.142,-.033,s,.009),t||g(1.034,.118,.141,-.033,d,.01),g(1.097,.126,.145,-.028,u,.008),t||(g(1.107,.128,.15,-.029,s,.007),g(1.154,.128,.154,-.029,e=>e>.086?792356:s,.002)),g(1.174,.126,.142,-.031,e=>e>.1?2704987:p),t||g(1.185,.119,.134,-.028,d),g(1.216,.098,.112,-.023,u),g(1.242,.061,.069,-.021,u),e.face([...h].reverse(),u),!t)for(let t of[-1,1]){let n=e=>[-.344+t*e,1.133,-.048];e.pipe(n(.119),n(.13),.021,s,10),e.pipe(n(.13),n(.132),.009,0xb5c4cf,7)}o(1);let _=[-.348,.93,-.225],v=[0,.38,1];if(!t){e.ring(_,v,.148,.014,[s,0xaf5727,0xce2321,0xf0f3f5][n.steering||0],24,6),e.pipe(_,[-.348,.937,-.209],.036,3290685,9),e.box(-.348,1.068,-.278,.029,.03,.034,0xf3b732);for(let t of[-.141,0,.141]){let n=t?-.013:-.135;e.pipe([-.348,.927,-.233],[-.348+t,.93+n,-.225-.38*n],.013,3883335,5)}}o(2),e.pipe([-.344,.656,.043],[-.344,.965,.006],.135,c,t?6:10,.164),e.pipe([-.344,.935,.013],[-.344,1.033,-.002],.108,s,t?6:9,.08),t||e.pipe(_,[-.348,.782,-.576],.035,s);for(let n of[-1,1]){let i=-.344+n*.161,f=[i+n*.037,.798,-.091],m=[-.348+n*.149,.925,-.214];if(e.pipe([i,.932,.028],f,.064,c,t?5:9,.056),!t){let t=-.344+n*.099;e.pipe([t,.977,.065],[t,.944,-.142],.024,p,5),e.box(t,.849,-.121,.041,.197,.014,d,[.17,0,0]),e.box(t,.897,-.137,.046,.033,.014,s,[.17,0,0])}a=e.p.length/3,e.pipe(f,m,.055,c,t?5:9,.039),o(3,e=>r((-.099-e)/.104)),t?e.box(m[0],.935,-.221,.071,.089,.081,l):(e.pipe([m[0],.913,-.195],m,.044,d,9,.042),e.box(m[0],.935,-.221,.071,.089,.081,l,[.3,0,0],.024),e.pipe([m[0],.955,-.21],[m[0]-n*.036,.962,-.234],.021,s,6,.016),e.box(m[0]+n*.035,.934,-.218,.008,.022,.045,u,[.31,0,0])),o(3)}e.joints=i}function th(e,t){let n={value:new F},i=e.material,a=new Uint8Array(e.geometry.attributes.position.count*2);for(let[e,n,r]of t)a[2*e]=n,a[2*e+1]=Math.round(255*r);return e.geometry.setAttribute(`joint`,new tn(a,2)),i.onBeforeCompile=e=>{e.uniforms.racerAngles=n,e.vertexShader=`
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
      `)},e=>{let t=-((e.steerL||0)+(e.steerR||0)),i=r((e.beta||0)*.53+t*.087,-.59,.59);n.value.set(i,t*2.27,r(t*.606,-.91,.91))}}function nh({paint:e,trim:t,metal:n,wagon:i,classic:a,size:o,low:s,coachbuilt:c}){let l=o.roof,u=[-.674,-.663,-.647,-.61,-.545,-.423,-.286,-.143,0,.143,.286,.423,.545,.61,.647,.663,.674],d=[-.341,-.314,-.272,-.196,-.085,.132,.41,.71,l-.281,l-.152,l-.063,l-.012,l+.019],f=(e,t)=>{let n=Math.abs(e/.674),i=r((-.005-t)/.336)**3+r((t-l+.364)/.383)**3;return 1.405-.021*n**2-.028*n**6-.034*n**27-.066*i*(1-.59*n**6)},p=(e,t)=>[e,f(e,t),t];V(e,d.map(e=>u.map(t=>p(t,e))));for(let t of[d[0],d[d.length-1]]){let n=u.map(e=>p(e,t));V(e,[n,n.map(([e,t,n])=>[e,t-.017,n+Math.sign(n)*.009]),n.map(([e,t,n])=>[e*.977,1.293,n-Math.sign(n)*.019])])}for(let r of[-1,1]){let i=d.map(e=>p(.674*r,e));V(e,[i,i.map(([e,t,n])=>[e+r*.004,c&&!s?1.299:1.286,n])]);let o=i.slice(1,-1).map(([e,,t])=>[e+.008*r,1.315-.011*((t-.44)/1.5)**2,t]);ao(t,o,.009,U,5),ao(a?n:e,o.map(([e,t,n])=>[e+.006*r,t+.006,n]),.0065,a?G:H,5)}if(t.box(0,1.319,(l-.265)/2,1.241,.046,l+.164,1185566,null,s?0:.017),i)for(let t of[-.44,-.22,0,.22,.44])V(e,[-.09,-.045,.34,1,l-.296,l-.18].map((e,n)=>[-.014,-.009,.009,.014].map((r,i)=>[t+r,f(t+r,e)+(i===0||i===3?-.004:n===0||n===5?.003:.008),e])))}function rh(e,t,n){return t?n?[[.826,e.rearFoot+.044],[1.319,e.roof+.024]]:[[.856,1.663],[1.322,1.259]]:[[.864,-.732],[1.32,-.344]]}var ih=(e,t,n,r=0)=>[e*(.762-(t-.89)*.213+r),t,n];function ah(e){for(let t of[!1,!0]){let{paint:n,trim:r,metal:i,decals:o,glass:s,wagon:c,classic:l,low:u,cfg:f,size:p}=Y(e,t&&e.wagon?6:0,t?`Rear screen`:`Windscreen`),m=t?1:-1,h=t?p.rearFoot:d.z,g=t?p.roof:d.z+d.run,_=t?c?.864:.895:d.y,v=t?1.303:d.y+d.rise,y=t?c?.632:.691:d.half,b=t?c?.559:.602:d.upper,x=(e,t,n=0)=>[a(y,b,t)*e,a(_,v,t)+.4*n,a(h,g,t)+m*n],S=(e,t,n=1,r=1,i=0)=>[x(-m*n,e,i),x(m*n,e,i),x(m*r,t,i),x(-m*r,t,i)],C=S(0,1);s.face(C,H);for(let e=0;e<4;e++){let t=C[e],n=C[(e+1)%4];r.pipe(t,n,.019,U,u?6:9,.019,!0);let a=([e,t,n])=>[e,t+.006,n+m*.017];(l||!u)&&(l?i:r).pipe(a(t),a(n),l?.005:.003,l?G:3159613,5,l?.005:.003,!0)}let w=t&&c&&e.workshop,T=w?Y(e,0,`Tailgate reveal`).paint:n;for(let e of[-1,1]){let i=[[(t&&c?.751:.761)*e,_-.023,h+m*.006],[.669*e,1.305,g+m*.034]],a=w?[[e*.708,.841,h+.006],[e*.613,1.305,g+.034]]:i;n.quad(x(e,-.029,-.009),x(e,1.031,-.009),a[1],a[0],H),w&&T.quad(a[0],a[1],i[1],i[0],H);let[o,s]=rh(p,t,c).map(([t,n])=>ih(e,t,n));T.quad(o,s,i[1],i[0],H);let l=[e*.696,_-.043,h+m*.001];if(T.tri(o,i[0],l,H),T.tri(i[0],l,x(e,0,-.009),H),T.tri(o,l,ih(e,_-.041,h-m*.081),H),!u)for(let[t,n]of[[0,.039],[1,.94]])r.tri(x(e,t,.016),x(e*.936,t,.016),x(e,n,.016),U)}if(n.face(S(-.096,.016,1.07,1.025,-.014),H),n.face(S(.964,1.052,1.037,1.062,-.012),H),(f.vinyl!==2||!t&&f.strip)&&o.face(S(.819,.966,.968,.955,.005),H,eo(579,t?907:772,1455,t?112:115)),t){if(!u){for(let e=0;e<10;e++){let t=.121+e*.066;r.pipe(x(-.929,t,.0018),x(.929,t,.0018),92e-5,7557704,3)}for(let e of[-1,1])r.pipe(x(.928*e,.121,.002),x(.928*e,.714,.002),.0023,6178882,4)}if(c){w?n.face(S(-.122,.012,1.034,1.105,-.009),H):n.face(S(-.122,.012,1.164,1.163,-.009),H),r.pipe(x(-.04,-.025,.038),x(.419,.157,.043),.009,W,7),r.pipe(x(.071,.132,.027),x(.801,.163,.027),.0095,U,6),r.pipe(x(-.04,-.025,.038),x(-.04,-.024,.007),.019,U,9);for(let e of[-1,1]){let t=(t,n)=>x(e*t,n,.009);ao(r,[t(1.126,-.031),t(1.114,.11),t(1.109,.93),t(1.057,1.038)],.0037,W,4),r.box(.435*e,1.322,g+.009,.072,.028,.061,W,[-.62,0,0]),n.box(.435*e,1.331,g+.013,.061,.024,.062,H,[-.62,0,0])}}}else if(u)for(let e of[-.612,.15])r.pipe(x(e,.039,.011),x(e+.396,.104,.024),.006,W,5),r.pipe(x(e+.102,.098,.019),x(e+.744,.132,.019),.008,U,5)}}function oh(e,n){let{paint:r,trim:i,metal:o,glass:s,decals:c,classic:l,wagon:u,low:d,size:f,cfg:p}=e,m=(e,t,r=0)=>ih(n,e,t,r),h=(e,t,n,r,i,a=.872,o=1.315,s=0,c=H)=>e.quad(m(a,t,s),m(a,n,s),m(o,r,s),m(o,i,s),c),g=(e,t,n,r,i,a=.005)=>e.pipe(m(...t,a),m(...n,a),r,i,d?4:6),_=f.roof,v=f.rearFoot,y=(e,t,n)=>{let[[i,a],[o,s]]=rh(f,e,u);h(r,a,t,n,s,i,o)};y(!1,-.548,-.182),h(r,.289,.393,.388,.292,.861,1.32,.002),h(r,-.716,v,_+.018,-.276,.855,.902,-.0025),h(r,-.237,_+.027,_+.021,-.321,1.272,1.321,-.0025),u?(h(r,1.196,1.31,1.16,1.023),y(!0,v-.143,_-.188)):y(!0,1.238,.94);let b=e=>{let n=[];for(let i=0;i<e.length;i++){let o=e[i],s=e[(i+1)%e.length],c=e[(i+e.length-1)%e.length],l=([e,t])=>Math.hypot(o[0]-e,o[1]-t),u=Math.min(l(c)*.44,l(s)*.44,o[0]<1?.018:i===3&&e===t?.089:.047),f=e=>e.map((t,n)=>a(o[n],t,u/l(e))),p=f(c),h=f(s),g,_=d?1:3;for(let e=0;e<=_;e++){let t=e/_,i=o.map((e,n)=>a(a(p[n],e,t),a(e,h[n],t),t));e&&r.tri(m(...o,.004),m(...g,.004),m(...i,.004),H),n.push(i),g=i}}s.face(n.map(([e,t])=>m(e,t,-.0055)),H);let c=n.map(([e,t],r)=>{let i=([n,r],i)=>{let a=i/Math.hypot(n-e,r-t);return[(r-t)*a,(e-n)*a]},a=i(n[(r+n.length-1)%n.length],-1),o=i(n[(r+1)%n.length],1),s=Math.max(.71,1+a[0]*o[0]+a[1]*o[1]);return[(a[0]+o[0])/s,(a[1]+o[1])/s]}),u=(e,t)=>n.map(([n,r],i)=>m(n+c[i][0]*e,r+c[i][1]*e,t)),f=(e,t,r)=>{let i=t.map(([e,t])=>u(e,t));for(let t=0;t<n.length;t++){let a=(t+1)%n.length;for(let n=1;n<i.length;n++)e.quad(i[n-1][t],i[n-1][a],i[n][a],i[n][t],r)}};f(i,d?[[-.015,.004],[.015,.004]]:[[-.015,-.007],[-.012,.013],[.005,.016],[.015,.002]],U),l&&f(o,[[-.006,.016],[.002,.02],[.005,.016]],G)};b(t),b([[.899,.378],[.899,u?1.218:1.238],[1.235,u?1.075:1.022],[1.269,u?1.042:.991],[1.284,.93],[1.283,.378]]),u&&b([[.895,1.292],[.887,v-.138],[1.229,_-.095],[1.264,_-.142],[1.276,_-.239],[1.279,1.134]]);let x=(e,t,n)=>{g(i,[.899,e],[t,n],.009,U,.008),l&&g(o,[.899,e],[t,n],.0046,G,.017)};if(l?x(-.224,1.274,-.218):h(i,-.552,-.422,-.428,-.451,.902,1.009,.007,U),u||x(.933,1.277,.926),g(i,[.87,-.586],[.87,1.257],.01,U,.022),g(l?o:r,[.878,-.591],[.878,1.265],.0055,l?G:H,.031),!u&&!e.coachbuilt){let e=(e,t,n)=>m(.961+t,1.358+e-t*.73,n);q(i,e,.176,.084,.012,U,.005),J(l?o:i,e,.19,.092,.016,.006,.002,l?G:2435115,2,.007);for(let t=0;t<4;t++){let n=-.024+.016*t;i.pipe(e(-.08,n,.014),e(.08,n,.014),.0054,4606544,4)}}else u&&(g(i,[.858,1.267],[.851,v-.037],.008,W,.012),g(i,[.876,1.247],[1.295,1.099],.0039,U,.024));if(g(i,[.875,.346],[1.305,.346],.0037,U,.011),!d&&p.vinyl!==2){let e=[[1.089,.416],[1.089,.721],[1.237,.721],[1.237,.416]].map(([e,t])=>m(e,t,-.002));c.face(n<0?e:[e[1],e[0],e[3],e[2]],H,eo(16,903,236,117))}if(e.coachbuilt||e.custom?.mirrors||e.size.early)return;let{x:S,y:C,z:w,angle:T}=j(l,n);i.pipe(m(.906,w+.009),[S,.945,w],.015,W,6);let E=[.034,T,0];(l?o:i).box(S,C,w,.144,.087,l?.051:.067,l?G:U,E,.015),i.box(S-n*.005,C,w+.03,.134,.079,.012,U,E),o.box(S-n*.008,C+.001,w+.037,.12,.068,.005,0xb1bfca,E)}function sh(e,t,n){let{trim:r,paint:i,metal:a}=Y(e,t<0?2:3,`Door mirror`),{x:o,y:s,z:c,angle:l}=j(e.classic,t),u=(e,t,n)=>[o+e*Math.cos(l)+n*Math.sin(l),s+t,c-e*Math.sin(l)+n*Math.cos(l)],d=ih(t,.905,c,.008),f=[.034,l,0];if(n===1){let t=e.low?10:20;a.pipe(d,u(0,-.024,-.019),.012,G,7,.009),a.pipe(u(0,0,-.037),u(0,0,.031),.019,G,t,.061,!0),r.pipe(u(0,0,.031),u(0,0,.035),.058,W,t,.058,!0),a.pipe(u(0,0,.035),u(0,0,.037),.054,0xb7c9dc,t,.054,!0);return}let p=n===2;(p?r:a).pipe(d,u(0,-.015,0),.016,p?W:G,7,.012),p&&r.pipe(ih(t,.908,c+.062),u(0,0,.008),.01,U,6),(p?i:a).box(o,s,c,.148,p?.073:.094,.062,p?H:G,f,e.low?0:.021),r.box(...u(0,0,.032),.136,p?.063:.078,.004,U,f),a.box(...u(0,0,.035),.121,p?.053:.066,.004,0xb7c9dc,f)}function ch(e,t,n,r,i,a,o){let s=e.uv.length;e.box(n,r,i,a,.008,o,t);for(let t=s;t<e.uv.length;t+=2)e.uv[t]+=2}function lh(e){let{driver:t,trim:n,wagon:r,low:i,cfg:a}=e,{interior:o,neon:s,mirrors:c}=e.custom||{},l=o===2?0xf3552d:a.vinyl===2?3751494:0xa7acb3;nh(Y(e,0,`Roof`)),ah(Y(e,0,`Windshields`)),s&&ch(Y(e,0,`Dashboard LED`).emissive,li[s],0,.804,-.207,1.277,.009),o===2&&(n.pipe([-.554,1.285,.307],[.554,1.285,.307],.023,l),n.pipe([-.554,.947,.307],[.554,.947,.307],.019,l));for(let a of[-1,1])if(e.coachbuilt&&!i?ps(e,a):oh(e,a),(c||e.size.early)&&sh(e,a,c),s&&ch(Y(e,a<0?2:3,`Door LED`).emissive,li[s],a*.671,.804,-.121,.009,.735),!(e.workshop&&o!==2)&&(n.pipe([a*.559,.45,.305],[a*.554,1.285,.307],.023,l),n.pipe([a*.554,1.285,.307],[-a*.482,.707,r?1.79:1.117],.026,l),o===2?(n.pipe([a*.554,1.285,.307],[a*.592,1.27,-.237],.02,l),n.pipe([a*.592,1.27,-.237],[a*.636,.82,-.59],.02,l),n.pipe([a*.636,.82,-.59],[a*.636,.414,-.59],.02,l),n.pipe([a*.554,.82,.307],[a*.636,.414,-.59],.023,l)):n.pipe([a*.554,1.307,.307],[a*.605,1.324,-.237],.019,1514789),!e.workshop)){t.box(a*.345,.853,.187,.44,.477,.149,U,[.204,0,0],i?0:.049),t.box(a*.345,1.128,.231,.239,.216,.139,U,[.018,0,0],i?0:.045);for(let e of[-.087,.087])o&&t.box(a*.345+e*1.8,1.113,.185,.093,.166,.222,o===1?8527658:3752786,[.087,e*2.4,0],i?0:.024),t.box(a*.345+e,.915,.117,.042,.284,.018,o===1?0xffc530:0xda3020,[.204,0,e*.76])}e.workshop||(t.box(0,.832,-.437,1.421,.081,.4,U),n.box(0,.831,1.259,1.457,.076,.698,U),t.box(0,1.238,-.192,.22,.064,.026,W),t.pipe([0,1.24,-.192],[0,1.343,-.162],.014,U),eh(t,i,a))}var uh=[[.048,.002,0],[.065,.005,.45],[.083,.015,.89],[.099,.032,1],[.118,.04,1],[.138,.037,1],[.154,.024,1],[.162,0,1],[.154,-.024,1],[.138,-.037,1],[.118,-.04,1],[.099,-.032,1],[.083,-.015,.89],[.065,-.005,.45],[.048,-.002,0]],dh=uh.filter((e,t)=>[0,2,4,6,7,8,10,12,14].includes(t));function fh({cfg:e,size:t,classic:n,low:r,trim:i,metal:a},o){let s=ti(e,o),c=o?-1:1,l=(o?t.nose:t.tail)-c*(n&&!e.kit?.051:0),u=(e,t,n)=>[s+e,.367-t,l+c*n],d=ci[e.tow],f=e.tow===2?0xcc8305:0xad100f;if(i.box(...u(0,0,.003),.099,.037,.022,U),!r)for(let e of[-1,1]){let t=[];for(let n=0;n<6;n++){let r=n*Math.PI/3;t.push(u(e*.039+.006*Math.cos(r),.006*Math.sin(r),.015))}a.face(t,K)}let p=[-.025,.025].map(e=>u(e,0,.013)),m=(e,t)=>{i.quad(p[0],p[1],e[1],e[0],t),p=e};r||m([-.025,.025].map(e=>u(e,.002,.051)),d),m([-.025,.025].map(e=>u(e,.013,.061)),d);for(let[e,t,n]of r?dh:uh){let r=n*1.25,i=Math.cos(r),a=Math.sin(r);m([-.025,.025].map(n=>u(n*i-a*t,e,.06+n*a+i*t)),t<0?f:d)}if(!r){m([-.025,.025].map(e=>u(e,.017,.056)),f),m([-.025,.025].map(e=>u(e,.009,.013)),f);for(let e of[.025,.033]){let t=(e,t)=>u(e,t,.0635);i.quad(t(-.02,e),t(.02,e),t(.02,e+.003),t(-.02,e+.003),H)}}}function ph(e){let{trim:t,metal:n,decals:r}=Y(e,0,10),{low:i,cfg:a,custom:o={},size:s}=e,[c,l,u]=s.lamp,d=(e,t,n=0)=>[e,l+t,u-n+.013*(e/.75)**4-t*.055],f=Y(e,0,12);q(t,d,1.467,.231,.047,U,0),J(n,d,1.49,.236,.054,.013,.012,G,i?2:5,-.005),J(n,d,1.463,.212,.042,.004,-.005,K,i?2:4,.006);let p=i?6:8;for(let e=0;e<p;e++){let t=(e/(p-1)-.5)*.178,r=c-Math.sqrt(.113**2-t*t);n.quad(d(-r,t-.005,.003),d(r,t-.005,.003),d(r,t+.002,.009),d(-r,t+.002,.009),G),i||n.quad(d(-r,t+.002,.009),d(r,t+.002,.009),d(r,t+.006,.004),d(-r,t+.006,.004),K)}for(let e=-13;e<=13;e++){let t=e*.036;n.quad(d(t-.002,-.101,.002),d(t+.002,-.101,.002),d(t+.002,.101,.002),d(t-.002,.101,.002),7173238)}q(t,d,.071,.101,.011,6295316,.013),J(n,d,.075,.103,.012,.006,.004,G,3,.012),r.quad(d(.031,-.046,.018),d(-.031,-.046,.018),d(-.031,.046,.018),d(.031,.046,.018),H,eo(482,903,78,116));for(let e of[-1,1]){let r=(t,n,r)=>d(e*c+t,n,r),s=i?14:28;t.pipe(r(0,0,-.035),r(0,0,.01),.11,W,s),n.ring(r(0,0,.011),[0,0,-1],.102,.007,G,s,5);for(let e=0;e<3;e++){let t=2*Math.PI*e/3+Math.PI/2;i||n.pipe(r(.098*Math.cos(t),.098*Math.sin(t),.009),r(.098*Math.cos(t),.098*Math.sin(t),.017),.0033,K,6)}let u=(e,t,n)=>r(e,t-.154,n-.017);if(q(t,u,.117,.055,.021,U,.002),J(n,u,.114,.054,.019,.004,.003,G,3,.004),o.frontLamps)t.pipe(r(0,0,.009),r(0,0,.012),.093,U,14);else{f.metal.pipe(r(0,0,.009),r(0,0,.024),.097,G,s,.087,!0);let t=(e,t)=>Array.from({length:s+1},(n,i)=>{let a=i*Math.PI*2/s;return r(e*Math.cos(a),e*Math.sin(a),t)}),n=a.lights===1?0xd2eeff:0xffdfa0,i=t(.087,.024),o=t(.055,.032),d=t=>[.5+(t[0]-e*c)/.174,.5+(t[1]-l)/.174];for(let e=0;e<s;++e){let t=[i[e],i[e+1],o[e+1],o[e]];f.emissive.face(t,n,t.map(d));let a=[o[e],o[e+1],r(0,0,.037)];f.emissive.face(a,n,a.map(d))}q(f.emissive,u,.101,.042,.014,ro,.009)}}}function mh(e){let{trim:t,metal:n,brakes:r,emissive:i}=Y(e,0,21),a=e.size.rear;if(!e.custom?.rearLamps){let t=Y(e,0,22);t.trim.box(-.334,.493,a+.016,.11,.062,.057,U),t.metal.box(-.334,.493,a+.046,.103,.056,.006,G),t.reversing.box(-.334,.493,a+.051,.09,.044,.007,H)}for(let o of[-1,1]){let s=(e,t,n)=>[o*(.555+e),.62+t,a+.014+n];if(t.box(o*.555,.62,a+.008,.261,.111,.036,W,null,e.low?0:.012),J(n,s,.261,.115,.016,.009,.006,G,3,.011),!e.custom?.rearLamps){q(r,(e,t,n)=>s(e-.039,t,n),.156,.09,.009,H,.019),q(i,(e,t,n)=>s(e+.081,t,n),.073,.09,.009,ro,.019),n.box(o*.596,.62,a+.034,.005,.094,.005,G);for(let t of[-.114,.114])e.low||n.pipe(s(t,0,.017),s(t,0,.022),.0038,K,6)}n.pipe(s(.013,-.106,-.025),s(.013,-.106,.006),.033,G,14),t.pipe(s(.013,-.106,.006),s(.013,-.106,.011),.027,9441301,14)}}function hh(e,t){let{metal:n,trim:r,low:i,size:a}=Y(e,0,t?30:31),o=t?-1:1,s=(t?a.nose:a.tail)-o*.022,c=(e,t,n)=>[e,.364+t,s+o*n],l=[[-.804,-.159],[-.804,-.061],[-.796,-.031],[-.774,-.013],[-.736,-.005],[-.574,0],[0,.004],[.574,0],[.736,-.005],[.774,-.013],[.796,-.031],[.804,-.061],[.804,-.159]];V(n,[[-.042,-.018],[-.039,-.005],[-.021,0],[.021,0],[.039,-.005],[.042,-.021]].map(([e,t])=>l.map(([n,r])=>{let i=Math.max(0,Math.min(1,(-r-.01)*20));return c(n+Math.sign(n)*t*i,e,r+t*(1-i))})),{tint:()=>.87});for(let e of[-1,1])n.box(...c(e*.434,.007,-.009),.063,.166,.05,G,null,i?0:.013),r.box(...c(e*.434,.007,.014),.039,.137,.016,W,null,i?0:.007),i||n.pipe(c(e*.328,0,-.011),c(e*.328,0,.009),.009,G,7),r.box(...c(e*.418,0,-.069),.054,.043,.115,U)}function Q(e,t,n,r=1,i=0){return(a,o,s=0)=>[e+r*a,t+o,n+r*s-o*i]}function gh(e,t,n,r,i,a=0){let o=n*.5,s=r*.5;e.quad(t(-o,-s,a),t(o,-s,a),t(o,s,a),t(-o,s,a),H,i)}function _h(e,t,n,r,i,a,o,s){let c=oo(n,r,i,s?1:3);for(let n=0;n<c.length;n++){let r=c[n],i=c[(n+1)%c.length];e.quad(t(...r,o),t(...i,o),t(...i,a),t(...r,a),W)}}function eg(e,t){let{classic:n,trim:r,metal:i,size:a,low:o}=e,s=t?-1:1,c=n?.367:t?.376:.377,l=t?a.nose:a.tail,u=l-s*(n?.049:.007),d=(e,t,n)=>[e,c+t,u+n*s],f=[-.787,-.756,-.677,-.572,-.401,0,.401,.572,.677,.756,.787];V(i,(n?[[-.045,-.041],[-.045,-.018],[-.039,-.006],[-.022,0],[.021,0],[.04,-.008],[.047,-.024],[.047,-.07]]:[[-.059,-.066],[-.059,-.012],[-.052,-.004],[-.023,-.003],[.022,-.003],[.052,-.004],[.06,-.012],[.06,-.072]]).map(([e,t])=>f.map(n=>d(n,e,t-.012*(n/.787)**4))),{tint:()=>n?.79:.465}),r.box(0,c,u-s*.069,1.562,n?.064:.094,.075,U),n||(V(r,[[-.023,-.004],[-.018,.005],[.016,.005],[.022,-.004]].map(([e,t])=>f.map(n=>d(n,e,t-.012*(n/.787)**4))),{tint:()=>.014}),o||i.box(0,c-.047,u-s*.009,1.451,.004,.008,K));for(let e of[-1,1]){let a=n?.791:.787,f=t?.218:.275;r.box(e*a,c,u+s*(.007-f*.5),.089,n?.105:.131,f,W,[0,e*s*.052,0],.014),o||r.box(e*.826,c,u-f*.564*s,.017,.045,f*.748,U),n&&(r.box(e*.463,c+.008,l-s*.046,.072,.173,.092,U,[s*.029,0,0],.017),o||r.box(e*.463,c+.005,l-s*.003,.048,.113,.007,2501941)),o||i.pipe(d(e*.593,0,-.023),d(e*.593,0,.004),.008,G,7)}if(t){for(let e of[-1,1]){let t=Q(e*.43,.302,-1.641,-1,.22);q(r,t,.181,.022,.008,U,.012),q(r,t,.151,.01,.004,no,.016)}!e.cfg.tow&&e.cfg.vinyl!==2&&(r.pipe([.442,.29,-1.577],[.442,.258,l+.032],.016,io),i.ring([.442,.248,l+.018],[0,0,1],.036,.008,0xde321c,14,5))}else o||(r.box(-.438,.28,l-.114,.17,.063,.058,U,null,.012),q(r,Q(-.438,.282,l-.082),.143,.049,.009,io,.005))}function tg(e,t){let{trim:n,metal:r,decals:i,size:a,wagon:o,classic:s,low:c}=e,l=t?s?.361:.369:o?.626:s?.609:.611,u=t?e.custom?.noFront?a.front-.013:a.nose-(e.cfg.kit?.025:.009):o?2.207:s?2.297:2.303,d=t?-1:1,f=!t&&o?.318:0,p=Q(0,l,u,d,f);if(n.box(0,l,u-d*.016,.548,.132,.031,U,[-Math.atan(f),0,0],c?0:.005),t&&(s||e.custom?.noFront)&&!e.cfg.kit&&n.box(0,l,u+.045,.483,.088,.053,W),gh(i,p,.522,.112,eo(0,768,560,122),.004),!c)for(let e of[-1,1]){let t=e*.236;r.pipe(p(t,0,.004),p(t,0,.008),.0045,K,6)}}function ng(e,t,n){let{metal:r,trim:i,emissive:a,size:o,low:s}=e,c=o.nose-.052,l=.546,u=s?12:20;i.pipe([t,l,c+.096],[t,l,c],.062,U,u,.094),i.pipe([t,.398,o.nose+.028],[t,.483,c+.031],.017,U,7),r.ring([t,l,c],[0,0,1],.085,.008,G,u,s?3:4);let d=Q(t,l,c,-1);if(q(n?i:a,d,.158,.158,.078,n?W:0xffce62,.009,s?3:6),n)for(let e of[-1,1])i.box(t,l,c-.011,.145,.014,.004,0xffbb39,[0,0,e*.785])}function rg(e){let{trim:t,metal:n,decals:r,emissive:i,low:a,cfg:o,classic:s,size:c}=e,[l,u,d]=c.lamp,f=Q(0,u,d,-1,.108),p=o.lights===1?0xd2eeff:0xffdfa0,m=s?.686:.722,h=s?.19:.206;_h(t,f,1.497,h+.019,.024,-.087,.003,a),q(t,f,1.487,h+.013,.023,658961,.003),J(t,f,1.497,h+.019,.024,.008,.009,W,3,.003),J(s?n:t,f,m,h,.012,.009,.009,s?G:no,2,.008);let g=s?8:6;for(let e=0;e<g;e++){let r=(e-(g-1)/2)*(.162/(g-1)),i=(e,t)=>f(e*(m*.5-.009),r+t,.016+.35*t),a=s?n:t;a.quad(i(-1,-.005),i(1,-.005),i(1,.004),i(-1,.004),s?K:2435633),a.quad(i(-1,.004),i(1,.004),f(m*.5-.009,r+.009,.005),f(-m*.5+.009,r+.009,.005),s?G:4475731)}let _=s?18:8;for(let e=1;e<_;e++){let r=(e/_-.5)*(m-.014);(s?n:t).quad(f(r-.002,-.084,.009),f(r+.002,-.084,.009),f(r+.002,.084,.009),f(r-.002,.084,.009),s?G:no)}if(q(t,f,.073,.114,.006,U,.021),J(n,f,.065,.097,.006,.005,.004,G,2,.023),gh(r,f,.056,.088,eo(482,903,78,116),.028),!e.custom?.frontLamps){if(s)for(let e of[-1,1]){let r=Q(.532*e,u,d,-1);J(t,r,.377,.196,.017,.011,.014,no,3,.006),q(t,r,.356,.179,.009,U,.013);for(let r=0;r<2;r++){let o=e*(l-r*.185),s=a?18:32,c=Q(o,u,d,-1);t.pipe(c(0,0,.003),c(0,0,.028),.087,no,s,.082),n.ring(c(0,0,.031),[0,0,1],.079,.0067,G,s,5),a||t.ring(c(0,0,.028),[0,0,1],.087,.0032,U,s,4),q(i,c,.146,.146,.072,r?0xd0c8b2:p,.034,a?4:9)}let o=Q(.627*e,.479,d+.031,-1,.18);_h(t,o,.178,.068,.016,-.054,.004,a),q(t,o,.178,.068,.016,U,.003),J(n,o,.172,.063,.013,.005,.006,G,3,.005);let s=t=>(n,r,i)=>o(n-e*t,r,i);q(i,s(.025),.108,.048,.005,ro,.013),q(i,s(-.055),.046,.048,.004,0xe1e2d4,.013),q(t,Q(.155*e,.473,d+.038,-1,.21),.282,.039,.013,U,.004)}else for(let e of[-1,1]){let r=Q(.548*e,u,d,-1,.108);if(_h(t,r,.366,.188,.012,-.014,.013,a),J(n,r,.366,.188,.012,.007,.006,K,3,.013),q(t,r,.35,.175,.008,U,.016),q(i,Q(e*l,u,d,-1,.108),.274,.16,.009,p,.024),q(i,Q(e*.689,u,d,-1,.108),.069,.158,.008,ro,.024),J(n,Q(e*l,u,d,-1,.108),.282,.168,.009,.004,.008,G,3,.021),!a)for(let t of[-1,1])n.pipe(r(e*.175,.062*t,.015),r(e*.175,.062*t,.023),.004,K,7)}}}function ig(e){let{paint:t,trim:n,metal:r,decals:i,emissive:a,brakes:o,reversing:s,classic:c,wagon:l,size:u,low:d}=e,f=l?2.201:c?2.291:2.304,p=l?.318:0,m=Q(0,.615,f,1,p);if(l){let e=Q(0,.611,f-.005,1,p);J(n,e,1.117,.371,.022,.004,.002,U,3,.009),J(t,e,.665,.191,.022,.014,-.008,0xeeefed,4,.014),n.box(0,.754,2.156,.264,.052,.084,W,[-.31,0,0],.009),gh(i,Q(0,.757,2.202,1,.318),.202,.027,eo(265,904,201,41)),r.box(0,.455,2.273,.14,.043,.036,K,[-.21,0,0],.005),n.box(0,.45,2.292,.104,.016,.014,U),r.pipe([0,.481,2.275],[0,.481,2.291],.012,G,10)}else{let t=(e,t,n)=>[e,t,u.rear+.028+n];ao(n,[t(-.668,.795,-.031),t(-.669,.747,-.018),t(-.644,.722,0),t(-.421,.722,.002),t(-.336,.722,.005),t(.34,.722,.005),t(.627,.722,.002),t(.654,.735,-.007),t(.671,.792,-.031)],.0037,U,5);let a=Q(0,.769,u.rear+.019);r.pipe(a(0,0,-.017),a(0,0,.006),.014,G,12),n.box(...a(0,0,.007),.004,.016,.002,U);let o=Q(.473,.764,u.rear+.022,1,.246);if(q(r,o,.254,.041,.005,K,.006),gh(i,o,.241,.033,eo(265,904,201,41),.009),c&&!e.coachbuilt&&!u.early)_h(n,m,1.453,.235,.03,-.064,.005,d),q(n,m,1.441,.218,.021,1909287,.005),J(r,m,1.453,.235,.03,.011,.01,G,4,.005),J(r,m,.558,.148,.011,.005,.01,K,3,.018);else if(!c){let t=Y(e,0,`Rear apron`).paint;J(t,m,.654,.197,.017,.018,-.019,0xf1f2f3,3,.002),J(t,m,.616,.169,.012,.007,-.006,0xd9dadc,2,-.013)}}if(!(u.early||e.coachbuilt||e.custom?.rearLamps))for(let e of[-1,1]){let t=l?.662:c?.521:.526,i=(n,r,i)=>m(e*(t+n),r,i-(l?.013:0)),u=l?.17:c?.341:.382,f=l?.261:c?.166:.174;_h(n,i,u+.016,f+.016,.016,-.058,.015,d),q(n,i,u+.016,f+.016,.016,U,.013),J(c?r:n,i,u+.011,f+.011,.016,.007,.009,c?G:no,3,.015),q(n,i,u-.004,f-.004,.009,4328978,.024);let p=(e,t,n,r,a,o=H)=>q(e,(e,r,a)=>i(e+t,r+n,a),r,a,.005,o,.029,d?1:3);if(l)p(o,0,.083,.144,.071),p(o,-.039,-.041,.068,.168),p(a,.035,-.014,.071,.11,ro),p(s,.035,-.099,.07,.05);else if(c){if(p(a,.113,0,.092,.143,ro),p(o,-.034,.046,.19,.054),p(s,-.006,-.014,.134,.059),p(o,-.102,-.017,.052,.101),p(o,-.031,-.058,.189,.026),!d){q(n,(e,t,n)=>i(e-.195,t,n),.061,.157,.009,no,.023);for(let e=-3;e<=3;e++)r.box(...i(-.198,e*.019,.026),.036,.003,.005,K)}}else p(o,0,.04,.356,.072),p(a,.102,-.039,.152,.074,ro),p(s,-.033,-.039,.109,.074),p(o,-.137,-.039,.081,.074,0xbec2c5),J(r,i,u-.006,f-.006,.011,.003,.002,K,3,.023);if(!d)for(let e of[-1,1])r.pipe(i(e*(u*.5-.008),0,.021),i(e*(u*.5-.008),0,.031),.0039,K,7)}}function ag(e){let t=e.custom||{};if(e.size.early)ph(e);else if(e.coachbuilt){let[,n,r]=e.size.lamp;if(gh(Y(e,0,`Grille crest`).decals,Q(0,n,r,-1,.055),.049,.077,eo(482,903,78,116),.041),!e.cfg.tow&&!e.cfg.kit&&!t.noFront&&e.cfg.vinyl!==2){let t=e.size.nose;e.trim.pipe([.442,.29,-1.577],[.442,.281,t+.014],.012,io),e.metal.ring([.442,.248,t+.018],[0,0,1],.036,.008,0xde321c,14,5)}}else rg(e);let n=e.cfg.kit===3;if((n||e.cfg.lights===2)&&!t.frontLamps&&!t.noFront){let t=Y(e,0,`Rally lights`);for(let r of[-1,1])ng(t,(n?.099:.269)*r,!1),n&&ng(t,.297*r,e.cfg.lights!==2)}if(ig(Y(e,6,`Rear trim`)),e.size.early)mh(e);else for(let n of[!0,!1]){if(!(n?t.frontLamps:t.rearLamps))continue;let{trim:r,metal:i}=Y(e,0,n?12:21),[a,o,s]=n?e.size.lamp:e.size.tailLamp,c=n?.364:e.wagon?.151:e.classic?.323:.364,l=n?.162:e.wagon?.239:.146;for(let t of[-1,1]){let u=Q(t*(n?e.classic?.54:.55:e.wagon?a:.525),n?o:.615,s,n?-1:1,n?.055:e.wagon?.318:0);q(r,u,c,l,.014,U,.012),J(r,u,c,l,.014,.011,-.006,no,2,.017);for(let e of[-1,1])i.pipe(u(e*(c/2-.01),0,.012),u(e*(c/2-.01),0,.019),.004,K,6)}}for(let n of[!0,!1]){let r=n?t.noFront:t.noRear;if(r){let{trim:t,metal:r}=Y(e,0,n?`Front apron`:`Rear apron`),i=n?e.size.front:e.size.rear,a=n?-1:1;for(let e of[-1,1])t.box(.416*e,.367,i-a*.018,.082,.054,.072,W),r.pipe([.416*e,.367,i],[.416*e,.367,i+a*.025],.013,K,6)}else e.cfg.kit||(e.size.early?hh(e,n):e.coachbuilt||eg(e,n));e.cfg.tow&&fh(Y(e,0,n?30:31),n),tg(Y(e,!n&&e.wagon?6:0,n?r?`Front apron`:`Front plate`:`Rear plate`),n)}}var og=[`paint`,`trim`,`metal`,`emissive`,`brakes`,`reversing`,`beam`],sg=Float32Array.from({length:256},(e,t)=>new I().setRGB(t/255,0,0).convertSRGBToLinear().r);function cg(e,t=!1){let n=new DataView(e);if(n.getUint32(0)!==(t?0x42415931:0x424c5432))throw Error(`Unknown panel library`);let r=[[],[],[]],i=6;for(let e=n.getUint16(4,!0);e>0;e--){let e=n.getUint8(i),a=n.getUint8(i+1),o=n.getUint8(i+2),s=n.getUint16(i+3,!0),c=n.getUint16(i+5,!0),l=n.getUint8(i+7);i+=8;let u=i,d=i+14*s;if((i=d+c*2)>n.byteLength||!s||!c||c%3||!og[a]||(t?l<40||l>66:!l||l>33)||e<1||e>7||o>>2>(t?1:6)||o>>2==6&&l!==2&&l!==23||t&&a>2)throw Error(`Broken panel`);for(let e=u+6;e<d;e+=14)if(!(n.getUint8(e)|n.getUint8(e+1)|n.getUint8(e+2)))throw Error(`Missing normal`);let f={v:n,kind:og[a],section:l,joint:o>>2,flags:o&3,count:s,length:c,start:u,indices:d};for(let e=0;e<c;e++)if(n.getUint16(d+2*e,!0)>=s)throw Error(`Broken index`);for(let t=0;t<3;t++)e&1<<t&&r[t].push(f)}let a=t?og.slice(0,3):og,o=t?[0,1]:[0,1,2,3,4,5,6];if(i!==n.byteLength||r.some(e=>a.some(t=>!e.some(e=>e.kind===t))||o.some(t=>!e.some(e=>e.joint===t))))throw Error(`Incomplete panel library`);return r[3]=r[1],r}function lg(e,t,n=!1){let r=e.custom||{},i=e.size?.early,a=new I(e.cfg.lights===1?0xd2eeff:0xffdfa0);for(let{v:o,kind:s,section:c,joint:l,flags:u,count:d,length:f,start:p,indices:m}of t){if(u&1&&e.low&&!n||u&2&&e.cfg.vinyl===2||c===30&&(e.cfg.kit||r.noFront||i)||(c===31||c===33)&&(e.cfg.kit||r.noRear||i)||(c===12||c===13)&&(r.frontLamps||i)||(c===21||c===22)&&(r.rearLamps||i)||c===8&&(r.mirrors||i)||i&&[7,10,11,20,32].includes(c))continue;let t=s===`beam`,h=e.piece?.(l,c)??e,g=t?h.emissive:h[s],_=g.p.length/3,v=p;for(let e=0;e<d;e++,v+=14){g.p.push(o.getInt16(v,!0)/1e4,o.getInt16(v+2,!0)/1e4,o.getInt16(v+4,!0)/1e4);let e=o.getInt8(v+6),n=o.getInt8(v+7),r=o.getInt8(v+8),i=1/Math.sqrt(e*e+n*n+r*r);g.n.push(e*i,n*i,r*i),t?g.col.push(a.r,a.g,a.b):g.col.push(sg[o.getUint8(v+9)],sg[o.getUint8(v+10)],sg[o.getUint8(v+11)]),g.uv.push(o.getUint8(v+12)/255,o.getUint8(v+13)/255)}for(let e=0;e<f;e++)g.idx.push(_+o.getUint16(m+2*e,!0))}}async function ug(e=!1,t=!1){if(typeof DecompressionStream!=`function`)return null;let n=new AbortController,r=setTimeout(()=>n.abort(),7500);try{let r=e?new URL(new URL(`service-bay-C8p_0K9s.bin`,import.meta.url).href,``+import.meta.url):new URL(new URL(`coachwork-at4IzDDx.bin`,import.meta.url).href,``+import.meta.url);t&&r.searchParams.set(`retry`,`1`);let i=await fetch(r,{signal:n.signal,cache:t?`reload`:`default`});if(!i.ok||!i.body)return null;let a=i.body.pipeThrough(new DecompressionStream(`gzip`));return cg(await new Response(a).arrayBuffer(),e)}catch{return null}finally{clearTimeout(r)}}function dg(e,t,n,r,i={}){let a=new le({vertexColors:!0,side:2,envMap:e,combine:1,reflectivity:n,color:t,shininess:r,specular:6714234,...i});return a.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <envmap_fragment>`,tr.envmap_fragment.replace(/reflectivity/g,`(reflectivity+(1.0-reflectivity)*0.76*pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),4.0))`))},a}function fg(){return L(256,512,e=>{let t=e.createImageData(256,512),r=t.data;for(let e=0;e<512;e++)for(let t=0;t<256;t++){let i=4*(e*256+t),a=Math.abs(t-128),o=Math.abs(e-256),s=Math.hypot(Math.max(0,a-56),Math.max(0,o-181)),c=1-n(6,68,s),l=1-n(5,20,Math.hypot(a-67,o-116));r[i]=r[i+1]=r[i+2]=255,r[i+3]=Math.round(255*Math.max(l,c))}e.putImageData(t,0,0)})}function pg(e,t,n,r){let i=new at({uniforms:{sunShift:{value:new F},steering:{value:new cr(1,0,1,0)},shift:{value:new F},stripped:{value:!1}},transparent:!0,depthWrite:!1,vertexShader:`
      varying vec2 q;
      void main(){
        q=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec2 q;
      uniform vec3 sunShift;
      uniform vec4 steering;
      uniform vec3 shift;
      ${n?`uniform bool stripped;`:``}
      float contact(vec2 p,vec2 halfSize,float blur){
        vec2 d=max(vec2(0.),abs(p)-halfSize);
        return 1.-smoothstep(.0,blur*blur,dot(d,d));
      }
      void main(){
        vec2 floorPt=q-vec2(0.,${t.center});
        float soft=contact(floorPt+sunShift.xy,vec2(.55,1.57),.88);
        // The dark centre falls off before the reflection of the rocker.
        float ao=contact(floorPt,vec2(.418,1.531),.59);
        float front=q.y-${`(`+m[0]+`)`};
        float rear=q.y-${m[1]};
        ${n?`
        if(stripped){
          // Local occlusion follows the two axles, gearbox and centre shaft.
          // Only compile this code in the on-demand inspection shader.
          float beam=contact(vec2(q.x,min(abs(front),abs(rear))),vec2(.56,.02),.34);
          float motor=contact(vec2(q.x,front),vec2(.14,.29),.41);
          float gear=contact(floorPt+vec2(0.,.26),vec2(.045,1.15),.3);
          float diff=contact(vec2(q.x,rear),vec2(.09,.14),.28);
          ao=max(max(beam*.58,motor*.86),max(gear*.49,diff*.77));
          soft*=.26;
        }`:``}
        front-=shift.y;rear-=shift.z;
        bool turn=abs(front)<abs(rear);
        vec2 w=vec2(q.x-sign(q.x)*(shift.x+ (turn?${ui(r,0)}:${ui(r,1)})),turn?front:rear);
        if(turn){
          vec2 sc=q.x<0.?steering.xy:steering.zw;
          w=vec2(dot(sc,w),dot(vec2(-sc.y,sc.x),w));
        }
        vec2 tire=w*vec2(6.27,4.89);
        float r2=dot(tire,tire);
        float tyre=1./(1.+r2*r2);
        float footprint=contact(w,vec2(.096,.091),.078);
        float opacity=1.-(1.-.815*ao)*(1.-soft*sunShift.z)*(1.-.916*tyre)*(1.-.975*footprint);
        gl_FragColor=vec4(mix(vec3(.006,.009,.018),vec3(.0002,.0005,.001),tyre),opacity);
        #include <colorspace_fragment>
      }`}),a=new pe(n?5.2:3.92,5.98);a.rotateX(-Math.PI/2),a.translate(0,.018,t.center);let o=new he(a,i);return o.renderOrder=1,e.add(o),o}function mg(e,t,n,r=!1,i=!1,a=null){let c=new P,u=new P,d=new P,f=s(t),p=hr(f),g={...f},_=h(f),v=o[g.paint][1];p.arches&&(g.shell=p.arches===1?2:3),p.rims&&(g.wheels=p.rims+6);let y=n.env,b=ne(g.model),x=n.coachwork?.[g.model],S={paint:new R(dg(y,v,.043,138,{specular:4608610})),trim:new R(a?new le({vertexColors:!0,side:2,specular:4278610,shininess:36}):ca()),driver:new R(ca()),metal:new R(dg(y,0xffffff,.69,117,{specular:0x98a4ac})),size:b,custom:p,glass:new R(dg(y,[924978,1055013,461586][p.tint],.15,121,{transparent:!0,opacity:[.649,.79,.93][p.tint],depthWrite:!0,specular:3950418})),decals:new R(ca({map:_a(g,i?`far`:r),alphaTest:.42,alphaToCoverage:!0,polygonOffset:!0,polygonOffsetFactor:-.3,polygonOffsetUnits:-1})),emissive:new R(z()),brakes:new R(z({color:0xd62012})),reversing:new R(z({color:0xbfc5c8})),classic:g.model===1||b.early,wagon:g.model===2,coachbuilt:!!x,workshop:!!(a&&x&&!r),low:r,cfg:g};x&&g.vinyl!==2&&(S.printOnSteel={value:S.decals.mat.map});let C=cp(S,n);up(S.emissive.mat,S.classic,n.ice,S.workshop),lp(S.brakes.mat),lp(S.reversing.mat);for(let e of[S.paint,S.trim,S.metal,S.glass,S.decals])nm(e.mat,n.ice);let w=rm(d,g,n.ice);c.add(u),u.add(d),e.add(c),u.position.z=-m[0]-l*(1-_.front);let T=new P;d.add(T);let E=S.workshop?null:new sp(b,S.paint.mat),D=am(d,S,i?n.ice:null,!0);for(let e of d.children)e.isMesh&&e!==w&&E?.attach(e);let O=r?null:td(d,n),k,A,j,M,te=()=>{if(i){let e=S.decals.mat.map;S.decals.mat.map=_a(g,!0),S.printOnSteel&&(S.printOnSteel.value=S.decals.mat.map),e.dispose()}let e=S.workshop?a.movingPanels(S):null;sl(S),lh(S),ag(S),x&&lg(S,x,r&&!i),e&&(a.furnish(S),lg(S,a.parts[g.model]),M=e(T,O.linkage));for(let t of Object.values(S)){if(!(t instanceof R))continue;let n=e?null:t.finish(T);n&&t!==S.driver&&t!==S.glass&&E?.attach(n),n&&t===S.driver&&(k=n,j=th(n,t.joints),t.joints=null),t.p=t.n=t.col=t.idx=t.uv=null}A=_m(u,g,sm(n,g.wheels===4),r,S.metal.mat,S.workshop)};i?(T.visible=!1,D(!0)):te();let re=null;S.workshop&&a.light?.(u,[S.paint.mat,S.trim.mat,S.metal.mat,S.decals.mat],n.sunShadow.uniforms);let ie=pg(u,b,S.workshop,g);c.name=`ВАЗ-`+_.id;let N=new F,ae={group:c,coachbuilt:S.coachbuilt,get fullDetail(){return S.coachbuilt&&T.visible&&c.visible},nearAllowed:!0,dents:E,swing:M,body:d,cfg:f,custom:p,shadow:ie,beams:w,center:u.position.z,windscreen:O,update(e,t,a,o=!1,s=0,l=null){E?.set(l?.show?l.inspection?0:l.parkedDents:e.dents),C(e,s,l?.show),l&&O?.update(s,o,l,e),o&&!r&&(re??(re=ip(d,n,g))),re?.update(e,o,l,s),k&&(k.visible=!o),S.decals.mat.visible=!o,S.glass.mat.visible=!o,c.position.set(e.x,0,e.z),c.rotation.y=-e.yaw;let u=ee(e,g.springs);d.rotation.set(u.pitch,0,u.roll),d.position.y=u.y,N.copy(t.position).sub(c.position);let f=N.lengthSq();if(r){let e=l?.plan?.cars??l?.performance??2,n=i?[16,22,28][e]:e===0?20:32,r=(l?.px||0)*.5*t.projectionMatrix.elements[5],a=i?[68,51,42][e]:e===0?59:36,o=Math.max(n,r/a),s=ae.nearAllowed&&f<(T.visible?o*1.085:o)**2;s&&!A&&(!l||l.detailBudget>0?(l&&l.detailBudget--,te()):s=!1),s!==T.visible&&(T.visible=s,D(!s))}A?.(e,T.visible&&!o,M?.axles),T.visible&&!o&&j?.(e);let m=Math.cos(e.yaw),h=Math.sin(e.yaw),_=Math.max(e.brake,e.hand);S.brakes.mat.color.set(M?.separation?9245198:_>.19?0xff4931:0xdc160d),S.reversing.mat.color.set(e.gear<0?0xfff9db:9149087);let v=n.ice.dusk.value;w.visible=!o&&!(p.frontLamps&&p.rearLamps)&&f<115**2&&!M?.separation&&!M?.stripped;let y=w.material.uniforms;y.brake.value=_,y.cones.value=+((!l?.show||v>.22)&&(!i||f<5625)),ie.visible=f<9025&&!o;let b=ie.material.uniforms;M&&(b.shift.value.fromArray(M.axles),b.stripped.value=M.stripped),b.sunShift.value.set(.47*(a.x*m+a.z*h),.47*(-a.x*h+a.z*m),(l?.plan?.shadow===0?.38:.16)-.092*v),b.steering.value.set(Math.cos(e.steerL),Math.sin(e.steerL),Math.cos(e.steerR),Math.sin(e.steerR))},dispose(){O?.dispose(),re?.dispose?.(),da(c)}};return ae}var hg={x:0,z:0,vx:0,vz:0,v:0,off:0,yaw:0,roll:0,pitch:0,steerL:-.27,steerR:-.25,frontSpin:0,rearSpin:0,brake:0,hand:0,gear:1,speed:0,spin:0,beta:0},gg=[{name:`Рассвет`,tint:0xfff8f2,fog:0xced7de,sun:0xffdbac,power:2.03,top:0xe6f1ff,fill:1.94,snow:0xcbdbec,dir:[.71,.117,.703],flakes:.34},{name:`День`,tint:0xc7e7ff,fog:0xb0cfe3,sun:0xfff6e3,power:1.58,top:0xd7eeff,fill:2.32,snow:0xccdfef,dir:[.6,.41,-.82],flakes:.87},{name:`Закат`,tint:0xffbca1,fog:0xf2bfa4,sun:0xffad70,power:2.32,top:0xc8daff,fill:1.75,snow:0xcfc9e0,dir:[-.34,.11,-.93],flakes:.22},{name:`Ночь`,tint:3493240,fog:3491938,sun:0xa4c5ff,power:.57,top:0xc1d5ff,fill:.58,snow:3162462,dir:[-.71,.263,.68],flakes:.67},{name:`Сумерки`,tint:0x98bdd9,fog:5401993,sun:0xffe6ce,power:1.42,top:0xdceaff,fill:1.51,snow:0x9aafc8,dir:[-.59,.23,-.78],flakes:.36}];function _g(e){if(e!==`lake`){let t=new sn(new Uint8Array([...e===`nor_gl`?[128,128,255]:[132,132,132],255]),1,1);return t.needsUpdate=!0,t}let t=document.createElement(`canvas`);t.width=256,t.height=128;let n=t.getContext(`2d`),r=n.createLinearGradient(0,12,0,62);return r.addColorStop(0,`#5e82ac`),r.addColorStop(.7,`#c0d1df`),r.addColorStop(1,`#f4f3ec`),n.fillStyle=r,n.fillRect(0,0,256,128),new sr(t)}async function e_(e,t){let n;try{return await Promise.race([e.loadAsync(`./`+t+`.webp`),new Promise((e,t)=>{n=setTimeout(t,4500)})])}catch{return _g(t)}finally{clearTimeout(n)}}async function t_(){let e=new un,[t,n,r]=await Promise.all([`lake`,`nor_gl`,`disp`].map(t=>e_(e,t)));t.colorSpace=ft,t.wrapS=pt;for(let e of[n,r])e.wrapS=e.wrapT=pt,e.anisotropy=1;let i={sky:t,normal:n,disp:r,glow:ua(),contact:fg()};for(let e of Object.values(i))e.userData.shared=!0;return i}function n_(e,t){let n=new F,r=new de(0xd3ecff,9608117,1.65),i=new lr(0xffd6a0,2),a=new lr(0xc1defe,.64);e.add(r,i,a);let o=new at({depthTest:!0,depthWrite:!1,side:1,uniforms:{panorama:{value:t.sky},uSun:{value:n},tint:{value:new I},fogTint:{value:new I},warm:{value:1},night:{value:0},twilight:{value:0}},vertexShader:`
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
        vec3 sky;
        float dl=distance(d,uSun);
        // Uniform branches. Dusk and night used to discard the entire
        // daytime sun calculation for every visible and reflected pixel.
        if(twilight>.5) {
          float band=1.-smoothstep(.012,.59,d.y);
          vec3 blue=mix(vec3(.029,.082,.163),vec3(.158,.247,.338),band);
          float cloud=dot(tex,vec3(.26,.61,.13));
          sky=blue*(.65+.69*cloud)+tex*vec3(.054,.058,.062);
          sky+=vec3(.29,.127,.052)*exp(-abs(d.y-.055)*12.)*exp(-dl*1.75);
          sky=mix(sky,fogTint,.68*(1.-smoothstep(.0,.095,d.y)));
        }else if(night>.5) {
          float aa=max(.001,fwidth(dl)*.67);
          float disk=1.-smoothstep(.024-aa,.024+aa,dl);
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
        }else {
          vec3 base=tex*tint*1.21;
          sky=mix(base, vec3(.20,.40,.71)*tint, smoothstep(.06,.59,d.y)*.47);
          float strip=exp(-abs(el)*6.);
          sky+=vec3(.98,.32,.09)*strip*warm*(.04+.32*exp(-dl*2.));
          sky=mix(sky,fogTint,.76*(1.-smoothstep(-.05,.082,d.y)));
          float aa=max(.001,fwidth(dl)*.67);
          float disk=1.-smoothstep(.017-aa,.017+aa,dl);
          sky+=vec3(1.,.53,.19)*((exp(-dl*8.)*.74+exp(-dl*29.)*.8)*warm + .17*exp(-dl*11.));
          sky+=disk*vec3(2.,1.27,.86);
          sky+=vec3(1.,.61,.26)*exp(-length(vec2(ang*1.7,(d.y-uSun.y)*25.))*1.6)*warm*.13;
        }
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`}),s=new he(new or(1,32,16),o);s.renderOrder=20,s.frustumCulled=!1,e.add(s);let c=new ln(128,{generateMipmaps:!0,minFilter:nt});t.env=c.texture,t.env.userData.shared=!0;let l=new mn(.15,1100,c);function u(t=0){let s=gg[t];e.fog=new ue(s.fog,[.00365,.00451,.00372,.00515,.00528][t]),e.background=new I(s.fog),n.set(...s.dir).normalize(),i.color.set(s.sun),i.intensity=s.power,i.position.set(n.x,Math.max(.31,n.y),n.z).normalize().multiplyScalar(150),a.position.set(-n.x,.4,-n.z).multiplyScalar(80),r.color.set(s.top),r.intensity=s.fill,a.intensity=t===3?.42:.64;let c=o.uniforms;c.tint.value.set(s.tint),c.fogTint.value.set(s.fog),c.warm.value=[.63,.18,1.08,0,.08][t],c.night.value=+(t===3),c.twilight.value=+(t===4)}return u(0),{sun:n,set:u,sky:s,capture:l,cube:c}}var r_=o.map(([,e])=>new I(e));function i_(e,t,n,r,i){e.set(-n/r,t/r,t/i,n/i)}function a_(e,t,r,i,a=0){let o=e.carLight.value[t],s=e.headSpot.value[t],c=ne(r),l=(i.x-o.x)*o.z+(i.z-o.y)*o.w,u=l>0,[d,f,p]=u?c.lamp:c.tailLamp,m=o.x-p*o.z-i.x,h=o.y-p*o.w-i.z,g=Math.sqrt(m*m+h*h),_=r_[a]??r_[0],v=(o.x-i.x)**2+(o.y-i.z)**2,y=n(.62,4.6,v)*(1-n(961,4225,v));e.coats.value[t].set(_.r,_.g,_.b,y);let b=(u?1:-1)*(l+p)/Math.max(.01,g),x=n(.01,.57,b)*(1-n(23,47,g));if(s.set(0,0,0,0),!x||i.y<=0||(u?!e.beam.value[t].y:e.beam.value[t].w<0))return;let S=i.y/(i.y+f);s.set(i.x+S*m,i.z+S*h,S*d,(u?1:-1)*x);let C=g/(i.y+f);i_(e.headAxes.value[t],m/g,h/g,.086+S*.112+g*.006,.17+Math.min(2.4,.065*C+.012*C*g));let w=e.headAxes.value[t],T=e.beam.value[t],E=e.headColor.value[t],D=-o.w*s.z,O=o.z*s.z;e.headGap.value[t].set(D*w.x+O*w.y,D*w.z+O*w.w);let k=e.dusk.value;if(u)E.set(1-.48*T.x,.805+.01*T.x,.571+.429*T.x).multiplyScalar(x*T.y*(.73+1.65*k));else{let e=.183+.53*k+.96*T.z;E.set(e+.89*T.w,.029*e+.86*T.w,.007*e+.635*T.w).multiplyScalar(x)}}function o_(e,t,n,r,i,a){let o=t.y/(t.y+.53),s=t.x+(n.x-t.x-.28*n.z)*o,c=t.z+(n.y-t.z-.28*n.w)*o;if(a.set(0,0,0),i){e.iceX=s,e.iceZ=c;return}let l=e.iceX-s,u=e.iceZ-c;if(!(l*l+u*u<2.25))return;let d=r.elements;a.set(d[0]*l+d[8]*u,d[1]*l+d[9]*u,d[3]*l+d[11]*u)}function s_(){let e=()=>({value:Array.from({length:4},()=>new cr)});return{coats:e(),shifts:{value:Array.from({length:4},()=>new F)},held:{value:0},headSpot:e(),headAxes:e(),headGap:{value:Array.from({length:4},()=>new nn)},headColor:{value:Array.from({length:4},()=>new F)},towerSpot:e(),towerAxes:e(),towers:{value:0},glints:{value:1}}}var c_=class{constructor(){this.local=[],this.visible=[]}update(e,t,r,i){let a=this.local,o=this.visible;a.length=o.length=0;let s=r.position;r.updateMatrixWorld();let c=r.matrixWorldInverse.elements,l=r.projectionMatrix.elements,u=i.dusk.value;for(let r of e){let e=(r.x-t.x)**2+(r.z-t.z)**2;if(r.d2=e,a.length<3||e<a[2].d2){let t=Math.min(a.length,2);for(;t&&e<a[t-1].d2;)a[t]=a[t-1],t--;a[t]=r}if(u<=.2||s.y<=0)continue;let i=r.x-s.x,d=r.z-s.z,f=s.y/(r.h+s.y),p=f*i,m=f*d,h=-(c[2]*p-c[6]*s.y+c[10]*m);if(h<.01)continue;let g=l[0]*(c[0]*p-c[4]*s.y+c[8]*m)/h-l[8];if(Math.abs(g)>1.65)continue;let _=l[5]*(c[1]*p-c[5]*s.y+c[9]*m)/h-l[9],v=Math.sqrt(i*i+d*d),y=(1-n(.89,1.65,Math.abs(g)))*(1-n(.94,2.7,Math.abs(_)))*(1-n(56,165,v))/(1+157e-6*v*v+.16*g*g);if(!y||v<.02||o.length>=5&&y<=o[4].brightness)continue;r.brightness=y,r.range=v,r.project=f;let b=Math.min(o.length,4);for(;b&&y>o[b-1].brightness;)o[b]=o[b-1],b--;o[b]=r}for(let e=0;e<2;e++){let t=a[e],n=i.fixtures.value[e];t?n.set(t.x,t.h,t.z):n.set(0,120,0)}let d=o[4]?.brightness||0;i.towers.value=Math.min(4,o.length);for(let e=0;e<i.towers.value;e++){let t=o[e],r=t.range,a=t.project,c=t.x-s.x,l=t.z-s.z,u=r*a,f=t.brightness*n(0,.056,t.brightness-d);i.towerSpot.value[e].set(s.x+a*c,s.z+a*l,f,+!!t.cool),i_(i.towerAxes.value[e],c/r,l/r,.073+.48*a+.016*u,.59+.173*u+Math.min(9,.057*u*r/(t.h+s.y)))}}};function*l_(e,t){let n=e.sprint?Math.ceil(e.runIn*t/e.ds):0,r=e.sprint?Math.ceil(e.runOut*t/e.ds):0;for(let t=n;t>0;t--)yield-e.runIn*t/n;for(let n=0;n<e.n*t;n++)yield n*e.ds/t;yield e.length;for(let t=1;t<=r;t++)yield e.length+e.runOut*t/r}function u_(e,t){let n=[];for(let r of l_(e,2)){let i=e.at(r,t*e.half);n.push({...i,rx:t*Math.cos(i.yaw),rz:t*Math.sin(i.yaw),s:r})}return n}function d_(e){let t=new R,r,i,a;for(let o of l_(e,1)){let s=e.sprint?Math.min(o+e.runIn,e.length+e.runOut-o):1/0,c=-.065*(1-n(0,5,s)),l=e.at(o,-e.half-1.72),u=e.at(o,e.half+1.72),d=[l.x,c,l.z],f=[u.x,c,u.z],p=o/24;r&&t.quad(r,i,f,d,0xffffff,[[0,a],[1,a],[1,p],[0,p]]),r=d,i=f,a=p}return t.make()}function f_(){return L(1024,1024,(e,t,n)=>{let r=D(432);e.fillStyle=`#7f0000`,e.fillRect(0,0,t,n);for(let i=0;i<14e3;i++){let i=r()*t,a=r()*n,o=r()**4*10+.7;e.fillStyle=`rgba(`+(r()<.54?255:0)+`,0,0,`+(.03+r()*.22)+`)`,e.fillRect(i,a,o*.5,o*.6)}e.lineCap=`round`;for(let i=0;i<178;i++){let i=r()*t,a=r()*n,o=r()*f,s=Math.cos(o),c=Math.sin(o),l=20+r()**2*234,u=(r()-.5)*l*.16,d=2+Math.floor(r()*6);for(let t=0;t<d;t++){let n=t*1.97+r()*1.84,o=r()*.56,d=Math.min(1,o+.16+r()*.71);e.beginPath();for(let t=0;t<7;t++){let f=o+(d-o)*t/6,p=n+u*f*f+.34*r();e.lineTo(i+s*f*l-c*p,a+c*f*l+s*p)}e.lineWidth=.54+r()*.76,e.strokeStyle=`rgba(178,255,0,`+(.11+r()*.52)+`)`,e.stroke()}}function i(t,n,a,o,s){for(let c=0;c<o;c++){let l=1-c/o,u=(3+r()*24)*Math.min(s,1.4);a+=(r()-.5)*.87;let d=Math.sin(a)*u,f=Math.cos(a)*u;e.beginPath(),e.moveTo(t,n),e.lineTo(t+d,n+f),e.lineWidth=.55+s*l*2.3,e.strokeStyle=`rgba(28,0,88,`+.59*l+`)`,e.stroke(),e.lineWidth=.41+s*l*.7,e.strokeStyle=`rgba(198,255,0,`+.82*l+`)`,e.stroke(),t+=d,n+=f,s>1&&r()<.32&&i(t,n,a+(r()<.5?-1:1)*(.61+r()),6,s*.42)}}for(let e=0;e<11;e++){let e=90+r()*(t-180),a=90+r()*(n-180),o=r()*f;i(e,a,o,12,1.62),i(e,a,o+Math.PI*.92,9,1.15),i(e,a,o+Math.PI*1.35,6,.83)}for(let i=0;i<108;i++){let i=r()*t,a=r()*n;for(let t=0;t<19;t++){let t=r()*f,n=r()**2*24,o=.36+1.98*r()**4;e.beginPath(),e.arc(i+Math.cos(t)*n,a+Math.sin(t)*n,o,0,f),e.fillStyle=`rgba(206,235,0,`+(.08+.45*r())+`)`,e.fill()}}for(let i=0;i<18;i++){let i=380+r()*1700,a=r()*f,o=r()*t+Math.cos(a)*i,s=r()*n+Math.sin(a)*i;for(let t=0;t<6;t++)e.beginPath(),e.arc(o,s,i+t*2.5,0,f),e.strokeStyle=`rgba(90,0,255,`+(.047+r()*.15)+`)`,e.lineWidth=1+r()*4,e.stroke()}},{srgb:!1,repeat:!0})}var p_=`
  uniform mat4 uMatrix;
  varying vec2 vUv;
  varying vec3 p;
  varying vec4 refl;
  void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    vUv=uv;
    refl=uMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,m_=`
  varying vec2 vUv;
  varying vec3 p;
  varying vec4 refl;
  uniform sampler2D scratches, snowNormal, heightTex, mirrorTex;
  uniform vec3 sun, snowColor,fogColor,sunTint;
  uniform float surface,mirrorPower,haze;
  ${tm}
  ${hs}
  uniform vec3 poles, rink, fixtures[2];
  uniform float clock;
  uniform float workshopFloor;
  uniform vec2 bayAxis;

  
  uniform int towers;
  uniform float glints,held;
  uniform vec3 shifts[4],headColor[4];
  uniform vec2 headGap[4];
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
      vec2 space=headGap[i];
      light+=headColor[i]*(filament(d+space)+filament(d-space));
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
    vec2 tilt=n*(.034+strata*.061)+tiny*(.019+.048*strata);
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
    float polish=.504+.449*fres-.186*strata;
    if(mirrorPower>.5){
      vec2 st=(refl.xy+shift.xy)/max(refl.w+shift.z,.0001);
      // Ripple-free distortion fixed to the ice. Use the mip chain for
      // roughness instead of a separate full-screen blur on each frame.
      st+=(iceN.xz+vec2(micro.r-.5,grain.r-.5)*.034)*vec2(.286,.44);
      vec2 crop=min(st,1.-st);
      polish*=smoothstep(-.005,.033,min(crop.x,crop.y));
      float lod=1.58+powder*1.72+strata*3.07+.36*grain.r;
      reflection=textureLod(mirrorTex,clamp(st,.003,.997),lod).rgb;
    }
    vec3 R=reflect(-eye,iceN);
    float sunD=max(dot(R,sun),0.);
    // Shared integer powers for the three lobes, avoiding three per-pixel
    // exp/log pairs while keeping the same angular profile on polished ice.
    float s2=sunD*sunD, s4=s2*s2, s8=s4*s4, s16=s8*s8, s32=s16*s16;
    float s6=s2*s4, s96=s32*s32*s32, s102=s96*s6, s204=s102*s102;
    float spec=s102*.47+s204*s204*s8*s4*.86+s8*s6*.136;
    // A translucent layer of air bubbles just below the polished
    // surface diffuses bright skylight through the streaks of old snow.
    float air=smoothstep(.24,.79,.44*strata+.37*flake+.19*h);
    float blueHour=smoothstep(.19,.69,dusk)*(1.-smoothstep(.71,.98,dusk));
    vec3 bloom=snowColor*(.09+.35*blueHour)*(.33+.94*air);
    vec3 ice=mix(base,reflection,polish*mirrorPower)+bloom*(.86-.54*fres);
    ice+=sunTint*spec*(.5+micro.r*.44)*(1.05-.53*strata);
    float highlights=(grain.g+.35*micro.g);
    ice+=vec3(.31,.41,.47)*highlights*(1.+spec*.65-.82*dusk);
    ice*=1.-.21*grain.b-.092*micro.b;
    if(surface<1.5) {
      // Bands follow the track. Pairs of ruts polish the ice, with a rim
      // of loose snow that breaks up across each side of the wheel path.
      float worn=texture2D(scratches,vUv*vec2(.92,1.26)).b;
      float path=vUv.x+.097*sin(vUv.y*1.42)+.052*sin(vUv.y*.73+1.);
      float width=clamp(fwidth(path),.001,.058);
      float gap=abs(abs(path-.50)-.029)+.0019*tiny.x;
      float second=abs(abs(path-.624+.027*cos(vUv.y*2.1))-.031);
      float groove=min(gap,second);
      float rut=1.-smoothstep(.003,.013+width,groove);
      float lip=1.-smoothstep(.0,.006+width,abs(groove-.009));
      float sharp=1.-smoothstep(.002,.025,width);
      // Overlapping runs clear the packed line. Wide dark blue patches
      // alternate with powder at the edges without a new texture pass.
      float polished=(1.-smoothstep(.027,.121,groove+tiny.y*.015))*
        smoothstep(.33,.72,.44*h+.38*flake+.31*worn+.11);
      ice*=1.-.24*worn-(.113*rut-.054*lip)*sharp*(.43+grain.r);
      ice*=mix(vec3(1.),vec3(.62,.72,.79),polished);
      powder=clamp(powder*(1.-.38*rut*sharp)*(1.-.57*polished)+lip*sharp*(.006+.041*flake),0.,1.);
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
    vec3 finalColor=mix(ice,diffuse*(1.+.139*blueHour),powder*mix(.87,1.,powder));
    if(surface<1.5){
      // The road mesh extends 1.72 m underneath both banks. Follow the
      // physical shoulder in metres on every route width, including hairpins.
      float margin=(1.-edge)*poles.y+.115*(flake-.5)+.058*tiny.x;
      float toe=smoothstep(1.53,1.84,margin)*(1.-smoothstep(1.88,2.54,margin));
      float ridge=1.-smoothstep(.036,.235,abs(margin-1.6));
      finalColor*=1.-vec3(.36,.25,.13)*toe;
      finalColor+=snowColor*ridge*(.105+.25*grain.r);
    }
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
    if(workshopFloor>.5) {
      vec2 localPos = mat2(bayAxis.x,bayAxis.y,-bayAxis.y,bayAxis.x)*p.xz;
      if(abs(localPos.x)<4.61 && localPos.y<5.4 && localPos.y>-6.2)
        finalColor=finalColor*vec3(.11,.155,.19)+.19*reflection*mirrorPower;
    }
    gl_FragColor=vec4(mix(exposeSnow(finalColor),fogColor,fog),1.);
    #include <colorspace_fragment>
  }`;function h_(e,t,n,r){e.scratches=f_(),e.scratches.anisotropy=1,e.scratches.userData.shared=!0,e.poles={value:[new F(0,120,0),new F(0,120,0)]};let i={workshopFloor:{value:0},bayAxis:{value:new nn(1,0)},clock:{value:0},fixtures:e.poles,scratches:{value:e.scratches},snowNormal:{value:e.normal},heightTex:{value:e.disp},mirrorTex:{value:n.rt.texture},uMatrix:{value:n.matrix},sun:{value:t.sun},surface:{value:0},snowColor:{value:new I},fogColor:{value:new I},sunTint:{value:new I},haze:{value:.003},...function(){let e=()=>Array.from({length:4},()=>new cr);return{carLight:{value:e()},beam:{value:e()},blocker:{value:e()},lightsOn:{value:0},dusk:{value:0}}}(),...s_(),...e.sunShadow.uniforms,poles:{value:new F},rink:{value:new F},mirrorPower:{value:1}};e.ice=i;let a=new at({uniforms:i,vertexShader:p_,fragmentShader:m_,side:2}),o=new at({uniforms:{...i,surface:{value:1}},vertexShader:p_,fragmentShader:m_,side:2}),s=new he(new pe(1700,1700),a);s.rotation.x=-Math.PI/2,s.renderOrder=8,r.add(s);let c=new he(new pn,o);return c.renderOrder=7,r.add(c),{road:c,ground:s,set:function(e,t,n){let a=gg[t],o=e.arena&&!n;i.surface.value=n?2:o?3:0,o&&i.rink.value.set(e.width/2,e.depth/2,e.radius),s.position.set(n?0:e.cx,n||o?0:-.064,n?0:e.cz),i.snowColor.value.set(a.snow),i.fogColor.value.set(a.fog),i.haze.value=r.fog.density,i.sunTint.value.set(a.sun).multiplyScalar(t===3?.34:1),i.dusk.value=[.18,0,.38,1,.68][t],i.lightsOn.value=i.towers.value=0,i.poles.value.set(e.spacing*(t>=3?1:2),e.half+1.72,[.024,.024,.105,.276,.183][t]),c.visible=!n&&!o,c.visible&&(c.geometry.dispose(),c.geometry=d_(e))},light:function(e,t,r,a=0){_p(i,a,e,t.cfg,t.center,t.custom),a_(i,a,t.cfg.model,r.position,t.cfg.paint),(t.swing?.stripped||t.swing?.separation)&&(i.lightsOn.value=0),n.enabled&&o_(t,r.position,i.carLight.value[a],n.matrix,!i.held.value,i.shifts.value[a])},uniforms:i}}var g_=class{constructor(e,t){this.renderer=e,this.scene=t,this.rt=new rn(512,256,{minFilter:nt,generateMipmaps:!0}),this.cam=new dt,this.matrix=new fe,this.dir=new F,this.enabled=!0,this.restore=[],this.captures=0,this.dirty=!0}resize(e,t,n){let r=Math.min(1,(n?1024:560)/Math.max(e,t)),i=Math.max(2,Math.round(e*r)),a=Math.max(2,Math.round(t*r));(this.rt.width!==i||this.rt.height!==a)&&(this.rt.setSize(i,a),this.dirty=!0)}draw(e,t,n){if(!this.enabled)return;let r=this.cam,i=this.dir;r.position.copy(e.position),r.position.y*=-1,e.getWorldDirection(i),i.y*=-1,r.up.set(0,1,0).applyQuaternion(e.quaternion),r.up.y*=-1,r.lookAt(i.add(r.position)),r.projectionMatrix.copy(e.projectionMatrix),r.projectionMatrix.elements[8]*=-1,r.projectionMatrixInverse.copy(r.projectionMatrix).invert(),r.updateMatrixWorld(),this.matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),this.matrix.multiply(r.projectionMatrix).multiply(r.matrixWorldInverse);let a=this.restore,o=this.renderer.getRenderTarget();for(let e of t)e?.visible&&(a.push(e),e.visible=!1);n?.visible&&(a.push(n),n.visible=!1);try{this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,r),this.dirty=!1,this.captures++}finally{this.renderer.setRenderTarget(o);for(let e of a)e.visible=!0;a.length=0}}},__=[[`БОКОМ БЛИЖЕ`,`#f34a1b`,`#a82514`],[`ДВЕРЬ В ДВЕРЬ`,`#123853`,`#12b8b2`],[`СУГРОБ ПОМНИТ`,`#16305a`,`#296dba`],[`ДЕРЖИ УГОЛ`,`#f0571c`,`#932912`],[`В БАЗУ!`,`#1a2645`,`#e23a1c`],[`КУБОК БАЛТЫМА`,`#142436`,`#92572b`]];function e1(e,t,n,r){e.save(),e.translate(t,n),e.scale(r/100,r/100);let i=`#ffcb5b`,a=`#fff1ab`;for(let t of[-1,1]){e.save(),e.scale(t,1),e.strokeStyle=i,e.lineWidth=5,e.beginPath(),e.arc(0,0,77,-.75,1.69),e.stroke();for(let t=0;t<9;t++){e.save(),e.rotate(1.33-t*.255),e.translate(77,0);for(let t of[-1,1])e.fillStyle=t>0?a:i,e.beginPath(),e.moveTo(0,3),e.quadraticCurveTo(0,-13,t*19,-25),e.quadraticCurveTo(t*17,-4,0,3),e.fill();e.restore()}e.lineWidth=7,e.beginPath(),e.moveTo(29,-33),e.lineTo(53,-33),e.quadraticCurveTo(53,1,20,1),e.stroke(),e.restore()}e.fillStyle=i,e.beginPath(),e.moveTo(-35,-44),e.lineTo(35,-44),e.quadraticCurveTo(35,18,7,18),e.lineTo(7,35),e.lineTo(27,41),e.lineTo(27,48),e.lineTo(-27,48),e.lineTo(-27,41),e.lineTo(-7,35),e.lineTo(-7,18),e.quadraticCurveTo(-35,18,-35,-44),e.fill(),e.fillStyle=a,e.fillRect(-39,-49,78,8),e.fillRect(-23,-35,8,24),e.fillRect(-20,-81,40,4),e.restore()}function t1(e,t){__.forEach(([n,r,i],a)=>{e.save(),e.translate(a%2*512,(1+Math.floor(a/2))*128),e.fillStyle=r,e.fillRect(0,0,512,128);let o=a===__.length-1;if(e.fillStyle=i,e.fillRect(0,116,512,12),o)e1(e,67,62,54),t(e,n,305,66,54,337,`#fff0bd`);else{for(let t of[0,451])for(let n=0;n<2;n++){let r=t+n*23;e.beginPath(),e.moveTo(r,116),e.lineTo(r+24,0),e.lineTo(r+38,0),e.lineTo(r+14,116),e.fill()}t(e,n,254,67,67,394)}for(let t of[13,499])for(let n of[13,106])e.fillStyle=`#d1dce3`,e.beginPath(),e.arc(t,n,4,0,Math.PI*2),e.fill(),e.fillStyle=`#122534`,e.fillRect(t-2,n-2,4,4);e.restore()})}var n1=({x:e,z:t,angle:n})=>{let r=Math.cos(n),i=Math.sin(n);return(n,a,o)=>[e+r*n-i*o,a,t+i*n+r*o]};function r1(e){if(e.arena)return[{x:60,z:145.4,angle:Math.PI,print:5},...[-1,1].flatMap((e,t)=>[-50,50].map((n,r)=>({x:e*204,z:n,angle:e*Math.PI/2,print:t*2+r})))];if(e.school)return[];let t=[];function n(n,r,i){let a=i===5,o=e.at(n,r*(e.half+(a?6.75:4.9))),s={x:o.x,z:o.z,angle:o.yaw+r*(a?1.07:.92),print:i},c=n1(s);for(let t of[0,a?2.45:.3])for(let n=-5;n<=5;n++){let[r,,i]=c(n,0,t),a=e.nearest(r,i);if(Math.hypot(r-a.x,i-a.z)<e.half+.95)return!1}return t.push(s),!0}if(e.cup)for(let t=8;t<=44;t+=2){let r=e.cup.finish+t,i=Math.round(r/e.spacing)*e.spacing;if(!(Math.abs(e.delta(r,i))<9||Math.abs(e.delta(r,i-6))<8)&&(n(r,-1,5)||n(r,1,5)))break}let r=(e.cup?.spawn??0)+35,i=(e.cup?.finish??e.length)-25,a=e.cup?61:94;for(let t=r,o=0;t<i;o++,t+=a){let r=o%2?1:-1,i=(o+e.id)%5;for(let a of[0,12,-9]){let o=t+a;if(o<36||Math.abs(e.delta(o,Math.round((o+3)/e.spacing)*e.spacing-3))<12||e.clips.some(e=>Math.abs(e.s-o)<12))continue;let s=e.cup?.zones.find(e=>o>e.start-10&&o<e.end+6);if(s?n(o,-s.side,i):n(o,r,i)||n(o,-r,i))break}}return t}function i1(e,{plain:t,lit:n,flags:r,shade:i},a=e.theme){for(let o of r1(e)){let{print:e,angle:s}=o,c=e===5,l=c?2.53:.82,u=l+2.34,d=n1(o),f=(e,n,r,i,a,o,c)=>t.box(...d(e,n,r),i,a,o,c,[0,-s,0]),p=(e,t,r,i,a,o)=>n.quad(d(e,t,r),d(e+i,t,r),d(e+i,t+a,r),d(e,t+a,r),o),m=1582903,h=-4.8,g=4.8;for(let e of[-1,1])f(e*3.78,l/2,0,.13,l+.25,.16,m);f(0,l+1.17,0,9.66,2.4,.19,m),f(0,u+.065,0,9.74,.13,.34,0xe9f3ff);let _=e%2*.5,v=.75-Math.floor(e/2)*.25;if(r.quad(d(h,l,.12),d(g,l,.12),d(g,u,.12),d(h,u,.12),0xffffff,[[_+.005,v-.242],[_+.495,v-.242],[_+.495,v-.008],[_+.005,v-.008]]),a>=3)for(let e=r.col.length-12;e<r.col.length;e++)r.col[e]*=2.6;for(let e of[-1,1])p(e*3.32-1.04,u-.02,.18,2.08,.067,0xffecc5);if(c){i(o.x,o.z,10.1,6.4,-.053);for(let[e,t,n,r]of[[-1,2,1.83,0xc0ddff],[0,1,2.18,0xffbc36],[1,3,1.54,0xff8641]]){let i=e*2.68;f(i,n/2-.06,1.22,2.64,n+.12,2.08,m),f(i,n-.02,1.22,2.66,.12,2.17,r),p(i-1.27,n-.22,2.28,2.54,.08,r);let a=n-1.06;if(t!==1)for(let e of[0,1,2])p(i-.27,a+e*.31,2.29,.54,.1,r);p(i+.16,a+.31,2.29,.11,.41,r),p(i+(t===2?-.27:.16),a,2.29,.11,.41,r),t===1&&p(i-.007,a+.61,2.29,.2,.11,r)}}}}function a1(e,t,r,i=1,a=1,o=!1,s=!1){let c=[[-.48,-.085],[-.16,.017],[.08,.124],[.31,.38],[.58,.595],[1.02,.69],[1.58,.55],[2.13,.31],[3.32,.123],[4.95,-.118]],l=t.length-+!s,u=c.length,d=e.p.length/3,f=D(198+Math.round(t[0].rx*30)),p=new rt(1,0),m=o?new ut(1,0):p,h=[];for(let p=0;p<l;p++){let m=t[p],g=s?n(0,5,Math.min(m.s-t[0].s,t[l-1].s-m.s)):1,_=(.83+r()*.23+.145*Math.sin(m.s*.56)+.09*Math.sin(m.s*.204)+.067*Math.sin(m.s*1.17))*i;for(let t=0;t<u;t++){let[n,i]=c[t],o=(n+(r()-.5)*.228)*a;e.p.push(m.x+o*m.rx,i*_*(.88+.21*r())*g-.095*(1-g),m.z+o*m.rz);let f=.885+.13*r();if(e.col.push(f,f,f),e.uv.push(0,0),t<u-1&&(!s||p+1<l)){let n=d+p*u+t,r=d+(p+1)%l*u+t;e.idx.push(n,r,n+1,r,r+1,n+1)}}if(f()<(l>300?.29:.56)*g){let e=1+Math.floor(f()*(o?4:5));for(let t=0;t<e;t++){let e=f()*.78-.63,t=f()*1.27-.63,n=.046+f()**2*.151;h.push([m.x+e*m.rx-t*m.rz,Math.max(0,e*.49)+.02,m.z+e*m.rz+t*m.rx,n])}}}let g=(t,n)=>{let r=s?Math.max(0,Math.min(t,l-1)):(t+l)%l;return new F().fromArray(e.p,(d+r*u+n)*3)},_=e.opticalIndices??(e.opticalIndices=[]),v=l>500?3:2,y=[0,3,5,7,9];for(let e=0;e<l-+!!s;e+=v){let t=d+e*u,n=d+(s?Math.min(e+v,l-1):e+v>=l?0:e+v)*u;for(let e=1;e<y.length;e++){let r=y[e-1],i=y[e];_.push(t+r,n+r,t+i,n+r,n+i,t+i)}}for(let t=0;t<l;t++)for(let n=0;n<u;n++){let r=g(t+1,n).sub(g(t-1,n)),i=g(t,Math.min(u-1,n+1)).sub(g(t,Math.max(0,n-1))),a=r.cross(i).normalize();a.y<0&&a.negate(),e.n.push(a.x,a.y,a.z)}for(let[t,n,r,i]of h)e.add(i<.16?m:p,0xfafcff,t,n,r,[.37,f()*6.28,0],new F(1.2*i,.66*i,i));m!==p&&m.dispose(),p.dispose()}var o1=5,s1=class{constructor(e){this.position=e.attributes.position,this.pressure=e.attributes.uv.setUsage(fr),this.pressure.array.fill(0),this.cells=new Map,this.changed=!1;let t=this.position;for(let e=0;e<t.count;e++){if(t.getY(e)<-.045)continue;let n=Math.floor(t.getX(e)/o1)*2048+Math.floor(t.getZ(e)/o1),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(e)}}clear(){this.changed&&(this.pressure.array.fill(0),this.pressure.clearUpdateRanges(),this.pressure.needsUpdate=!0,this.changed=!1)}press(e){let t=Math.sin(e.yaw),r=Math.cos(e.yaw),i=e.spec?.bodyOffset||0,a=e.x-t*i,o=e.z+r*i,s=this.position,c=this.pressure,l=0,u=0,d=0;for(let i=Math.floor((a-3.12)/o1);i<=Math.floor((a+3.12)/o1);i++)for(let f=Math.floor((o-3.12)/o1);f<=Math.floor((o+3.12)/o1);f++){let p=this.cells.get(i*2048+f);if(!p)continue;let m=1/0,h=-1;for(let i of p){let f=s.getX(i)-a,p=s.getZ(i)-o,g=Math.abs(f*t-p*r)-.5*(e.spec?.bodyLength??4.13),_=Math.abs(f*r+p*t)-.832,v=Math.max(g,_);if(v>.57)continue;let y=1-n(-.13,.34,v),b=1-n(0,.29,Math.abs(v-.28));if(y<=c.getX(i)+.004&&b<=c.getY(i)+.008)continue;let x=(y-c.getX(i))*Math.min(1,s.getY(i)*6);x>l&&(l=x,u=s.getX(i),d=s.getZ(i)),c.setXY(i,Math.max(y,c.getX(i)),Math.max(b,c.getY(i))),m=Math.min(m,i),h=i}h>=m&&(c.addUpdateRange(m*2,(h-m+1)*2),c.needsUpdate=!0,this.changed=!0)}return l>.042?{x:u,z:d,strength:l}:null}},c1=1385017,l1=4477286,u1=0xeff6ff,d1=0xf64412,f1=0xffcf7a,p1=2542018,m1=1845300,h1=[`БОЛЬШОЙ  ЛЁД`,`СТОЯНКА`,`ЗМЕЙКА`,`КАФЕ  •  ЧАЙ`,`ТЁПЛЫЙ БОКС`,`ОЗЕРО БАЛТЫМ`];function g1(){return L(1024,1024,(e,t,n)=>{for(let[n,r]of h1.entries()){let i=n*124;e.fillStyle=n===1?`#1360ab`:n===2?`#116768`:`#101e35`,e.fillRect(0,i,t,124),e.fillStyle=`#ff5819`,e.fillRect(0,i,9,124),e.fillRect(t-9,i,9,124);for(let r of[-1,1])if(n===0||n===5)e1(e,t/2+r*432,i+61,55);else{e.save(),e.translate(t/2+r*445,i),e.transform(1,0,-.32,1,0,0);for(let t=0;t<3;t++)e.fillStyle=t%2?`#ff7545`:`#fa4211`,e.fillRect(32*t-23,9,19,106);e.restore()}e.font=`88px "Russo One", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#fafaff`,e.fillText(r,512,i+68,740)}e.clearRect(0,744,t,280),e.font=`94px "Russo One", sans-serif`,e.fillStyle=`#e0f1fc`;for(let t=0;t<y.length;t++)e.fillText(String(t+1).padStart(2,`0`),(t%10+.5)*102,817+Math.floor(t/10)*134,96)})}function _1(e){let t=new R(z({map:g1(),alphaTest:.46}));return{text:function(e,n,r,i,a,o,s=1,c=0){let l=(e,t)=>[n+Math.cos(c)*e*s*a,r+t*o,i+Math.sin(c)*e*s*a],u=1-(e*124+2)/1024,d=u-.1171875;t.quad(l(-.5,-.5),l(.5,-.5),l(.5,.5),l(-.5,.5),0xffffff,[[0,d],[1,d],[1,u],[0,u]])},number:function(e,n){let r=e%10*102/1024,i=1-(752+Math.floor(e/10)*134)/1024,a=.116,o=100/1024;t.quad(n(-.7,-3.06),n(.7,-3.06),n(.7,-4.4),n(-.7,-4.4),0xb6cede,[[r,i-a],[r+o,i-a],[r+o,i],[r,i]])},finish:()=>t.finish(e.root)}}function e0(e){let{plain:t,root:n}=e,r=new R(z({toneMapped:!1})),i=[];for(let e of[-7.65,7.65,-13,13,-51.4,51.4]){let n=Math.abs(e)>25,a=n?4.52:5.28,o=96+(n?2:0)+.4;if(Math.abs(e)<10)for(let n of[-1,1])t.box(e+n*1.24,5.84,o-.22,.125,.86,.12,l1);t.box(e,a,o,3.98,1.02,.29,m1,null,.094),t.box(e,a+.53,o,4.04,.084,.58,u1);for(let n=0;n<4;n++){let s=e+.94*(n-1.5);t.pipe([s,a,o+.135],[s,a,o+.29],.414,396564,18),t.pipe([s,a,o+.29],[s,a,o+.33],.378,l1,18);let c=r.p.length/3;r.pipe([s,a,o+.325],[s,a,o+.348],.334,m1,20);let l=r.p.length/3;r.pipe([s,a,o+.347],[s,a,o+.366],.25,l1,16),i.push({start:c,inner:l,end:r.p.length/3,k:n})}}let a=r.finish(n).geometry.attributes.color,o=-1;n.userData.signal=e=>{if(e!==o){o=e;for(let{start:t,inner:n,end:r,k:o}of i)for(let i=t;i<r;i++){let t=i>=n;o>=e?a.setXYZ(i,.019,.025,t?.06:.034):e===5?a.setXYZ(i,t?.31:.003,1,t?.6:.28):a.setXYZ(i,1,t?.13:.012,t?.04:.001)}a.needsUpdate=!0}},n.userData.signal(0)}function t0(e,t){let{plain:n,lit:r,shade:i,tires:a,flag:o,lamp:s}=e;for(let e of ie){let t=e.x,c=e.z;i(t,c,3.8,3);let l=Math.abs(t)===13;if(a(t,c,l?2.15:1.85),o(t,c,t<0?.31:2.85,l?1.08:1.37,t<0?0:1),!l)s(t,c,8.8);else{for(let e of[-1,1])n.pipe([t+.28*e,.6,c],[t+.28*e,6.61,c],.085,c1,7);for(let e=0;e<8;e++)n.pipe([t+(e%2?.28:-.28),1.32+.63*e,c],[t-(e%2?.28:-.28),1.95+.63*e,c],.052,l1,6);for(let e=0;e<3;e++)r.box(t,2.04+.38*e,c,.73,.194,.742,e%2?u1:d1);for(let e of[-1,1])n.pipe([t,5.25,c],[t-Math.sign(t)*2.84,6.45,c+e*.295],.081,l1),r.box(t,6.18,c+.38*e,.833,.206,.257,f1)}}for(let e of[-1,1]){let i=e*9.74;for(let a of[-1,1]){let o=96+a*.28;for(let t of[6.54,7.48])n.pipe([e*5.16,t,o],[e*14.32,t,o],.108,l1);n.pipe([e*12.95,4.42,o],[e*9.9,6.54,o],.095,c1),t.text(a>0?e<0?0:5:1,i,6.95,96+a*.425,9.24,1.39,a);for(let t=0;t<4;t++)r.box(e*(10.17+.55*t),6.08,96+a*.318,.34,.18,.18,a>0?p1:f1)}n.box(i,6.95,96,9.38,1.51,.8,c1),n.box(i,7.75,96,9.44,.115,.858,u1)}let c=(e,t,i,a,o)=>{let s=Math.ceil(Math.hypot(i-e,a-t)/1.06),c=n=>[e+(i-e)*n,o-4*n*(1-n)*1.02,t+(a-t)*n];for(let e=0;e<s;e++){let t=c(e/s),i=c((e+1)/s);n.pipe(t,i,.021,m1,4),n.box(t[0],t[1]-.077,t[2],.056,.15,.056,m1),r.pipe([t[0],t[1]-.092,t[2]],[t[0],t[1]-.276,t[2]],.078,e%7?f1:0xff7644,6,.064)}};for(let e of[-1,1])c(13*e,96,52*e,98,6.41);for(let e=-3;e<=3;e++){let t=e*22;s(t,141,8.83),e<3&&c(t,141,t+22,141,6.8),Math.abs(e)<3&&(o(t-2,140.69,.16,1.35,e%2?1:0),o(t+2,140.69,3.05,1.35,e%2?0:1))}for(let e of[-1,1]){let i=e*11;n.box(i,1.79,146,16.6,3.72,6.55,e<0?7751482:3226965),n.box(i,3.67,146,17.39,.27,7.45,m1),n.box(i,3.9,146,17.48,.257,7.46,u1,null,.105);for(let t=-2;t<=2;t++){let a=i+3.17*t;if(e>0){n.box(a,1.34,142.68,2.94,2.94,.088,6911113);for(let e=0;e<6;e++)n.box(a,.266+.423*e,142.614,2.94,.032,.04,l1)}n.box(a,1.97,142.566,2.8,1.3,.058,m1);for(let e=-1;e<=1;e++)r.box(a+.886*e,1.97,142.519,.82,1.06,.066,e?0xffcd74:0xffe7a3);r.box(a,3.33,142.2,2.68,.078,.228,f1)}n.box(i,4.63,143.67,10.08,1.38,.44,c1),t.text(e<0?3:4,i,4.63,143.427,10,1.29,-1);for(let t=0;t<3;t++){let i=e*(28+t*9);n.box(i,1.046,147,5,.173,2.19,c1),r.box(i,1.27,145.98,4.8,.22,.19,e>0?p1:d1),n.box(i,2.587,147,6.37,.237,4.21,e>0?c1:d1),n.box(i,2.751,147,6.37,.112,4.21,u1);for(let e of[-1,1])for(let t of[-1,1])n.box(i+e*2.7,1.25,147+1.73*t,.065,2.51,.076,m1)}}}function n0(e,t,n){let r=new R(ca({transparent:!0,depthWrite:!1,opacity:.52,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));r.mat.forceSinglePass=!0,nm(r.mat,n.ice);function i(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw);return(r,i)=>[e.x+r*n-i*t,.011,e.z+r*t+i*n]}let a=(e,t,n,i,a,o)=>r.quad(e(t,n),e(t+i,n),e(t+i,n+a),e(t,n+a),o);for(let[e,n]of y.entries()){let r=i(n);for(let e of[-1,1])a(r,e*1.701-.063,-2.77,.126,5.78,u1),a(r,e===1?.8:-1.77,-2.85,.97,.184,p1);a(r,-1.764,2.76,3.52,.164,u1),t.number(e,r)}for(let e of[0,-32,32]){let t=i({x:e,z:95,yaw:0});for(let e=0;e<3;e++)for(let n of[-1,1]){let i=6+e*2.41;r.quad(t(0,i),t(2.71*n,i+1.43),t(2.71*n,i+2.17),t(0,i+.75),e===0?d1:u1)}}for(let e of[-1,1])for(let t=0;t<5;t++)a(i({x:0,z:0,yaw:0}),e*6.113-.113,40+t*9,.226,3.7,u1);function o(e,t,n,i,a,o){let s=(t,n)=>[e.x+Math.cos(t)*n,.008,e.z+Math.sin(t)*n];r.quad(s(n,t),s(n,t+a),s(i,t+a),s(i,t),o)}for(let e of A)for(let t=0;t<128;t++){let n=f/128;for(let r of[e.r-8,e.r+8])o(e,r,t*n,(t+.77)*n,.265,t%8<2?d1:u1);t%2==0&&o(e,e.r,t*n,(t+1)*n,.21,u1),o(e,4,t*n,(t+1)*n,.87,t%16>=8?d1:u1)}for(let e of T)for(let t=0;t<24;t++)o(e,1.04,t*f/24,(t+1)*f/24,.215,t%8<4?u1:p1);r.finish(e.root,{renderOrder:12})}function r0(e,t,n){let r=D(17012),{plain:i,lit:a,flag:o,tires:s,stake:c,lamp:l,hills:u,shade:d}=t,p=_1(t),m=[];for(let t=0;t<=e.n*2;t++){let n=t*e.ds/2;m.push({...e.edge(n),s:n})}a1(u,m,r,1.25);let h=Math.ceil(e.length/10);for(let t=0;t<h;t++){let n=e.at(e.length*t/h,.34);if(n.z>135&&Math.abs(n.x-60)<5.6)continue;c(n.x,n.z,1.56,t%5?0xe24a16:2591672);let r=e.at(e.length*t/h,1.95);r.z>136&&Math.abs(r.x)<82||(t%5==0&&l(r.x,r.z,8.4),t%7==1&&o(r.x,r.z,r.yaw-1.35,1.61,t%2))}for(let e of A){let{x:t,z:n}=e;d(t,n,6,6);for(let e=0;e<6;e++)s(t+Math.cos(e*f/6)*.84,n+Math.sin(e*f/6)*.84,1.26);l(t,n,7.6),o(t+.66,n,0,1.25,t<0?0:1),o(t-.66,n,Math.PI,1.25,t>0?0:1)}for(let e of[-95,0,95]){let t=-141;i.box(e,3.88,t,14.2,2.31,.34,c1);for(let n of[-1,1])i.box(e+n*5,.97,t,.28,4.5,.28,l1);p.text(e===0?2:5,e,3.88,-140.803,14,2.19),a.box(e,2.667,-140.94,14,.078,.13,p1)}return n0(t,p,n),t0(t,p),e0(t),p.finish(),t.finish()}var i0=4.15,a0=25.3,o0=7.45,$=(e,t,n)=>[Math.sin(e)*t,n,Math.cos(e)*t],s0=e=>o0*Math.max(0,(a0-e)/21.15)**.89;function c0(){let e=D(2461);return L(384,512,t=>{t.lineCap=`round`;let n=(e,n,r,i,a,o)=>{t.strokeStyle=o,t.lineWidth=a,t.beginPath(),t.moveTo(e,n),t.lineTo(e+r,n+i),t.stroke()};n(192,505,0,-462,14,`#183934`);for(let t=0;t<27;t++){let r=t/27;for(let i of[-1,1]){let a=192+7*Math.sin(t*.4),o=502-425*r-e()*14,s=i*(124+25*e())*(1-r**1.45),c=-Math.min(o-30,78+e()*68);n(a,o,s,c,14,`#0e322c`);for(let t=0;t<15;t++){let l=t/15,u=a+s*l,d=o+c*l,f=i*((e()*22+15)*(.6+.4*(1-r)))*(t%2?1:-.28),p=-18-e()*18;n(u,d,f,p,12,t%3?`#144a3c`:`#246350`);for(let t=0;t<6;t++){let r=e();n(u+f*r,d+p*r,f*.42+e()*25-12,-10-e()*12,1.8,t%2?`#41856b`:`#082b26`)}}if(e()>.24){let t=.2+e()*.45;n(a+t*s,o+t*c,s*.29,c*.27,18,`#7e9ead`);for(let r=0;r<8;r++){let i=t+e()*.32;n(a+s*i,o+c*i-4,e()*10,-e()*12,9+e()*11,r%3?`#cee6ed`:`#f7fbf9`)}}}}})}function l0(e,t,n,r){let i=n===3,a=n===4,o=new R(z({map:c0(),alphaTest:.37})),s=new I(i?8362430:a?0xa7c2d4:0xf4f9ff),c=D(1818);for(let e=0;e<23;e++){let n=e/23,a=i0+n*21.15,l=s0(a),u=7+Math.round(l*2.7),d=e*2.39996,p=(e,t)=>$(d+f*e/u,t?s0(a+2.4)*.68:l*.8,t?Math.min(a0,a+2.6):a-.1+.22*Math.sin(e%u*4));for(let m=0;m<u;m++){let h=d+f*(m+.28*r())/u,g=i?464413:466461,_=i?663584:668201;t.quad(p(m,!1),p(m+1,!1),p(m+1,!0),p(m,!0),[_,_,g,g]);let v=l*(.93+.119*r()),y=Math.min(a0,a+(1.9+.9*r())*(1-.44*n)),b=a-.17-r()*.66,x=.46+.82*(1-n),S=Math.max(.02,v*.55-.6),C=.5*(r()-.5),w=(e,t,n)=>{let r=e?v+.18:S,i=(e?b:y)+t*n,a=(t+(e?C:0))*x;return[Math.sin(h)*r+Math.cos(h)*a,i,Math.cos(h)*r-Math.sin(h)*a]},T=s.clone().multiplyScalar(.72+r()*.34+.19*Math.cos(h+.5)),E=T.clone().multiplyScalar(.26),D=e<7?6:e<15?4:2;for(let e=0;e<D;e++){let t=e%2?1:-1,r=(e+c())/D,i=h+t*(.07+c()*.14),a=(.31+c()*.35)*(1-n*.5),s=v*(.72+.21*r),l=b+(.92-r)*1.32,u=$(i,s,l+.42),d=$(i+t*.052,s+(.94+c()*.5)*(1-n*.63),l-.36-c()*.83),f=Math.cos(i)*a,p=-Math.sin(i)*a,m=t*(.15+c()*.31),g=(e,t)=>[e[0]+t*f,e[1]+t*m,e[2]+t*p],_=T.clone().multiplyScalar(.47+.91*c());o.quad(g(u,-1),g(u,1),g(d,1),g(d,-1),[E,E,_,_])}for(let e of[-.62,.62])o.quad(w(!1,-1,e),w(!1,1,e),w(!0,1,e),w(!0,-1,e),[E,E,T,T])}}let l=D(71);for(let e=0;e<57;e++){let n=e*2.39996,r=3.75+2.9*l(),i=s.clone().multiplyScalar(.14+.31*l()),a=3.03+.81*l(),c=$(n,r,a);e%3==0&&t.pipe($(n,.32,4.45),c,.095,3416348,5,.016,!0);for(let e=0;e<3;e++){let t=.44+.28*l(),s=n+(e-1)*.19,c=$(s,.54+e*.62,4.72+.26*l()),u=$(s,r-.35*e,a+.28*l()),d=(e-1)*.36,f=(e,n)=>[e[0]+Math.cos(s)*t*n,e[1]+d*n,e[2]-Math.sin(s)*t*n];o.quad(f(c,-1),f(c,1),f(u,1),f(u,-1),i)}}o.finish(e,{name:`Заснеженные ветви`})}var u0=0xffb336;function d0(e,t,n){let{r}=O;e.pipe([0,0,0],[0,a0,0],.59,4795682,12,.11),e.pipe([0,0,0],[0,.94,0],r,1319732,32,r-.06),e.pipe([0,.94,0],[0,1.09,0],r-.05,n?7902127:0xdbeafa,32,.86);for(let t=0;t<24;t++){let n=t*f/24,i=(t+1)*f/24;e.quad($(n,r+.004,.16),$(i,r+.004,.16),$(i,r-.03,.82),$(n,r-.03,.82),t%2?0xb11820:0xdc2a2e)}for(let t of[.1,.88,1.51,2.75,4.05])e.ring([0,t,0],[0,1,0],t<1?r-.04:.59-t*.016,.042,u0,32,4);for(let t of[.18,.78])e.ring([0,t,0],[0,1,0],r-.02,.036,0xffc252,32,4);let i=D(1926);for(let t=0;t<42;t++){let n=t*f/42,r=(t+1)*f/42,a=$(n,.592,1.04),o=$(n+.05,.52+i()*.055,2.7);e.tri(a,$(r,.584,1.04),o,[2431254,4268569,7753786]),e.tri(o,$(r,.534,2.73),$(r-.07,.51,4.78),[7753786,3611926,2169105])}for(let t=0;t<24;t++){let n=e=>$(e*f/24,r+.001,e%2?.19:.78);e.pipe(n(t),n(t+1),.021,0xffc869,4,.021,!0);let i=$(t*f/24,r+.018,t%2?.19:.78);e.pipe(n(t),i,.046,0xffdc81,7)}t.shade(0,0,19.2,19.2),t.shade(0,0,5.2,5.2)}function f0(e,t){let n=26.830000000000002;e.pipe([0,24.7,0],[0,n,0],.097,u0,8);let r=(e,t)=>{let r=e*f/10,i=(e%2?.45:1)*1.85;return[Math.sin(r)*i,n+Math.cos(r)*i,t]};for(let i=0;i<10;i++){for(let t of[-1,1]){let a=r(i,t*.108),o=r(i+1,t*.108),s=(e,i,a)=>{let o=r(e,t*a);return[o[0]*i,n+(o[1]-n)*i,o[2]]};e.tri([0,n,t*.74],a,o,[0xfff7ac,i%2?0xe66c06:0xffc52d,0xffc64d]);let c=s(i,.72,.37),l=s(i+1,.72,.37);e.quad(c,l,s(i+1,.82,.31),s(i,.82,.31),i%2?0xffb422:0xffed8f),e.tri([0,n,t*.82],c,l,[0xfffee4,i%2?0xffd641:0xfff1a8,i%2?0xffb22b:0xffea91]),e.pipe(a,o,.047,0xfff2a0,4,.047,!0)}e.quad(r(i,-.108),r(i+1,-.108),r(i+1,.108),r(i,.108),u0),i%2==0&&t(r(i,0),0xffca46,.61,i)}for(let e of[-1,1])t([0,n,e*.8],0xffa21c,3.85,1)}function p0(){return L(768,768,e=>{let t=`#ffd278`,n=`#fff4d7`;e.lineCap=`round`,e.lineJoin=`round`;let r=(t,n,r)=>{e.lineWidth=n,e.strokeStyle=r,e.beginPath();for(let n of t)e.lineTo(...n);e.stroke()};function i(t,i,a){e.save(),e.translate(t,i);for(let t=0;t<6;t++){e.rotate(f/6),r([[0,0],[0,-a]],4,n);for(let e of[.44,.69]){let t=a*e;r([[-9,-t-9],[0,-t],[9,-t-9]],3,n)}}e.restore()}for(let a=0;a<2;a++){let o=192+a*384;for(let n of[-1,1])e.fillStyle=t,e.fillRect(0,o+n*65-3,768,6),e.fillRect(0,o+n*75,768,2);if(a===0)for(let e=0;e<6;e++){i(e*128+64,o,45);for(let n=-2;n<=2;n++)r([[e*128,o+n*16],[e*128+1,o+n*16]],n?5:11,t)}else for(let e=0;e<768;e+=64)r([[e,o],[e+32,o-38],[e+64,o],[e+32,o+38],[e,o]],5,t),r([[e+32,o-11],[e+32,o+11]],5,n),r([[e+23,o],[e+41,o]],5,n)}})}function m0(e,t,n,r){let[i,a,o]=n,s=(e,n)=>[i+Math.cos(t)*e*r,a+n*r,o-Math.sin(t)*e*r];e.pipe(s(0,.964),s(0,1.14),r*.24,0xd58a23,8,r*.18,!0),e.pipe(s(0,1.125),s(0,1.16),r*.21,0xffdf87,8);let c=e=>s(.12*Math.cos(e*f/8),1.265+.12*Math.sin(e*f/8));for(let t=0;t<8;t++){let n=c(t),r=c(t+1),i=e=>s(.083*Math.cos(e*f/8),1.265+.083*Math.sin(e*f/8));e.quad(n,r,i(t+1),i(t),0xffd680)}let l=s(0,1.4),u=$(t,s0(a)-.55,a+r*1.4+.39);e.pipe(l,u,.013,0xe9ae55,3,.013,!0)}function h0(e,t,n,r){let i=s0(n)+.68,a=$(t,i,n),o=$(t,i,n-r),s=$(t,i,n+.116);e.pipe($(t,i-1.15,n+.71),s,.012,0xe7c085,3,.012,!0),e.pipe(s,a,.046,0xffd77a,6,.061,!0);let c=e=>{let i=t+e*f/6;return[a[0]+.12*r*Math.cos(i),n-.23*r,a[2]+.12*r*Math.sin(i)]};for(let t=0;t<6;t++){let n=c(t),r=c(t+1);e.tri(a,n,r,t%2?0xd8faff:7183290),e.tri(n,r,o,[t%2?5283004:0xcafaff,9099244,0xffffff])}}function g0(e,t,n){let{widthSegments:r,heightSegments:i}=n.parameters,a=(e,n)=>t+e*(r+1)+n;for(let t=0;t<i;t+=2){let n=Math.min(i,t+2);for(let o=0;o<r;o+=2)t&&e.push(a(t,o+2),a(t,o),a(n,o+2)),n<i&&e.push(a(t,o),a(n,o),a(n,o+2))}}function _0(e,t,n){let r=new R(function(){let e=p0(),t=new at({uniforms:{artwork:{value:e}},vertexColors:!0,vertexShader:`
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
      }`,fragmentShader:`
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
      }`});return t.map=e,t}()),i=[],a=[],o=[0xed0e24,0xf6a315,352207,0xc4091b,0xffce59,961967,0xd71b34],s=new or(1,16,11),c=new or(1,10,7),l=new F,u=0;for(let e=0;e<9;e++){let d=4.81+e*2.25,p=Math.ceil(s0(d)*2.17);for(let m=0;m<p;m++){let h=f*(m+.29*n())/p+e*1.95,g=d+n()*.92-.45,_=(.32+n()*.16)*(1-e*.055),v=$(h,s0(g)+_*.84,g),y=r.uv.length,b=u++%o.length,x=e<3?s:c;g0(i,r.p.length/3,x),r.add(x,o[b],...v,[0,h,0],l.setScalar(_));let S=[0,-1,1,-1,1,-1,0][b];for(let e=y;e<r.uv.length;e+=2)r.uv[e+1]=S<0?.02:(1-S+r.uv[e+1])/2;a.push({a:h,p:v,size:_}),(m+e)%2==0&&h0(t,h+f*.48/p,g+.15,(.83+.26*Math.sin(m+e))*(1-e*.058))}}s.dispose(),c.dispose();let d=r.idx.length,p=i.length;r.idx.push(...i);let m=r.finish(e,{name:`Ёлочные шары`});return m.geometry.setDrawRange(0,d),{details:a,setNear(e){m.geometry.setDrawRange(e?0:d,e?d:p)}}}function ev(e,t,n){let r=[],i=[],a=[],o=[],s=[],c=new I;return{dot:function(e,t,n,l){let u=r.length/3;c.set(t);for(let t=0;t<4;t++)r.push(...e),i.push(c.r,c.g,c.b),a.push(n,l);s.push(-1,-1,1,-1,1,1,-1,1),o.push(u,u+1,u+2,u,u+2,u+3)},finish:function(){let c=new pn;for(let[e,t,n]of[[`position`,r,3],[`color`,i,3],[`flare`,a,2],[`uv`,s,2]])c.setAttribute(e,new st(t,n));c.setIndex(o),c.computeBoundingSphere(),c.boundingSphere.radius+=4.5;let l=new at({vertexColors:!0,transparent:!0,depthWrite:!1,blending:2,uniforms:{clock:t,strength:{value:n===3?1.07:n===4?.96:.83}},vertexShader:`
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
        }`,fragmentShader:`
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
        }`}),u=new he(c,l);u.name=`Огни гирлянды`,u.renderOrder=3,e.add(u)}}}function tv(e,t){let n=[0xffaa2b,0xffd359,0xff1a06,0xffbe3c,2551016,0xffcb4d,0xff290a,0xffd05a],r=0,i=null,a=0,o=8.3;for(;r<o*f;){let s=r/(o*f),c=4.45+s*20.1-(.54+.45*Math.cos(r*6))*.8*(1-s),l=s0(c)+.25,u=$(r,l,c);if(i){let t=e=>[e[0],e[1]+.045,e[2]];e.quad(i,u,t(u),t(i),0xb57429)}t(u,n[a++%n.length],.71-.24*s,r*.9),i=u,r+=.46/Math.max(l,1.9)}for(let e=0;e<52;e++)t($(e*.42,.626,1.15+e*.061),e%5==0?0xff5010:0xffba40,.37,e*.35)}function nv(e,t){let n=la(e,L(256,256,e=>{function t(t,n,r,i){let a=e.createRadialGradient(t,n,0,t,n,r);a.addColorStop(0,i),a.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=a,e.fillRect(0,0,256,256)}t(128,128,121,`#ffab47`);for(let e=0;e<12;e++){let n=e*f/12;t(128+Math.sin(n)*64,128+Math.cos(n)*64,58,[`#ff5c29`,`#ffad4a`,`#32bdee`,`#ffb13e`][e%4])}}),28,28,.014,t===3?.38:t===4?.27:.12,0xffffff,2);n.name=`Подсветка льда`,n.renderOrder=2}function rv(e,t,n,r,i){let a={value:new cr(0,0,0,0)},o=!0;t.root.userData.firView=(e,t,s)=>{let c=e.x*e.x+e.z*e.z;(o?c>4624:c<3481)&&(o=!o,n.setNear(o),r.geometry.setDrawRange(0,o?r.geometry.index.count:i));let l=a.value;if(l.w=0,s>1||Math.abs(e.x)>12||Math.abs(e.z)>12)return;let u=t.x-e.x,d=.74-e.y,f=t.z-e.z,p=Math.hypot(u,d,f);p>2&&l.set(u/p,d/p,f/p,p)};for(let t of e.children)t.name!==`Подсветка льда`&&(t.material.onBeforeCompile=e=>{e.uniforms.firSight=a;let t=/void main\s*\(\s*\)\s*\{/;e.vertexShader=e.vertexShader.replace(t,`
        varying vec3 firRay;
        void main(){
          firRay = (modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        `),e.fragmentShader=e.fragmentShader.replace(t,`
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
        `)})}function iv(e,t,n){let r=new P;r.name=`Ёлка Балтыма`,r.position.set(O.x,0,O.z),e.root.add(r);let i=ev(r,t,n),a=new R(z()),o=D(55001);d0(a,e,n===3),l0(r,a,n,o);let s=_0(r,a,o);tv(a,i.dot),f0(a,i.dot);let c=a.idx.length;for(let{a:e,p:t,size:n}of s.details)m0(a,e,t,n);let l=a.finish(r,{name:`Ель и золотая звезда`});return i.finish(),rv(r,e,s,l,c),nv(r,n),r.traverse(e=>{e.updateMatrix(),e.matrixAutoUpdate=!1}),r}function av(e,t,n){if(!t.length)return;let r=[],i=[],a=[];for(let{x:e,z:n,h:o}of t)for(let t=0;t<2;t++){let s=r.length/3;for(let[a,s]of[[-1,0],[1,0],[1,1],[-1,1]])r.push(e,o,n),i.push(a,s,t);a.push(s,s+1,s+2,s+2,s+3,s)}let o=new pn;o.setAttribute(`position`,new st(r,3)),o.setAttribute(`corner`,new st(i,3)),o.setIndex(a);let s=new at({transparent:!0,depthWrite:!1,blending:2,side:2,forceSinglePass:!0,uniforms:{dusk:n.dusk,clock:n.clock},vertexShader:`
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
      }`}),c=new he(o,s);return c.frustumCulled=!1,c.renderOrder=4,e.add(c),c}function ov(){let e=new R,t=0xff4b13;e.box(0,k/2-re,0,S*2,k,S*2,1515309);let n=e=>[0,e-re,0],r=e=>w+(.145-w)*(M-e)/(M-k),i=[k,.136,.208,.29,.382,M];for(let a=1;a<i.length;a++){let o=i[a-1],s=i[a];e.pipe(n(o),n(s),r(o),a%2?t:0xfffbea,9,r(s),!0)}return e.pipe(n(M-.011),n(M),w+.006,t,9,w+.006,!0),e.pipe(n(M-.012),n(M-.004),w-.003,5382935,8),e.make()}function sv(e,t,n,i,a,o){let s=new b(n,i),c=new fe,l=ms(new dn(ov(),nm(ca(),t.ice),n.length));l.instanceMatrix.setUsage(fr),l.frustumCulled=!1,e.add(l);let u=a.p.length/3;for(let e of s.items)o(e.x,e.z,.84*e.k,.76*e.k);let d=a.finish(e,{renderOrder:1}).geometry.attributes.position;d.setUsage(fr);let f=(e,t,n,i)=>{let a=Math.max(0,e.y-_(e.tilt,e.k)),o=.42*e.k*r(1-a*.55,.36,1),s=o*(.91+.53*Math.abs(i)),c=.071*i*e.k,l=e.x+c*n,f=e.z-c*t,p=t*o,m=n*o,h=-n*s,g=t*s,v=u+4*e.id;d.setXYZ(v,l-p-h,.009,f-m-g),d.setXYZ(v+1,l+p-h,.009,f+m-g),d.setXYZ(v+2,l+p+h,.009,f+m+g),d.setXYZ(v+3,l-p+h,.009,f-m+g)},p=-1;return s.sync=()=>{if(p===s.version&&!s.resetView)return;p=s.version,s.resetView=!1;let e=1/0,t=-1;for(let n of s.items)if(n.dirty){let{k:r,x:i,y:a,z:o}=n,s=Math.sin(n.yaw),u=Math.cos(n.yaw),d=Math.cos(n.tilt),p=Math.sin(n.tilt);c.set(u*r,s*p*r,-s*d*r,i,0,d*r,p*r,a,s*r,-u*p*r,u*d*r,o,0,0,0,1),l.setMatrixAt(n.id,c),f(n,u,s,p),e=Math.min(e,n.id),t=Math.max(t,n.id),n.dirty=!1}if(t<e)return;let n=t-e+1;l.instanceMatrix.addUpdateRange(e*16,n*16),d.addUpdateRange((u+4*e)*3,n*12),l.instanceMatrix.needsUpdate=d.needsUpdate=!0},s.sync(),s}function cv(e){let t=[];for(let n=2;n<e.gates;n+=2){let r=(n-.12)*e.spacing,i=e.at(r),a=Math.sign((i.x-e.cx)*Math.cos(i.yaw)+(i.z-e.cz)*Math.sin(i.yaw))||1;for(let i of[a,-a]){let a=e.at(r,i*(e.half+15+n*11%16));if(Math.hypot(a.x-e.cx,a.z-e.cz)>181)continue;let o=e.nearest(a.x,a.z);if(!(o.s<34||e.length-o.s<18)&&!(Math.hypot(a.x-o.x,a.z-o.z)<e.half+13)&&!t.some(({x:e,z:t})=>Math.hypot(a.x-e,a.z-t)<63)){t.push({...a,side:i});break}}}return t}function lv(e,{plain:t,lit:n,shade:r},i){let a=2371652,o=0xf6f3e7,s=7701130;for(let[c,l]of cv(e).entries()){let{x:e,z:u,yaw:d,side:f}=l,p=Math.cos(d),m=Math.sin(d),h=(t,n,r)=>[e+t*m+r*p*f,n-.061,u-t*p+r*m*f],g=(e,n,r,i)=>t.pipe(h(...e),h(...n),r,i,5),_=(e,n,r,i,a,o,s)=>t.box(...h(e,n,r),o,a,i,s,[0,-d,0]),v=(e,t,n,i)=>{let[a,,o]=h(e,0,t);r(a,o,n,i,-.051)};function y(e,r,c,l){let u=(t,n,i)=>h(e+t*c,n*c,r+i*c),d=1.44,f=[[-1.44,-1.44],[d,-1.44],[d,d],[-1.44,d]],p=u(0,2.57,0);v(e,r,6.25*c,6*c);for(let e=0;e<4;e++){let[r,d]=f[e],[m,h]=f[(e+1)%4],g=(e,t,n)=>u((r+(m-r)*e)*n,t,(d+(h-d)*e)*n);t.quad(g(0,0,1.13),g(1,0,1.13),g(1,.24,1),g(0,.24,1),a),t.quad(g(0,.24,1),g(1,.24,1),g(1,.54,.98),g(0,.54,.98),l);let _=g(.5,1.33,1.079),v=[g(0,.54,.98),g(1,.54,.98),g(1,2.04,.858),g(0,2.04,.858)];for(let e=0;e<4;e++){let n=v[(e+1)%4];t.tri(v[e],n,_,e%2?o:0xd8e0e5),t.pipe(v[e],_,.013*c,s,4)}let y=g(0,2.17,.795),b=g(1,2.17,.795);t.quad(v[3],v[2],b,y,l),t.tri(y,b,p,0xe9eff2),t.pipe(g(0,2.04,.858),g(0,.02,1.68),.011,a,4),t.pipe(g(0,.23,1),g(0,2.04,.858),.023*c,l,5);let x=(e,t,n,r,i)=>e.quad(g(.5-t,n,1.099),g(.5+t,n,1.099),g(.5+t,r,1.059),g(.5-t,r,1.059),i);x(t,.161,1.28,1.78,a),x(n,.136,1.329,1.74,i>=3?0xffba5e:i===2?0xffd99a:8886435)}let m=u(-.7,2.32,.65);t.pipe(m,u(-.7,3.09,.65),.056*c,a,6),t.pipe(u(-.7,3.015,.65),u(-.7,3.13,.65),.115*c,s,6)}let b=[0xee581f,1867920,0xf3a726,2318492][c%4];y(0,0,1,b),c%2||y(-4.47,2.44,.78,2713492),v(3.61,.41,2.81,2.54),_(3.61,.117,.41,1.82,.207,.66,a),_(3.36,.351,.41,.67,.36,.48,b),_(3.36,.557,.41,.69,.08,.51,o);for(let e of[-1,1])g([4.51,.125,.41+e*.29],[5.67,.014,.64],.016,s),g([2.76,.218,.41+e*.23],[3.66,1.21,.41+e*.31],.014,a);g([2.93,0,-1.06],[2.93,1.68,-1.06],.028,s);for(let e=0;e<9;e++)g([2.84,.063*e,-1.06],[3.02,.063*e+.046,-1.06],.038,2255522);g([2.93,1.36,-1.06],[3.21,1.36,-1.06],.017,a),g([3.21,1.31,-1.06],[3.21,1.5,-1.06],.031,b);let x=c%2?6058841:2641015;v(-2.84,-1.56,2.26,1.65),_(-2.84,.22,-1.52,.49,.45,.39,a);for(let e of[-1,1]){let t=-2.84+e*.13;g([t,.48,-1.51],[t,.45,-1.86],.109,x),g([t,.45,-1.86],[t,.09,-1.95],.101,a),_(t,.065,-2.027,.176,.142,.325,a),g([t,.958,-1.59],[t,.693,-1.946],.089,x)}g([-2.84,.51,-1.52],[-2.84,1.004,-1.651],.233,x),g([-2.84,1.014,-1.67],[-2.84,1.219,-1.727],.152,a),g([-2.84,1.179,-1.71],[-2.84,1.277,-1.72],.153,b),g([-2.706,.73,-1.94],[-2.6,.59,-2.66],.009,a)}}var uv=1122096,dv=0xf3f5ff,fv=0xfa481d,pv=2569033,mv=0xabb9c7;function hv(e,{plain:t,lit:n,banner:r,shade:i,flag:a,tires:o}){let s=e.at(18,-e.half-9.5),c=Math.cos(s.yaw),l=Math.sin(s.yaw),u=(e,t,n)=>[s.x+e*c+n*l,t,s.z+e*l-n*c],d=(e,n,r,i,a,o,c,l=t)=>l.box(...u(e,n,r),i,a,o,c,[0,-s.yaw,0]),f=(e,n,r,i,a=r,o=7)=>t.pipe(u(...e),u(...n),r,i,o,a),p=(e,t,n,i,a)=>r.quad(u(e,t,n-i*.5),u(e,t,n+i*.5),u(e,t+a,n+i*.5),u(e,t+a,n-i*.5),dv);function m(e,r){let a=u(0,3.91,e),[s,,c]=u(0,0,e);i(s,c,7.2,8.2,-.051);let l=[[-2.7,-3.12],[2.7,-3.12],[2.7,3.12],[-2.7,3.12]];for(let n=0;n<4;n++){let[i,o]=l[n],[s,c]=l[(n+1)%4],f=u(i,2.73,o+e),p=u(s,2.73,c+e),m=u((i+s)*.5,2.63,(o+c)*.5+e);t.tri(f,m,a,r),t.tri(m,p,a,r),t.quad(f,p,u(s,2.25,c+e),u(i,2.25,o+e),uv),d(i*.964,1.23,e+o*.965,.068,2.62,.068,mv),d(i*.964,.13,e+o*.965,.22,.3,.22,pv)}d(-2.56,1.21,e,.066,2.56,5.93,pv),d(-1.06,.47,e,1.16,.91,3.52,uv),d(-1.06,.91,e,1.2,.093,3.66,mv),d(-.46,.72,e,.033,.19,3.48,fv),p(2.71,2.264,e,3.59,.447),d(1.09,2.46,e,.052,.055,3.83,0xffde98,n);for(let t of[-1,1]){let[n,,r]=u(1.31,0,e+2.38*t);o(n,r,1.29)}}m(1.57,fv),m(8.32,1723516);let h=-5.25,[g,,_]=u(.18,0,h);i(g,_,5.87,7.65,-.05),d(0,1.33,h,3.47,2.79,5.64,uv),d(0,1.3,h,3.5,.21,5.67,fv),d(0,3.21,h,3.55,1.92,5.85,3429227),d(0,2.38,h,3.6,.46,5.96,mv),d(0,3.93,h,4.12,.31,6.47,uv),d(0,4.16,h,4.32,.22,6.69,dv);for(let e=-2;e<=2;e++)if(d(1.795,3.186,h+e*1.413,.079,1.22,.066,uv),e===2||e===-2)for(let t=-1;t<=1;t++)d(t*1.64,3.185,h+e*1.48,.088,1.22,.12,uv);d(1.785,3.644,h,.024,.117,5.64,0xffde9d,n),p(1.74,1.48,h,5.32,.67),f([.93,4.26,-6.75],[.93,6.77,-6.75],.033,uv,.017),f([-.26,4.26,-6.75],[-.26,6.31,-6.75],.046,uv,.028),d(.93,6.79,-6.75,.092,.117,.09,0xff3322,n);for(let e of[-8.64,-1.77,5,11.8]){let[t,,n]=u(2.77,0,e);a(t,n,s.yaw-Math.PI*.46,1.29,e>2?0:1)}function v(e,t,n,r=0){let a=2437188,o=1841952,[s,,c]=u(e,0,t);i(s,c,1.14,1.3,-.046);for(let i of[-1,1]){let s=t+.118*i;f([e,.89,s],[e,.08,s+.04*i],.111,a,.078),d(e+.043,.021,s+.04*i,.28,.155,.181,o);let c=r&&i<0?[e+.245,1.78,s-.38]:[e+.276,1.054,s+.087*i],l=[e+.026,r&&i<0?1.47:1.12,s+.182*i];f([e,1.341,s+.066*i],l,.096,n,.091),f(l,c,.094,n,.069),d(...c,.139,.142,.14,o)}f([e,.78,t],[e,1.392,t],.243,n,.226,9),f([e,.958,t],[e,1.019,t],.246,dv,.246,9),f([e,1.239,t],[e,1.282,t],.239,dv,.237,9),f([e,1.33,t],[e,1.481,t],.192,a,.15),f([e,1.414,t],[e,1.678,t],.113,0xb87855,.124),f([e,1.595,t],[e,1.711,t],.144,uv,.101),d(e+.116,1.575,t,.043,.065,.218,pv)}for(let e=0;e<6;e++){let t=-6.5+e*3.19;d(4.82,.476,t,.23,1.054,3.22,e%2?dv:fv),d(4.82,.99,t,.31,.15,3.24,dv),d(4.82,.557,t,.26,.14,3.22,uv)}v(3.73,-5.91,fv,1),v(3.52,-4.77,0xfeac25),v(3.75,2.31,3499922),v(3.42,3.15,fv),v(3.74,9.17,0xfcc927)}var gv=1318963,_v=2503233,ey=0xfa3d17,ty=0xe2ebf1,ny=1449252,ry=0xfaa333;function iy(e,t,n,r,i,a,o=`#f8fafc`){e.font=i+`px "Russo One", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=o,e.save(),e.translate(n,r),e.transform(1,0,-.16,1,0,0),e.fillText(t,0,0,a),e.restore()}function ay(){return L(1024,512,e=>{for(let t=0;t<2;t++){e.save(),e.translate(t*512,0),e.scale(.5,.5),e.fillStyle=t?`#ff451a`:`#142033`,e.fillRect(0,0,1024,256),e.fillStyle=t?`#cb230a`:`#293649`;for(let t=0;t<4;t++)e.beginPath(),e.moveTo(45*t,256),e.lineTo(124+45*t,0),e.lineTo(155+45*t,0),e.lineTo(30+45*t,256),e.fill();iy(e,t?`ДРИФТ`:`БАЛТЫМ`,601,139,182,747),e.restore()}t1(e,iy)})}function oy(e){return L(e?1024:2048,e?512:256,t=>{e&&t.scale(.5,.5),t.fillStyle=`#111d2e`,t.fillRect(0,0,2048,256),t.fillStyle=`#ff491e`,t.fillRect(0,232,2048,24);for(let e=0;e<6;e++)for(let n=0;n<3;n++){t.fillStyle=(n+e)%2?`#fffdf5`:`#111d2e`;for(let r of[0,1931])t.fillRect(r+n*39,e*39,39,39)}if(e1(t,247,116,113),e1(t,1801,116,113),ga(t,408,76,1.94,`#ff4514`),iy(t,`БАЛТЫМ`,934,133,171,548),iy(t,`ДРИФТ`,1440,133,173,398,`#ff5125`),e)for(let[e,n,r]of[[1,`СТАРТ`,`#65f2ce`],[2,`ФИНИШ`,`#ff643a`],[3,`СБРОСЬ ГАЗ`,`#ffbf48`]]){t.save(),t.translate(0,e*256),t.fillStyle=`#101d31`,t.fillRect(0,0,2048,256),t.fillStyle=r,t.fillRect(0,234,2048,22),e<3&&(t.fillRect(281,0,215,256),iy(t,e===1?`А`:`Б`,385,128,184,174,`#101d31`)),iy(t,n,e<3?1081:1024,134,207,e<3?971:1410);for(let n of[0,1814])if(e===2){t.fillStyle=`#faf9f3`;for(let e=0;e<6;e++)for(let r=e%2;r<6;r+=2)t.fillRect(n+r*39,e*39,39,39)}else{t.fillStyle=r;for(let e=0;e<3;e++){let r=n+e*76;t.beginPath(),t.moveTo(r+38,0),t.lineTo(r+88,0),t.lineTo(r+50,234),t.lineTo(r,234),t.fill()}}t.restore()}})}function sy(e,t,n){let r=!!n;e.flags??(e.flags=ay()),e.flags.userData.shared=!0;let i=n?.sprint?e.passGate??(e.passGate=oy(!0)):e.gate??(e.gate=oy(!1));i.userData.shared=!0;let a=new P;a.userData.lamps=[];let o=n?C(n):[],s=new R(ca()),c=new R(z()),l=new R(ca({map:e.flags})),u=new R(ca({map:i,side:0,transparent:!0,depthWrite:!1})),d=new R(function(e){let{snowNormal:t,heightTex:n,snowColor:r,sun:i,sunTint:a,fogColor:o,haze:s,carLight:c,beam:l,blocker:u,lightsOn:d,dusk:f}=e.ice;return new at({side:2,vertexColors:!0,uniforms:{...e.sunShadow.uniforms,snowNormal:t,heightTex:n,snowColor:r,sun:i,sunTint:a,fogColor:o,haze:s,carLight:c,beam:l,blocker:u,lightsOn:d,dusk:f,fixtures:e.ice.fixtures},vertexShader:`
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
      ${tm}
      ${hs}
      void main(){
        vec2 q=p.xz+p.y*vec2(.21,.39);
        vec2 micro=texture2D(snowNormal,q*.51).xy*2.-1.;
        vec2 grain=texture2D(snowNormal,q*.165).xy*2.-1.;
        float h=texture2D(heightTex,q*.282).r;
        vec3 face=normalize(cross(dFdx(p),dFdy(p)));
        vec3 normal=normalize(mix(n,face,.72*max(compaction.x,compaction.y)));
        vec3 slope=normalize(normal+vec3(micro.x+grain.x,0.,micro.y+grain.y)*(.72-.3*compaction.x));
        float light=dot(slope,sun);
        float ao=.62+.42*smoothstep(.0,.41,p.y+.26*(h-.49));
        vec3 snow=snowColor*col*ao*(.88+.33*h);
        snow*=vec3(.68,.74,.85)+sunTint*(.065+.47*max(0.,light))+.13*light;
        // A cooler cut face and a wind-packed crest remain readable in
        // a whiteout. Both follow displaced vertices after an impact.
        float wall=(1.-smoothstep(.45,.94,normal.y))*(1.-compaction.x);
        float crown=smoothstep(.31,.67,p.y+.19*grain.x)*(1.-compaction.x);
        snow*=1.-vec3(.22,.127,.041)*wall;
        snow+=snowColor*crown*(.102+.169*h);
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
      }`})}(e));l.mat.onBeforeCompile=t=>{t.uniforms.clock=e.ice.clock,t.vertexShader=`uniform float clock;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
      float freeEdge=uv.y>.75 ? clamp(((1.-uv.y)*4.-.03)/.94,0.,1.) : 0.;
      float gust=clock*3.06+dot(position.xz,vec2(.29,.16))-uv.x*5.;
      float curl=sin(gust)+.35*sin(gust*2.16+uv.x*12.);
      transformed+=vec3(.036*curl,.012*sin(gust),.086*curl)*freeEdge*freeEdge;`)};for(let t of[s,l,u])nm(t.mat,e.ice);let f=new R(z({transparent:!0,opacity:.27,depthWrite:!1,map:e.contact})),p=gg[t],m=t>=3;f.mat.forceSinglePass=!0;function h(e,t,n,r,i=.009){let a=n*.5,o=r*.5;f.quad([e-a,i,t-o],[e+a,i,t-o],[e+a,i,t+o],[e-a,i,t+o],3557211)}return{root:a,plain:s,lit:c,flags:l,banner:u,shade:h,cone:function(e,t,n=1){if(r)o.push({x:e,z:t,scale:n});else{s.box(e,.045*n,t,n*.35,.067*n,n*.35,ny);for(let r=0;r<3;r++)s.pipe([e,(.068+.141*r)*n,t],[e,(.209+.141*r)*n,t],(.144-r*.04)*n,r===1?0xfffdfa:ey,7,(.104-r*.04)*n);h(e,t,+n,.75*n)}},flag:function(e,t,n,r=1,i=1){s.pipe([e,.05,t],[e,4.51*r,t],.031*r,_v,6);let a=(i,a)=>{let o=r*(i*.879+Math.sin(a*4.91+.39)*a*.094);return[e+o*Math.cos(n)+i*.09*Math.sin(a*8),(.77+3.7*a-i*i*.245*a)*r,t+o*Math.sin(n)+Math.cos(a*4.43)*i*r*.13]},o=(e,t)=>[i*.5+t*.492+.004,1-(e*.94+.03)*.25];for(let e=0;e<8;e++){let t=e/8,n=(e+1)/8;l.quad(a(0,t),a(1,t),a(1,n),a(0,n),0xffffff,[o(0,t),o(1,t),o(1,n),o(0,n)])}h(e,t,1.44,.88)},tires:function(e,t,n=1){for(let r=0;r<3;r++){let i=n*(.346-.009*r),a=e+Math.sin(r*6)*.1;s.pipe([a,r*.193*n,t],[a,n*(r*.193+.18),t],i,r===1?3681580:2172720,12),s.pipe([a,n*(r*.193+.18),t],[a,n*(r*.193+.193),t],i*.91,r===2?ty:1316637,12)}s.pipe([e,.58*n,t],[e,.586*n,t],.182*n,ny,12),h(e,t,1.72*n,1.42*n)},stake:function(e,t,n=1,r=ey){s.box(e,n*.5,t,.055,n,.055,5858420),c.box(e,n*.84,t,.092,n*.32,.093,r),c.box(e,n*.827,t,.094,n*.056,.095,0xffffed)},lamp:function(e,t,n=7.8){let r=m&&e<0;a.userData.lamps.push({x:e,z:t,h:n,cool:r}),s.pipe([e,0,t],[e,n,t],.088,_v,7,.045),s.box(e,n+.1,t,1.64,.31,.34,ny),s.box(e,n+.276,t,1.67,.054,.38,ty);for(let i of[-1,1])c.box(e+i*.412,n-.04,t,.717,.222,.368,r?0xe0eeff:m?0xfff9e1:0xffebbf),s.pipe([e,n-.83,t],[e+i*.62,n,t],.026,_v,5);s.box(e,.6,t,.47,1.2,.47,ey),s.box(e,1.025,t,.48,.106,.48,0xfefefe)},hills:d,finish:()=>{for(let e of[s,c,l,u]){let t=ms(e.finish(a));r&&gp(t)}let i=d.finish(a);return r?a.userData.snow=new s1(i.geometry):i.geometry.attributes.uv.array.fill(0),gp(i,18,d.opticalIndices),o.length?a.userData.cones=sv(a,e,o,n,f,h):f.finish(a,{renderOrder:1}),r&&t===1||av(a,a.userData.lamps,e.ice),a},wx:p}}function cy(e,t,r=e.theme){let i=sy(t,r,e);if(i1(e,i,r),e.arena)return iv(i,t.ice.clock,r),r0(e,i,t);let{plain:a,lit:o,banner:s,flag:c,stake:l,lamp:u,hills:d}=i,f=D(136+e.id),p=(t,n,r=0)=>e.at(t,n*(e.half+r));for(let t of[-1,1]){a1(d,u_(e,t),f,1.1,1,e.compactDebris,e.sprint);for(let n=0;n<Math.ceil(e.length/10);n++){let r=n*e.length/Math.ceil(e.length/10);if(r<6||r>e.length-5)continue;let i=p(r,t,n%4==1?-.56:.22);n%4!=1&&l(i.x,i.z,1.24,t<0?0xff4818:2324414)}for(let n=0;n<e.gates;n++){let i=n*e.spacing;if(n>0){let e=p(i,t,.6);c(e.x,e.z,e.yaw+(t===1?0:Math.PI),.775,(n+1)%2)}if(n%2==0||r>=3){let e=p(i-6,t,3);u(e.x,e.z,6.86+f()*2.4)}}if(e.sprint){for(let n of[-e.runIn+6,-30,-18,e.length+6,e.length+18,e.length+30,e.length+e.runOut-6]){let e=p(n,t,.2);l(e.x,e.z,1.4,n<0?6418890:ry)}for(let n of[-30,e.length-6,e.length+28]){let e=p(n,t,3);u(e.x,e.z,7.4)}}}oe(e,o);for(let t of e.clips){let e=t.side,n=t.s;for(let t=-3;t<=3;t++){let r=p(n+t*2,e,-.29);if(l(r.x,r.z,1.23,0xffb21a),t<3){let i=p(n+(t+1)*2,e,-.29);o.quad([r.x,.23,r.z],[i.x,.23,i.z],[i.x,.45,i.z],[r.x,.45,r.z],t%2?0xff7821:0xffce4c)}}for(let t=-1;t<=1;t++){let r=p(n+t*4.1,e,1),i=r.yaw+e*1.04,s=(e,t,n=.03)=>[r.x+Math.cos(i)*e-n*Math.sin(i),t,r.z+Math.sin(i)*e+Math.cos(i)*n];a.box(r.x,.8,r.z,.085,1.65,.081,gv),a.quad(s(-1.55,.92,0),s(1.55,.92,0),s(1.55,2.32,0),s(-1.55,2.32,0),gv);for(let t=-1;t<=1;t++){let n=(n,r)=>s(t*.97-n*e,r);o.quad(n(-.43,1.06),n(-.04,1.06),n(.45,1.62),n(.06,1.62),0xff6124),o.quad(n(-.43,2.18),n(-.04,2.18),n(.45,1.62),n(.06,1.62),0xff6124)}}}e.cup&&_i(e,i),e.school&&ni(e,i),hv(e,i),lv(e,i,r);let m=[];if(e.sprint){for(let e=1;e<s.uv.length;e+=2)s.uv[e]=.754+s.uv[e]*.242;m.push(uy(e,i,0,1),uy(e,i,e.length,2))}else m.push(uy(e,i,e.cup?.finish??e.school?.finish??0));return s.mat.onBeforeRender=(t,r,i)=>{let a=i.position,o=1/0;for(let t of m){let n=a.x-t.x,r=a.z-t.z,i=Math.abs(n*t.fx+r*t.fz),s=Math.abs(r*t.fx-n*t.fz);o=Math.min(o,Math.max(i,s-e.half-3))}s.mat.opacity=1-n(1.9,3.16,a.y)*(1-n(5.5,11.8,o))},i.finish()}function ly(e){let t=1-e*.25-.004,n=t-.242;return[[.002,n],[.998,n],[.998,t],[.002,t]]}function uy(e,{plain:t,lit:n,banner:r,flag:i,tires:a},o,s=0){let c=(t,n,r)=>e.at(t,n*(e.half+r)),l=e.at(o),u=l.x,d=l.z,f=e.half+.6,p=(e,t,n=0)=>[u+Math.cos(l.yaw)*e+Math.sin(l.yaw)*n,t,d+Math.sin(l.yaw)*e-Math.cos(l.yaw)*n];for(let e of[-1,1]){let n=p(e*f,0);t.box(n[0],2.955,n[2],.72,5.91,.79,gv),t.box(n[0],1.125,n[2],.87,2.25,.91,s===1?1621919:ey),t.box(n[0],2.024,n[2],.88,.123,.94,ty);for(let t=0;t<4;t++){let n=c(o-4.8-t*4.63,e,1.02);i(n.x,n.z,n.yaw+Math.PI*(e<0),1.05,t%2)}let r=c(o-2,e,-.14);a(r.x,r.z,1.28)}let m=(...e)=>{let t=r.uv.length;r.box(...e);for(let e=t;e<r.uv.length;e+=2)r.uv[e]=58/2048,r.uv[e+1]=1-19/(s?1024:256)};m(u,5.915,d,2*f+.72,1.52,.74,gv,[0,-l.yaw,0]);for(let e of[-1,1]){let t=(t,n)=>p(t,n,-.398*e);r.quad(t(-6*e,5.18),t(6*e,5.18),t(6*e,6.642),t(-6*e,6.642),0xffffff,s?ly(s):void 0);for(let e of[-1,1])for(let n=0;n<3;n++)m(...t(e*(6.56+n*.63),5.946),.31,.314,.04,s===2?0xff9350:8650671,[0,-l.yaw,0])}if(s===1){let n=(e,n,r,i,a)=>t.quad(p(e,.014,r),p(n,.014,r),p(n,.014,i),p(e,.014,i),a);n(-e.half,e.half,-.24,.02,0xe8f6fc),n(-e.half,e.half,.06,.26,2015898);for(let e of[-1.75,1.75])for(let t=0;t<4;t++){let r=-11-t*5+2.25;n(e-1.2,e+1.2,r-.13,r,0xe8f6fc),n(e-1.2,e-1.09,r-3.5,r-.13,0xdbe9ee),n(e+1.09,e+1.2,r-3.5,r-.13,0xdbe9ee)}return{x:u,z:d,fx:Math.sin(l.yaw),fz:-Math.cos(l.yaw)}}let h=Math.ceil(e.width/.58);for(let n=0;n<h;n++)for(let r=0;r<2;r++){let i=(n/h-.5)*e.width,a=((n+1)/h-.5)*e.width,o=(e,t)=>p(e,.014,t*.56);t.quad(o(i,r),o(a,r),o(a,r+1),o(i,r+1),(n+r)%2?0xd5dfe8:3359832)}if(s===2)for(let i of[-1,1]){for(let n=0;n<7;n++){let r=4+n*5-n*n*.17,a=(t,n)=>p(i*(e.half-t),.015,r+n);t.quad(a(.3,0),a(3.4,.6),a(3.4,1.05),a(.3,.45),n%2?0xf3ede3:ry)}let a=i*(e.half+4.2),o=(e,t,n=0)=>p(a+e,t,14-e*i*.42+n);for(let e of[-2.05,2.05])t.box(...o(e,1.01,.1),.095,2.15,.095,_v);r.quad(o(-3,1.38),o(3,1.38),o(3,2.43),o(-3,2.43),0xffffff,ly(3));for(let e=0;e<4;e++)n.box(...o(e*1.4-2.1,1.28),.24,.08,.24,ry)}return{x:u,z:d,fx:Math.sin(l.yaw),fz:-Math.cos(l.yaw)}}function dy(e){let t=sy(e,0),{plain:n,lit:r,cone:i,tires:a,flag:o,stake:s,lamp:c,hills:l}=t,u=D(17),d=[];for(let e=0;e<=246;e++){let t=f*e/246,n=22+6*Math.cos(4*t-.8)+5*Math.cos(t);d.push({s:e,rx:Math.cos(t),rz:Math.sin(t),x:n*Math.cos(t),z:n*Math.sin(t)})}a1(l,d,u,1.08,1.18);for(let[e,t]of[8,10,12,22,27,30,38,40,43,46,49,51,54,57,60,65,69,71,74,77,81,83,87,100,124,145,151,155,160,176,179,182,189,197,209,221,225,231,235].entries()){let n=d[t],r=n.x-n.rx*1.64,s=n.z-n.rz*1.64;[30,40,43].includes(t)||(e%7==0?a(r,s,1.35):e%4==1?o(r,s,2.68,1.05,e%3==0?0:1):i(r,s,1.28))}for(let e=0;e<2;e++)o(18+e*2.71,6.2+e*2.75,2.78,.94-e*.12,1-e%2),o(-1.3-e*2.5,12.7+e*1.06,2.38,1-e*.06,1-e%2);c(22,1,7.8),c(-11.4,12,7.1);for(let e of[-1,1])for(let t=0;t<8;t++)i(e*(11.8-.81*t),-6.6+t*.89,.91+u()*.19);return t.finish()}function fy(){return L(1024,1024,e=>{let t=D(116),n=[`#784e3b`,`#405063`,`#755039`,`#58362c`,`#977060`,`#3d4b55`,`#746358`,`#633f39`];for(let r=0;r<8;r++){e.save(),e.translate(r%2*512,Math.floor(r/2)*256),e.beginPath(),e.rect(0,0,512,256),e.clip(),e.fillStyle=n[r],e.fillRect(0,0,512,256);for(let t=0;t<20;t++)e.fillStyle=`rgba(20,19,31,.34)`,e.fillRect(0,t*13,512,3),e.fillStyle=`rgba(253,228,208,.10)`,e.fillRect(0,t*13+3,512,2);let i=e.createLinearGradient(0,0,0,256);i.addColorStop(0,`rgba(11,24,35,.88)`),i.addColorStop(.38,`rgba(20,31,43,.13)`),i.addColorStop(.87,`rgba(23,34,43,.23)`),i.addColorStop(1,`rgba(19,29,47,.87)`),e.fillStyle=i,e.fillRect(0,0,512,256);for(let t of[15,483])e.fillStyle=`#abaaa9`,e.fillRect(t,0,13,256);for(let n=0;n<3;n++){let i=64+153*n;if(r%2==0&&n===1){e.fillStyle=`#24272d`,e.fillRect(i-6,62,92,165),e.fillStyle=`#7b503d`,e.fillRect(i+1,71,78,156),e.fillStyle=`#322c2a`,e.fillRect(i+6,137,9,6),e.fillStyle=`#47546a`,e.fillRect(i+12,83,56,43),e.fillStyle=`#c3d1da`,e.fillRect(i-22,220,124,11),e.fillRect(i-30,234,140,13);continue}e.fillStyle=`#271f25`,e.fillRect(i-8,66,96,119),e.fillStyle=`#c6b4a2`,e.fillRect(i-5,69,90,109);let a=t()>.28,o=e.createLinearGradient(i,74,i,170);if(o.addColorStop(0,a?`#ffedb3`:`#71889d`),o.addColorStop(1,a?`#e58b36`:`#2e4157`),e.fillStyle=o,e.fillRect(i,74,80,99),e.fillStyle=`#483832`,e.fillRect(i+40-2,74,4,99),e.fillRect(i,101,80,4),e.fillStyle=`#352d29`,e.fillRect(i-12,179,104,8),e.fillStyle=`#e4effa`,e.fillRect(i-10,168,100,12),a){let t=e.createRadialGradient(i+38,117,5,i+38,117,95);t.addColorStop(0,`rgba(255,177,76,.4)`),t.addColorStop(1,`rgba(255,125,25,0)`),e.fillStyle=t,e.fillRect(i-58,20,190,190)}}e.fillStyle=`#43393a`,e.fillRect(0,243,512,13),e.restore()}})}function py(e,t,n,r,{x:i,z:a,w:o,l:s,h:c,i:l,snow:u,timber:d}){let f=D(l*1087+52);for(let r of[-1,1]){t.box(i+o*.26*r,c+o*.12,a,o*.654,.44,s+1.3,u,[0,0,-r*.48]),t.box(i+o*.26*r,c+o*.12-.31,a,o*.64,.21,s+1.12,4863538,[0,0,-r*.48]),t.tri([i-o*.5,c-.09,a+s*.5*r],[i+o*.5,c-.09,a+s*.5*r],[i,c+o*.24,a+s*.5*r],d);let p=(t,n,r,i,a)=>{let o=a%2*.5,s=1-Math.floor(a/2)*.25;e.quad(t,n,r,i,0xffffff,[[o+.003,s-.247],[o+.497,s-.247],[o+.497,s-.003],[o+.003,s-.003]])},m=a+s*.5*r,h=i+o*.5*r;if(p([i-o/2,-.1,m],[i+o/2,-.1,m],[i+o/2,c,m],[i-o/2,c,m],l%4*2),p([h,-.1,a-s/2],[h,-.1,a+s/2],[h,c,a+s/2],[h,c,a-s/2],l%4*2+1),l%3==1&&r>0){let e=c+o*.305;t.box(i+o*.18,e-.67,a-.81,.62,1.73,.84,6768962),t.box(i+o*.18,e+.26,a-.81,.8,.17,1.04,u)}let g=Math.hypot(i,a);for(let e=0;e<4;e++){let t=r*(9+e*3.7+f()*2),o=f()*9.6-2,s=i+(-t*a+o*i)/g,c=a+(t*i+o*a)/g,l=Math.floor(f()*5),u=(l+.006)/6,d=(l+.994)/6,p=6+f()*10,m=p*.208,h=m*a/g,_=-m*i/g;n.quad([s-h,-.67,c-_],[s+h,-.67,c+_],[s+h,p,c+_],[s-h,p,c-_],[0x9ca9b9,0x9ca9b9,0xffffff,0xffffff],[[u,0],[d,0],[d,1],[u,1]])}}let p=o*.97,m=s*.91;r.quad([i-p,-.041,a-m],[i+p,-.041,a-m],[i+p,-.041,a+m],[i-p,-.041,a+m],1715520)}function my(){let e=D(7866),t=L(1536,768,t=>{t.lineCap=`round`;let n=(e,n,r,i,a,o)=>{t.lineWidth=a,t.strokeStyle=o,t.beginPath(),t.moveTo(e,n),t.lineTo(r,i),t.stroke()};for(let r=0;r<6;r++){if(t.save(),t.translate(r*256,0),t.beginPath(),t.rect(3,0,250,768),t.clip(),r<4){let t=[`#172f39`,`#1e4145`,`#1b3540`,`#243b44`],i=[`#819aac`,`#b5c6d7`,`#e0edf2`,`#eaf5f7`],a=[.93,.7,.3,.96][r],o=[.77,1,.81,.99][r];n(128,27,128,747,7,`#4f4845`),n(125,27,125,747,1.5,`#d4dcdf`);for(let s=0;s<81;s++){let c=(r===2?583:697)-s*(r===2?6.86:8.3),l=128+3*Math.sin(s/16),u=(c/692)**.77;for(let s of[-1,1]){let d=(.31+.68*e())*u*122*o,f=(.25+e()*.41)*d+8;n(l,c,l+d*s,c+f,2+u*4,t[r]);let p=e()<a;for(let r=0;r<27;r++){let a=r/27,o=l+d*a*s,m=c+f*a+Math.sin(a*3.14)*11,h=5+e()*19*(1.25-a*.75)*Math.min(1,u+.35),g=s*(1+e()*13);if(n(o,m-5,o+g,m+h,2+e()*5,t[Math.floor(e()*4)]),p||e()<.4){let t=3+e()*4;n(o-1,m-3,o+g,m-3+h*.56,t,i[0]),n(o-2,m-6,o+g,m-7+h*.55,t*.83,i[p?1+Math.floor(e()*3):1])}}}}n(128,8,128,72,4,`#839499`),n(126,8,126,72,2,`#effaff`)}else{let t=(r,i,a,o,s)=>{let c=r+Math.sin(a)*o,l=i-Math.cos(a)*o;n(r,i,c,l,Math.max(.93,s*1.28),s<3?`#475963`:`#494746`),s>1&&n(r-1,i-2,c-1,l-1,s*.84,`#d7e1e8`),s>0&&(t(c,l,a+(e()-.5)*.72,o*.82,s-1),t(c,l,a+(e()-.5)*1.33,o*.74,s-1))};for(let r=0;r<3;r++){let i=48+r*77,a=323+e()*213,o=(e()-.5)*44;n(i,740,i+o,740-a,7,`#374650`),n(i-2,740,i+o-2,740-a,4,`#c7d4de`);for(let n=0;n<21;n++){let r=.39+.59*n/20;t(i+o*r,740-a*r,(n%2?1:-1)*(.18+e()*.89),27+e()*25,4)}}}t.restore()}});return t.userData.shared=!0,t}function hy(e,t=0){let n=new P,r=D(320+t);e.forest??(e.forest=my());let i=new R(z({map:e.forest,alphaTest:.38,alphaToCoverage:!0})),a=new R(ca()),o=new R(z({map:fy()})),s=new R(z({map:e.contact,transparent:!0,depthWrite:!1,opacity:.52}));s.mat.forceSinglePass=!0,i.mat.onBeforeCompile=t=>{t.uniforms.solar=e.ice.sun,t.uniforms.dusk=e.ice.dusk,t.vertexShader=`uniform vec3 solar;uniform float dusk;
`+t.vertexShader.replace(`#include <color_vertex>`,`#include <color_vertex>
      vec3 sight=normalize((modelMatrix*vec4(position,1.)).xyz-cameraPosition);
      float silhouette=max(.0,dot(sight,solar));
      float tips=pow(silhouette,6.)*uv.y*uv.y;
      float lit=clamp(dot(normalize(normal.xz),solar.xz)*.36+.67,.0,1.);
      vColor.rgb*=mix(vec3(.33,.43,.58),vec3(.81,.87,.93),uv.y)*(.74+.44*lit);
      vColor.rgb+=vec3(.64,.294,.084)*tips*(1.-dusk*.84);
      `)},o.mat.onBeforeCompile=t=>{t.uniforms.dusk=e.ice.dusk,t.fragmentShader=`uniform float dusk;
`+t.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
      float pane=smoothstep(.38,.91,sampledDiffuseColor.r)*smoothstep(.11,.36,sampledDiffuseColor.r-sampledDiffuseColor.b);
      diffuseColor.rgb+=vec3(1.,.422,.106)*pane*dusk*1.9;`)},n.userData.adjust=e=>{i.mat.color.set([0xecf6ff,0xe7edf7,0xffdfcb,4545400,6718112][e]),o.mat.color.set([0xf4eff0,0xe9f4ff,0xffe3d8,6649481,8624819][e])};let c=new R(ca()),l=new R(z()),u=0xd0ddeb,d=e=>247+18*Math.sin(e*6)+22*Math.sin(e*4-4);function p(e,t){return t===0?0:t===1?1.23:t===2?5+3.4*Math.sin(3*e)+2*Math.sin(7*e):17+12*Math.sin(3*e+.92)+6*Math.cos(e*12)+3*Math.sin(e*19.1)}for(let e=0;e<4;e++){let n=[631,635,746,986][e],o=[0,12,50,113][e];for(let a=0;a<n;a++){let s=f*(a+r()*.8)/n,c=d(s)+r()*16+o,l=p(s,e)-1.2,u=Math.floor(r()*6),m=(.45+.55*r())*(u>3?16:21)*(1+Math.sin(17*s)*.22),h=m*(.224+.158*r()),g=Math.cos(s)*c,_=Math.sin(s)*c,v=Math.sin(s)*h,y=-Math.cos(s)*h,b=(u+.003)/6,x=(u+.997)/6,S=new I().setScalar(.55+r()*.43).multiplyScalar(t===3?.34:1),C=S.clone().multiplyScalar(.48);i.quad([g-v,l,_-y],[g+v,l,_+y],[g+v,l+m,_+y],[g-v,l+m,_-y],[C,C,S,S],[[b,0],[x,0],[x,1],[b,1]])}let s=(t,n)=>{let r=f*t/188,i=d(r)+o+(n?14:-19);return[Math.cos(r)*i,n?p(r,e)+1.6:-.32,Math.sin(r)*i]};for(let t=0;t<188;t++)a.quad(s(t,0),s(t+1,0),s(t+1,1),s(t,1),e===0?u:8032415)}for(let e=0;e<47;e++){let t=f*e/47+(r()-.5)*.093,n=d(t)-6-r()*16;if([0,3,4,5,8].includes(e%9))continue;let a=n*Math.cos(t),l=n*Math.sin(t),p=5+r()*6,m=6+r()*7,h=2.6+r()*2.5,g=[7357753,9001025,5400691,5583921,3752267][e%5];py(o,c,i,s,{x:a,z:l,w:p,l:m,h,i:e,snow:u,timber:g})}for(let e of[-1.37,1.24]){let t=228*Math.cos(e),n=228*Math.sin(e);for(let e=0;e<9;e++){let r=e%2?0xf4e5e1:0xd23c29;c.pipe([t,e*5,n],[t,e*5+5,n],.79-e*.065,r,6,.72-e*.065)}l.box(t,45,n,.61,.59,.65,0xff3830);for(let e of[-1,1])c.pipe([t,35,n],[t+34*e,.1,n+12*e],.04,5390408,3)}return o.finish(n),s.finish(n),a.finish(n),gp(i.finish(n),63),gp(c.finish(n),54),l.finish(n),n}var gy={depthWrite:!1,transparent:!0};function _y(e,t){let n=14e3,i=D(752),a=new pn,o=new Float32Array(n*3),s=new Float32Array(n*2);for(let e=0;e<n;e++){let t=e%3==0?14:36;for(let n=0;n<3;n++)o[e*3+n]=i()*t;s[e*2]=t,s[e*2+1]=i()}a.setAttribute(`position`,new tn(o,3)),a.setAttribute(`seeds`,new tn(s,2));let c=new at({...gy,uniforms:{...t,clock:{value:0},height:{value:1},extent:{value:new nn},motion:{value:new F},street:{value:new F}},vertexShader:`
      ${tm}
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
      }`}),l=new _e(a,c);l.frustumCulled=!1,l.renderOrder=12,e.add(l);let u=780;return l.onBeforeRender=e=>{let t=e.getRenderTarget();c.uniforms.height.value=t?t.height:u;let n=t||e.domElement;c.uniforms.extent.value.set(1+22/n.width,1+22/n.height)},{snow:l,update(e,t,i,o,s){let l=c.uniforms;l.clock.value+=e,u=r(i,440,1620),l.motion.value.set(o?.vx||0,0,o?.vz||0),s?l.street.value.set(s.x,s.h,s.z):l.street.value.set(0,120,0),a.setDrawRange(0,Math.floor(n*r(t)))}}}function e2(){let e=D(35);return L(128,128,(t,n,r)=>{for(let n=0;n<170;n++){let n=e()*6.28,r=e()**1.17*47,i=64+Math.cos(n)*r,a=64+Math.sin(n)*r,o=t.createRadialGradient(i,a,0,i,a,6+e()*15);o.addColorStop(0,`rgba(255,255,255,.39)`),o.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=o,t.fillRect(i-24,a-24,48,48)}})}var t2=class{constructor(e,t,n=540){let r=new ce;r.setAttribute(`position`,new st([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),r.setIndex([0,1,2,0,2,3]);let i=e2();i.anisotropy=1;let a=new at({...gy,uniforms:{...t,uMap:{value:i},reflected:{value:0},hue:{value:new I}},vertexShader:`
        ${tm}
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
        }`});this.material=a,this.group=new he(r,a),this.group.frustumCulled=!1,this.group.renderOrder=8,e.add(this.group),this.count=n,this.queue=Array.from({length:n},()=>({alive:!1})),this.position=new fn(new Float32Array(n*3),3).setUsage(fr),this.data=new fn(new Float32Array(n*4),4).setUsage(fr),r.setAttribute(`dustCenter`,this.position),r.setAttribute(`data`,this.data),this.reset()}reset(){for(let e of this.queue)e.alive=!1;this.index=0,this.rnd=D(23866),this.fumes=new WeakMap,this.emitters=new WeakMap,this.group.geometry.instanceCount=0}particle(){let e=this.queue[this.index];return this.index=(this.index+1)%this.count,e.alive=!0,e.age=0,e.step=null,e.rot=this.rnd()*6.28,e.kind=0,e.bounced=!1,e}exhaust(e,t,n,i,a,o,s,c){if(c.swing?.separation)return;let l=r(((e.rpm||900+e.speed*180)-900)/5200),u=(this.fumes.get(c)||0)+t*(19+12*l)*Math.sqrt(n);this.fumes.set(c,u%1);let d=this.rnd;for(let n=0;n<Math.floor(u);n++){let r=this.particle(),c=ne(s),f=c.pipe,p=c.tail+o,m=t*(n+d())/Math.floor(u),h=1.44+l*1.4+d()*.56;r.kind=2,r.step=m,r.x=e.x+f*a-p*i-e.vx*m,r.z=e.z+f*i+p*a-e.vz*m,r.y=.202-c.tail*e.pitch+f*e.roll-.009*(e.spec?.trim??0),r.vx=.53*e.vx-i*h+.25*(d()-.5),r.vz=.53*e.vz+a*h+.24*(d()-.5),r.vy=.085+d()*.13,r.size=.104+d()*.09,r.grow=.72+.48*d(),r.ttl=1.23+d()*.67,r.alpha=.166+.07*d()+.095*l}}scatter(e,t,n){let r=this.rnd,i=Math.min(27,Math.ceil((5+e.strength*24)*n));for(let n=0;n<i;n++){let i=this.particle(),a=n%3!=0,o=e.x-t.x,s=e.z-t.z;i.kind=+!!a,i.x=e.x+(r()-.5)*.51,i.z=e.z+(r()-.5)*.51,i.y=.09+r()*.23,i.vx=.21*t.vx+o*r()*.75+(r()-.5)*3,i.vz=.21*t.vz+s*r()*.75+(r()-.5)*3,i.vy=a?1.2+3.95*r():.35+r()*.84,i.size=a?.038+r()*.098:.48+r()*.48,i.grow=a?0:1.35,i.ttl=a?1.1+r()*.32:1+r()*.58,i.alpha=a?.97:.47}}emit(e,t,n=1,i=null,a=0,o=0,s=e){if(t<=0||n<=0)return;let c=Math.sin(e.yaw),l=Math.cos(e.yaw),u=this.rnd;this.exhaust(e,t,n,c,l,a,o,s),i&&e.speed>.92&&this.scatter(i,e,n);let d=r(Math.abs(e.beta)*1.45+e.hand*.65),f=r(e.off),p=r(d*.74+e.spin*.58+f*.94),h=e.wheel??e.u,g=r((Math.abs(h)-Math.abs(e.u)-.45)/Math.max(4,.62*e.speed)),_=Math.max(r(e.speed/9)*(.083+p),g*(.38+f*.14));if(!_)return;let v=this.emitters.get(s);v||(v={tail:0,phase:0},this.emitters.set(s,v));let y=Math.sign(g?h:e.u)||1,b=r(Math.abs(h)/Math.max(1,Math.abs(e.u))),S=218*_*t*n,C=s?.cfg?ri(s.cfg):0,w=Math.floor(v.tail+S);v.tail+=S-w;for(let n=0;n<w;n++){let r=this.particle(),i=v.phase++,o=i%2?1:-1,s=u()>=.063*d+.32*f,c=o*(x[+s]+C+.052+.041*u()),l=m[+s]+y*.074+a,h=i%3!=0,_=.41+.59*p,T=e.v-l*(e.r||0),E=o*(.58+u()*1.77)-(s?.117:.036)*T,D=y*(s?1.06+1.64*b+g*3.05:.58)*(.63+.76*u())*_,O=(w-1-n+v.tail)/S*t,k=e.yaw-(e.r||0)*O,A=Math.cos(k),j=Math.sin(k);r.step=O,r.x=e.x+c*A-l*j-e.vx*O,r.y=.064,r.z=e.z+c*j+l*A-e.vz*O,r.vx=.5*e.vx+E*A-D*j,r.vz=.5*e.vz+E*j+D*A,r.vy=h?(1.28+u()*3.18)*_:(.78+u()*1.59)*_,r.size=h?.017+.044*u()**2:.221+.237*u(),r.grow=h?0:(2.16+1.44*u())*_,r.ttl=h?.57+u()*.45:.81+u()*.68,r.alpha=h?.73+.24*u():(.196+u()*.279)*_,r.kind=+!!h}}tick(e,t,n=!0){let r=0;for(let t of this.queue){if(!t.alive)continue;let i=t.step??e;if(t.step=null,t.age+=i,t.age>t.ttl||t.y<0){t.alive=!1;continue}let a=t.age/t.ttl;if(t.x+=(t.age-.5*i)*.43*i,t.kind===1){let e=i;if(t.y+(t.vy-4.905*i)*i<.01){if(t.bounced){t.alive=!1;continue}let n=Math.sqrt(t.vy*t.vy+19.62*(t.y-.01)),r=(t.vy+n)/9.81;t.x+=t.vx*r,t.z+=t.vz*r,t.y=.01,t.vy=n*.25,t.vx*=.55,t.vz*=.55,t.bounced=!0,e-=r}if(t.x+=t.vx*e,t.z+=t.vz*e,t.y+=(t.vy-4.905*e)*e,t.vy-=e*9.81,t.y<.01){t.alive=!1;continue}}else t.x+=t.vx*i,t.y+=t.vy*i,t.z+=t.vz*i;if(t.kind===2){let e=Math.exp(-i*2.24);t.vx=t.vx*e+Math.sin(t.rot+t.age*2.6)*i*.58,t.vz=t.vz*e+Math.cos(t.rot-t.age*2.4)*i*.54,t.vy+=i*.54}else if(t.kind===0){let e=Math.exp(-i*1.51);t.vx=(t.vx-.78)*e+.78,t.vz=(t.vz-.19)*e+.19,t.vy*=Math.exp(-i*2.24)}n&&(this.position.setXYZ(r,t.x,t.y,t.z),this.data.setXYZW(r,t.size+t.age*t.grow,t.alpha*(1-a)*(t.kind===1?1:1-.43*a),t.rot+(t.kind===1?8.9:.56)*t.age,t.kind),r++)}n&&(this.group.geometry.instanceCount=r,r&&(this.position.clearUpdateRanges(),this.position.addUpdateRange(0,r*3),this.data.clearUpdateRanges(),this.data.addUpdateRange(0,r*4),this.position.needsUpdate=!0,this.data.needsUpdate=!0),this.group.material.uniforms.hue.value.set([0xfff8ee,0xf4fbff,0xffe4cd,0x99b4dc,0xd8ebff][t]))}},n2=class{constructor(e,t){this.capacity=6144,this.born=new Float64Array(this.capacity/4),this.count=0,this.top=0,this.previous=new Map;let n=new pn,r=this.position=new tn(new Float32Array(this.capacity*12),3).setUsage(fr),i=this.fade=new tn(new Float32Array(this.capacity*16),4).setUsage(fr),a=[];for(let e=0;e<this.capacity;e++){let t=e*4;a.push(t,t+1,t+3,t+3,t+1,t+2)}n.setAttribute(`position`,r),n.setAttribute(`fade`,i),n.setIndex(a.concat(a));let o=new at({...gy,side:2,uniforms:{now:{value:0},dusk:t.dusk},vertexShader:`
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
        }`});o.forceSinglePass=!0,this.mesh=new he(n,o),this.mesh.renderOrder=2,this.mesh.frustumCulled=!1,e.add(this.mesh),this.clear()}clear(){this.top=0,this.count=0,this.previous.clear(),this.now=0,this.dirty=!1,this.position.clearUpdateRanges(),this.fade.clearUpdateRanges(),this.mesh.geometry.setDrawRange(0,0)}push(e,t,n=0,i=null){let o=this.previous.get(t),s=o?Math.hypot(e.x-o.x,e.z-o.z):0;if(o&&s<.16)return;o||(o={wheels:Array.from({length:4},()=>({}))},this.previous.set(t,o));let c=Math.cos(e.yaw),l=Math.sin(e.yaw),u=s>.1&&s<2.85&&this.now-o.time<17,d=i?ri(i):0,f=this.top;for(let t=0;t<4;t++){let i=t%2==0?-1:1,s=t>1,p=m[+s]+n,h=i*(x[+s]+d),g=e.x+h*c-l*p,_=e.z+h*l+c*p,v=e.yaw+(s?0:i<0?e.steerL:e.steerR),y=.17*Math.cos(v),b=.17*Math.sin(v),S=0,C=o.wheels[t];if(u){let n=g-C.x,i=_-C.z,o=Math.hypot(n,i);S=C.length+o;let c=Math.abs(n*y+i*b)/Math.max(1e-4,o*.17),l=r(c+(s?e.spin*.68+e.hand*.67:e.brake*.56));if(y*C.dx+b*C.dz<0&&(y=-y,b=-b),c>.14){let e=r((c-.14)*1.28),t=e*e*(3-2*e),s=(n*C.dz-i*C.dx<0?-.17:.17)/o;y=a(y,-i*s,t),b=a(b,n*s,t);let l=.17*(1+.13*t)/Math.max(.065,Math.hypot(y,b));y*=l,b*=l}let u=(f+t)*4,d=this.position,p=s?.2+.32*l:.102+.106*l;d.setXYZ(u,C.x-C.dx,.011,C.z-C.dz),d.setXYZ(u+1,C.x+C.dx,.011,C.z+C.dz),d.setXYZ(u+2,g+y,.011,_+b),d.setXYZ(u+3,g-y,.011,_-b);for(let e=0;e<4;e++)this.fade.setXYZW(u+e,p,this.now,e<2?C.length:S,l)}C.x=g,C.z=_,C.dx=y,C.dz=b,C.length=S}o.x=e.x,o.z=e.z,o.time=this.now,u&&(this.top=(f+4)%this.capacity,this.count=Math.min(this.capacity,this.count+4),this.born[f/4]=this.now,this.position.addUpdateRange(f*12,48),this.fade.addUpdateRange(f*16,64),this.dirty=!0)}tick(e){this.now+=e,this.mesh.material.uniforms.now.value=this.now;let t=this.count,n=(this.top+this.capacity-t)%this.capacity;for(;this.count&&this.now-this.born[n/4]>=17;)n=(n+4)%this.capacity,this.count-=4;(this.dirty||this.count!==t)&&this.mesh.geometry.setDrawRange(n*6,this.count*6),this.dirty&&(this.position.needsUpdate=!0,this.fade.needsUpdate=!0,this.dirty=!1)}};function r2(e,t){let n=D(1673),r=[],i=[],a=[];for(let e=0;e<82;e++){let t=n(),o=n(),s=n(),c=e%3==0?68:220,l=r.length/3;for(let e=0;e<=6;e++){for(let n=0;n<2;n++)r.push(t,s,o),i.push(2*e/6-1,n,c);let n=l+2*e;e&&a.push(n-2,n,n+1,n-2,n+1,n-1)}}let o=new pn;o.setAttribute(`position`,new st(r,3)),o.setAttribute(`corner`,new st(i,3)),o.setIndex(a);let s={value:0},c=new at({uniforms:{...t,density:s},transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,vertexShader:`
      ${tm}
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
      }`}),l=new he(o,c);return l.frustumCulled=!1,l.renderOrder=6,e.add(l),{mesh:l,update(e,t,n){s.value=[.16,.23,.16,.29,.19][t]*(n?.56:1),o.setDrawRange(0,[30,62,82][e]*6*6)}}}var i2=(e,t)=>/iPhone|iPad|iPod/.test(e)||/Macintosh/.test(e)&&t>1,a2=[1,.93,.87,.8,.74,1/1.5],o2=class{constructor(){this.level=0,this.lock=0,this.failures=0,this.liveMirror=!1,this.reset()}reset(){this.bestRate=this.bestLevel=this.cooldown=0,this.onTime=this.flatRate=0,this.resetWindow()}resetWindow(){this.seconds=this.frames=this.misses=this.beyond=this.late=0,this.bad=this.good=this.stalls=0}get scale(){return a2[this.level]}sample(e,t=60,n=!1){if(!(e>0)||!Number.isFinite(e)||e>.6)return!1;let r=t===30||t===90||t===120?t:60;if(this.target!==r&&(this.target=r,this.reset()),this.onTime=e<=1.035/r?(this.onTime||0)+e:0,this.stalls=e>=.1?this.stalls+1:0,this.frames++,this.seconds+=e,e>1.5/r&&this.late++,e>1.035/r&&this.misses++,e>1.1/r&&this.beyond++,this.seconds<.92&&this.stalls<4)return!1;let i=this.frames/this.seconds,a=this.stalls>=4||i<r*.82&&this.misses>=4,o=this.beyond>=Math.max(3,Math.ceil(this.frames*.06))&&i<r*.98,s=this.late>=2&&i<r*.98||i<r*.987&&(o||this.misses>=3);this.bad=s?this.bad+1:0,this.cooldown=Math.max(0,this.cooldown-this.seconds),this.lock=Math.max(0,this.lock-this.seconds),this.good=i>=r*.994&&!o?this.good+this.seconds:0,this.seconds=this.frames=this.misses=this.late=this.beyond=0;let c=this.level;if(this.flatRate){if(Math.abs(i/this.flatRate-1)<.08&&!this.stalls)return!1;this.flatRate=0,(i<this.bestRate*.83||this.stalls)&&(this.cooldown=this.bestRate=0)}if(this.liveMirror&&(a||s))return this.liveMirror=!1,this.lock=28,this.reset(),!0;if(!n&&!c&&!this.liveMirror&&this.good>=5.5&&!this.lock&&r===60)return this.liveMirror=!0,this.reset(),!0;if(!a&&this.onTime>.45&&s)return this.bad=0,!1;if(a||this.bad>=2){if(this.cooldown>0&&i>=this.bestRate*.83)return!1;if(i>this.bestRate*1.05||!c)this.bestRate=i,this.bestLevel=c;else if(c-this.bestLevel>=2&&this.bestRate>=25&&this.stalls<4)return this.level=this.bestLevel,this.cooldown=20,Math.abs(i/this.bestRate-1)<.03&&(this.flatRate=i),this.resetWindow(),!0;this.lastRise&&(this.failures=Math.min(3,this.failures+1)),this.lastRise=!1,this.level=Math.min(a2.length-1,c+(a?2:1)),this.lock=10*(1<<this.failures)}else if(c>0&&this.good>=10&&!this.lock)this.level--,this.lock=10,this.lastRise=!0;else return!1;return this.lastRise&&(this.bestRate=0),this.resetWindow(),c!==this.level}},s2=e({World:()=>l2}),c2=new F,l2=class{constructor(e,t=`auto`,n={}){this.opts=n,this.renderer=new gt({canvas:e,antialias:!0,alpha:!1,powerPreference:`high-performance`}),this.eyes=new pu(e,n),this.chase=new fu,this.renderer.info.autoReset=!1,this.quality=t,this.appleTouch=i2(navigator.userAgent,navigator.maxTouchPoints),this.mobile=this.appleTouch||matchMedia(`(pointer:coarse)`).matches,this.tuned=this.appleTouch,this.budget=new o2,this.auto=this.mobile?1:2,this.resScale=1,this.sampleTime=0,this.frames=0,this.lowFrames=this.fastFrames=this.upgradeDelay=0,this.overruns=0,this.scene=new mt,this.cam=new dt(52,1,.085,1100),this.lakeLights=new c_,this.closeLamps=this.lakeLights.local,this.mirror=new g_(this.renderer,this.scene),this.angle=-.83,this.orbitTarget=this.angle,this.age=0,this.foes=new Map,this.visitors=[],this.film=new mr,this.parking=new ei,this.resize()}async init(){let e=ug(),t=this.maps=await t_(),n=this.scene;this.panelsReady=e.then(e=>{e&&(t.coachwork=e,this.pendingSteel=!!this.driver,this.onArtwork?.())}),this.rearCamera=new dt(24,3.5,.21,800),this.rearCamera.layers.set(1),this.rearCamera.userData.opticalView=2,this.mirror.cam.userData.opticalView=1,this.rearBuffer=new rn(336,96),t.rear=this.rearBuffer.texture,t.rear.userData.shared=!0,this.lastRear=-1,this.cabinLight=t.cabinLight=new lu,this.sunShadow=t.sunShadow=new gs,this.renderer.initRenderTarget(this.sunShadow.target),this.lighting=n_(n,t),this.ice=h_(t,this.lighting,this.mirror,n),this.shore=hy(t),n.add(this.shore),this.pad=dy(t),n.add(this.pad),this.flakes=_y(n,t.ice),this.spray=new t2(n,t.ice),this.traces=new n2(n,t.ice),dp(n),this.driftSnow=r2(n,t.ice),this.show=null,this.mirrorHidden=[this.ice.road,this.ice.ground,this.traces.mesh,this.spray.group,this.flakes.snow,this.driftSnow.mesh]}get performance(){return this.quality===`auto`?this.auto:this.quality===`high`?2:+(this.quality===`medium`)}setQuality(e){this.quality=e,this.budget=new o2,this.auto=this.mobile?1:2,this.resScale=1,this.frames=0,this.sampleTime=0,this.lowFrames=this.fastFrames=this.upgradeDelay=0,this.overruns=0,this.aligned=void 0,this.trialFps=0,this.sizeDirty=!0}resize(e=!0){let t=innerWidth,n=innerHeight;if(!t||!n)return;this.sizeDirty=!1,this.viewport={width:t,height:n};let r=this.performance,a=this.mobile&&this.quality===`auto`;this.plan=p(this.opts.video,r,this.quality===`auto`);let o=a&&this.tuned;o&&(this.budget.liveMirror&&(this.opts.video?.reflection??-1)===-1&&(this.plan.reflection=2),this.budget.level>=3&&(this.plan.snow=0),this.budget.level>=4&&(this.plan.shadow=0));let{ratio:s,cap:c}=i(t,n,devicePixelRatio,r,a,this.plan.resolution,this.resScale),l=o&&!this.show&&!this.plan.resolution&&devicePixelRatio>=2.8?Math.min(s,1.5*this.resScale,Math.sqrt(82e4/(t*n))*this.resScale):s,u=this.renderer.domElement;e&&this.trialFps&&(this.aligned=void 0,this.trialFps=this.frames=this.sampleTime=0);let d=!o&&!this.plan.resolution&&a&&(r===1||r===0&&this.aligned);this.alignment=d?mi(devicePixelRatio,l,t*n,c,r===0):0;let f=o&&!this.plan.resolution&&this.budget.level>=2&&Math.abs(devicePixelRatio/l-Math.round(devicePixelRatio/l))<.002,m=this.aligned&&this.alignment;m&&(l=this.alignment),u.classList.toggle(`integerScale`,(f||!!m)&&l<devicePixelRatio),(u.width!==Math.floor(t*l)||u.height!==Math.floor(n*l)||l!==this.renderer.getPixelRatio())&&this.renderer.setDrawingBufferSize(t,n,l),this.cam.aspect=t/n,this.cam.clearViewOffset();let h=o&&this.budget.level<2&&(this.opts.video?.reflection??-1)===-1;this.mirror.resize(t,n,this.plan.reflection===2||h),this.mirror.dirty=!0,this.mirror.enabled=this.plan.reflection>0,this.px=n*l,this.mirrorSkip=0,e&&(this.first=!0)}setLocation(e,t=!0,n=e.theme){let r=this.show!==t||this.theme!==n||!t&&e!==this.track;if(this.track=e,this.tuned&&this.show!==t&&(this.sizeDirty=!0),this.show=t,this.mirror.cam.layers.set(+!t),!r)return;this.showBay(!1),this.clearRivals(),this.age=0,this.budget.reset(),this.overruns=0,this.first=!0,this.angle=this.orbitTarget=-.835,this.dragged=!1,this.traces.clear(),this.spray.reset(),this.theme=n,this.lighting.set(n),this.ice.set(e,n,t),this.shore.userData.adjust(n);let i=t?1:e.arena?1.36:e.shoreScale??1;this.shore.scale.set(i,1,i),this.shore.position.set(t?0:e.cx,0,t?0:e.cz),this.pad.visible=t,t||this.built===e&&this.builtTheme===n||(this.route&&da(this.route),this.route=cy(e,this.maps,n),dp(this.route),this.builtTheme=n,this.built=e,this.scene.add(this.route)),this.route&&(this.route.visible=!t),this.driver&&(this.driver.group.visible=!1);let a=this.lighting.capture;this.ice.uniforms.mirrorPower.value=0,this.flakes.snow.visible=!1,this.driftSnow.mesh.visible=!1,this.sunShadow.disable(),a.position.set(0,1.12,!t&&e.arena?32:0),a.update(this.renderer,this.scene),this.flakes.snow.visible=!0,this.driftSnow.mesh.visible=!0,this.driver&&(this.driver.group.visible=!0),this.mirrorSkip=0}async prepareWorkshop(){if(this.workshop)return!0;if(!this.workshopLoading){let e=this.panelsReady.then(()=>this.maps.coachwork||ug(!1,!0)),t=this.kitTools||te(()=>import(`./service-BKIBWBZr.js`),__vite__mapDeps([0,1,2]),import.meta.url).catch(()=>{let e=document.querySelector(`meta[name="baltym-workshop"]`)?.content;if(!/^assets\/service-[\w-]+\.js$/.test(e))return null;let t=new URL(e,location.href);return t.searchParams.set(`retry`,String(Date.now())),import(t.href)});this.workshopLoading=Promise.all([e,this.kitParts||ug(!0,!!this.kitFailed),t]).then(([e,t,n])=>(e&&(this.maps.coachwork=e),t&&(this.kitParts=t),n&&(this.kitTools=n),!e||!t||!n?!1:(this.workshop={parts:t,furnish:n.furnish,movingPanels:n.movingPanels,light:n.workshopLight},!0))).catch(()=>!1).finally(()=>{this.kitFailed=!this.workshop,this.workshopLoading=null})}return this.workshopLoading}setCar(e){let t=this.inspection&&this.workshop,n=JSON.stringify(e)+(t?`/inspection`:``);(n!==this.config||this.maps.coachwork&&!this.driver?.coachbuilt)&&(this.config=n,this.driver?.dispose(),this.driver=mg(this.scene,e,this.maps,!1,!1,t),this.inspection&&(this.mirror.dirty=!0),this.mirrorSkip=0)}promoteShell(e,t){let n=this.show||this.first||t>=4||e.speed<2.5;if(!this.driver.coachbuilt&&t!==3){if(!n)return;this.setCar(this.driver.cfg),this.mirror.dirty=!0;return}let r=!this.driver.coachbuilt;for(let[e,t]of this.foes)if(!t.coachbuilt){if(n||t.range>625){this.introduce(e,t.cfg);return}r=!0}this.pendingSteel=r}prepareCabin(e,t){if(this.driver.ready||this.show||(this.driver.ready=!0,t===3))return;let n=this.renderer;n.setScissor(0,0,1,1),n.setScissorTest(!0);try{this.render(0,e,[],3)}finally{n.setScissorTest(!1),n.setScissor(0,0,this.viewport.width,this.viewport.height),this.eyes.active=!1,this.first=!0}}clearRivals(){for(let[e,t]of this.foes)t.dispose(),this.traces.previous.delete(e);this.foes.clear(),this.visitors.length=0}introduce(e,t){this.remove(e),this.foes.set(e,mg(this.scene,t,this.maps,!0,!!this.track?.arena))}remove(e){let t=this.foes.get(e);if(!t)return;t.dispose(),this.foes.delete(e);let n=this.visitors.indexOf(t);n>=0&&this.visitors.splice(n,1),this.traces.previous.delete(e)}inspectAt(e,t){let{group:n,shadow:r,beams:i}=this.driver,a=[];n.traverseVisible(e=>{e.isMesh&&e!==r&&e!==i&&e.material.visible&&a.push(e)});let o=new ge,{width:s,height:c}=this.viewport;return o.setFromCamera({x:e*2/s-1,y:1-t*2/c},this.cam),o.intersectObjects(a,!1)[0]?.point}fittingCamera(e){let t=this.cam,n=this.storeView,{width:r,height:i}=this.viewport,a=this.storeStage.getBoundingClientRect(),o=Math.max(1,a.width),s=Math.max(1,a.height),c=this.driver.center,l=[`gloves`,`knob`,`steering`,`levers`].includes(n),u,d;if(t.up.set(0,1,0),l){let e=n===`knob`,r=-.009*this.driver.cfg.springs,i=this.fitTarget??(this.fitTarget=new F);if(i.set(e?-.029:-.329,(e?.768:.879)+r,c+(e?.002:-.108)),this.fitPose=null,t.position.set(e?.14:-.315,(e?1.07:1.082)+r,c+(e?.228:.263)),n===`levers`&&(i.set(-.037,.771+r,c+.046),t.position.set(.09,1.052+r,c+.27)),t.lookAt(i),d=t.position.distanceTo(i),u=Math.max(e?.33:.62,o/s*(e?.34:.59)),this.garageSeat){let e=(this.opts.seat??1)-1;u*=1.06+e*.15}n===`levers`&&(u=Math.max(.49,o/s*.51))}else{this.angle=N(this.angle,this.orbitTarget,13,e);let r=!this.dragged,i=r&&n===`plate`,a=r&&n===`wheels`,l=r&&n===`wing`,f=a?-.68:0,p=r&&n===`windscreen`,m=r&&(n===`frontHook`||n===`rearHook`),h=c+(m?n===`frontHook`?-1.59:2.16:p?-.45:i?2.25:a?-1.12:l?1.94:.27),g=m?.43:p?1.095:i?.61:a?.42:l?this.driver.cfg.model===2?1.23:.94:.67;d=6.35;let _=i||a||l,v=m||p?Math.max(2.24,o/s*1.35):Math.max(i?1.32:a?1.95:l?3.2:5.34,o/s*(i?.91:a?1.42:l?1.81:3.36)),y=m?.047:p?.274:i?.023:_?.118:.208,b=this.fitPose??(this.fitPose={x:f,y:g,z:h,span:v,slope:y});b.x=N(b.x,f,12,e),b.y=N(b.y,g,12,e),b.z=N(b.z,h,12,e),b.slope=N(b.slope,y,12,e),u=b.span=N(b.span,v,12,e),t.position.set(b.x+Math.sin(this.angle)*d,b.y+d*b.slope,b.z-Math.cos(this.angle)*d),t.lookAt(b.x,b.y,b.z)}t.fov=2*Math.atan(u*i/(2*d*o))/ae,t.setViewOffset(r,i,(r-o)/2-a.left,(i-s)/2-a.top+s*.018,r,i),t.updateMatrixWorld()}showBay(e){e&&!this.bay&&(this.bay=mu(this.scene),this.bay.visible=!1),this.bay&&this.bay.visible!==e&&(this.bay.visible=e,this.ice.uniforms.workshopFloor.value=+e,this.pad.visible=this.show&&!e,this.flakes.snow.visible=this.driftSnow.mesh.visible=!e,this.mirror.dirty=!0)}showcase(e,t=!1){if(this.inspection)return this.inspection.place(e);if(this.storeStage)return this.fittingCamera(e);let n=this.cam,{width:r,height:i}=this.viewport,a=r/i,o=a<.94,s=this.orbitTarget+(this.dragged?0:.054*Math.sin(this.age*.27));this.angle=N(this.angle,s,10,e);let c=!t&&this.welcoming,l=t&&this.garageArea,u=c?o?0:Math.min(.314,Math.max(.164,240/r)):o?.024:t?i<530?-.213:-.183:.177,d=c?o?-.301:.008:o?t?-.235:-.018:t?-.041:.021,f=t?6.8:6.55,p=c?o?Math.max(5.16,a*6.5):Math.max(7.14,4.04*a,2.48/(.5-u)):o?t?5.42:5.03:t?Math.max(8.29,4.23*a):Math.max(7.18,3.91*a),m=t&&this.repairSpot;this.zoomDent=t?N(this.zoomDent||0,+!!m,9,e):0,this.aimDent=t?N(this.aimDent||0,m?m.z:0,8,e):0;let h=this.zoomDent,g=p*(1-h)+h*(o?Math.max(3,a*5):Math.max(4.9,3.04*a));n.fov=2*Math.atan(g/(2*f*a))/ae;let _=t?l?.148-.025*h:.196-.055*h:.124;if(n.position.set(Math.sin(this.angle)*f,.66+f*_,-Math.cos(this.angle)*f+this.aimDent),n.up.set(0,1,0),n.lookAt(0,.69-.08*h,.254*(1-h)+this.aimDent),l){let e=Math.max(l.tall?5.55:8.55,a*2.185/l.height)*(1-h)+h*Math.max(l.tall?3:4.9,a*1.65/l.height);n.fov=2*Math.atan(e/(2*f*a))/ae,n.setViewOffset(r,i,(.5-l.x)*r,(.5-l.y)*i,r,i)}else n.setViewOffset(r,i,-u*r,-d*i,r,i);n.updateMatrixWorld()}follow(e,t,r,i){let a=this.cam,o=this.first||this.lastMode!==t;a.clearViewOffset();let s=innerWidth/innerHeight<.94,c=this.chase.sample(e,t===1,r,o),l=this.chase.speed,u=Math.sin(c),d=-Math.cos(c),f=e.impact*Math.sin(this.age*37)*.029;if(a.up.set(0,1,0),t===3)this.eyes.update(this,e,r,o);else if(t===2){let t=e.yaw-du(e)*.27,n=ee(e,this.driver.cfg.springs),r=Math.sin(e.yaw),i=-Math.cos(e.yaw);a.position.set(e.x+r*.67+i*.244,1.228+n.y+n.pitch*.74+f,e.z+i*.67-r*.244),a.lookAt(a.position.x+Math.sin(t)*13,.37,a.position.z-Math.cos(t)*13),a.fov=(s?85:68)+l*8,a.rotateZ(-n.roll*.74)}else{let c=t===1,p=n(.8,.47,innerWidth/innerHeight);uu(this,e,i,u,d,p,r,o,this.opts.pairZoom);let m=this.behind,h=this.ahead*(1-m),g=(c?8.4:5.44)+l*1.12+(s?1.28:0)+(this.mobile?.55:0)+(c?2.1:3.85)*m+this.reach*(s?.53:.78)+.26*h+2.9*this.pairWidth,_=c?11.42+l*1.84+1.32*m:2.85+l*.48+(s?.86:0)+1.85*m+.75*h+1.15*this.pairWidth,v=(c?3.43:2.76)+(s?1.36:0)+l*1.03-(c?4.2:4.45)*m-this.reach*.35-.28*h,y=e.x-d*this.pairPan,b=e.z+u*this.pairPan;if(a.position.set(y-u*g,_+f,b-d*g),a.lookAt(y+u*v,.61+f*.38,b+d*v),a.fov=(c?56:s?60:57.8)+l*5+(s?15:0),a.rotateZ(c?0:-e.roll*.19),this.mobile||s){let e=c?.038:s?.062+.022*p:.041;a.setViewOffset(innerWidth,innerHeight,0,e*innerHeight,innerWidth,innerHeight)}}a.updateProjectionMatrix(),a.updateMatrixWorld(),this.lastMode=t}project(e){return c2.set(e.x,1.96,e.z).project(this.cam),c2.z<0||c2.z>=1||Math.abs(c2.x)>.95||Math.abs(c2.y)>.97?null:{x:(c2.x*.5+.5)*this.viewport.width,y:(.5-c2.y*.5)*this.viewport.height}}wake(e,t){let n=this.plan.snow===0;e.wake(t,(e,t,r)=>{let i=3;for(let a of t){let t=this.foes.get(a.id);if(!(!t||(a.x-e.x)**2+(a.z-e.z)**2>4225)&&(this.spray.emit(a,r,n?.41:.64,null,t.center,t.cfg.model,t),this.traces.push(a,a.id,t.center),!--i))break}this.traces.push(e,`self`,this.driver.center),this.spray.emit(e,r,n?.57:1,null,this.driver.center,this.driver.cfg.model,this.driver),this.spray.tick(r,this.theme,!1),this.traces.tick(r)})}render(e,t=hg,r=[],i=0,a=!1,o=e){innerWidth!==this.viewport.width||innerHeight!==this.viewport.height?this.resize():this.sizeDirty&&this.resize(!1),this.pendingSteel&&this.promoteShell(t,i),this.age+=e,this.ice.uniforms.clock.value=this.age;let s=!!this.storeView&&this.show&&[`gloves`,`steering`,`knob`,`levers`].includes(this.storeView);this.eyes.active=i===3&&!this.show||s,s&&(t={...hg,steerL:0,steerR:0,throttle:0,shift:0,rpm:920});let c=this.performance,l=this.plan,u=this.cam;if(this.show?this.showcase(e,a):i===7&&this.track.arena?(this.parking.place(u,t,r,e),this.lastMode=i):i>=4?(this.film.update(this,t,r,i,e),this.lastMode=i):this.follow(t,i,i===3?o:e,r),this.opts.frameCard){let{width:e,height:t}=this.viewport,n=e>t;u.setViewOffset(e,t,n?-Math.min(.282*e,206):0,n?.045*t:.2*t,e,t)}let d=!(!a||!this.show||!this.garageArea||this.inspection||this.storeStage&&!this.garageSeat);if(this.showBay(d),d){let e=-.83-this.angle;this.bay.rotation.y=e,this.ice.uniforms.bayAxis.value.set(Math.cos(e),Math.sin(e))}let f=this.first||this.mirror.dirty||this.opticalMode!==i;this.opticalMode=i;let p=this.inspection?.still,m=l.reflection>0&&(f||(p?this.lastInspectionPose!==this.driver.swing?.revision||this.lastInspectionClose!==this.inspection.detailed||this.age-(this.lastInspectionIce??-1)>=.14:l.reflection===2||++this.mirrorSkip%2==0));this.inspection&&m&&(this.lastInspectionPose=this.driver.swing?.revision,this.lastInspectionClose=this.inspection.detailed,this.lastInspectionIce=this.age),this.ice.uniforms.mirrorPower.value=+this.mirror.enabled,this.ice.uniforms.held.value=+(this.mirror.enabled&&!m),this.lakeLights.update((this.show?this.pad:this.route).userData.lamps,t,u,this.ice.uniforms),this.driver.update(t,u,this.lighting.sun,this.eyes.active,e,this),this.ice.light(t,this.driver,u);let h=this.show?null:this.route.userData.snow;this.show||(this.route.userData.cones?.sync(),this.route.userData.signal?.(t.signal||0),this.route.userData.firView?.(u.position,t,i));let g=this.track?.arena,_=this.visitors;this.detailBudget=1,_.length=0;for(let e of this.foes.values())e.group.visible=!1;for(let e of r){let n=this.foes.get(e.id);if(!n)continue;let r=(e.x-t.x)**2+(e.z-t.z)**2;r>(g?310:150)**2||(n.group.visible=!0,n.pose=e,n.range=r,n.priority=r*(n.lit?.86:1)*(n.nearAllowed?.81:1),_.push(n))}(g||_.length>1)&&_.sort((e,t)=>e.priority-t.priority);let y=v[l.cars];for(let t=0;t<_.length;t++){let r=_[t],i=r.pose;if(r.nearAllowed=t<y,r.update(i,u,this.lighting.sun,!1,e,this),r.lit=t<3&&(!g||r.range<4225),r.lit&&this.ice.light(i,r,u,t+1),g&&r.range>(c===0?66:95)**2)continue;let a=[.32,.64,.86][l.snow]*(g?(t<y?1:.28)*(1-.85*n(21,87,Math.sqrt(r.range))):1);this.spray.emit(i,e,a,h?.press(i),r.center,r.cfg.model,r),this.traces.push(i,i.id,r.center,r.cfg)}em(this.ice.uniforms),this.show||this.traces.push(t,`self`,this.driver.center,this.driver.cfg),this.traces.tick(e),this.driftSnow.update(l.snow,this.theme,this.show),this.flakes.update(e,gg[this.theme].flakes*[.24,.77,1][l.snow],this.px,this.show||i>3?null:t,this.show?null:this.closeLamps[0]),this.spray.emit(t,e,[.51,.89,1.12][l.snow],h?.press(t),this.driver.center,this.driver.cfg.model,this.driver),this.spray.tick(e,this.theme);let b=this.scene.matrixWorldAutoUpdate;b&&(this.scene.updateMatrixWorld(),this.scene.matrixWorldAutoUpdate=!1);try{this.drawViews(t,i,l,f,m,c,u)}finally{b&&(this.scene.matrixWorldAutoUpdate=!0)}}drawViews(e,t,n,r,i,a,o){let s=this.renderer;if(s.info.reset(),this.sunShadow.draw(this,e,n.shadow),this.eyes.active&&this.cabinLight.draw(this,e,n.shadow),i){let e=this.eyes.active?this.driver.group:this.show?this.driver.shadow:null;this.mirror.draw(o,this.mirrorHidden,e)}if(t===3&&!this.show&&(this.first||this.age<this.lastRear||(a===1&&n.reflection===1?!i:this.age-this.lastRear>=(a===2?.015:a===1?.031:.078)))){this.lastRear=this.age;let t=this.rearCamera,n=Math.sin(e.yaw),r=Math.cos(e.yaw);t.position.set(e.x-.64*n,1.276,e.z+.64*r),t.lookAt(t.position.x-n*15,.52,t.position.z+r*15),this.driver.group.visible=!1,this.ice.uniforms.glints.value=0,this.ice.uniforms.mirrorPower.value=0;let i=this.spray.material.uniforms;i.reflected.value=1,s.setRenderTarget(this.rearBuffer),s.render(this.scene,t),s.setRenderTarget(null),this.ice.uniforms.glints.value=1,this.ice.uniforms.mirrorPower.value=+!!this.mirror.enabled,this.driver.group.visible=!0,i.reflected.value=0}s.render(this.scene,o),this.first=!1}adapt(e){if(e<=0)return;if(this.quality===`high`&&this.opts?.video?.resolution===0&&this.age>=.7){(this.frameCeiling>60||this.budget.level)&&this.budget.sample(e,this.frameCeiling,!0)&&(this.resScale=this.budget.scale,this.sizeDirty=!0);return}if(this.quality!==`auto`)return;if(this.tuned&&this.mobile){this.age>=.7&&this.budget.sample(e,this.frameCeiling)&&(this.resScale=this.budget.scale,this.sizeDirty=!0);return}if(this.overruns=e>=.1?(this.overruns||0)+1:0,this.overruns>=4&&(this.auto>0||this.resScale>.731)){this.auto=0,this.trialFps=0,this.resScale=.73,this.lowFrames=this.fastFrames=this.sampleTime=this.frames=0,this.upgradeDelay=6,this.sizeDirty=!0;return}if(this.age<1.2||(this.sampleTime+=Math.min(.12,e),this.frames++,this.sampleTime<1.6))return;let t=this.frames/this.sampleTime;if(this.sampleTime=this.frames=0,this.upgradeDelay=Math.max(0,this.upgradeDelay-1),this.trialFps)this.aligned=t>=28&&t>this.trialFps*1.18,this.trialFps=0,this.sizeDirty=!0;else if(t<40&&this.alignment&&this.aligned===void 0){this.trialFps=t,this.aligned=this.sizeDirty=!0,this.fastFrames=this.lowFrames=0;return}let n=this.aligned&&this.alignment,r=this.frameCeiling||60,i=!n&&this.auto&&this.resScale>.83,a=n?29:i?r*.965:this.mobile&&this.auto?49:this.auto?43:36;if(this.lowFrames=t<a?this.lowFrames+1:0,this.fastFrames=t>r*.978&&!this.upgradeDelay?this.fastFrames+1:0,(this.lowFrames>=2||t<24)&&(this.auto>0||this.resScale>.731)){if(n&&this.auto===0)return;i&&t>=(this.mobile?36:43)?this.resScale=Math.max(.82,this.resScale-.09):this.auto>0?(this.auto--,this.resScale=this.auto===0?1:Math.min(1,this.resScale+.06)):this.resScale=Math.max(.73,this.resScale-.09),this.upgradeDelay=10}else if(this.fastFrames>=6&&(this.auto<2||this.resScale<.999))this.resScale<.999?this.resScale=Math.min(1,this.resScale+.09):this.auto++;else return;this.fastFrames=this.lowFrames=0,this.sizeDirty=!0}};export{R as S,l2 as World,q as _,gl as a,V as b,so as c,Y as d,ao as f,J as g,G as h,au as i,os as l,no as m,su as n,_c as o,U as p,_l as r,ms as s,s2 as t,go as u,W as v,H as x,K as y};