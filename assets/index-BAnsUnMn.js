(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=Math.PI*2,t=Math.PI/180,n=(e,t=0,n=1)=>e<t?t:e>n?n:e,r=(e,t,n)=>e+(t-e)*n,i=(e,t,n,i)=>r(e,t,1-Math.exp(-n*i)),a=(e,t,r)=>e+n(t-e,-r,r),o=(e,t)=>(e%t+t)%t,s=t=>o(t+Math.PI,e)-Math.PI;function c(e,t,r){let i=n((r-e)/(t-e));return i*i*(3-2*i)}function l(e=66){return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}function u(e){if(!Number.isFinite(e)||e<0)return`—:——.——`;let t=Math.floor(e*100);return Math.floor(t/6e3)+`:`+String(Math.floor(t/100)%60).padStart(2,`0`)+`.`+String(t%100).padStart(2,`0`)}var d=e=>Math.round(e).toLocaleString(`ru-RU`),f=[{id:`2105`,name:`Пятёрка`,motor:`1.6`,hp:116,mass:1010,front:.535,inertia:1230,note:`Лёгкая и отзывчивая`,color:0,number:66},{id:`2106`,name:`Шестёрка`,motor:`1.7`,hp:128,mass:1060,front:.55,inertia:1340,note:`Тяга на выходе из дуги`,color:2,number:96},{id:`2104`,name:`Четвёрка`,motor:`1.8`,hp:135,mass:1130,front:.506,inertia:1530,note:`Держит длинный занос`,color:5,number:74}],p=[[`Пламя`,0xf03217],[`Фарфор`,0xece6ce],[`Лазурь`,687052],[`Мята`,1096625],[`Лимон`,0xffbe12],[`Хвоя`,1204310],[`Баклажан`,8141245],[`Графит`,2435121]],m=[{key:`tires`,title:`Резина`,desc:`Зацеп на льду`,levels:[`Зимний шип`,`Ралли шип`,`Двойной шип`,`Лёд Спорт`],costs:[450,1100,2e3],icon:`tire`},{key:`rack`,title:`Выворот`,desc:`Больше угол и быстрее руль`,levels:[43,49,55,61],unit:`°`,costs:[400,850,1650],icon:`steer`},{key:`engine`,title:`Мотор`,desc:`Мощность и отклик на газ`,levels:[0,19,43,74],unit:` л.с.`,costs:[650,1300,2400],icon:`engine`},{key:`springs`,title:`Подвеска`,desc:`Меньше крен на перекладках`,levels:[`Спорт`,`Газомасло`,`Койловеры`,`Кольцо`],costs:[350,850,1500],icon:`spring`}],h=[{key:`vinyl`,title:`Ливрея`,levels:[`Урал 66`,`Полоса`,`Чистый кузов`,`Северное сияние`],costs:[0,0,0,500]},{key:`wheels`,title:`Диски`,levels:[`Белый ралли`,`Графит`,`Бронза`,`Турбина`],costs:[0,0,300,600]},{key:`wing`,title:`Спойлер`,levels:[`Лип`,`Без спойлера`,`Крыло`],costs:[0,0,450]},{key:`lights`,title:`Свет`,levels:[`Тёплый`,`Ксенон`,`Ралли`],costs:[0,0,400]}],g={tires:0,rack:0,engine:0,springs:0,vinyl:0,wheels:0,wing:0,lights:0,paint:0,model:0,number:66};function _(e={}){let t={...g},r=(e,t)=>Number.isInteger(e)?n(e,0,t):0;t.model=r(e?.model,f.length-1),t.number=n(r(e?.number??66,99),1,99),t.paint=r(e?.paint,p.length-1);for(let n of[...m,...h])t[n.key]=r(e?.[n.key],n.levels.length-1);return t}function v(e){let t=_(e),n=f[t.model];return{...n,bodyOffset:1.228-2.424*(1-n.front),hp:n.hp+m[2].levels[t.engine],mu:.674+.049*t.tires,lock:m[1].levels[t.rack],rackRate:265+30*t.rack,stiffness:1+.18*t.springs,height:.487-.032*t.springs,trim:t.springs}}var y={steer:`Левый стик`,gas:`RT / R2`,brake:`LT / L2`,hand:`A / ×`,camera:`Y / △`,wiper:`RB / R1`,recover:`X / □`,pause:`Start`},b={steer:{type:`axis`,i:0,sign:1,base:0},...Object.fromEntries(Object.entries({gas:7,brake:6,hand:0,camera:3,recover:2,pause:9,wiper:5}).map(([e,t])=>[e,{type:`button`,i:t}]))};function x(e,t,n,r){return t.type===r.type&&t.i===r.i&&(t.type===`button`||t.sign===r.sign||e===`steer`||n===`steer`)}function S(e,t,n){let r=e.map,i=Object.keys(b).filter(e=>e!==t&&x(t,n,e,r[e]||b[e])),a=r[t]||b[t];if(i.length>1||i[0]===`steer`&&a.type!==`axis`)return!1;let o=i[0];if(o){if(Object.keys(b).some(e=>e!==t&&e!==o&&x(o,a,e,r[e]||b[e])))return!1;r[o]=a}return r[t]=n,!0}function C(e){let t={};for(let r of Object.keys(y)){let i=e?.map?.[r];!i||!Number.isInteger(i.i)||i.i<0||i.i>63||(i.type===`button`&&r!==`steer`&&(t[r]={type:i.type,i:i.i}),i.type===`axis`&&[1,-1].includes(i.sign)&&Number.isFinite(i.base)&&(t[r]={type:i.type,i:i.i,sign:i.sign,base:n(i.base,-1,1)}))}if(!t.wiper){for(let e in t)if(t[e].type===`button`&&t[e].i===5){let n=[b[e].i,4,8,10,11,1].find(e=>!Object.keys(b).some(n=>{let r=t[n]||b[n];return r.type===`button`&&r.i===e}));n!=null&&(t.wiper={type:`button`,i:n});break}}let r=(e,t,r)=>Number.isInteger(e)?n(e,0,r):t;return{on:e?.on!==!1,dead:r(e?.dead,11,35),curve:r(e?.curve,32,85),map:t}}function w(e,t){let r=e?.buttons?.[t];return typeof r==`number`?n(r):typeof r?.value==`number`&&Number.isFinite(r.value)?n(r.value):+!!r?.pressed}function T(e,t){let r=e?.axes?.[t];return Number.isFinite(r)?n(r,-1,1):0}function E(e,t){if(t.type===`button`)return w(e,t.i);let n=(T(e,t.i)-t.base)*t.sign;return n/Math.max(.08,1-t.base*t.sign*(n>=0?1:-1))}function D(e,t,r={}){let i=t.map,a=t=>w(e,t),o=(t,r)=>i[t]?n(E(e,i[t])):r,s=e=>{for(let t in i)if(i[t].type===`button`&&i[t].i===e)return 0;return a(e)},c=s(15)-s(14),l=i.steer?E(e,i.steer):T(e,0),u=t.dead/100,d=n((Math.abs(l)-u)/(1-u));r.steer=Math.abs(c)>.5?Math.sign(c):d?Math.sign(l)*d*(1-t.curve/100*(1-d*d)):0;let f=e=>e<.025?0:n(e);return r.gas=f(o(`gas`,Math.max(a(7),s(12)))),r.brake=f(o(`brake`,Math.max(a(6),s(13)))),r.hand=f(o(`hand`,a(0))),r.camera=o(`camera`,a(3))>.55,r.recover=o(`recover`,a(2))>.55,r.pause=o(`pause`,a(9))>.55,r.wiper=o(`wiper`,s(5))>.55,r}function O(e,t,n){if(!t)return null;if(n!==`steer`){for(let n=0;n<Math.min(64,e.buttons.length);n++)if(w(e,n)>.57&&(t.buttons[n]||0)<.2)return{type:`button`,i:n}}let r=.56,i=null;for(let a=0;a<Math.min(e.axes.length,64);a++){let o=t.axes[a]||0,s=T(e,a)-o;Math.abs(s)<=r||n===`steer`&&Math.abs(o)>.3||(r=Math.abs(s),i={type:`axis`,i:a,base:Math.abs(o)<.06?0:o,sign:Math.sign(s)})}return i}var k=[`Рассвет`,`День`,`Закат`,`Ночь`],A=[1,2,3,5,10,0],j=e=>A.includes(e)?e:1,ee=e=>Number.isInteger(e)&&e>=0&&e<k.length?e:-1,M=(e,t)=>ee(t)<0?e.theme:t,te=e=>e===0?`Без лимита`:e+` `+(e===1?`круг`:e<5?`круга`:`кругов`);function N(e){return{lapLimit:j(e?.lapLimit),daylight:ee(e?.daylight)}}function ne(e){return String(e||``).normalize(`NFKC`).replace(/[^a-zA-Zа-яА-ЯёЁ0-9 _.-]/gu,``).replace(/\s+/g,` `).trim().slice(0,14)||`Пилот`}var re=`baltym-drift-v1`,ie=(e,t,r=0)=>Number.isInteger(e)?n(e,0,t):r,ae=()=>({name:`Пилот`,credits:650,model:0,track:0,...N(),mode:`solo`,lead:!1,garage:f.map((e,t)=>({...g,paint:e.color,number:e.number,model:t})),owned:[],records:{},laps:0,settings:{sound:!0,pad:C(),camera:0,hands:!0,wipers:!0,motion:!0,tint:0,seat:1,assist:2,controls:`keys`,quality:`auto`,vibration:!0,volume:64}}),P=e=>e.garage[e.model];function oe(e,t,n){let r=h.find(e=>e.key===t);return e.owned.includes(t+`:`+n)?0:r?.costs[n]}function F(e,t,n){let r=oe(e,t,n);return!Number.isFinite(r)||r>e.credits?!1:(r&&(e.credits-=r,e.owned.push(t+`:`+n)),P(e)[t]=n,!0)}function I(e,t){if(t.mode===`practice`)return 0;let n=t.completed||(t.done&&!t.stopEarly?1:0),r=t.done?t.reward:t.earned||0,i=Math.max(0,r-(t.paidCredits||0));if(t.paidCredits=r,e.credits+=i,n>(t.paidLaps||0)){e.laps+=n-(t.paidLaps||0),t.paidLaps=n;let r=t.track.id,i=e.records[r],a=t.completed?t.bestLapScore:t.total,o=t.completed?t.bestLapTime:t.time;t.newBest=t.newBest||!i||a>i.score;let s=t.track.goals.filter(e=>a>=e).length;e.records[r]={score:Math.max(i?.score||0,a),time:Math.min(i?.time??1/0,o),stars:Math.max(i?.stars||0,s)}}return i}var se=`https://baltym-drift-results.ilyachet57.chatgpt.site`,ce=`baltym-results-v1`,le=()=>({runs:0,laps:0,metres:0,time:0,drift:0,pair:0,close:0,points:0,best:0,lap:0}),ue=()=>({policy:`alias`,key:``,tag:``,lastName:``,pending:[],local:{}});function de(e){let t=crypto.getRandomValues(new Uint8Array(e));return Array.from(t,e=>e.toString(16).padStart(2,`0`)).join(``)}function fe(e,t,n){let r={...e};for(let e of[`runs`,`laps`,`metres`,`time`,`drift`,`pair`,`points`])r[e]+=n[e]-(t?.[e]||0);return r.best=Math.max(r.best,n.best),r.close=Math.max(r.close,n.close),n.lap&&(r.lap=r.lap?Math.min(r.lap,n.lap):n.lap),r}var pe=e=>Math.round(e*1e3);function me(e,t,n,r){return{race:t,track:e.track.id,mode:e.mode,model:n,laps:e.completed,time:pe(e.time),metres:Math.round(e.metres),drift:pe(e.driftTime),pair:pe(e.pairTime),close:pe(e.closeBest),points:e.score,best:e.bestLapScore,lap:e.completed?pe(e.bestLapTime):0,finished:+!!r}}function he(){return location.origin===`https://ilyachet57-svg.github.io`?`https://baltym-drift-results.ilyachet57.chatgpt.site/api/v1`:``}async function ge(e,t,n=!1){let r=new AbortController,i=setTimeout(()=>r.abort(),11e3);try{let i=await fetch(e,{signal:r.signal,cache:`no-store`,credentials:`omit`,referrerPolicy:`no-referrer`,...t?{method:`POST`,headers:{"Content-Type":`text/plain;charset=UTF-8`},body:JSON.stringify(t),keepalive:n}:{}});if(!i.ok)throw Object.assign(Error(`Сервер занят`),{status:i.status});let a=await i.json();if(t&&!a.ok)throw Error(`Нет ответа`);return a}finally{clearTimeout(i)}}var _e=class{constructor(e,{storage:t,url:n=he(),send:r=ge}={}){this.profile=e,this.url=n,this.send=r,this.state=ue();try{this.storage=t||localStorage;let e=JSON.parse(this.storage.getItem(ce));e&&[`off`,`alias`,`name`].includes(e.policy)&&Array.isArray(e.pending)&&e.local&&typeof e.local==`object`&&(this.state=e)}catch{}this.scope=0,this.track=`all`,this.sort=`best`,this.mode=`all`,this.offset=0,this.serial=0,this.retryAt=0,this.confirm=!1}get name(){return this.state.policy===`name`?ne(this.profile.name):``}persist(){try{this.storage?.setItem(ce,JSON.stringify(this.state))}catch{}}begin(e){this.end(),e&&e.mode!==`practice`&&(this.current={r:e,id:de(12),model:this.profile.model,last:null})}step(e){let t=this.current;!t||e!==t.r||!e.started||e.time<1||e.done||(!t.last||t.last.laps!==e.completed||pe(e.time)-t.last.time>=3e4)&&this.checkpoint()}checkpoint(e=!1){let t=this.current;if(!t||!t.r.started||t.r.time<1)return;let n=me(t.r,t.id,t.model,e),r=this.state;if(!e&&t.last?.time===n.time)return;let i=n.track+`-`+n.mode,a={...n,runs:1};if(r.local[i]=fe(r.local[i]||le(),t.last,a),t.last=a,r.policy!==`off`&&this.url){r.key||(r.key=de(32));let e=r.pending.findIndex(e=>e.race===n.race);e>=0?r.pending[e]=n:r.pending.push(n),r.pending.length>128&&r.pending.shift()}this.persist(),this.flush()}end(){this.checkpoint(!0),this.current=null}async flush(e=!1){if(this.inflight)return this.inflight;if(!this.url||!this.state.key||this.erasing||!e&&Date.now()<this.retryAt)return;let t=this.state;this.inflight=(async()=>{for(;t===this.state&&!this.erasing;){let e=t.pending[0],n=this.name;if(!e&&t.lastName===n)break;try{let r=await this.send(this.url,{key:t.key,action:e?`score`:`profile`,nick:n,run:e},!0);if(t!==this.state)break;typeof r.tag==`string`&&/^[0-9a-f]{12}$/.test(r.tag)&&(t.tag=r.tag),e&&t.pending[0]===e&&t.pending.shift(),t.lastName=n,this.retryAt=0,this.offline=!1,this.persist()}catch(n){if(n.status===400&&e&&t.pending[0]===e){t.pending.shift(),this.persist();continue}this.offline=!0,this.retryAt=Date.now()+15e3;break}}})();try{await this.inflight}finally{this.inflight=null}}async policy(e){[`off`,`alias`,`name`].includes(e)&&!this.erasing&&(this.state.policy=e,e===`off`&&(this.state.pending=[]),this.persist(),await this.flush(!0))}async erase(){let e=this.state;this.erasing=!0,this.confirm=!1;try{return await this.inflight,e.key&&this.url&&await this.send(this.url,{action:`erase`,key:e.key}),this.state={...ue(),policy:`off`,local:e.local},this.persist(),this.offline=!1,!0}catch{return!1}finally{this.erasing=!1}}local(e=`all`,t=`all`){let n=le();for(let[r,i]of Object.entries(this.state.local)){let[a,o]=r.split(`-`);e!==`all`&&a!==String(e)||t!==`all`&&t!==o||(n=fe(n,null,i))}return n}async board(){if(!this.url)throw Error(`local`);let{track:e,mode:t,sort:n,offset:r}=this,i=new URLSearchParams({track:e,mode:t,sort:n,skip:r,me:this.state.tag||``}),a=await this.send(this.url+`?`+i);if(!a.totals||!Array.isArray(a.rows))throw Error(`unavailable`);return a}},ve,ye,be,L,xe,Se,Ce,R,we,z=1e3,B=1001,Te=1002,Ee=1003,et=1004,tt=1005,nt=1006,rt=1007,it=1008,at=1009,ot=1010,st=1011,ct=1012,lt=1013,ut=1014,dt=1015,ft=1016,pt=1017,mt=1018,ht=1020,gt=35902,_t=35899,vt=1021,yt=1022,bt=1023,xt=1026,St=1027,Ct=1028,wt=1029,Tt=1030,Et=1031,en=1033,tn=33776,nn=33777,rn=33778,an=33779,on=35840,sn=35841,cn=35842,ln=35843,un=36196,dn=37492,fn=37496,pn=37488,mn=37489,hn=37490,gn=37491,_n=37808,vn=37809,yn=37810,bn=37811,xn=37812,Sn=37813,Cn=37814,wn=37815,Tn=37816,En=37817,er=37818,tr=37819,nr=37820,rr=37821,ir=36492,ar=36494,or=36495,sr=36283,cr=36284,lr=36285,ur=36286,dr=2300,fr=2301,pr=2302,mr=2303,hr=2400,gr=2401,_r=2402,vr=3200,yr=`srgb`,br=`srgb-linear`,xr=`linear`,Sr=`srgb`,Cr=7680,wr=35044,Tr=35048,Er=2e3;function ei(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function ti(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function ni(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function ri(){let e=ni(`canvas`);return e.style.display=`block`,e}var ii={};function ai(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function oi(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function V(...e){e=oi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function H(...e){e=oi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function si(...e){let t=e.join(` `);t in ii||(ii[t]=!0,V(...e))}function ci(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var li={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},ui=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},di=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),fi=Math.PI/180,pi=180/Math.PI;function mi(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(di[e&255]+di[e>>8&255]+di[e>>16&255]+di[e>>24&255]+`-`+di[t&255]+di[t>>8&255]+`-`+di[t>>16&15|64]+di[t>>24&255]+`-`+di[n&63|128]+di[n>>8&255]+`-`+di[n>>16&255]+di[n>>24&255]+di[r&255]+di[r>>8&255]+di[r>>16&255]+di[r>>24&255]).toLowerCase()}function hi(e,t,n){return Math.max(t,Math.min(n,e))}function gi(e,t){return(e%t+t)%t}function _i(e,t,n){return(1-n)*e+n*t}function vi(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function yi(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}Ce=Symbol.iterator;var U=class{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=hi(this.x,e.x,t.x),this.y=hi(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=hi(this.x,e,t),this.y=hi(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(hi(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(hi(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Ce](){yield this.x,yield this.y}};ve=U,ve.prototype.isVector2=!0;var bi=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:V(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(hi(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};R=Symbol.iterator;var W=class{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Si.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Si.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=hi(this.x,e.x,t.x),this.y=hi(this.y,e.y,t.y),this.z=hi(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=hi(this.x,e,t),this.y=hi(this.y,e,t),this.z=hi(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(hi(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return xi.copy(this).projectOnVector(e),this.sub(xi)}reflect(e){return this.sub(xi.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(hi(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[R](){yield this.x,yield this.y,yield this.z}};ye=W,ye.prototype.isVector3=!0;var xi=new W,Si=new bi,G=class{constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return si(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Ci.makeScale(e,t)),this}rotate(e){return si(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Ci.makeRotation(-e)),this}translate(e,t){return si(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Ci.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};be=G,be.prototype.isMatrix3=!0;var Ci=new G,wi=new G().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ti=new G().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),Ei=function(){let e={enabled:!0,workingColorSpace:br,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=ea(e.r),e.g=ea(e.g),e.b=ea(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=ta(e.r),e.g=ta(e.g),e.b=ta(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?xr:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return si(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return si(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[br]:{primaries:t,whitePoint:r,transfer:xr,toXYZ:wi,fromXYZ:Ti,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:yr},outputColorSpaceConfig:{drawingBufferColorSpace:yr}},[yr]:{primaries:t,whitePoint:r,transfer:Sr,toXYZ:wi,fromXYZ:Ti,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:yr}}}),e}();function ea(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function ta(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var na,ra=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{na===void 0&&(na=ni(`canvas`)),na.width=e.width,na.height=e.height;let t=na.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=na}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ni(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=ea(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(ea(t[e]/255)*255):t[e]=ea(t[e]);return{data:t,width:e.width,height:e.height}}return V(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ia=0,aa=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ia++}),this.uuid=mi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(oa(r[t].image)):e.push(oa(r[t]))}else e=oa(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function oa(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ra.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(V(`Texture: Unable to serialize Texture.`),{})}var sa=0,ca=new W,la=class e extends ui{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=B,i=B,a=nt,o=it,s=bt,c=at,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:sa++}),this.uuid=mi(),this.name=``,this.source=new aa(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new G,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(ca).x}get height(){return this.source.getSize(ca).y}get depth(){return this.source.getSize(ca).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){V(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?V(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case z:e.x-=Math.floor(e.x);break;case B:e.x=e.x<0?0:1;break;case Te:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case z:e.y-=Math.floor(e.y);break;case B:e.y=e.y<0?0:1;break;case Te:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};la.DEFAULT_IMAGE=null,la.DEFAULT_MAPPING=300,la.DEFAULT_ANISOTROPY=1,we=Symbol.iterator;var ua=class{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=hi(this.x,e.x,t.x),this.y=hi(this.y,e.y,t.y),this.z=hi(this.z,e.z,t.z),this.w=hi(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=hi(this.x,e,t),this.y=hi(this.y,e,t),this.z=hi(this.z,e,t),this.w=hi(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(hi(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[we](){yield this.x,yield this.y,yield this.z,yield this.w}};L=ua,L.prototype.isVector4=!0;var da=class extends ui{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:nt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ua(0,0,e,t),this.scissorTest=!1,this.viewport=new ua(0,0,e,t),this.textures=[];let r=new la({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:nt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new aa(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},fa=class extends da{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},pa=class extends la{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ee,this.minFilter=Ee,this.wrapR=B,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ma=class extends la{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Ee,this.minFilter=Ee,this.wrapR=B,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},ha=class e{constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ga.setFromMatrixColumn(e,0).length(),i=1/ga.setFromMatrixColumn(e,1).length(),a=1/ga.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(va,e,ya)}lookAt(e,t,n){let r=this.elements;return Sa.subVectors(e,t),Sa.lengthSq()===0&&(Sa.z=1),Sa.normalize(),ba.crossVectors(n,Sa),ba.lengthSq()===0&&(Math.abs(n.z)===1?Sa.x+=1e-4:Sa.z+=1e-4,Sa.normalize(),ba.crossVectors(n,Sa)),ba.normalize(),xa.crossVectors(Sa,ba),r[0]=ba.x,r[4]=xa.x,r[8]=Sa.x,r[1]=ba.y,r[5]=xa.y,r[9]=Sa.y,r[2]=ba.z,r[6]=xa.z,r[10]=Sa.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],N=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*N,i[12]=a*w+o*O+s*ee+c*ne,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*N,i[13]=l*w+u*O+d*ee+f*ne,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*N,i[14]=p*w+m*O+h*ee+g*ne,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*N,i[15]=_*w+v*O+y*ee+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ga.set(r[0],r[1],r[2]).length(),o=ga.set(r[4],r[5],r[6]).length(),s=ga.set(r[8],r[9],r[10]).length();i<0&&(a=-a),_a.copy(this);let c=1/a,l=1/o,u=1/s;return _a.elements[0]*=c,_a.elements[1]*=c,_a.elements[2]*=c,_a.elements[4]*=l,_a.elements[5]*=l,_a.elements[6]*=l,_a.elements[8]*=u,_a.elements[9]*=u,_a.elements[10]*=u,t.setFromRotationMatrix(_a),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Er,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Er,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};xe=ha,xe.prototype.isMatrix4=!0;var ga=new W,_a=new ha,va=new W(0,0,0),ya=new W(1,1,1),ba=new W,xa=new W,Sa=new W,Ca=new ha,wa=new bi,Ta=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(hi(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-hi(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(hi(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-hi(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(hi(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-hi(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:V(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ca.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ca,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wa.setFromEuler(this),this.setFromQuaternion(wa,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ta.DEFAULT_ORDER=`XYZ`;var Ea=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},eo=0,to=new W,no=new bi,ro=new ha,io=new W,ao=new W,oo=new W,so=new bi,co=new W(1,0,0),lo=new W(0,1,0),uo=new W(0,0,1),fo={type:`added`},po={type:`removed`},mo={type:`childadded`,child:null},ho={type:`childremoved`,child:null},go=class e extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:eo++}),this.uuid=mi(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new Ta,r=new bi,i=new W(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ha},normalMatrix:{value:new G}}),this.matrix=new ha,this.matrixWorld=new ha,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ea,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return no.setFromAxisAngle(e,t),this.quaternion.multiply(no),this}rotateOnWorldAxis(e,t){return no.setFromAxisAngle(e,t),this.quaternion.premultiply(no),this}rotateX(e){return this.rotateOnAxis(co,e)}rotateY(e){return this.rotateOnAxis(lo,e)}rotateZ(e){return this.rotateOnAxis(uo,e)}translateOnAxis(e,t){return to.copy(e).applyQuaternion(this.quaternion),this.position.add(to.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(co,e)}translateY(e){return this.translateOnAxis(lo,e)}translateZ(e){return this.translateOnAxis(uo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ro.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?io.copy(e):io.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ao.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ro.lookAt(ao,io,this.up):ro.lookAt(io,ao,this.up),this.quaternion.setFromRotationMatrix(ro),r&&(ro.extractRotation(r.matrixWorld),no.setFromRotationMatrix(ro),this.quaternion.premultiply(no.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(H(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(fo),mo.child=e,this.dispatchEvent(mo),mo.child=null):H(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(po),ho.child=e,this.dispatchEvent(ho),ho.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ro.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ro.multiply(e.parent.matrixWorld)),e.applyMatrix4(ro),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(fo),mo.child=e,this.dispatchEvent(mo),mo.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ao,e,oo),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ao,so,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};go.DEFAULT_UP=new W(0,1,0),go.DEFAULT_MATRIX_AUTO_UPDATE=!0,go.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _o=class extends go{constructor(){super(),this.isGroup=!0,this.type=`Group`}},vo={type:`move`},yo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _o,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _o,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _o,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(vo)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new _o;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},bo={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},xo={h:0,s:0,l:0},So={h:0,s:0,l:0};function Co(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=yr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ei.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Ei.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ei.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Ei.workingColorSpace){if(e=gi(e,1),t=hi(t,0,1),n=hi(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Co(i,r,e+1/3),this.g=Co(i,r,e),this.b=Co(i,r,e-1/3)}return Ei.colorSpaceToWorking(this,r),this}setStyle(e,t=yr){function n(t){t!==void 0&&parseFloat(t)<1&&V(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:V(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);V(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=yr){let n=bo[e.toLowerCase()];return n===void 0?V(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ea(e.r),this.g=ea(e.g),this.b=ea(e.b),this}copyLinearToSRGB(e){return this.r=ta(e.r),this.g=ta(e.g),this.b=ta(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=yr){return Ei.workingToColorSpace(wo.copy(this),e),Math.round(hi(wo.r*255,0,255))*65536+Math.round(hi(wo.g*255,0,255))*256+Math.round(hi(wo.b*255,0,255))}getHexString(e=yr){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ei.workingColorSpace){Ei.workingToColorSpace(wo.copy(this),t);let n=wo.r,r=wo.g,i=wo.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Ei.workingColorSpace){return Ei.workingToColorSpace(wo.copy(this),t),e.r=wo.r,e.g=wo.g,e.b=wo.b,e}getStyle(e=yr){Ei.workingToColorSpace(wo.copy(this),e);let t=wo.r,n=wo.g,r=wo.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(xo),this.setHSL(xo.h+e,xo.s+t,xo.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(xo),e.getHSL(So);let n=_i(xo.h,So.h,t),r=_i(xo.s,So.s,t),i=_i(xo.l,So.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},wo=new K;K.NAMES=bo;var To=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new K(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},Eo=class extends go{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ta,this.environmentIntensity=1,this.environmentRotation=new Ta,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},es=new W,ts=new W,ns=new W,rs=new W,is=new W,as=new W,os=new W,ss=new W,cs=new W,ls=new W,us=new ua,ds=new ua,fs=new ua,ps=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),es.subVectors(e,t),r.cross(es);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){es.subVectors(r,t),ts.subVectors(n,t),ns.subVectors(e,t);let a=es.dot(es),o=es.dot(ts),s=es.dot(ns),c=ts.dot(ts),l=ts.dot(ns),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,rs)!==null&&rs.x>=0&&rs.y>=0&&rs.x+rs.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,rs)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,rs.x),s.addScaledVector(a,rs.y),s.addScaledVector(o,rs.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return us.setScalar(0),ds.setScalar(0),fs.setScalar(0),us.fromBufferAttribute(e,t),ds.fromBufferAttribute(e,n),fs.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(us,i.x),a.addScaledVector(ds,i.y),a.addScaledVector(fs,i.z),a}static isFrontFacing(e,t,n,r){return es.subVectors(n,t),ts.subVectors(e,t),es.cross(ts).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return es.subVectors(this.c,this.b),ts.subVectors(this.a,this.b),es.cross(ts).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;is.subVectors(r,n),as.subVectors(i,n),ss.subVectors(e,n);let s=is.dot(ss),c=as.dot(ss);if(s<=0&&c<=0)return t.copy(n);cs.subVectors(e,r);let l=is.dot(cs),u=as.dot(cs);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(is,a);ls.subVectors(e,i);let f=is.dot(ls),p=as.dot(ls);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(as,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return os.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(os,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(is,a).addScaledVector(as,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ms=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gs.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gs.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=gs.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,gs):gs.fromBufferAttribute(r,t),gs.applyMatrix4(e.matrixWorld),this.expandByPoint(gs);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),_s.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),_s.copy(e.boundingBox)),_s.applyMatrix4(e.matrixWorld),this.union(_s)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gs),gs.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ws),Ts.subVectors(this.max,ws),vs.subVectors(e.a,ws),ys.subVectors(e.b,ws),bs.subVectors(e.c,ws),xs.subVectors(ys,vs),Ss.subVectors(bs,ys),Cs.subVectors(vs,bs);let t=[0,-xs.z,xs.y,0,-Ss.z,Ss.y,0,-Cs.z,Cs.y,xs.z,0,-xs.x,Ss.z,0,-Ss.x,Cs.z,0,-Cs.x,-xs.y,xs.x,0,-Ss.y,Ss.x,0,-Cs.y,Cs.x,0];return!tc(t,vs,ys,bs,Ts)||(t=[1,0,0,0,1,0,0,0,1],!tc(t,vs,ys,bs,Ts))?!1:(Es.crossVectors(xs,Ss),t=[Es.x,Es.y,Es.z],tc(t,vs,ys,bs,Ts))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gs).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gs).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(hs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hs)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},hs=[new W,new W,new W,new W,new W,new W,new W,new W],gs=new W,_s=new ms,vs=new W,ys=new W,bs=new W,xs=new W,Ss=new W,Cs=new W,ws=new W,Ts=new W,Es=new W,ec=new W;function tc(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ec.fromArray(e,a);let o=i.x*Math.abs(ec.x)+i.y*Math.abs(ec.y)+i.z*Math.abs(ec.z),s=t.dot(ec),c=n.dot(ec),l=r.dot(ec);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var nc=new W,rc=new U,ic=0,ac=class extends ui{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ic++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=wr,this.updateRanges=[],this.gpuType=dt,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)rc.fromBufferAttribute(this,t),rc.applyMatrix3(e),this.setXY(t,rc.x,rc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)nc.fromBufferAttribute(this,t),nc.applyMatrix3(e),this.setXYZ(t,nc.x,nc.y,nc.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)nc.fromBufferAttribute(this,t),nc.applyMatrix4(e),this.setXYZ(t,nc.x,nc.y,nc.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)nc.fromBufferAttribute(this,t),nc.applyNormalMatrix(e),this.setXYZ(t,nc.x,nc.y,nc.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)nc.fromBufferAttribute(this,t),nc.transformDirection(e),this.setXYZ(t,nc.x,nc.y,nc.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=vi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=yi(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=vi(t,this.array)),t}setX(e,t){return this.normalized&&(t=yi(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=vi(t,this.array)),t}setY(e,t){return this.normalized&&(t=yi(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=vi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=yi(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=vi(t,this.array)),t}setW(e,t){return this.normalized&&(t=yi(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=yi(t,this.array),n=yi(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=yi(t,this.array),n=yi(n,this.array),r=yi(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=yi(t,this.array),n=yi(n,this.array),r=yi(r,this.array),i=yi(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},oc=class extends ac{constructor(e,t,n){super(new Uint16Array(e),t,n)}},sc=class extends ac{constructor(e,t,n){super(new Uint32Array(e),t,n)}},cc=class extends ac{constructor(e,t,n){super(new Float32Array(e),t,n)}},lc=new ms,uc=new W,dc=new W,fc=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?lc.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;uc.subVectors(e,this.center);let t=uc.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(uc,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(dc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(uc.copy(e.center).add(dc)),this.expandByPoint(uc.copy(e.center).sub(dc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},pc=0,mc=new ha,hc=new go,gc=new W,_c=new ms,vc=new ms,yc=new W,bc=class e extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pc++}),this.uuid=mi(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(ei(e)?sc:oc)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new G().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return mc.makeRotationFromQuaternion(e),this.applyMatrix4(mc),this}rotateX(e){return mc.makeRotationX(e),this.applyMatrix4(mc),this}rotateY(e){return mc.makeRotationY(e),this.applyMatrix4(mc),this}rotateZ(e){return mc.makeRotationZ(e),this.applyMatrix4(mc),this}translate(e,t,n){return mc.makeTranslation(e,t,n),this.applyMatrix4(mc),this}scale(e,t,n){return mc.makeScale(e,t,n),this.applyMatrix4(mc),this}lookAt(e){return hc.lookAt(e),hc.updateMatrix(),this.applyMatrix4(hc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(gc).negate(),this.translate(gc.x,gc.y,gc.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new cc(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&V(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ms);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)H(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];_c.setFromBufferAttribute(n),this.morphTargetsRelative?(yc.addVectors(this.boundingBox.min,_c.min),this.boundingBox.expandByPoint(yc),yc.addVectors(this.boundingBox.max,_c.max),this.boundingBox.expandByPoint(yc)):(this.boundingBox.expandByPoint(_c.min),this.boundingBox.expandByPoint(_c.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&H(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new fc);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)H(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(_c.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];vc.setFromBufferAttribute(n),this.morphTargetsRelative?(yc.addVectors(_c.min,vc.min),_c.expandByPoint(yc),yc.addVectors(_c.max,vc.max),_c.expandByPoint(yc)):(_c.expandByPoint(vc.min),_c.expandByPoint(vc.max))}_c.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)yc.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(yc));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)yc.fromBufferAttribute(a,t),o&&(gc.fromBufferAttribute(e,t),yc.add(gc)),r=Math.max(r,n.distanceToSquared(yc))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&H(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){H(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new ac(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let c=new W,l=new W,u=new W,d=new U,f=new U,p=new U,m=new W,h=new W;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new W,y=new W,b=new W,x=new W;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new ac(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)yc.fromBufferAttribute(e,t),yc.normalize(),e.setXYZ(t,yc.x,yc.y,yc.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new ac(a,r,i)}if(this.index===null)return V(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},xc=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=wr,this.updateRanges=[],this.version=0,this.uuid=mi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=mi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer)));let t={uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride};return t.usage=this.usage,t}},Sc=new W,Cc=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.applyMatrix4(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.applyNormalMatrix(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Sc.fromBufferAttribute(this,t),Sc.transformDirection(e),this.setXYZ(t,Sc.x,Sc.y,Sc.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=vi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=yi(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=yi(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=yi(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=yi(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=yi(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=vi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=vi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=vi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=vi(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=yi(t,this.array),n=yi(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=yi(t,this.array),n=yi(n,this.array),r=yi(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=yi(t,this.array),n=yi(n,this.array),r=yi(r,this.array),i=yi(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){ai(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new ac(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){ai(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},wc=new W,Tc=new W,Ec=new G,el=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=wc.subVectors(n,t).cross(Tc.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(wc),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ec.getNormalMatrix(e),r=this.coplanarPoint(wc).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},tl=0,nl=class extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tl++}),this.uuid=mi(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Cr,this.stencilZFail=Cr,this.stencilZPass=Cr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){V(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?V(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new el().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},rl=class extends nl{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},il,al=new W,ol=new W,sl=new W,cl=new U,ll=new U,ul=new ha,dl=new W,fl=new W,pl=new W,ml=new U,hl=new U,gl=new U,_l=class extends go{constructor(e=new rl){if(super(),this.isSprite=!0,this.type=`Sprite`,il===void 0){il=new bc;let e=new xc(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);il.setIndex([0,1,2,0,2,3]),il.setAttribute(`position`,new Cc(e,3,0,!1)),il.setAttribute(`uv`,new Cc(e,2,3,!1))}this.geometry=il,this.material=e,this.center=new U(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&H(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),ol.setFromMatrixScale(this.matrixWorld),ul.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),sl.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ol.multiplyScalar(-sl.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;vl(dl.set(-.5,-.5,0),sl,a,ol,r,i),vl(fl.set(.5,-.5,0),sl,a,ol,r,i),vl(pl.set(.5,.5,0),sl,a,ol,r,i),ml.set(0,0),hl.set(1,0),gl.set(1,1);let o=e.ray.intersectTriangle(dl,fl,pl,!1,al);if(o===null&&(vl(fl.set(-.5,.5,0),sl,a,ol,r,i),hl.set(0,1),(o=e.ray.intersectTriangle(dl,pl,fl,!1,al))===null))return;let s=e.ray.origin.distanceTo(al);s<e.near||s>e.far||t.push({distance:s,point:al.clone(),uv:ps.getInterpolation(al,dl,fl,pl,ml,hl,gl,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function vl(e,t,n,r,i,a){cl.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?ll.copy(cl):(ll.x=a*cl.x-i*cl.y,ll.y=i*cl.x+a*cl.y),e.copy(t),e.x+=ll.x,e.y+=ll.y,e.applyMatrix4(ul)}var yl=new W,bl=new W,xl=new W,Sl=new W,Cl=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,yl)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=yl.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(yl.copy(this.origin).addScaledVector(this.direction,t),yl.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){bl.copy(e).add(t).multiplyScalar(.5),xl.copy(t).sub(e).normalize(),Sl.copy(this.origin).sub(bl);let i=e.distanceTo(t)*.5,a=-this.direction.dot(xl),o=Sl.dot(this.direction),s=-Sl.dot(xl),c=Sl.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(bl).addScaledVector(xl,d),f}intersectSphere(e,t){if(e.radius<0)return null;yl.subVectors(e.center,this.origin);let n=yl.dot(this.direction),r=yl.dot(yl)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,yl)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let te=S/w,N=C/w,ne=1/w,re=T-te*D,ie=E-N*D,ae=O-te*A,P=k-N*A,oe=j-te*M,F=ee-N*M,I=oe*P-F*ae,se=re*F-ie*oe,ce=ae*ie-P*re;if(r){if(I<0||se<0||ce<0)return null}else if((I<0||se<0||ce<0)&&(I>0||se>0||ce>0))return null;let le=I+se+ce;if(le===0)return null;let ue=ne*(I*D+se*A+ce*M);return(le>0?ue<0:ue>0)?null:this.at(ue/le,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},wl=class extends nl{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ta,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Tl=new ha,El=new Cl,eu=new fc,tu=new W,nu=new W,ru=new W,iu=new W,au=new W,ou=new W,su=new W,cu=new W,lu=class extends go{constructor(e=new bc,t=new wl){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ou.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(au.fromBufferAttribute(s,e),a?ou.addScaledVector(au,r):ou.addScaledVector(au.sub(t),r))}t.add(ou)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),eu.copy(n.boundingSphere),eu.applyMatrix4(i),El.copy(e.ray).recast(e.near),eu.containsPoint(El.origin)===!1&&(El.intersectSphere(eu,tu)===null||El.origin.distanceToSquared(tu)>(e.far-e.near)**2)||(Tl.copy(i).invert(),El.copy(e.ray).applyMatrix4(Tl),(n.boundingBox===null||El.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,El)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=du(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=du(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=du(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=du(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function uu(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;cu.copy(s),cu.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(cu);return c<n.near||c>n.far?null:{distance:c,point:cu.clone(),object:e}}function du(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,nu),e.getVertexPosition(c,ru),e.getVertexPosition(l,iu);let u=uu(e,t,n,r,nu,ru,iu,su);if(u){let e=new W;ps.getBarycoord(su,nu,ru,iu,e),i&&(u.uv=ps.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=ps.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=ps.getInterpolatedAttribute(o,s,c,l,e,new W),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new W,materialIndex:0};ps.getNormal(nu,ru,iu,t.normal),u.face=t,u.barycoord=e}return u}var fu=class extends la{constructor(e=null,t=1,n=1,r,i,a,o,s,c=Ee,l=Ee,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pu=new fc,mu=new U(.5,.5),hu=new W,gu=class{constructor(e=new el,t=new el,n=new el,r=new el,i=new el,a=new el){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Er,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),pu.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),pu.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(pu)}intersectsSprite(e){return pu.center.set(0,0,0),pu.radius=.7071067811865476+mu.distanceTo(e.center),pu.applyMatrix4(e.matrixWorld),this.intersectsSphere(pu)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(hu.x=r.normal.x>0?e.max.x:e.min.x,hu.y=r.normal.y>0?e.max.y:e.min.y,hu.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(hu)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},_u=class extends nl{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},vu=new ha,yu=new Cl,bu=new fc,xu=new W,Su=class extends go{constructor(e=new bc,t=new _u){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),bu.copy(n.boundingSphere),bu.applyMatrix4(r),bu.radius+=i,e.ray.intersectsSphere(bu)===!1)return;vu.copy(r).invert(),yu.copy(e.ray).applyMatrix4(vu);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);xu.fromBufferAttribute(l,n),Cu(xu,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)xu.fromBufferAttribute(l,a),Cu(xu,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Cu(e,t,n,r,i,a,o){let s=yu.distanceSqToPoint(e);if(s<n){let n=new W;yu.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var wu=class extends la{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=Ee,this.minFilter=Ee,this.generateMipmaps=!1,this.needsUpdate=!0}},Tu=class extends la{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Eu=class extends la{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ed=class extends la{constructor(e,t,n=ut,r,i,a,o=Ee,s=Ee,c,l=xt,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new aa(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},td=class extends ed{constructor(e,t=ut,n=301,r,i,a=Ee,o=Ee,s,c=xt){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},nd=class extends la{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},rd=class e extends bc{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new cc(c,3)),this.setAttribute(`normal`,new cc(l,3)),this.setAttribute(`uv`,new cc(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},id=class e extends bc{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new W,l=new U;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new cc(a,3)),this.setAttribute(`normal`,new cc(o,3)),this.setAttribute(`uv`,new cc(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ad=class e extends bc{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new W,_=new W,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new cc(u,3)),this.setAttribute(`normal`,new cc(d,3)),this.setAttribute(`uv`,new cc(f,2));function _(n){let i=p,a=new U,m=new W,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},od=class e extends bc{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new W,r=new W,i=new W;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new W;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new W;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new cc(i,3)),this.setAttribute(`normal`,new cc(i.slice(),3)),this.setAttribute(`uv`,new cc(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new W,t=new W,n=new W,r=new W,o=new U,s=new U,c=new U;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},sd=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){V(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new U:new W);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new W,r=[],i=[],a=[],o=new W,s=new ha;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new W)}i[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(hi(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(hi(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},cd=class extends sd{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},ld=class extends cd{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function ud(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var dd=new W,fd=new W,pd=new ud,md=new ud,hd=new ud,gd=class extends sd{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new W){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(fd.subVectors(r[0],r[1]).add(r[0]),c=fd);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(dd.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=dd),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),pd.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),md.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),hd.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(pd.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),md.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),hd.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(pd.calc(s),md.calc(s),hd.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function _d(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function vd(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function yd(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var bd=class extends sd{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(yd(e,r.x,i.x,a.x,o.x),yd(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xd=class extends sd{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(yd(e,r.x,i.x,a.x,o.x),yd(e,r.y,i.y,a.y,o.y),yd(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Sd=class extends sd{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cd=class extends sd{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new W){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wd=class extends sd{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(vd(e,r.x,i.x,a.x),vd(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Td=class extends sd{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(vd(e,r.x,i.x,a.x),vd(e,r.y,i.y,a.y),vd(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ed=class extends sd{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(_d(o,s.x,c.x,l.x,u.x),_d(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},ef=Object.freeze({__proto__:null,ArcCurve:ld,CatmullRomCurve3:gd,CubicBezierCurve:bd,CubicBezierCurve3:xd,EllipseCurve:cd,LineCurve:Sd,LineCurve3:Cd,QuadraticBezierCurve:wd,QuadraticBezierCurve3:Td,SplineCurve:Ed}),tf=class extends sd{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new ef[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new ef[n.type]().fromJSON(n))}return this}},nf=class extends tf{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Sd(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new wd(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new bd(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Ed([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new cd(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},rf=class extends nf{constructor(e){super(e),this.uuid=mi(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new nf().fromJSON(n))}return this}};function af(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=of(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=pf(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return cf(a,o,n,s,c,l,0),o}function of(e,t,n,r,i){let a;if(i===up(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=sp(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=sp(i/r|0,e[i],e[i+1],a);return a&&Ef(a,a.next)&&(cp(a),a=a.next),a}function sf(e,t){if(!e)return e;t||(t=e);let n=e,r;do if(r=!1,!n.steiner&&(Ef(n,n.next)||Tf(n.prev,n,n.next)===0)){if(cp(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function cf(e,t,n,r,i,a,o){if(!e)return;!o&&a&&vf(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?uf(e,r,i,a):lf(e))t.push(c.i,e.i,l.i),cp(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=df(sf(e),t),cf(e,t,n,r,i,a,2)):o===2&&ff(e,t,n,r,i,a):cf(sf(e),t,n,r,i,a,1);break}}}function lf(e){let t=e.prev,n=e,r=e.next;if(Tf(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Cf(i,s,a,c,o,l,m.x,m.y)&&Tf(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function uf(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Tf(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=bf(p,m,t,n,r),v=bf(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Cf(s,u,c,d,l,f,y.x,y.y)&&Tf(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Cf(s,u,c,d,l,f,b.x,b.y)&&Tf(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Cf(s,u,c,d,l,f,y.x,y.y)&&Tf(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Cf(s,u,c,d,l,f,b.x,b.y)&&Tf(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function df(e,t){let n=e;do{let r=n.prev,i=n.next.next;!Ef(r,i)&&ep(r,n,n.next,i)&&ip(r,i)&&ip(i,r)&&(t.push(r.i,n.i,i.i),cp(n),cp(n.next),n=e=i),n=n.next}while(n!==e);return sf(n)}function ff(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&wf(o,e)){let s=op(o,e);o=sf(o,o.next),s=sf(s,s.next),cf(o,t,n,r,i,a,0),cf(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function pf(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=of(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(xf(o))}i.sort(mf);for(let e=0;e<i.length;e++)n=hf(i[e],n);return n}function mf(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function hf(e,t){let n=gf(e,t);if(!n)return t;let r=op(n,e);return sf(r,r.next),sf(n,n.next)}function gf(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(Ef(e,n))return n;do{if(Ef(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&Sf(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);ip(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&_f(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function _f(e,t){return Tf(e.prev,e,t.prev)<0&&Tf(t.next,e,e.next)<0}function vf(e,t,n,r){let i=e;do i.z===0&&(i.z=bf(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,yf(i)}function yf(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function bf(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function xf(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Sf(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Cf(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&Sf(e,t,n,r,i,a,o,s)}function wf(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!rp(e,t)&&(ip(e,t)&&ip(t,e)&&ap(e,t)&&(Tf(e.prev,e,t.prev)||Tf(e,t.prev,t))||Ef(e,t)&&Tf(e.prev,e,e.next)>0&&Tf(t.prev,t,t.next)>0)}function Tf(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Ef(e,t){return e.x===t.x&&e.y===t.y}function ep(e,t,n,r){let i=np(Tf(e,t,n)),a=np(Tf(e,t,r)),o=np(Tf(n,r,e)),s=np(Tf(n,r,t));return!!(i!==a&&o!==s||i===0&&tp(e,n,t)||a===0&&tp(e,r,t)||o===0&&tp(n,e,r)||s===0&&tp(n,t,r))}function tp(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function np(e){return e>0?1:e<0?-1:0}function rp(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&ep(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function ip(e,t){return Tf(e.prev,e,e.next)<0?Tf(e,t,e.next)>=0&&Tf(e,e.prev,t)>=0:Tf(e,t,e.prev)<0||Tf(e,e.next,t)<0}function ap(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function op(e,t){let n=lp(e.i,e.x,e.y),r=lp(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function sp(e,t,n,r){let i=lp(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function cp(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function lp(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function up(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var dp=class{static triangulate(e,t,n=2){return af(e,t,n)}},fp=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];pp(e),mp(n,e);let a=e.length;t.forEach(pp);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,mp(n,t[e]);let o=dp.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function pp(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function mp(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var hp=class e extends bc{constructor(e=new rf([new U(.5,.5),new U(-.5,.5),new U(-.5,-.5),new U(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new cc(r,3)),this.setAttribute(`uv`,new cc(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?gp:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new W,b=new W,x=new W}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!fp.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];fp.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||H(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new U(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new U(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let ee=[],M,te=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);ee.push(M),te=te.concat(M)}let N;if(p===0)N=fp.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ae(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=ee[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);ae(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}N=fp.triangulateShape(e,t)}let ne=N.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],te[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ae(x.x,x.y,x.z)):ae(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],te[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ae(x.x,x.y,x.z)):ae(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ae(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=ee[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?ae(i.x,i.y+g[s-1].y,g[s-1].x+n):ae(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<ne;e++){let n=N[e];P(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<ne;e++){let n=N[e];P(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<ne;e++){let t=N[e];P(t[2],t[1],t[0])}for(let e=0;e<ne;e++){let t=N[e];P(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;ie(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ie(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function ie(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ae(e,t,n){a.push(e),a.push(t),a.push(n)}function P(e,t,i){F(e),F(t),F(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);I(o[0]),I(o[1]),I(o[2])}function oe(e,t,i,a){F(e),F(t),F(a),F(t),F(i),F(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);I(s[0]),I(s[1]),I(s[3]),I(s[1]),I(s[2]),I(s[3])}function F(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function I(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return _p(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new ef[i.type]().fromJSON(i)),new e(r,t.options)}},gp={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new U(a,o),new U(s,c),new U(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new U(o,1-c),new U(l,1-d),new U(f,1-m),new U(h,1-_)]:[new U(s,1-c),new U(u,1-d),new U(p,1-m),new U(g,1-_)]}};function _p(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var vp=class e extends od{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},yp=class e extends bc{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new cc(p,3)),this.setAttribute(`normal`,new cc(m,3)),this.setAttribute(`uv`,new cc(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},bp=class e extends bc{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new W,d=new W,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new cc(p,3)),this.setAttribute(`normal`,new cc(m,3)),this.setAttribute(`uv`,new cc(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},xp=class e extends bc{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new W,f=new W,p=new W;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new cc(c,3)),this.setAttribute(`normal`,new cc(l,3)),this.setAttribute(`uv`,new cc(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Sp(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(wp(i))i.isRenderTargetTexture?(V(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(wp(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Cp(e){let t={};for(let n=0;n<e.length;n++){let r=Sp(e[n]);for(let e in r)t[e]=r[e]}return t}function wp(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Tp(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Ep(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Ei.workingColorSpace}var em={clone:Sp,merge:Cp},tm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,rm=class extends nl{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tm,this.fragmentShader=nm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Sp(e.uniforms),this.uniformsGroups=Tp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new ua().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new ha().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},im=class extends rm{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},am=class extends nl{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type=`MeshPhongMaterial`,this.color=new K(0xffffff),this.specular=new K(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ta,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},om=class extends nl{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ta,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},sm=class extends nl{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=vr,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},cm=class extends nl{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function lm(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function um(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var dm=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},fm=class extends dm{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:hr,endingEnd:hr}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case gr:i=e,o=2*t-n;break;case _r:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case gr:a=e,s=2*n-t;break;case _r:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},pm=class extends dm{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},mm=class extends dm{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},hm=class extends dm{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=vm(n,t,g,y,r);i[p]=gm(x,o,_,b,m)}return i}};function gm(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function _m(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function vm(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=gm(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=_m(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var ym=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=lm(t,this.TimeBufferType),this.values=lm(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:lm(e.times,Array),values:lm(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),um(e.settings)&&(n.settings={inTangents:lm(e.settings.inTangents,Array),outTangents:lm(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new mm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new pm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new fm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new hm(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case dr:t=this.InterpolantFactoryMethodDiscrete;break;case fr:t=this.InterpolantFactoryMethodLinear;break;case pr:t=this.InterpolantFactoryMethodSmooth;break;case mr:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return V(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return dr;case this.InterpolantFactoryMethodLinear:return fr;case this.InterpolantFactoryMethodSmooth:return pr;case this.InterpolantFactoryMethodBezier:return mr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;um(this.settings)&&(bm(this.settings.inTangents,e),bm(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(H(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(H(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){H(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){H(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ti(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){H(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===pr,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,um(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function bm(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}ym.prototype.ValueTypeName=``,ym.prototype.TimeBufferType=Float32Array,ym.prototype.ValueBufferType=Float32Array,ym.prototype.DefaultInterpolation=fr;var xm=class extends ym{constructor(e,t,n){super(e,t,n)}};xm.prototype.ValueTypeName=`bool`,xm.prototype.ValueBufferType=Array,xm.prototype.DefaultInterpolation=dr,xm.prototype.InterpolantFactoryMethodLinear=void 0,xm.prototype.InterpolantFactoryMethodSmooth=void 0;var Sm=class extends ym{constructor(e,t,n,r){super(e,t,n,r)}};Sm.prototype.ValueTypeName=`color`;var Cm=class extends ym{constructor(e,t,n,r){super(e,t,n,r)}};Cm.prototype.ValueTypeName=`number`;var wm=class extends dm{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)bi.slerpFlat(i,0,a,c-o,a,c,s);return i}},Tm=class extends ym{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new wm(this.times,this.values,this.getValueSize(),e)}};Tm.prototype.ValueTypeName=`quaternion`,Tm.prototype.InterpolantFactoryMethodSmooth=void 0;var Em=class extends ym{constructor(e,t,n){super(e,t,n)}};Em.prototype.ValueTypeName=`string`,Em.prototype.ValueBufferType=Array,Em.prototype.DefaultInterpolation=dr,Em.prototype.InterpolantFactoryMethodLinear=void 0,Em.prototype.InterpolantFactoryMethodSmooth=void 0;var eh=class extends ym{constructor(e,t,n,r){super(e,t,n,r)}};eh.prototype.ValueTypeName=`vector`;var th={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(nh(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!nh(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function nh(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var rh=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ih=class{constructor(e){this.manager=e===void 0?rh:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ih.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var ah=new WeakMap,oh=class extends ih{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=th.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=ah.get(a);e===void 0&&(e=[],ah.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=ni(`img`);function s(){l(),t&&t(this);let n=ah.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}ah.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),th.remove(`image:${e}`);let n=ah.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}ah.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),th.add(`image:${e}`,o),i.manager.itemStart(e),o.src=e,o}},sh=class extends ih{constructor(e){super(e)}load(e,t,n,r){let i=new la,a=new oh(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},ch=class extends go{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},lh=class extends ch{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(go.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},uh=new ha,dh=new W,fh=new W,ph=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.mapType=at,this.map=null,this.mapPass=null,this.matrix=new ha,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gu,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new ua(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;dh.setFromMatrixPosition(e.matrixWorld),t.position.copy(dh),fh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(fh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){uh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(uh,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(uh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},mh=new W,hh=new bi,gh=new W,_h=class extends go{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new ha,this.projectionMatrix=new ha,this.projectionMatrixInverse=new ha,this.coordinateSystem=Er,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(mh,hh,gh),gh.x===1&&gh.y===1&&gh.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mh,hh,gh.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(mh,hh,gh),gh.x===1&&gh.y===1&&gh.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mh,hh,gh.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},vh=new W,yh=new U,bh=new U,xh=class extends _h{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=pi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(fi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return pi*2*Math.atan(Math.tan(fi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vh.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(vh.x,vh.y).multiplyScalar(-e/vh.z),vh.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(vh.x,vh.y).multiplyScalar(-e/vh.z)}getViewSize(e,t){return this.getViewBounds(e,yh,bh),t.subVectors(bh,yh)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(fi*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Sh=class extends _h{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ch=class extends ph{constructor(){super(new Sh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},wh=class extends ch{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(go.DEFAULT_UP),this.updateMatrix(),this.target=new go,this.shadow=new Ch}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Th=-90,Eh=1,eg=class extends go{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new xh(Th,Eh,e,t);r.layers=this.layers,this.add(r);let i=new xh(Th,Eh,e,t);i.layers=this.layers,this.add(i);let a=new xh(Th,Eh,e,t);a.layers=this.layers,this.add(a);let o=new xh(Th,Eh,e,t);o.layers=this.layers,this.add(o);let s=new xh(Th,Eh,e,t);s.layers=this.layers,this.add(s);let c=new xh(Th,Eh,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},tg=class extends xh{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},ng=RegExp(`[\\[\\]\\.:\\/]`,`g`),rg=`[^\\[\\]\\.:\\/]`,ig=`((?:WC+[\\/:])*)`.replace(`WC`,rg),ag=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,rg),og=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,rg),sg=RegExp(`^`+ig+`([^\\[\\]:\\/]+)?`+ag+og+`$`),cg=[`material`,`materials`,`bones`,`map`],lg=class{constructor(e,t,n){let r=n||ug.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ug=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(ng,``)}static parseTrackName(e){let t=sg.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);cg.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){V(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){H(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){H(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){H(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){H(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){H(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){H(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){H(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){H(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){H(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){H(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ug.Composite=lg,ug.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ug.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ug.prototype.GetterByBindingType=[ug.prototype._getValue_direct,ug.prototype._getValue_array,ug.prototype._getValue_arrayElement,ug.prototype._getValue_toArray],ug.prototype.SetterByBindingTypeAndVersioning=[[ug.prototype._setValue_direct,ug.prototype._setValue_direct_setNeedsUpdate,ug.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ug.prototype._setValue_array,ug.prototype._setValue_array_setNeedsUpdate,ug.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ug.prototype._setValue_arrayElement,ug.prototype._setValue_arrayElement_setNeedsUpdate,ug.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ug.prototype._setValue_fromArray,ug.prototype._setValue_fromArray_setNeedsUpdate,ug.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],Se=class{constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},Se.prototype.isMatrix2=!0;function dg(e,t,n,r){let i=fg(r);switch(n){case vt:return e*t;case Ct:case wt:return e*t/i.components*i.byteLength;case Tt:case Et:return e*t*2/i.components*i.byteLength;case yt:return e*t*3/i.components*i.byteLength;case bt:case en:return e*t*4/i.components*i.byteLength;case tn:case nn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case rn:case an:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case sn:case ln:return Math.max(e,16)*Math.max(t,8)/4;case on:case cn:return Math.max(e,8)*Math.max(t,8)/2;case un:case dn:case pn:case mn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case fn:case hn:case gn:case _n:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case vn:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case yn:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case bn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case xn:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Sn:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Cn:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case wn:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Tn:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case En:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case er:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case tr:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case nr:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case rr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case ir:case ar:case or:return Math.ceil(e/4)*Math.ceil(t/4)*16;case sr:case cr:return Math.ceil(e/4)*Math.ceil(t/4)*8;case lr:case ur:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function fg(e){switch(e){case at:case ot:return{byteLength:1,components:1};case ct:case st:case ft:return{byteLength:2,components:1};case pt:case mt:return{byteLength:2,components:4};case ut:case lt:case dt:return{byteLength:4,components:1};case gt:case _t:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?V(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function pg(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function mg(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},J={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new W},probesMax:{value:new W},probesResolution:{value:new W}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},hg={basic:{uniforms:Cp([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:q.meshbasic_vert,fragmentShader:q.meshbasic_frag},lambert:{uniforms:Cp([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:q.meshlambert_vert,fragmentShader:q.meshlambert_frag},phong:{uniforms:Cp([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:q.meshphong_vert,fragmentShader:q.meshphong_frag},standard:{uniforms:Cp([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag},toon:{uniforms:Cp([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new K(0)}}]),vertexShader:q.meshtoon_vert,fragmentShader:q.meshtoon_frag},matcap:{uniforms:Cp([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:q.meshmatcap_vert,fragmentShader:q.meshmatcap_frag},points:{uniforms:Cp([J.points,J.fog]),vertexShader:q.points_vert,fragmentShader:q.points_frag},dashed:{uniforms:Cp([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:q.linedashed_vert,fragmentShader:q.linedashed_frag},depth:{uniforms:Cp([J.common,J.displacementmap]),vertexShader:q.depth_vert,fragmentShader:q.depth_frag},normal:{uniforms:Cp([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:q.meshnormal_vert,fragmentShader:q.meshnormal_frag},sprite:{uniforms:Cp([J.sprite,J.fog]),vertexShader:q.sprite_vert,fragmentShader:q.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:q.background_vert,fragmentShader:q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:q.backgroundCube_vert,fragmentShader:q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:q.cube_vert,fragmentShader:q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:q.equirect_vert,fragmentShader:q.equirect_frag},distance:{uniforms:Cp([J.common,J.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:q.distance_vert,fragmentShader:q.distance_frag},shadow:{uniforms:Cp([J.lights,J.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:q.shadow_vert,fragmentShader:q.shadow_frag}};hg.physical={uniforms:Cp([hg.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag};var gg={r:0,b:0,g:0},_g=new ha,vg=new G;vg.set(-1,0,0,0,1,0,0,0,1);function yg(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(gg,Ep(e)),n.buffers.color.setClear(gg.r,gg.g,gg.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new lu(new rd(1,1,1),new rm({name:`BackgroundCubeMaterial`,uniforms:Sp(hg.backgroundCube.uniforms),vertexShader:hg.backgroundCube.vertexShader,fragmentShader:hg.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(_g.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(vg),l.material.toneMapped=Ei.getTransfer(i.colorSpace)!==Sr,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new lu(new yp(2,2),new rm({name:`BackgroundMaterial`,uniforms:Sp(hg.background.uniforms),vertexShader:hg.background.vertexShader,fragmentShader:hg.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Ei.getTransfer(i.colorSpace)!==Sr,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function bg(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function xg(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function Sg(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(V(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&l===!1&&V(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:c,reversedDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function Cg(e){let t=this,n=null,r=0,i=!1,a=!1,o=new el,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var wg=4,Tg=6,Eg=20,e_=256,t_=new Sh,n_=new K,r_=null,i_=0,a_=0,o_=!1,s_=new W,c_=new W,l_=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=s_}=i;r_=this._renderer.getRenderTarget(),i_=this._renderer.getActiveCubeFace(),a_=this._renderer.getActiveMipmapLevel(),o_=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=g_(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=h_(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(r_,i_,a_),this._renderer.xr.enabled=o_,e.scissorTest=!1,f_(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),r_=this._renderer.getRenderTarget(),i_=this._renderer.getActiveCubeFace(),a_=this._renderer.getActiveMipmapLevel(),o_=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:nt,minFilter:nt,generateMipmaps:!1,type:ft,format:bt,colorSpace:br,depthBuffer:!1},r=d_(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=d_(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=u_(r)),this._blurMaterial=m_(r,e,t),this._ggxMaterial=p_(r,e,t)}return r}_compileMaterial(e){let t=new lu(new bc,e);this._renderer.compile(t,t_)}_sceneToCubeUV(e,t,n,r,i){let a=new xh(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(n_),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new lu(new rd,new wl({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(n_),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;f_(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=g_()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=h_());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;f_(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,t_)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-wg?n-d+wg:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,f_(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,t_),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,f_(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,t_)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];f_(t,3*l*(r>this._lodMax-wg?r-this._lodMax+wg:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,t_)}};function u_(e){let t=[],n=[],r=e,i=e-wg+1+Tg;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?c_.set(1,r,n):e===1?c_.set(-n,1,-r):e===2?c_.set(-n,r,1):e===3?c_.set(-1,r,-n):e===4?c_.set(-n,-1,r):c_.set(n,r,-1),c_.toArray(l,(e*6+t)*3)}}let u=new bc;u.setAttribute(`position`,new ac(c,3)),u.setAttribute(`outputDirection`,new ac(l,3)),n.push(new lu(u,null)),r>wg&&r--}return{lodMeshes:n,sizeLods:t}}function d_(e,t,n){let r=new fa(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function f_(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function p_(e,t,n){return new rm({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:e_,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:__(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function m_(e,t,n){return new rm({name:`SphericalGaussianBlur`,defines:{SAMPLES:Eg,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:__(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function h_(){return new rm({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:__(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function g_(){return new rm({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:__(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function __(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var v_=class extends fa{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Tu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new rd(5,5,5),i=new rm({name:`CubemapFromEquirect`,uniforms:Sp(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new lu(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=nt),new eg(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function y_(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new v_(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new l_(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new l_(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function b_(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&si(`WebGLRenderer: `+e+` extension not supported.`),t}}}function x_(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?sc:oc)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function S_(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function C_(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:H(`WebGLInfo: Unknown draw mode:`,r)}}}}function w_(e,t,n){let r=new WeakMap,i=new ua;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new pa(h,p,m,u);g.type=dt,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new U(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function T_(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var E_={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function e1(e,t,n,r,i,a){let o=new fa(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new bc;l.setAttribute(`position`,new cc([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new cc([0,2,0,0,2,0],2));let u=new im({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new lu(l,u),f=new Sh(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new fa(t,n,{type:ft,depthBuffer:!1,stencilBuffer:!1}),c=new fa(t,n,{type:ft,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},Ei.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=E_[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var t1=new la,n1=new ed(1,1),r1=new pa,i1=new ma,a1=new Tu,o1=[],s1=[],c1=new Float32Array(16),l1=new Float32Array(9),u1=new Float32Array(4);function d1(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=o1[i];if(a===void 0&&(a=new Float32Array(i),o1[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function f1(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function p1(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function m1(e,t){let n=s1[t];n===void 0&&(n=new Int32Array(t),s1[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function h1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function g1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(f1(n,t))return;e.uniform2fv(this.addr,t),p1(n,t)}}function _1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(f1(n,t))return;e.uniform3fv(this.addr,t),p1(n,t)}}function v1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(f1(n,t))return;e.uniform4fv(this.addr,t),p1(n,t)}}function y1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(f1(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),p1(n,t)}else{if(f1(n,r))return;u1.set(r),e.uniformMatrix2fv(this.addr,!1,u1),p1(n,r)}}function b1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(f1(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),p1(n,t)}else{if(f1(n,r))return;l1.set(r),e.uniformMatrix3fv(this.addr,!1,l1),p1(n,r)}}function x1(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(f1(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),p1(n,t)}else{if(f1(n,r))return;c1.set(r),e.uniformMatrix4fv(this.addr,!1,c1),p1(n,r)}}function S1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function C1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(f1(n,t))return;e.uniform2iv(this.addr,t),p1(n,t)}}function w1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(f1(n,t))return;e.uniform3iv(this.addr,t),p1(n,t)}}function T1(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(f1(n,t))return;e.uniform4iv(this.addr,t),p1(n,t)}}function E1(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function e0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(f1(n,t))return;e.uniform2uiv(this.addr,t),p1(n,t)}}function t0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(f1(n,t))return;e.uniform3uiv(this.addr,t),p1(n,t)}}function n0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(f1(n,t))return;e.uniform4uiv(this.addr,t),p1(n,t)}}function r0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(n1.compareFunction=n.isReversedDepthBuffer()?518:515,a=n1):a=t1,n.setTexture2D(t||a,i)}function i0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||i1,i)}function a0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||a1,i)}function o0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||r1,i)}function s0(e){switch(e){case 5126:return h1;case 35664:return g1;case 35665:return _1;case 35666:return v1;case 35674:return y1;case 35675:return b1;case 35676:return x1;case 5124:case 35670:return S1;case 35667:case 35671:return C1;case 35668:case 35672:return w1;case 35669:case 35673:return T1;case 5125:return E1;case 36294:return e0;case 36295:return t0;case 36296:return n0;case 35678:case 36198:case 36298:case 36306:case 35682:return r0;case 35679:case 36299:case 36307:return i0;case 35680:case 36300:case 36308:case 36293:return a0;case 36289:case 36303:case 36311:case 36292:return o0}}function c0(e,t){e.uniform1fv(this.addr,t)}function l0(e,t){let n=d1(t,this.size,2);e.uniform2fv(this.addr,n)}function u0(e,t){let n=d1(t,this.size,3);e.uniform3fv(this.addr,n)}function d0(e,t){let n=d1(t,this.size,4);e.uniform4fv(this.addr,n)}function f0(e,t){let n=d1(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function p0(e,t){let n=d1(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function m0(e,t){let n=d1(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function h0(e,t){e.uniform1iv(this.addr,t)}function g0(e,t){e.uniform2iv(this.addr,t)}function _0(e,t){e.uniform3iv(this.addr,t)}function v0(e,t){e.uniform4iv(this.addr,t)}function y0(e,t){e.uniform1uiv(this.addr,t)}function b0(e,t){e.uniform2uiv(this.addr,t)}function x0(e,t){e.uniform3uiv(this.addr,t)}function S0(e,t){e.uniform4uiv(this.addr,t)}function C0(e,t,n){let r=this.cache,i=t.length,a=m1(n,i),o;f1(r,a)||(e.uniform1iv(this.addr,a),p1(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?n1:t1;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function w0(e,t,n){let r=this.cache,i=t.length,a=m1(n,i);f1(r,a)||(e.uniform1iv(this.addr,a),p1(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||i1,a[e])}function T0(e,t,n){let r=this.cache,i=t.length,a=m1(n,i);f1(r,a)||(e.uniform1iv(this.addr,a),p1(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||a1,a[e])}function E0(e,t,n){let r=this.cache,i=t.length,a=m1(n,i);f1(r,a)||(e.uniform1iv(this.addr,a),p1(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||r1,a[e])}function ev(e){switch(e){case 5126:return c0;case 35664:return l0;case 35665:return u0;case 35666:return d0;case 35674:return f0;case 35675:return p0;case 35676:return m0;case 5124:case 35670:return h0;case 35667:case 35671:return g0;case 35668:case 35672:return _0;case 35669:case 35673:return v0;case 5125:return y0;case 36294:return b0;case 36295:return x0;case 36296:return S0;case 35678:case 36198:case 36298:case 36306:case 35682:return C0;case 35679:case 36299:case 36307:return w0;case 35680:case 36300:case 36308:case 36293:return T0;case 36289:case 36303:case 36311:case 36292:return E0}}var tv=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=s0(t.type)}},nv=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ev(t.type)}},rv=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},iv=/(\w+)(\])?(\[|\.)?/g;function av(e,t){e.seq.push(t),e.map[t.id]=t}function ov(e,t,n){let r=e.name,i=r.length;for(iv.lastIndex=0;;){let a=iv.exec(r),o=iv.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){av(n,l===void 0?new tv(s,e,t):new nv(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new rv(s),av(n,e)),n=e}}}var sv=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);ov(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function cv(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var lv=37297,uv=0;function dv(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var fv=new G;function pv(e){Ei._getMatrix(fv,Ei.workingColorSpace,e);let t=`mat3( ${fv.elements.map(e=>e.toFixed(4))} )`;switch(Ei.getTransfer(e)){case xr:return[t,`LinearTransferOETF`];case Sr:return[t,`sRGBTransferOETF`];default:return V(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function mv(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+dv(e.getShaderSource(t),r)}return i}var hv={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},gv=new W;function _v(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function vv(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function yv(e){return e!==``}function bv(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function xv(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Cv(e){return e.replace(Sv,Tv)}var wv=new Map;function Tv(e,t){let n=q[t];if(n===void 0){let e=wv.get(t);if(e!==void 0)n=q[e],V(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return Cv(n)}var Ev=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ey(e){return e.replace(Ev,ty)}function ty(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function ny(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var ry={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},iy={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`},ay={302:`ENVMAP_MODE_REFRACTION`},oy={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function sy(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function cy(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return ry[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMap===!1?`ENVMAP_TYPE_CUBE`:iy[n.envMapMode]||`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:ay[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:oy[n.combine]||`ENVMAP_BLENDING_NONE`,f=sy(n),p=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(yv).join(`
`),m=_v(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(yv).join(`
`)).length>0&&(g+=`
`),(_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(yv).join(`
`)).length>0&&(_+=`
`)):(g=[ny(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(yv).join(`
`),_=[ny(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:q.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=hv[t];return n===void 0?(V(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,q.colorspace_pars_fragment,function(e,t){let n=pv(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(Ei.getLuminanceCoefficients(gv),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${gv.x.toFixed(4)}, ${gv.y.toFixed(4)}, ${gv.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(yv).join(`
`)),o=Cv(o),o=bv(o,n),o=xv(o,n),s=Cv(s),s=bv(s,n),s=xv(s,n),o=ey(o),s=ey(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=cv(i,i.VERTEX_SHADER,y),S=cv(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=mv(i,x,`vertex`),n=mv(i,S,`fragment`);H(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):V(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new sv(i,h),T=vv(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,lv)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=uv++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var ly=0,uy=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new dy(e),t.set(e,n)),n}},dy=class{constructor(e){this.id=ly++,this.code=e,this.usedTimes=0}};function fy(e,t,n,r,i,a){let o=new Ea,s=new uy,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function g(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,h,g){var _;let v=u.fog,y=h.geometry,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,x=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,S=t.get(i.envMap||b,x),C=S&&S.mapping===306?S.image.height:null,w=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision))!==i.precision&&V(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`);let T=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,E=T===void 0?0:T.length,D=0,O,k,A,j;if(y.morphAttributes.position!==void 0&&(D=1),y.morphAttributes.normal!==void 0&&(D=2),y.morphAttributes.color!==void 0&&(D=3),w){let e=hg[w];O=e.vertexShader,k=e.fragmentShader}else{O=i.vertexShader,k=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),A=e.id,j=t.id}let ee=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),te=h.isInstancedMesh===!0,N=h.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,ie=!!S,ae=!!i.aoMap,P=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,F=!!i.normalMap,I=!!i.displacementMap,se=!!i.emissiveMap,ce=!!i.metalnessMap,le=!!i.roughnessMap,ue=i.anisotropy>0,de=i.clearcoat>0,fe=i.dispersion>0,pe=i.retroreflectivity>0,me=i.iridescence>0,he=i.sheen>0,ge=i.transmission>0,_e=ue&&!!i.anisotropyMap,ve=de&&!!i.clearcoatMap,ye=de&&!!i.clearcoatNormalMap,be=de&&!!i.clearcoatRoughnessMap,L=me&&!!i.iridescenceMap,xe=me&&!!i.iridescenceThicknessMap,Se=he&&!!i.sheenColorMap,Ce=he&&!!i.sheenRoughnessMap,R=!!i.specularMap,we=!!i.specularColorMap,z=!!i.specularIntensityMap,B=ge&&!!i.transmissionMap,Te=ge&&!!i.thicknessMap,Ee=!!i.gradientMap,et=!!i.alphaMap,tt=i.alphaTest>0,nt=!!i.alphaHash,rt=!!i.extensions,it=0;i.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(it=e.toneMapping);let at={shaderID:w,shaderType:i.type,shaderName:i.name,vertexShader:O,fragmentShader:k,defines:i.defines,customVertexShaderID:A,customFragmentShaderID:j,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:N,batchingColor:N&&h._colorsTexture!==null,instancing:te,instancingColor:te&&h.instanceColor!==null,instancingMorph:te&&h.morphTexture!==null,outputColorSpace:ee===null?e.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:Ei.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:ie,envMapMode:ie&&S.mapping,envMapCubeUVHeight:C,aoMap:ae,lightMap:P,bumpMap:oe,normalMap:F,displacementMap:I,emissiveMap:se,normalMapObjectSpace:F&&i.normalMapType===1,normalMapTangentSpace:F&&i.normalMapType===0,packedNormalMap:F&&i.normalMapType===0&&((_=i.normalMap.format)===1030||_===37490||_===36285),metalnessMap:ce,roughnessMap:le,anisotropy:ue,anisotropyMap:_e,clearcoat:de,clearcoatMap:ve,clearcoatNormalMap:ye,clearcoatRoughnessMap:be,dispersion:fe,retroreflection:pe,iridescence:me,iridescenceMap:L,iridescenceThicknessMap:xe,sheen:he,sheenColorMap:Se,sheenRoughnessMap:Ce,specularMap:R,specularColorMap:we,specularIntensityMap:z,transmission:ge,transmissionMap:B,thicknessMap:Te,gradientMap:Ee,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:et,alphaTest:tt,alphaHash:nt,combine:i.combine,mapUv:ne&&m(i.map.channel),aoMapUv:ae&&m(i.aoMap.channel),lightMapUv:P&&m(i.lightMap.channel),bumpMapUv:oe&&m(i.bumpMap.channel),normalMapUv:F&&m(i.normalMap.channel),displacementMapUv:I&&m(i.displacementMap.channel),emissiveMapUv:se&&m(i.emissiveMap.channel),metalnessMapUv:ce&&m(i.metalnessMap.channel),roughnessMapUv:le&&m(i.roughnessMap.channel),anisotropyMapUv:_e&&m(i.anisotropyMap.channel),clearcoatMapUv:ve&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:ye&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:L&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&m(i.sheenRoughnessMap.channel),specularMapUv:R&&m(i.specularMap.channel),specularColorMapUv:we&&m(i.specularColorMap.channel),specularIntensityMapUv:z&&m(i.specularIntensityMap.channel),transmissionMapUv:B&&m(i.transmissionMap.channel),thicknessMapUv:Te&&m(i.thicknessMap.channel),alphaMapUv:et&&m(i.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(F||ue),vertexNormals:!!y.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!y.attributes.uv&&(ne||et),fog:!!v,useFog:i.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||y.attributes.normal===void 0&&F===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:y.attributes.position!==void 0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:E,morphTextureStride:D,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:it,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&Ei.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:se&&i.emissiveMap.isVideoTexture===!0&&Ei.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:rt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(rt&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return at.vertexUv1s=c.has(1),at.vertexUv2s=c.has(2),at.vertexUv3s=c.has(3),c.clear(),at},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(h(n,t),g(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=p[e.type],n;if(t){let e=hg[t];n=em.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new cy(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function py(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function my(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function hy(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function gy(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||my),r.length>1&&r.sort(t||hy),i.length>1&&i.sort(t||hy)}}}function _y(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new gy,e.set(t,[i])):n>=r.length?(i=new gy,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function vy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new K};break;case`SpotLight`:n={position:new W,direction:new W,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}function yy(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var by=0;function xy(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Sy(e){let t=new vy,n=yy(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new W);let i=new W,a=new ha,o=new ha;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(xy);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=J.LTC_FLOAT_1,r.rectAreaLTC2=J.LTC_FLOAT_2):(r.rectAreaLTC1=J.LTC_HALF_1,r.rectAreaLTC2=J.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=by++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function Cy(e){let t=new Sy(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)},pushLightProbeGrid:function(e){i.push(e)}}}function wy(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Cy(e),t.set(n,[a])):r>=i.length?(a=new Cy(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var Ty=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ey=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,e2=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],t2=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],n2=new ha,r2=new W,i2=new W;function a2(e,t,n){let r=new gu,i=new U,a=new U,o=new ua,s=new sm,c=new cm,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new rm({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:Ty,fragmentShader:Ey}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new bc;m.setAttribute(`position`,new ac(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new lu(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(V(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){V(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){V(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new fa(i.x,i.y,{format:Tt,type:ft,minFilter:nt,magFilter:nt,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ed(i.x,i.y,dt),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=xt,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ee,d.map.depthTexture.magFilter=Ee}else l.isPointLight?(d.map=new v_(i.x),d.map.depthTexture=new td(i.x,ut)):(d.map=new fa(i.x,i.y),d.map.depthTexture=new ed(i.x,i.y,ut)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=xt,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=nt,d.map.depthTexture.magFilter=nt):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=Ee,d.map.depthTexture.magFilter=Ee);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),r2.setFromMatrixPosition(l.matrixWorld),e.position.copy(r2),i2.copy(e.position),i2.add(e2[t]),e.up.copy(t2[t]),e.lookAt(i2),e.updateMatrixWorld(),n.makeTranslation(-r2.x,-r2.y,-r2.z),n2.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(n2,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new fa(i.x,i.y,{format:Tt,type:ft}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function o2(e,t){let n=new function(){let t=!1,n=new ua,r=null,i=new ua(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):F(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=li[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):F(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,te={},N=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new ua().fromArray(N),ie=new ua().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let P={};P[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),P[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),P[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),P[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),le(!1),ue(1),oe(e.CULL_FACE),ce(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function F(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let I={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};I[103]=e.MIN,I[104]=e.MAX;let se={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ce(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(F(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:H(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:H(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:H(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:H(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a=a||n,o=o||r,s=s||i,(n!==h||a!==v)&&(e.blendEquationSeparate(I[n],I[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(se[r],se[i],se[o],se[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function le(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function ue(t){t===0?F(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function de(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n),e.polygonOffset(n,i))):F(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:F,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ce,setMaterial:function(t,a){t.side===2?F(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),le(o),t.blending===1&&t.transparent===!1?ce(0):ce(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),de(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):F(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:le,setCullFace:ue,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:de,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):F(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||P[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=te[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){H(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){H(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){H(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){H(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,te={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function s2(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function h(e,t){return m?new OffscreenCanvas(e,t):ni(`canvas`)}function g(e,t,n){let r=1,i=fe(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=h(n,a));let o=t?h(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),V(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&V(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function _(e){return e.generateMipmaps}function v(t){e.generateMipmap(t)}function y(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function b(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];V(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||V(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?xr:Ei.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function x(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,V(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function S(e,t){return _(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function C(e){let t=e.target;t.removeEventListener(`dispose`,C),T(t),t.isVideoTexture&&u.delete(t),t.isHTMLTexture&&d.delete(t)}function w(e){let t=e.target;t.removeEventListener(`dispose`,w),D(t)}function T(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&E(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function E(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function D(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let O=0;function k(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function A(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)V(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)V(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ie(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let j={[z]:e.REPEAT,[B]:e.CLAMP_TO_EDGE,[Te]:e.MIRRORED_REPEAT},ee={[Ee]:e.NEAREST,[et]:e.NEAREST_MIPMAP_NEAREST,[tt]:e.NEAREST_MIPMAP_LINEAR,[nt]:e.LINEAR,[rt]:e.LINEAR_MIPMAP_NEAREST,[it]:e.LINEAR_MIPMAP_LINEAR},M={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function te(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&V(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,j[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,j[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,j[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ee[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ee[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,M[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function N(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,C));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=k(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&E(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function ne(e,t,n){return Math.floor(Math.floor(e/n)/t)}function re(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=ne(n.start,r.width,4),c=ne(t.start,r.width,4);n.start<=i+1&&a===c&&ne(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ie(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=N(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Ei.getPrimaries(Ei.workingColorSpace),r=o.colorSpace===``?null:Ei.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=g(o.image,!1,i.maxTextureSize);t=de(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=b(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);te(c,o);let h,y=o.mipmaps,C=o.isVideoTexture!==!0,w=f.__version===void 0||l===!0,T=u.dataReady,E=S(o,t);if(o.isDepthTexture)m=x(o.format===St,o.type),w&&(C?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(y.length>0){C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else C?(w&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&re(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){C&&w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,y[0].width,y[0].height,t.depth);for(let i=0,a=y.length;i<a;i++)if(h=y[i],o.format!==1023){if(r!==null){if(C){if(T){if(o.layerUpdates.size>0){let t=dg(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else C?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{C&&w&&n.texStorage2D(e.TEXTURE_2D,E,m,y[0].width,y[0].height);for(let t=0,i=y.length;t<i;t++)h=y[t],o.format===1023?C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):C?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(C){if(w&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=dg(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)C?(w&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(w){if(C)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(y.length>0){if(C&&w){let t=fe(y[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=y.length;t<i;t++)h=y[t],C?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(C){if(w){let r=fe(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);_(o)&&v(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ae(t,o,s){if(o.image.length!==6)return;let c=N(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Ei.getPrimaries(Ei.workingColorSpace),r=o.colorSpace===``?null:Ei.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=g(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=de(o,m[e]);let h=m[0],y=a.convert(o.format,o.colorSpace),x=a.convert(o.type),C=b(o.internalFormat,y,x,o.normalized,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=S(o,h),O;if(te(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,h.width,h.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,y,x,i.data):y===null?V(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,y,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=fe(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,y,x,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,y,x,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,y,x,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,y,x,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,y,x,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,y,x,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,y,x,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,y,x,i.image[t])}}}_(o)&&v(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function P(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=b(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ue(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,le(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function oe(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=x(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ue(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,le(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,le(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=b(o.internalFormat,c,l,o.normalized,o.colorSpace);ue(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,le(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,le(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function F(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,l.__webglTexture&&i.depthTexture.image.width===i.width&&i.depthTexture.image.height===i.height||(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,C)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),te(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else A(i.depthTexture,0);let u=l.__webglTexture,d=le(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ue(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ue(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function I(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)F(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?F(i.__webglFramebuffer[0],t,0):F(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),oe(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),oe(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}let se=[],ce=[];function le(e){return Math.min(i.maxSamples,e.samples)}function ue(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function de(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Ei.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&V(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):H(`WebGLTextures: Unsupported texture color space:`,n)),t}function fe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=O;return e>=i.maxTextures&&V(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),O+=1,e},this.resetTextureUnits=function(){O=0},this.getTextureUnits=function(){return O},this.setTextureUnits=function(e){O=e},this.setTexture2D=A,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ie(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ie(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&P(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&I(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,w);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&ue(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=b(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=le(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),oe(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),te(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)P(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else P(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);_(i)&&v(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),te(c,a),P(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),_(a)&&v(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),te(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)P(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else P(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);_(i)&&v(r),n.unbindTexture()}t.depthBuffer&&I(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(_(a)){let t=y(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),v(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ue(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(se.length=0,ce.length=0,se.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(se.push(l),ce.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,ce)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,se))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=I,this.setupFrameBufferTexture=P,this.useMultisampledRTT=ue,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function c2(e,t){return{convert:function(n,r=``){let i,a=Ei.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var l2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,u2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,d2=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new nd(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new rm({vertexShader:l2,fragmentShader:u2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new lu(new yp(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},f2=class extends ui{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new d2,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new U,C=null,w=null,T=new xh;T.viewport=new ua;let E=new xh;E.viewport=new ua;let D=[T,E],O=new tg,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new yo,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new yo,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new yo,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,P.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&V(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?St:xt,a=_.stencil?ht:ut);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new fa(d.textureWidth,d.textureHeight,{format:bt,type:at,depthTexture:new ed(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new fa(f.framebufferWidth,f.framebufferHeight,{format:bt,type:at,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),P.setContext(r),P.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}let te=new W,N=new W;function ne(e,t,n){te.setFromMatrixPosition(t.matrixWorld),N.setFromMatrixPosition(n.matrixWorld);let r=te.distanceTo(N),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function re(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;re(O,i);for(let e=0;e<a.length;e++)re(a[e],i);a.length===2?ne(O,T,E):O.projectionMatrix.copy(T.projectionMatrix),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),ie(e,O,i)};function ie(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=pi*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ae=null,P=new pg;P.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new xh,o.layers.enable(n),o.viewport=new ua,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new nd,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ae&&ae(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ae=e},this.dispose=function(){}}},p2=new ha,m2=new G;m2.set(-1,0,0,0,1,0,0,0,1);function h2(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(p2.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(m2),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,Ep(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function g2(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(t){let n=l();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function l(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return H(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function u(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)d(t[n],e,n,a);else d(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function d(t,n,r,i){if(p(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i);f(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else f(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function f(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function p(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=h(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?V(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):V(`WebGLRenderer: Unsupported uniform value type.`,e),t}function g(t){let n=t.target;n.removeEventListener(`dispose`,g);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let l=t.render.frame;a[e.id]!==l&&(u(e),a[e.id]=l)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var _2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),v2=null;function y2(){return v2===null&&(v2=new fu(_2,16,16,Tt,ft),v2.name=`DFG_LUT`,v2.minFilter=nt,v2.magFilter=nt,v2.wrapS=B,v2.wrapT=B,v2.generateMipmaps=!1,v2.needsUpdate=!0),v2}var b2=class{constructor(e={}){let{canvas:t=ri(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=at}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([en,Et,wt]),g=new Set([at,ut,ct,ht,pt,mt]),_=new Uint32Array(4),v=new Int32Array(4),y=new W,b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=yr;let j=0,ee=0,M=null,te=-1,N=null,ne=new ua,re=new ua,ie=null,ae=new K(0),P=0,oe=t.width,F=t.height,I=1,se=null,ce=null,le=new ua(0,0,oe,F),ue=new ua(0,0,oe,F),de=!1,fe=new gu,pe=!1,me=!1,he=new ha,ge=new W,_e=new ua,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ye=!1;function be(){return M===null?I:1}let L=n;function xe(e,n){return t.getContext(e,n)}let Se,Ce,R,we,z,B,Te,Ee,et,tt,nt,rt,ot,st,lt,dt,gt,_t,vt,yt,bt,xt,St;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,tn,!1),t.addEventListener(`webglcontextrestored`,nn,!1),t.addEventListener(`webglcontextcreationerror`,rn,!1),L===null){let t=`webgl2`;if((L=xe(t,e))===null)throw xe(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Ct()}catch(e){throw t.removeEventListener(`webglcontextlost`,tn,!1),t.removeEventListener(`webglcontextrestored`,nn,!1),t.removeEventListener(`webglcontextcreationerror`,rn,!1),H(`WebGLRenderer: `+e.message),e}function Ct(){Se=new b_(L),Se.init(),bt=new c2(L,Se),Ce=new Sg(L,Se,e,bt),R=new o2(L,Se),Ce.reversedDepthBuffer&&d&&R.buffers.depth.setReversed(!0),O=L.createFramebuffer(),k=L.createFramebuffer(),A=L.createFramebuffer(),we=new C_(L),z=new py,B=new s2(L,Se,R,z,Ce,bt,we),Te=new y_(T),Ee=new mg(L),xt=new bg(L,Ee),et=new x_(L,Ee,we,xt),tt=new T_(L,et,Ee,xt,we),_t=new w_(L,Ce,B),lt=new Cg(z),nt=new fy(T,Te,Se,Ce,xt,lt),rt=new h2(T,z),ot=new _y,st=new wy(Se),gt=new yg(T,Te,R,tt,p,s),dt=new a2(T,tt,Ce),St=new g2(L,we,Ce,R),vt=new xg(L,Se,we),yt=new S_(L,Se,we),we.programs=nt.programs,T.capabilities=Ce,T.extensions=Se,T.properties=z,T.renderLists=ot,T.shadowMap=dt,T.state=R,T.info=we}m!==1009&&(w=new e1(m,t.width,t.height,o,r,i));let Tt=new f2(T,L);this.xr=Tt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=Se.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Se.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return I},this.setPixelRatio=function(e){e!==void 0&&(I=e,this.setSize(oe,F,!1))},this.getSize=function(e){return e.set(oe,F)},this.setSize=function(e,n,r=!0){Tt.isPresenting?V(`WebGLRenderer: Can't change size while VR device is presenting.`):(oe=e,F=n,t.width=Math.floor(e*I),t.height=Math.floor(n*I),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(oe*I,F*I).floor()},this.setDrawingBufferSize=function(e,n,r){oe=e,F=n,I=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)H(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){V(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ne)},this.getViewport=function(e){return e.copy(le)},this.setViewport=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),R.viewport(ne.copy(le).multiplyScalar(I).round())},this.getScissor=function(e){return e.copy(ue)},this.setScissor=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),R.scissor(re.copy(ue).multiplyScalar(I).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(e){R.setScissorTest(de=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){ce=e},this.getClearColor=function(e){return e.copy(gt.getClearColor())},this.setClearColor=function(){gt.setClearColor(...arguments)},this.getClearAlpha=function(){return gt.getClearAlpha()},this.setClearAlpha=function(){gt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=gt.getClearColor(),r=gt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,L.clearBufferuiv(L.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,L.clearBufferiv(L.COLOR,0,v))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,tn,!1),t.removeEventListener(`webglcontextrestored`,nn,!1),t.removeEventListener(`webglcontextcreationerror`,rn,!1),gt.dispose(),ot.dispose(),st.dispose(),z.dispose(),Te.dispose(),tt.dispose(),xt.dispose(),St.dispose(),nt.dispose(),Tt.dispose(),Tt.removeEventListener(`sessionstart`,cn),Tt.removeEventListener(`sessionend`,ln),un.stop()};function tn(e){e.preventDefault(),ai(`WebGLRenderer: Context Lost.`),E=!0}function nn(){ai(`WebGLRenderer: Context Restored.`),E=!1;let e=we.autoReset,t=dt.enabled,n=dt.autoUpdate,r=dt.needsUpdate,i=dt.type;Ct(),we.autoReset=e,dt.enabled=t,dt.autoUpdate=n,dt.needsUpdate=r,dt.type=i}function rn(e){H(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function an(e){let t=e.target;t.removeEventListener(`dispose`,an),function(e){(function(e){let t=z.get(e).programs;t!==void 0&&(t.forEach(function(e){nt.releaseProgram(e)}),e.isShaderMaterial&&nt.releaseShaderCache(e))})(e),z.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ve);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=bn(e,t,n,r,i);R.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=et.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;xt.setup(i,r,s,n,c);let h,g=vt;if(c!==null&&(h=Ee.get(c),(g=yt).setIndex(h)),i.isMesh)r.wireframe===!0?(R.setLineWidth(r.wireframeLinewidth*be()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),R.setLineWidth(e*be()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh){if(Se.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ee.get(c).bytesPerElement:1,o=z.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(L,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function on(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),pe===!0&&lt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,gn(e,t,r),e.side=0,e.needsUpdate=!0,gn(e,t,r),e.side=2):gn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=st.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),me=this.localClippingEnabled,(pe=lt.init(this.clippingPlanes,me))===!0&&lt.setGlobalState(this.clippingPlanes,t),D!==null&&dt.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];on(o,n,t,e),r.add(o)}else on(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=z.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Se.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let sn=null;function cn(){un.stop()}function ln(){un.start()}let un=new pg;un.setAnimationLoop(function(e){sn&&sn(e)}),typeof self<`u`&&un.setContext(self),this.setAnimationLoop=function(e){sn=e,Tt.setAnimationLoop(e),e===null?un.stop():un.start()},Tt.addEventListener(`sessionstart`,cn),Tt.addEventListener(`sessionend`,ln),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){H(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Tt.enabled===!0&&Tt.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Tt.enabled===!0&&Tt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Tt.cameraAutoUpdate===!0&&Tt.updateCamera(t),t=Tt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=st.get(e,C.length),x.init(t),x.state.textureUnits=B.getTextureUnits(),C.push(x),he.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),fe.setFromProjectionMatrix(he,Er,t.reversedDepth),me=this.localClippingEnabled,pe=lt.init(this.clippingPlanes,me),b=ot.get(e,S.length),b.init(),S.push(b),Tt.enabled===!0&&Tt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&dn(e,t,-1/0,T.sortObjects)}dn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(se,ce),(ye=Tt.enabled===!1||Tt.isPresenting===!1||Tt.hasDepthSensing()===!1)&&gt.addToRenderList(b,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),pe===!0&&lt.beginShadows();let i=x.state.shadowsArray;if(dt.render(i,e,t),pe===!0&&lt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)pn(n,r,e,i[t]);ye&&gt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];fn(b,e,n,n.viewport)}}else r.length>0&&pn(n,r,e,t),ye&&gt.render(e),fn(b,e,t)}M!==null&&ee===0&&(B.updateMultisampleRenderTarget(M),B.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),xt.resetDefaultState(),te=-1,N=null,C.pop(),C.length>0?(x=C[C.length-1],B.setTextureUnits(x.state.textureUnits),pe===!0&&lt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function dn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)x.pushLightProbeGrid(e);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(fe)){r&&_e.setFromMatrixPosition(e.matrixWorld).applyMatrix4(he);let i=tt.update(e),a=e.material;a.visible&&b.push(e,i,a,n,_e.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(fe))){let i=tt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),_e.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),_e.copy(e.boundingSphere.center)),_e.applyMatrix4(e.matrixWorld).applyMatrix4(he)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,_e.z,s,t)}}else a.visible&&b.push(e,i,a,n,_e.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)dn(i[e],t,n,r)}function fn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),pe===!0&&lt.setGlobalState(T.clippingPlanes,n),r&&R.viewport(ne.copy(r)),i.length>0&&mn(i,t,n),a.length>0&&mn(a,t,n),o.length>0&&mn(o,t,n),R.buffers.depth.setTest(!0),R.buffers.depth.setMask(!0),R.buffers.color.setMask(!0),R.setPolygonOffset(!1)}function pn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Se.has(`EXT_color_buffer_half_float`)||Se.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new fa(1,1,{generateMipmaps:!0,type:e?ft:at,minFilter:it,samples:Math.max(4,Ce.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Ei.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ne;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ae),(P=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),ye&&gt.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),pe===!0&&lt.setGlobalState(T.clippingPlanes,r),mn(e,n,r),B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a),Se.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,hn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ae,P),d!==void 0&&(r.viewport=d),T.toneMapping=u}function mn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&hn(o,t,n,s,l,c)}}function hn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function gn(e,t,n){t.isScene!==!0&&(t=ve);let r=z.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=nt.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=nt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Te.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,an),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return vn(e,s),d}else s.uniforms=nt.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=nt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=lt.uniform),vn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=x.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function _n(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=sv.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function vn(e,t){let n=z.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function yn(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];y.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(y))return n}return null}function bn(e,t,n,r,i){t.isScene!==!0&&(t=ve),B.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:Ei.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Te.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=z.get(r),y=x.state.lights;if(pe===!0&&(me===!0||e!==N)){let t=e===N&&r.id===te;lt.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==lt.numPlanes||v.numIntersection!==lt.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=x.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;b===!0&&(S=gn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,S,v));let C=!1,w=!1,E=!1,O=S.getUniforms(),k=v.uniforms;if(R.useProgram(S.program)&&(E=w=C=!0),r.id!==te&&(te=r.id,w=!0),v.needsLights){let e=yn(x.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,w=!0)}if(C||N!==e){R.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(L,`projectionMatrix`,e.projectionMatrix),O.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(L,ge.setFromMatrixPosition(e.matrixWorld)),Ce.logarithmicDepthBuffer&&O.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),N!==e&&(N=e,E=w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&O.setValue(L,`sunShadowMap`,y.state.sunShadowMap,B),y.state.directionalShadowMap.length>0&&O.setValue(L,`directionalShadowMap`,y.state.directionalShadowMap,B),y.state.spotShadowMap.length>0&&O.setValue(L,`spotShadowMap`,y.state.spotShadowMap,B),y.state.pointShadowMap.length>0&&O.setValue(L,`pointShadowMap`,y.state.pointShadowMap,B)),i.isSkinnedMesh){O.setOptional(L,i,`bindMatrix`),O.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(L,`boneTexture`,e.boneTexture,B))}i.isBatchedMesh&&(O.setOptional(L,i,`batchingTexture`),O.setValue(L,`batchingTexture`,i._matricesTexture,B),O.setOptional(L,i,`batchingIdTexture`),O.setValue(L,`batchingIdTexture`,i._indirectTexture,B),O.setOptional(L,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(L,`batchingColorTexture`,i._colorsTexture,B));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&_t.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,O.setValue(L,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(k.envMapIntensity.value=t.environmentIntensity),k.dfgLUT!==void 0&&(k.dfgLUT.value=y2()),w){if(O.setValue(L,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&xn(k,E),a&&r.fog===!0&&rt.refreshFogUniforms(k,a),rt.refreshMaterialUniforms(k,r,I,F,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;k.probesSH.value=e.texture,k.probesMin.value.copy(e.boundingBox.min),k.probesMax.value.copy(e.boundingBox.max),k.probesResolution.value.copy(e.resolution)}sv.upload(L,_n(v),k,B)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(sv.upload(L,_n(v),k,B),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(L,`center`,i.center),O.setValue(L,`modelViewMatrix`,i.modelViewMatrix),O.setValue(L,`normalMatrix`,i.normalMatrix),O.setValue(L,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];St.update(n,S),St.bind(n,S)}}return S}function xn(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=z.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),z.get(e.texture).__webglTexture=t,z.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=z.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=z.get(e);if(o.__useDefaultFramebuffer!==void 0){R.bindFramebuffer(L.FRAMEBUFFER,o.__webglFramebuffer),ne.copy(e.viewport),re.copy(e.scissor),ie=e.scissorTest,R.viewport(ne),R.scissor(re),R.setScissorTest(ie),te=-1;return}if(o.__webglFramebuffer===void 0)B.setupRenderTarget(e);else if(o.__hasExternalTextures)B.rebindTextures(e,z.get(e.texture).__webglTexture,z.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&z.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);B.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=z.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&B.useMultisampledRTT(e)===!1?z.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ne.copy(e.viewport),re.copy(e.scissor),ie=e.scissorTest}else ne.copy(le).multiplyScalar(I).floor(),re.copy(ue).multiplyScalar(I).floor(),ie=de;if(n!==0&&(r=O),R.bindFramebuffer(L.FRAMEBUFFER,r)&&R.drawBuffers(e,r),R.viewport(ne),R.scissor(re),R.setScissorTest(ie),i){let r=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=z.get(e.textures[t]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=z.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,t.__webglTexture,n)}te=-1};function Sn(e){let t=z.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ce.textureFormatReadable(e.format),t.__typeReadable=Ce.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){R.bindFramebuffer(L.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let u=Sn(o);if(u.__formatReadable===!1){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){H(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,bt.convert(c),bt.convert(l),a)}finally{let e=M===null?null:z.get(M).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=z.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){R.bindFramebuffer(L.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+s);let d=Sn(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.bufferData(L.PIXEL_PACK_BUFFER,a.byteLength,L.STREAM_READ),L.readPixels(t,n,r,i,bt.convert(l),bt.convert(u),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let p=M===null?null:z.get(M).__webglFramebuffer;R.bindFramebuffer(L.FRAMEBUFFER,p);let m=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await ci(L,m,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,f),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,a),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(f),L.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;B.setTexture2D(e,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,o,s,i,a),R.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=bt.convert(t.format),_=bt.convert(t.type),v;t.isData3DTexture?(B.setTexture3D(t,0),v=L.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(B.setTexture2DArray(t,0),v=L.TEXTURE_2D_ARRAY):(B.setTexture2D(t,0),v=L.TEXTURE_2D),R.activeTexture(L.TEXTURE0),R.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,t.flipY),R.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),R.pixelStorei(L.UNPACK_ALIGNMENT,t.unpackAlignment);let y=R.getParameter(L.UNPACK_ROW_LENGTH),b=R.getParameter(L.UNPACK_IMAGE_HEIGHT),x=R.getParameter(L.UNPACK_SKIP_PIXELS),S=R.getParameter(L.UNPACK_SKIP_ROWS),C=R.getParameter(L.UNPACK_SKIP_IMAGES);R.pixelStorei(L.UNPACK_ROW_LENGTH,h.width),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,h.height),R.pixelStorei(L.UNPACK_SKIP_PIXELS,l),R.pixelStorei(L.UNPACK_SKIP_ROWS,u),R.pixelStorei(L.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=z.get(e),r=z.get(t),h=z.get(n.__renderTarget),g=z.get(r.__renderTarget);R.bindFramebuffer(L.READ_FRAMEBUFFER,h.__webglFramebuffer),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(e).__webglTexture,i,d+n),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,z.get(t).__webglTexture,a,m+n)),L.blitFramebuffer(l,u,o,s,f,p,o,s,L.DEPTH_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||z.has(e)){let n=z.get(e),r=z.get(t);R.bindFramebuffer(L.READ_FRAMEBUFFER,k),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,n.__webglTexture,i),T?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,r.__webglTexture,a),i===0?T?L.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):L.copyTexSubImage2D(v,a,f,p,l,u,o,s):L.blitFramebuffer(l,u,o,s,f,p,o,s,L.COLOR_BUFFER_BIT,L.NEAREST);R.bindFramebuffer(L.READ_FRAMEBUFFER,null),R.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?L.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):L.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):L.texSubImage2D(L.TEXTURE_2D,a,f,p,o,s,g,_,h);R.pixelStorei(L.UNPACK_ROW_LENGTH,y),R.pixelStorei(L.UNPACK_IMAGE_HEIGHT,b),R.pixelStorei(L.UNPACK_SKIP_PIXELS,x),R.pixelStorei(L.UNPACK_SKIP_ROWS,S),R.pixelStorei(L.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&L.generateMipmap(v),R.unbindTexture()},this.initRenderTarget=function(e){z.get(e).__webglFramebuffer===void 0&&B.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?B.setTextureCube(e,0):e.isData3DTexture?B.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?B.setTexture2DArray(e,0):B.setTexture2D(e,0),R.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,R.reset(),xt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Er}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Ei._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ei._getUnpackColorSpace()}},x2=[{name:`Первый лёд`,grade:`Лёгкая`,width:23,goals:[1100,2700,4600],theme:0,tip:`Широкие дуги для первого заноса. Отпусти газ перед долгим правым поворотом.`,points:[[0,0],[0,-35],[14,-74],[48,-96],[93,-97],[138,-82],[165,-50],[168,-10],[152,30],[126,73],[87,98],[42,92],[12,68],[1,37]]},{name:`Змейка`,grade:`Средняя`,width:21,goals:[1800,4100,6700],theme:1,tip:`Чередуй стороны плавно. Входи в следующий поворот до того, как кузов выпрямится.`,points:[[0,0],[0,-48],[21,-92],[62,-103],[94,-82],[105,-38],[131,-12],[164,-24],[181,-64],[217,-82],[253,-69],[270,-31],[260,16],[213,58],[172,95],[125,96],[87,66],[52,75],[15,63],[0,33]]},{name:`Северная петля`,grade:`Быстрая`,width:22,goals:[2100,4900,8100],theme:2,tip:`Разгон вдоль берега и затяжные виражи. Тормози до входа в шпильку.`,points:[[0,0],[0,-76],[21,-133],[78,-163],[145,-147],[214,-109],[263,-56],[258,-2],[225,24],[176,5],[142,-44],[96,-51],[70,-15],[92,30],[161,61],[199,106],[183,159],[128,174],[86,147],[52,102],[10,70],[0,38]]},{name:`Чёрный мыс`,grade:`Сложная`,width:18,goals:[2600,5400,9e3],theme:3,tip:`Серия тесных шпилек. Используй короткий рывок ручника и дозируй газ.`,points:[[0,0],[0,-43],[-10,-85],[7,-118],[49,-115],[68,-76],[52,-26],[65,5],[94,2],[119,-46],[124,-119],[150,-153],[197,-150],[220,-119],[205,-73],[170,-26],[169,8],[197,37],[199,77],[167,97],[129,75],[99,65],[61,95],[20,92],[-6,62],[0,32]]}],S2=class{constructor(e=0){Object.assign(this,x2[e]),this.id=e,this.half=this.width/2;let t=new gd(this.points.map(([e,t])=>new W(e,0,t)),!0,`centripetal`);t.arcLengthDivisions=2048,this.length=t.getLength(),this.n=Math.ceil(this.length/1.6),this.ds=this.length/this.n,this.path=t.getSpacedPoints(this.n).slice(0,-1).map(e=>({x:e.x,z:e.z})),this.bounds={minX:1/0,minZ:1/0,maxX:-1/0,maxZ:-1/0};let n=this.bounds;for(let e=0;e<this.n;e++){let t=this.path[e],r=this.path[o(e-1,this.n)],i=this.path[(e+1)%this.n];t.yaw=Math.atan2(i.x-r.x,r.z-i.z),t.dx=i.x-t.x,t.dz=i.z-t.z,t.d2=t.dx**2+t.dz**2,n.minX=Math.min(t.x,n.minX),n.minZ=Math.min(t.z,n.minZ),n.maxX=Math.max(t.x,n.maxX),n.maxZ=Math.max(t.z,n.maxZ)}this.cx=(n.maxX+n.minX)/2,this.cz=(n.maxZ+n.minZ)/2,this.gates=Math.round(this.length/75),this.spacing=this.length/this.gates,this.clips=[];for(let e=0;e<this.n;e++){let t=s(this.path[(e+5)%this.n].yaw-this.path[o(e-5,this.n)].yaw)/(10*this.ds);this.path[e].curv=t}let r=this.path.map((e,t)=>({s:t*this.ds,k:e.curv})).sort((e,t)=>Math.abs(t.k)-Math.abs(e.k));for(let e of r)Math.abs(e.k)<.014||e.s<44||e.s>this.length-36||this.clips.every(t=>Math.abs(t.s-e.s)>89)&&this.clips.push({...e,side:-Math.sign(e.k)});this.clips.sort((e,t)=>e.s-t.s)}at(e,t=0){let n=o(e/this.ds,this.n),i=Math.floor(n),a=this.path[i],c=this.path[(i+1)%this.n],l=a.yaw+s(c.yaw-a.yaw)*(n-i);return{x:a.x+a.dx*(n-i)+Math.cos(l)*t,z:a.z+a.dz*(n-i)+Math.sin(l)*t,yaw:l,k:r(a.curv,c.curv,n-i)}}nearest(e,t,r=-1){let i=1/0,a=0,o=0,s=(r,s)=>{for(let c=0;c<s;c++){let s=(r+c)%this.n,l=this.path[s],u=e-l.x,d=t-l.z,f=n((u*l.dx+d*l.dz)/l.d2),p=(u-l.dx*f)**2+(d-l.dz*f)**2;p<i&&(i=p,a=s,o=f)}};r>=0&&s(r-12+this.n,25),i>(this.half+6)**2&&s(0,this.n);let c=(a+o)*this.ds,l=this.at(c),u=Math.cos(l.yaw),d=Math.sin(l.yaw);return{s:c,index:a,rx:u,rz:d,offset:(e-l.x)*u+(t-l.z)*d,...l}}delta(e,t){return o(e-t+this.length/2,this.length)-this.length/2}},C2=x2.map((e,t)=>new S2(t)),w2={wiper:`<path d="M1.5 6.5Q12-.7 22.5 6.5L18 16Q12 12.4 6 16Z"/><path d="M12 21 5.8 9m6.2 12 5.4-12"/><circle cx="12" cy="20.5" r="1" fill="currentColor"/>`,gamepad:`<path d="M7 5h10c3 0 4 5 5 11 1 4-2 5-4 3l-3-3H9l-3 3c-2 2-5 1-4-3C3 10 4 5 7 5Z"/><path d="M6 10.5h4M8 8.5v4M15 11.5h.3m2.2-2H18"/>`,record:`<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="4.9" fill="currentColor" stroke="none"/>`,stop:`<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none"/>`,music:`<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.6"/><ellipse cx="18" cy="15.5" rx="3" ry="2.6"/>`,mic:`<rect x="9" y="2.3" width="6" height="12" rx="3"/><path d="M5.5 10v1a6.5 6.5 0 0 0 13 0v-1M12 18v3.5M9 21.5h6"/>`,micOff:`<path d="M9 5a3 3 0 0 1 6 0v6M9 9v2a3 3 0 0 0 4.7 2.5M5.5 10v1a6.5 6.5 0 0 0 10.4 5.2M18 13.4c.4-.8.5-1.3.5-3.4M12 18v3.5M9 21.5h6M3 3l18 18"/>`,film:`<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 3v18M17 3v18M3 8h4M3 15h4M17 8h4M17 15h4M7 12h10"/>`,download:`<path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/>`,share:`<path d="M12 16V2m-5 5 5-5 5 5M4 10v11h16V10"/>`,sound:`<path d="M3 9h4l5-4v14l-5-4H3zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/>`,mute:`<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>`,fullscreen:`<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M3 15v6h6"/>`,shrink:`<path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/>`,settings:`<path d="m10 2-.8 2.7-2.1 1.1-2.7-.6-2.2 3.5 1.9 2.2v2.2l-1.9 2.2 2.2 3.5 2.7-.6 2.1 1.1L10 22h4l.8-2.7 2.1-1.1 2.7.6 2.2-3.5-1.9-2.2v-2.2l1.9-2.2-2.2-3.5-2.7.6-2.1-1.1L14 2z"/><circle cx="12" cy="12" r="3.4"/>`,player:`<path d="M2.5 13C2.5 6.2 6.8 3 12 3s9.5 4.1 9.5 10v5c0 2-1 2.5-3.5 2.5H7L3 17zM3 11.5l10 1.2.8 2.4L3 16M18 12v1"/>`,close:`<path d="M5 5l14 14M19 5 5 19"/>`,help:`<circle cx="12" cy="12" r="9"/><path d="M9 9c0-3.7 6-4.2 6 0 0 2.3-3 2.2-3 4.6M12 17h.01"/>`,back:`<path d="M21 12H3m8-8-8 8 8 8"/>`,next:`<path d="m9 5 7 7-7 7"/>`,prev:`<path d="m15 5-7 7 7 7"/>`,go:`<path stroke="none" fill="currentColor" d="M0 3h6l7 9-7 9H0l7-9zM10 3h6l7 9-7 9h-6l7-9z"/>`,dawn:`<path d="M2 17h20M4 21h16M6 17a6 6 0 0 1 12 0M12 2v6m-3-3 3-3 3 3M3 9l2 2m16-2-2 2"/>`,sun:`<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>`,dusk:`<path d="M2 17h20M4 21h16M6 17a6 6 0 0 1 12 0M12 2v6M9 5l3 3 3-3M3 9l2 2m16-2-2 2"/>`,moon:`<path d="M21.5 14A9.8 9.8 0 0 1 10 2.5 9.7 9.7 0 1 0 21.5 14ZM18 3v6m-3-3h6"/>`,snow:`<path d="M12 1v22m-3-20 3 3 3-3m-6 18 3-3 3 3M2.5 6.5l19 11M2.5 17.5l19-11M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1"/>`,location:`<path d="M19.5 9c0 5.7-7.5 13-7.5 13S4.5 14.7 4.5 9a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="9" r="2.6"/>`,wallet:`<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="M15 8H9l-1 8h7M9 12h5"/>`,coin:`<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 0 22.4 6v12L12 24 1.6 18V6zM7 6.4h7.2c4.4 0 4.1 4.2 1.6 5.3 2.6 1.2 1.2 5.9-2.9 5.9H5.1zm2.4 2.4-.35 2h4.3c1 0 1.5-2 .3-2zM8.7 13l-.4 2.2h4.5c1.3 0 1.6-2.2.4-2.2z"/>`,garage:`<path d="M2 20V7l10-5 10 5v13M6 18l1.6-5h8.8L18 18v3m-12 0v-3l1-1h10l1 1M6 9h12M6 20h12"/>`,users:`<circle cx="9" cy="7.5" r="3.6"/><path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m-.6-16a3.5 3.5 0 0 1 0 7M18 13a5 5 0 0 1 4 5v2"/>`,route:`<path d="M4 14 9 4c1-2 4-2 5 0l6 11c2.8 5-2.4 8-5.8 4.7l-3.7-3.6c-1.4-1.4-3.1 0-4.9 2.1C3.6 20.5.8 18 4 14Z"/>`,race:`<path d="M4 22V3m0 1c6-6 10 5 17-1v12c-7 6-11-5-17 1"/><path fill="currentColor" stroke="none" d="M5 4h5v4H5zm5 4 6 2v5l-6-3zm6-3h5v5h-5z"/>`,camera:`<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>`,reset:`<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>`,pause:`<path d="M7.7 5v14m8.6-14v14" stroke-width="4" stroke-linecap="square"/>`,play:`<path d="M6 3 21 12 6 21Z" fill="currentColor"/>`,hand:`<path d="M4 5a11 11 0 0 0 0 14M20 5a11 11 0 0 1 0 14M10 16V8h3a2.4 2.4 0 1 1 0 4.8h-3"/><circle cx="12" cy="12" r="7"/>`,steer:`<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2"/><path d="M3 10q9-3 18 0M3 12q7 0 8 9m2 0q1-9 8-9"/>`,tire:`<ellipse cx="15" cy="12" rx="6" ry="10"/><ellipse cx="15" cy="12" rx="2.5" ry="5"/><path d="M15 2H9a6 10 0 0 0 0 20h6M5 6l3 1m-5 4 4 1m-3 4 4 2"/>`,spring:`<path d="M12 2v3m0 14v3M5 5h14M5 19h14M6 9l12-2M6 13l12-2M6 17l12-2"/>`,engine:`<path d="M1 10v7m0-4h4m4-9h6m-3 0v3M5 8h10l3 3h2V9h3v9h-3v-2h-2v3H9l-4-4z"/>`,trophy:`<path d="M6 3h12v5c0 10-12 10-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10"/>`,star:`<path d="m12 2 3.1 6.5 7.1 1-5.2 5 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5.2-5 7.1-1Z" fill="currentColor" stroke="none"/>`,flag:`<path d="M4 21V3m0 1c7-5 11 5 17 0v11c-7 5-11-5-17 0"/>`,copy:`<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>`,tick:`<path d="m4 12 5 5L20 6"/>`,tune:`<path d="M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>`,home:`<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z"/>`,timer:`<circle cx="12" cy="14" r="8"/><path d="M9 2h6m-3 4V2m6 6 2-2M12 14l3-4"/>`,edit:`<path d="M16 4l4 4M4 16 18 2l4 4L8 20l-6 2z"/>`,orbit:`<path d="M2 11c0-5 20-5 20 0s-20 5-20 0m3-4-3 4 4 2M18 17l4-5-3-2"/>`},Y=(e,t=``)=>`<svg class="icon `+t+`" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`+(w2[e]||``)+`</svg>`,T2=e=>`<span class="money">`+Y(`coin`)+Math.floor(e).toLocaleString(`ru-RU`)+`</span>`,E2=e=>`<span class="stars">`+[0,1,2].map(t=>Y(`star`,t<e?`earned`:``)).join(``)+`</span>`;function e4(e,t,n){return`<button type="button" class="iconBtn" title="`+n+`" aria-label="`+n+`" data-action="`+t+`">`+Y(e)+`</button>`}function t4(e,t=150,n=100,r=10){let i=e.bounds,a=Math.min((t-2*r)/(i.maxX-i.minX),(n-2*r)/(i.maxZ-i.minZ));return r=>[(r.x-e.cx)*a+t/2,(r.z-e.cz)*a+n/2]}function n4(e,t=144,n=106){let r=t4(e,t,n,9),i=e.path.filter((e,t)=>t%3==0).map(e=>r(e).map(e=>+e.toFixed(1)).join(`,`)).join(` `),[a,o]=r(e.path[0]);return`<svg class="map" viewBox="0 0 `+t+` `+n+`" aria-hidden="true"><polygon points="`+i+`" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="6" stroke-linejoin="round"/><circle cx="`+a+`" cy="`+o+`" r="8" fill="#ff541f" stroke="#fff" stroke-width="3"/></svg>`}var r4=class{constructor(e,t){this.track=t,this.pos=t4(t,240,194,18),this.g=e.getContext(`2d`),this.path=new Path2D,this.points=t.path.map(e=>this.pos(e));for(let e of this.points)this.path.lineTo(...e);this.path.closePath()}draw(e,t){let n=this.g;n.clearRect(0,0,240,194),n.lineCap=`round`,n.lineJoin=`round`,n.strokeStyle=`#0a1222aa`,n.lineWidth=13,n.stroke(this.path),n.lineWidth=6,n.strokeStyle=`#f6fcffcf`,n.stroke(this.path),n.beginPath();let r=Math.round(e.fraction*this.points.length);for(let e=0;e<r;e++)n.lineTo(...this.points[e]);n.lineWidth=6,n.strokeStyle=`#ff5424`,n.stroke();let i=(e,t,r)=>{n.fillStyle=t,n.beginPath(),n.arc(...e,r,0,Math.PI*2),n.fill(),n.lineWidth=2,n.strokeStyle=`#182234`,n.stroke()};i(this.points[0],`#fff`,6);for(let e of t)i(this.pos(e),`#5afff3`,8);let a=e.car;n.save(),n.translate(...this.pos(a)),n.rotate(a.yaw),n.fillStyle=`#ff501a`,n.strokeStyle=`white`,n.lineWidth=3,n.beginPath(),n.moveTo(0,-14),n.lineTo(9.5,9),n.lineTo(0,6),n.lineTo(-9.5,9),n.closePath(),n.fill(),n.stroke(),n.restore()}},i4=(e,t,n=`go`,r=`primary`)=>`<button class="${r} skew" data-action="${e}"><span>${t}</span>${n?Y(n):``}</button>`,a4=e=>e4(e.settings.sound?`sound`:`mute`,`audio`,e.settings.sound?`Выключить звук`:`Включить звук`),o4=()=>e4(document.fullscreenElement?`shrink`:`fullscreen`,`fullscreen`,`На весь экран`),s4=e=>{let t=v(P(e));return`<div class="modelPicker">${e4(`prev`,`prev-car`,`Предыдущая машина`)}
    <button class="modelName" data-action="garage" aria-label="Открыть гараж">
      <strong>ВАЗ-${t.id}</strong><span>${t.motor} л <i></i> ${t.hp} л.с. <i></i> RWD</span>
    </button>${e4(`next`,`next-car`,`Следующая машина`)}
  </div>`};function c4(e){let t=C2[e.track];return`<section class="home safe">
    <header class="mainTop">
      <button class="profile" data-action="profile">${Y(`player`)}<span>${e.name}</span>${Y(`edit`)}</button>
      <div class="tools">${T2(e.credits)}${e4(`trophy`,`stats`,`Статистика`)}${e4(`music`,`music`,`Яндекс Музыка`)}${a4(e)}${e4(`settings`,`settings`,`Настройки`)}${o4()}</div>
    </header>
    <div class="menuLeft">
      <div class="brand">
        <div class="eyebrow">${Y(`snow`)}<b>ЗИМНЯЯ СЕРИЯ</b><i></i>УРАЛ</div>
        <h1><span>БАЛТЫМ</span><span>ДРИФТ<em><i></i><i></i><i></i></em></span></h1>
      </div>
      <div class="homeButtons">
        <button class="selectRoute skew" data-action="tracks" aria-label="Выбрать трассу и режим">
          ${n4(t,128,100)}<span><b>${t.name}</b><small>${e.mode===`pair`?e.lead?`Ведущий`:`В паре`:`Соло`} · ${Y(`flag`)}${e.lapLimit||`∞`} · ${k[M(t,e.daylight)]}</small></span>${Y(`next`)}
        </button>
        ${i4(`start`,`На старт`)}
        <div class="actions">
          <button class="secondary skew" data-action="garage">${Y(`garage`)}<span>Гараж</span></button>
          <button class="secondary skew" data-action="online">${Y(`users`)}<span>Онлайн</span></button>
        </div>
      </div>
    </div>
    <div class="homeCar">${s4(e)}</div>
    <div class="how">
      <button data-action="how" aria-label="Как играть">${Y(`help`)}<span>Как играть</span></button>
      <button data-action="clips" aria-label="Записи заездов">${Y(`film`)}<span>Записи</span></button>
    </div>
  </section>`}var l4=(e,t,n=``,r=`close`)=>`
  <div class="shade" data-backdrop="${r}"><section class="window ${n}" role="dialog" aria-label="${e}" aria-modal="true">
    <header><h2>${e}</h2>${r?e4(`close`,r,`Закрыть`):``}</header>${t}
  </section></div>`,u4=(e,t,n)=>`<div class="tabs">${t.map((t,r)=>`<button data-action="${e}" data-value="${r}" class="${r===n?`active`:``}" aria-pressed="${r===n}">${t}</button>`).join(``)}</div>`;function d4(e,t=!1){let n=C2[e.track];return l4(`Трассы`,`
    <div class="modeLine">${t?``:u4(`mode`,[Y(`player`)+` Соло`,Y(`users`)+` В паре`],+(e.mode===`pair`))}
    ${!t&&e.mode===`pair`?`<div class="pairRoles">`+u4(`role`,[`Я догоняю`,`Я веду`],+!!e.lead)+`<span>Рядом до ×8</span></div>`:`<p class="helpText">`+(t?`Выбери трассу для комнаты.`:n.tip)+`</p>`}</div>
    <div class="routeList">${C2.map(t=>{let n=e.records[t.id];return`<button data-action="route" class="routeItem ${e.track===t.id?`chosen`:``}" data-value="${t.id}">${n4(t)}
        <span class="routeInfo"><b>${t.name}</b><small>${function(e){return d(e.length)+` м`}(t)} · ${t.grade}</small></span>
        <span class="best">${E2(n?.stars||0)}<small>${n?d(n.score)+` очк.`:`—`}</small></span>
        ${Y(e.track===t.id?`tick`:`next`)}
      </button>`}).join(``)}</div>
    <div class="raceRules">
      <div class="lapChoice" role="group" aria-label="Круги"><span>Круги</span>${u4(`laps`,A.map(e=>e||`<span aria-label="Без лимита">∞</span>`),A.indexOf(e.lapLimit))}</div>
      <div class="skyChoice" role="group" aria-label="Время суток">${u4(`daylight`,k.map((e,t)=>Y([`dawn`,`sun`,`dusk`,`moon`][t])+e),M(n,e.daylight))}</div>
    </div>
    <div class="goals" aria-label="Цели за круг">${n.goals.map((e,t)=>`<span>`+E2(t+1)+d(e)+`</span>`).join(``)}</div>
    <div class="inlineEnd">
      <span class="routeRecord">${Y(`timer`)} ${e.records[e.track]?u(e.records[e.track].time):`Рекорд —`} </span>
      ${t?i4(`online`,`В комнату`):i4(`start`,`На старт`)}
    </div>
  `,`tracks`)}var f4=e=>`<span class="stage">`+[1,2,3].map(t=>`<i class="`+(e>=t?`full`:``)+`"></i>`).join(``)+`</span>`,p4=(e,t,n)=>e.key===`engine`?f[n.model].hp+e.levels[t]+e.unit:e.levels[t]+(e.unit||``);function m4(e){let t=P(e);return m.map(n=>{let r=t[n.key],i=n.costs[r];return`<div class="part">
      ${Y(n.icon)}
      <div class="desc"><b>${n.title} ${f4(r)}</b>
        <span>${p4(n,r,t)}${r<3?` → `+p4(n,r+1,t):``}</span>
        <small>${n.desc}</small></div>
      <button data-action="upgrade" data-value="${n.key}" class="purchase ${i>e.credits?`need`:``}" ${r===3?`disabled`:``}>
        ${i===void 0?`МАКС.`:T2(i)}
      </button></div>`}).join(``)}function h4(e,t){let n=P(e);return`<div class="paints">
    <div class="paintLabel"><b>Кузов</b><span>${p[n.paint][0]}</span>
      <label>№ <input id="number" type="text" inputmode="numeric" maxlength="2" value="${n.number}" aria-label="Номер машины"></label>
    </div>
    <div class="swatches">${p.map(([e,t],r)=>`<button data-action="paint" data-value="${r}" aria-label="${e}" aria-pressed="${n.paint===r}" style="--paint:#${t.toString(16).padStart(6,`0`)}">${n.paint===r?Y(`tick`):``}</button>`).join(``)}</div>
  </div>
  ${h.map(r=>{let i=r.key,a=t?.key===i?t.value:n[i],o=oe(e,i,a);return`<div class="styleLine">
       <b>${r.title}</b>
       ${o?`<button data-action="apply-style" class="purchase">${T2(o)}</button>`:``}
       <div class="selectPart">
        <button data-action="style-previous" data-value="${i}" aria-label="${r.title} назад">${Y(`prev`)}</button>
        <span>${r.levels[a]}</span>
        <button data-action="style-next" data-value="${i}" aria-label="${r.title} дальше">${Y(`next`)}</button>
       </div></div>`}).join(``)}`}function g4(e,t,n){let r=v(P(e));return`<section class="garage safe">
    <div class="garageTop"><button data-action="home" class="backBtn">${Y(`back`)} Меню</button>${T2(e.credits)}</div>
    <div class="garageCar">${s4(e)}<span class="subtle">${Y(`orbit`)} Потяни, чтобы осмотреть</span></div>
    <div class="garagePanel">
      <div class="garageHeader"><h2>Гараж</h2><span>${r.mass} кг · ${r.lock}°</span></div>
      ${u4(`category`,[`Улучшения`,`Внешний вид`],+!!t)}
      <div class="garageParts">${t?h4(e,n):m4(e)}</div>
      <p class="garageFoot">${n?`Примерка. Нажми на цену для покупки.`:t?`Бесплатные детали ставятся сразу.`:`Нажми на цену, чтобы установить деталь.`}</p>
      ${i4(`start`,`На старт`)}
    </div>
  </section>`}function _4(){return l4(`Как играть`,`
  <div class="manual">
    <div>${Y(`steer`)}<p><b>Руль и педали</b>На 40–55 км/ч зажми поворот и газ. Потяни палец вниз по педали, чтобы уменьшить тягу. Коротко дёрни ручник для входа в занос или удержания угла.</p></div>
    <div>${Y(`hand`)}<p><b>Перекладка по инерции</b>Набери угол 25–35°. Отпусти руль, газ держи. Кузов качнётся в другую сторону. Для большего угла коротко нажми встречную стрелку.</p></div>
    <div>${Y(`trophy`)}<p><b>Очки</b>Нужны скорость от 17 км/ч и угол от 9°. Связывай дуги и проходи у жёлтых вешек. Касание вала или разворот обрывает серию.</p></div>
    <div>${Y(`users`)}<p><b>Парный дрифт</b>Скользите в одну сторону с зазором до 1,75 м. Через 4 с зазор до 75 см даёт ×8. Лёгкое касание и быстрая перекладка сохраняют серию.</p></div>
    <div>${Y(`flag`)}<p><b>Свободный заезд</b>Выбери ∞ в разделе «Трассы». Награды сохраняются каждый круг. В паузе можно завершить заезд и забрать очки текущего круга.</p></div>
    <div>${Y(`gamepad`)}<p><b>Геймпад</b>Подключи его к устройству и нажми любую кнопку. Левый стик — руль, RT и LT — педали, A — ручник. В настройках можно назначить свои кнопки.</p></div>
    <div>${Y(`wiper`)}<p><b>Вид из салона</b>Выбери его кнопкой камеры или в настройках. Веди пальцем по стеклу, чтобы осмотреться. Q и E — взгляд в сторону. Кнопка щёток, B или RB — взмах дворников.</p></div>
    <div>${Y(`film`)}<p><b>Запись заезда</b>Нажми красный круг или K для старта и остановки. Видео можно скачать в разделе «Записи».</p></div>
    <div>${Y(`mic`)}<p><b>Голос в комнате</b>Нажми микрофон или V, разреши доступ. Нажми повторно для отключения. После сворачивания игры включи заново.</p></div>
    <div>${Y(`reset`)}<p><b>Если застрял</b>Удерживай тормоз до включения заднего хода или нажми возврат. Возврат прибавляет 2 секунды.</p></div>
  </div>
  <p class="keysText">WASD или стрелки · Пробел — ручник · C — камера · R — возврат · Esc — пауза · F — полный экран</p>
  ${i4(`practice`,`Попробовать перекладку`,`play`)}`,`help`)}function v4(e){let t=e.settings;return l4(`Настройки`,`
    <div class="options">
      <button type="button" class="wideTool" data-action="cabin">${Y(`steer`)}Салон<small>Вид и свет</small>${Y(`next`)}</button>
      <button type="button" class="wideTool" data-action="controller">${Y(`gamepad`)}Геймпад<small id="padSummary">${t.pad.on?`Кнопки и стики`:`Выключен`}</small>${Y(`next`)}</button>
      <div><label>Управление</label>${u4(`steering`,[`Кнопки`,`Ползунок`],t.controls===`keys`?0:1)}</div>
      <div><label>Помощники</label>${u4(`assist`,[`Сам`,`Спорт`,`Помощь`],t.assist)}</div>
      <p class="helpText">${[`Руль полностью в твоих руках. Начни с коротких нажатий.`,`Мягкое контрруление. Темп и дистанцию выбираешь сам.`,`Контрруление и плавное торможение перед крутыми поворотами и при сближении в паре.`][t.assist]}</p>
      <div><label>Графика</label>${u4(`quality`,[`Авто`,`Низкая`,`Средняя`,`Высокая`],[`auto`,`low`,`medium`,`high`].indexOf(t.quality))}</div>
      <div class="line"><label for="volume">Громкость</label><input id="volume" type="range" min="0" max="100" value="${t.volume}">${a4(e)}</div>
      ${navigator.vibrate?`<div class="line"><span>Вибрация</span><button data-action="vibration" class="textButton">${t.vibration?`Вкл.`:`Выкл.`}</button></div>`:``}
    </div>
    ${i4(`close`,`Готово`,`tick`)}`,`settings`)}function y4(e,t){let n=e.settings,r=(e,t)=>`<div class="line"><span>${t}</span><button class="textButton" data-action="cab-${e}" aria-pressed="${n[e]}">${n[e]?`Вкл.`:`Выкл.`}</button></div>`;return l4(`Салон`,`
   <div class="options">
    <div><label>Камера</label>${u4(`cab-camera`,[`Сзади`,`Сверху`,`Капот`,`Салон`],t??n.camera)}</div>
    <div><label>Посадка</label>${u4(`cab-seat`,[`Ближе`,`Стандарт`,`Дальше`],n.seat)}</div>
    <div class="glowSelect"><label>Подсветка приборов</label>${u4(`cab-tint`,[`Янтарь`,`Лёд`,`Мята`],n.tint)}</div>
    ${r(`hands`,`Руки пилота`)}${r(`wipers`,`Автодворники`)}${r(`motion`,`Покачивание головы`)}
   </div>
   <p class="helpText">Проведи пальцем по стеклу или нажми Q и E, чтобы посмотреть в сторону. Для одного взмаха нажми на щётки, B или RB.</p>
   ${i4(`cab-start`,`Сесть за руль`,`steer`)}
 `,`settings cabinOptions`)}function b4(e){let t=e.success?`Перекладка!`:`Ещё попытка`,n=e.success?e.countered?`Ты помог рулём. Попробуй ещё раз и после первого заноса оставь только газ.`:`Машину переложило по инерции. Чтобы увеличить угол, коротко нажми влево, когда отпускаешь правую стрелку.`:e.onEdge?`Раньше отпусти руль. Не жди, пока машина окажется у сугроба.`:e.lifted?`Оставь газ нажатым. Сброс газа гасит перекладку.`:e.entry<22?`Дольше держи газ и вправо. Для перекладки нужен угол хотя бы 25°.`:`На 26° отпусти поворот и держи только газ.`;return l4(t,`
   <div class="lessonStats"><div><small>Вход вправо</small><b>${Math.round(e.entry)}°</b></div>${Y(`go`)}<div><small>Выход влево</small><b>${Math.round(e.exit)}°</b></div></div>
   <p class="helpText">${n}</p>
   <div class="buttonStack">
    ${i4(`practice`,`Ещё раз`,`reset`)}
    ${e.hasReplay||e.hasClip?`<div class="actions">${e.hasReplay?i4(`replay`,`Повтор`,`play`,`secondary`):``}${i4(`clips`,`Записи`,`film`,`secondary`)}</div>`:``}
    ${i4(`practice-pair`,`В паре`,`users`,`secondary`)}
    ${i4(`home`,`В меню`,`home`,`secondary`)}
   </div>`,`short lessonResult`)}function x4(e){return l4(`Пауза`,`<p class="helpText">${e.mode===`practice`?`Тренировка · Помощь`:e.track.name+` · `+u(e.time)+` · `+d(e.total)+` очк.`}</p>
    <div class="buttonStack">
    ${i4(`resume`,`Продолжить`,`play`)}
    ${e.mode!==`practice`&&e.lapLimit!==1?i4(`finish`,`Завершить заезд`,`flag`,`secondary`):``}
    ${i4(`restart`,`Заново`,`reset`,`secondary`)}
    <div class="actions">${i4(`settings`,`Настройки`,`settings`,`secondary`)}${i4(`music`,`Музыка`,`music`,`secondary`)}</div>
    <div class="actions">${i4(`clips`,`Записи`,`film`,`secondary`)}${i4(`home`,`В меню`,`home`,`secondary`)}</div></div>`,`short`,`resume`)}function S4(e,t,n,r=!1){return l4(e.newBest?`Новый рекорд`:e.stopEarly?`Итоги заезда`:`Финиш`,`
    <div class="finishScore">${E2(e.stars)}
    <h3>${d(e.total)} <small>очк.</small></h3>
    <p>${e.track.name} · ${e.lapLimit===1?``:`Кругов `+e.completed+` · `}${u(e.time)}</p></div>
    <div class="stats">
      <div><small>Макс. угол</small><b>${Math.round(e.maxAngle)}°</b></div>
      <div><small>В заносе</small><b>${e.driftTime.toFixed(1)} с</b></div>
      <div><small>${e.mode===`solo`?`Клиппинг`:`В паре`}</small><b>${e.mode===`solo`?e.clipCount+` / `+e.track.clips.length*(e.completed+ +!!e.stopEarly):e.pairTime.toFixed(1)+` с`}</b></div>
    </div>
    ${e.mode===`solo`?``:`<p class="helpText">Лучшая серия рядом · `+e.closeBest.toFixed(1)+` с &nbsp; Пик ×`+e.bestBoost.toFixed(1)+`</p>`}
    ${e.lapLimit!==1&&e.completed?`<p class="helpText">Лучший круг · `+u(e.bestLapTime)+` &nbsp; Рекорд заезда · `+d(e.bestLapScore)+`</p>`:e.stars<3&&!e.stopEarly?`<p class="helpText">До следующей звезды ещё `+d(e.track.goals[e.stars]-e.total)+` очк.</p>`:``}
    <div class="line"><span>Награда</span><b>+ ${T2(n)}</b></div>
    <div class="buttonStack">${r?i4(`lobby`,`В комнату`,`users`):i4(`restart`,e.lapLimit===1?`Ещё круг`:`Ещё заезд`,`reset`)}
    ${e.hasReplay||e.hasClip?`<div class="actions">${e.hasReplay?i4(`replay`,`Повтор`,`play`,`secondary`):``}${i4(`clips`,`Записи`,`film`,`secondary`)}</div>`:``}
    <div class="actions">${r?``:i4(`garage`,`Гараж`,`garage`,`secondary`)}${i4(`home`,`В меню`,`home`,`secondary`)}</div>
    </div>`,`result`,r?`lobby`:`home`)}var C4={best:`Очки за круг`,points:`Сумма очков`,laps:`Круги`,lap:`Время круга`,close:`Серия рядом`,drift:`Время в заносе`,metres:`Пробег`,runs:`Заезды`},w4={all:`Все режимы`,solo:`Соло`,pair:`В паре`,online:`Онлайн`},T4=[`alias`,`name`,`off`],E4=(e,t,n,r)=>`<select data-stats="${e}" aria-label="${t}">${Object.entries(n).map(([e,t])=>`<option value="${e}" ${String(r)===e?`selected`:``}>${t}</option>`).join(``)}</select>`,e3=(e,t)=>(t=Math.max(0,Number(t)||0),e===`lap`?t?u(t/1e3):`—`:e===`metres`?t<1e3?d(t)+` м`:(t/1e3).toFixed(1).replace(`.`,`,`)+` км`:[`pair`,`close`,`drift`,`time`].includes(e)?e!==`close`&&t>=6e4?Math.floor(t/6e4)+` мин `+Math.floor(t/1e3%60)+` с`:(t/1e3).toFixed(1).replace(`.`,`,`)+` с`:d(t));function t3(e,t){return`<div class="boardMetrics">`+Object.entries(t).map(([t,n])=>`<div><small>${n}</small><b>${e3(t,e[t])}</b></div>`).join(``)+`</div>`}function n3(e,t){let n=t3(t.totals,{pilots:`Пилоты`,runs:`Заезды`,laps:`Круги`,metres:`Пробег`}),r=(t,n=``)=>`<div class="boardRow ${t.tag===e.state.tag?`myScore`:``} ${n}"><b>${d(t.place)}</b><strong>${ne(t.nick)}${t.tag===e.state.tag?` · ты`:``}</strong><span>${e3(`laps`,t.laps)}</span><b>${e3(e.sort,t[e.sort])}</b></div>`,i=t.rows.find(n=>n.tag===e.state.tag&&(n.place<=t.skip||n.place>t.skip+t.size)),a=t.rows.filter(e=>e.place>t.skip&&e.place<=t.skip+t.size),o=t.totals.pilots>t.size?`<div class="line boardMore"><button class="textButton" data-action="stats-page" data-value="-1" ${e.offset?``:`disabled`}>Назад</button><span>${e.offset+1} – ${e.offset+a.length} из ${d(t.totals.pilots)}</span><button class="textButton" data-action="stats-page" data-value="1" ${e.offset+a.length>=t.totals.pilots?`disabled`:``}>Дальше</button></div>`:``,s=e.offset?`На этой странице нет результатов.`:`Здесь пока нет результатов. Выезжай на лёд!`;return n+(a.length?`<div class="boardTable"><div class="boardRow labels"><span>№</span><span>Пилот</span><span>Круги</span><span>${C4[e.sort]}</span></div>${i?r(i,`sticky`):``}${a.map(e=>r(e)).join(``)}</div>`:`<p class="boardEmpty">${s}</p>`)+o+`<a class="boardLink" href="${se}/" rel="noopener noreferrer" target="_blank">Открыть зачёт отдельно</a>`}function r3(e){let t=t3(e.local(e.track,e.mode),{runs:`Заезды`,laps:`Круги`,metres:`Пробег`,points:`Очки`,time:`На трассе`,drift:`В заносе`,pair:`В паре`,close:`Серия рядом`}),n=C2.filter(t=>e.track===`all`||e.track==t.id).map(t=>{let n=e.local(t.id,e.mode),r=e.mode===`all`&&e.profile.records[t.id],i=Math.max(n.best,r?.score||0),a=Math.min(n.lap||1/0,r?Math.round(r.time*1e3):1/0);return`<div class="recordRow"><span>${t.name}</span><b>${d(i)}</b><span>${Number.isFinite(a)?e3(`lap`,a):`—`}</span></div>`}).join(``);return t+`<div class="boardTable"><div class="recordRow labels"><span>Личные рекорды</span><span>Очки</span><span>Время</span></div>`+n+`</div><p class="helpText">Счётчики ведутся с этого обновления. Старые рекорды доступны в личном зачёте по всем режимам.</p>`}function i3(e){let t=e.state,n=t.tag?`Пилот `+t.tag.slice(0,5).toUpperCase():`Случайный позывной`;return`<div class="boardPrivacy">
 <p class="helpText">Выбери, как показывать результаты в общем зачёте. Для каждой установки игры создаётся свой код пилота. На другом устройстве начнётся отдельный зачёт.</p>
 ${u4(`stats-policy`,[`Позывной`,`Мой ник`,`Не отправлять`],T4.indexOf(t.policy))}
 <div class="line"><span>В таблице</span><b>${e.erasing?`Удаление…`:t.policy===`name`?e.profile.name:t.policy===`off`?`Новые заезды скрыты`:n}</b></div>
 <p class="helpText">В общую таблицу поступают очки, круги, время и пробег, номер трассы, модель машины и режим. Голос и видео остаются вне таблицы. Ник виден только при выборе «Мой ник».</p>
 ${e.offline?`<p class="helpText pending">Нет связи. Изменения сохранятся при следующем подключении.</p>`:``}
 ${t.key?e.confirm?`<p class="helpText">Удалить все отправленные с этого устройства результаты и выключить отправку? Гараж, кредиты и личная статистика сохранятся.</p><div class="actions"><button class="textButton" data-action="stats-cancel">Отмена</button><button class="textButton danger" data-action="stats-erase">Удалить результаты</button></div>`:`<button class="textButton danger" data-action="stats-confirm">Удалить мои результаты из общего зачёта</button>`:``}
 </div>`}var a3=class{constructor(e,t,n){this.s=e,this.open=t,this.toast=n}show(){let e=this.s,t=++e.serial,n={all:`Все трассы`};for(let e of C2)n[`t`+e.id]=e.name;let r={...C4};e.track===`all`&&(delete r.lap,e.sort===`lap`&&(e.sort=`best`));let i=e.scope===2?``:`<div class="boardFilters">${E4(`track`,`Трасса`,n,e.track===`all`?`all`:`t`+e.track)}${E4(`mode`,`Режим`,w4,e.mode)}${e.scope===0?E4(`sort`,`Зачёт`,r,e.sort)+e4(`reset`,`stats-refresh`,`Обновить таблицу`):``}</div>`;if(this.open(`stats`,l4(`Статистика`,u4(`stats-scope`,[`Общий зачёт`,`Моя езда`,`Публикация`],e.scope)+i+`<div id="boardBody">${e.scope===2?i3(e):e.scope===1?r3(e):`<p class="boardEmpty">Загружаем результаты…</p>`}</div>`,`rankings`)),e.scope!==0)return;let a=document.getElementById(`boardBody`),o=n=>{e.serial===t&&a?.isConnected&&(a.innerHTML=n)};(async()=>{try{e.state.pending.length&&!e.offline&&await e.flush();let t=await e.board();o(n3(e,t))}catch{o(`<p class="boardEmpty">Общий зачёт недоступен. Личные результаты сохраняются на устройстве.</p><button class="textButton" data-action="stats-refresh">Попробовать снова</button>`)}})()}select(e){let t=e.dataset.stats;return[`mode`,`track`,`sort`].includes(t)?(this.s[t]=t===`track`?e.value.replace(/^t/,``):e.value,this.s.offset=0,this.show(),!0):!1}handle(e,t){if(e!==`stats`&&!e.startsWith(`stats-`))return!1;let n=this.s;if(e===`stats`&&(n.scope=0,n.offset=0,n.confirm=!1),e===`stats-scope`&&(n.scope=t,n.confirm=!1,n.offset=0),e===`stats-page`&&(n.offset=Math.max(0,n.offset+30*t)),e===`stats-refresh`&&n.flush(!0),e===`stats-confirm`&&(n.confirm=!0),e===`stats-cancel`&&(n.confirm=!1),e===`stats-policy`||e===`stats-erase`){let r=e===`stats-erase`?n.erase():n.policy(T4[t]);this.show();let i=n.serial;return r.then(t=>{i===n.serial&&document.getElementById(`boardBody`)&&(this.show(),e===`stats-erase`&&this.toast(t?`Результаты удалены`:`Сейчас нет связи. Повтори удаление позже.`))}),!0}return this.show(),!0}},o3=class{constructor(){let e=new ed(1,1,ut);e.compareFunction=515,e.minFilter=e.magFilter=nt,this.target=new fa(1,1,{depthTexture:e,generateMipmaps:!1}),this.uniforms={trimShade:{value:e},trimView:{value:new ha},softness:{value:new U}},this.cam=new Sh(-1.09,1.09,1.09,-1.09,.2,5.8),this.cam.layers.set(3),this.focus=new W,this.direct=new W}draw(e,t,n){let r=e.renderer,i=e.scene,a=this.cam;if(!n){r.initRenderTarget(this.target),this.uniforms.softness.value.set(0,0);return}let o=n===2?512:320;this.target.setSize(o,o);let s=this.focus.set(t.x,.954,t.z),c=e.closeLamps?.[0],l=this.direct;e.theme===3&&c?l.set(c.x,c.h,c.z).sub(s):l.copy(e.lighting.sun),l.y=Math.max(.24,l.y),a.position.copy(l.normalize()).multiplyScalar(3).add(s),a.lookAt(s),a.updateMatrixWorld(),this.uniforms.trimView.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),this.uniforms.softness.value.set(1/o,e.theme===3?-1:1);let u=i.overrideMaterial;i.overrideMaterial=e.sunShadow.depthMaterial,r.setRenderTarget(this.target),r.render(i,a),r.setRenderTarget(null),i.overrideMaterial=u}},s3=class{constructor(e){this.lookX=0,this.lookY=0,this.left=this.right=!1,this.active=!1;let t=null,r=()=>{this.lookX=this.lookY=0,t=null,this.left=this.right=!1};window.addEventListener(`blur`,r),window.addEventListener(`keydown`,e=>{!this.active||e.repeat||e.metaKey||e.altKey||e.ctrlKey||[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.target.tagName)||(e.code===`KeyQ`&&(this.left=!0),e.code===`KeyE`&&(this.right=!0))}),window.addEventListener(`keyup`,e=>{e.code===`KeyQ`&&(this.left=!1),e.code===`KeyE`&&(this.right=!1)}),e.addEventListener(`pointerdown`,n=>{this.active&&!t&&n.button===0&&(t={id:n.pointerId,x:n.clientX,y:n.clientY},e.setPointerCapture(n.pointerId))}),e.addEventListener(`pointermove`,e=>{e.pointerId===t?.id&&this.active&&(this.lookX=n((t.x-e.clientX)*3.4/innerWidth,-1.56,1.56),this.lookY=n((e.clientY-t.y)*1.42/innerHeight,-.65,.39))});for(let n of[`pointercancel`,`pointerup`,`lostpointercapture`])e.addEventListener(n,e=>{t?.id===e.pointerId&&r()})}moving(){return Math.abs(this.pan-this.lookX-1.18*(Number(this.right)-Number(this.left)))>5e-4||Math.abs(this.peek-this.lookY)>5e-4}update(e,t,r,a){let o=e.cam,s=e.opts,l=c(1.22,.5,o.aspect),u=c(2.3,9,t.speed),d=s.motion===!1?0:1,f=(e,t,n)=>a?t:i(e,t,n,r),p=n(t.roll,-.092,.092),m=n(t.pitch,-.087,.087);this.lean=f(this.lean,p*d,7.8),this.surge=f(this.surge,m*d,6.5),this.pan=f(this.pan,this.lookX+1.18*(Number(this.right)-Number(this.left)),13.1),this.peek=f(this.peek,this.lookY,12.1),this.gaze=f(this.gaze,t.u<-.5?0:t.beta*u*(.49+.23*l),10.1);let h=t.yaw-this.gaze+this.pan,g=Math.sin(t.yaw),_=Math.cos(t.yaw),v=-.313-this.lean*.29+.024*Math.sin(this.pan),y=(s.seat??1)-1,b=1.168-.008*l-.008*y,x=.268+y*.064+.48*this.surge-.033*Math.abs(Math.sin(this.pan)),S=v*Math.cos(p)-b*Math.sin(p),C=v*Math.sin(p)+b*Math.cos(p),w=C*Math.sin(m)+x*Math.cos(m)+e.driver.center,T=n(t.impact+t.nudge*.26),E=(Math.sin(e.age*31.5)+.52*Math.sin(e.age*42.6))*(48e-5*u+.0022*t.off+.012*T)*d,D=C*Math.cos(m)-x*Math.sin(m)-e.driver.cfg.springs*.009+E;o.position.set(t.x+_*S-g*w,D,t.z+g*S+_*w);let O=-.191+.024*y+.04*l+.72*m-.17*this.surge+this.peek;o.lookAt(o.position.x+Math.sin(h),D+Math.tan(O),o.position.z-Math.cos(h)),o.rotateZ(p*.79-.23*this.lean);let k=n(t.speed/35);this.fov=f(this.fov,66.5+23*l+y*2+k*4*d,4.6),o.fov=this.fov}},c3=new W;function l3(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;c3.copy(t),c3[r]=0,c3.normalize();let l=.5*o/(o+s),u=1-c3.angleTo(e)/c;return Math.sign(c3[n])===1?u*l:s/(o+s)+l+l*(1-u)}var u3=class e extends rd{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new W,c=new W,l=new W(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new W,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=l3(m,c,`z`,`y`,i,n),f[a+1]=1-l3(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-l3(m,c,`z`,`y`,i,n),f[a+1]=1-l3(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-l3(m,c,`x`,`z`,i,e),f[a+1]=l3(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-l3(m,c,`x`,`z`,i,e),f[a+1]=1-l3(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-l3(m,c,`x`,`y`,i,e),f[a+1]=1-l3(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=l3(m,c,`x`,`y`,i,e),f[a+1]=1-l3(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function d3(e,t,n,{srgb:r=!0,repeat:i=!1}={}){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`),e,t);let o=new Eu(a);return r&&(o.colorSpace=yr),i&&(o.wrapS=o.wrapT=z),o.anisotropy=4,o}var f3=[[0,0],[1,0],[1,1],[0,1]],p3=new K,m3=new W,h3=new W,g3=new G,_3=new W(0,1,0),v3=new W(1,1,1),X=class{constructor(e){this.mat=e,this.p=[],this.n=[],this.col=[],this.uv=[],this.idx=[]}face(e,t=0xffffff,n=f3){let r=this.p.length/3,i=e[0],a=e[1],o=e[2];m3.set(a[0]-i[0],a[1]-i[1],a[2]-i[2]),h3.set(o[0]-i[0],o[1]-i[1],o[2]-i[2]).cross(m3).normalize().negate();for(let r=0;r<e.length;r++)this.p.push(...e[r]),p3.set(Array.isArray(t)?t[r]:t),this.col.push(p3.r,p3.g,p3.b),this.n.push(h3.x,h3.y,h3.z),this.uv.push(...n[r]||f3[0]);for(let t=1;t<e.length-1;t++)this.idx.push(r,r+t,r+t+1);return this}quad(e,t,n,r,i,a){return this.face([e,t,n,r],i,a)}tri(e,t,n,r,i){return this.face([e,t,n],r,i)}add(e,t,n=0,r=0,i=0,a=null,o=v3){let s=this.p.length/3,c=e.attributes,l=a?.isQuaternion?a:new bi().setFromEuler(new Ta(...a||[0,0,0])),u=new ha().compose(new W(n,r,i),l,o);g3.getNormalMatrix(u),p3.set(t);for(let e=0;e<c.position.count;e++)m3.fromBufferAttribute(c.position,e).applyMatrix4(u),h3.fromBufferAttribute(c.normal,e).applyMatrix3(g3).normalize(),this.p.push(m3.x,m3.y,m3.z),this.n.push(h3.x,h3.y,h3.z),this.col.push(p3.r,p3.g,p3.b),this.uv.push(c.uv.getX(e),c.uv.getY(e));if(e.index)for(let t of e.index.array)this.idx.push(s+t);else for(let e=0;e<c.position.count;e++)this.idx.push(s+e);return this}box(e,t,n,r,i,a,o,s=null,c=0){return c>0?this.add(new u3(r,i,a,1,c),o,e,t,n,s):this.add(y3,o,e,t,n,s,new W(r,i,a))}pipe(e,t,n,r,i=7,a=n,o=!1){let s=new W(...e),c=new W(...t),l=c.clone().sub(s),u=s.lerp(c,.5),d=new ad(a,n,l.length(),i,1,o);return this.add(d,r,u.x,u.y,u.z,new bi().setFromUnitVectors(_3,l.normalize()))}ring(e,t,n,r,i,a=24,o=6){return this.add(new xp(n,r,o,a),i,...e,new bi().setFromUnitVectors(new W(0,0,1),new W(...t).normalize()))}make(){let e=new bc;for(let[t,n,r]of[[`position`,this.p,3],[`normal`,this.n,3],[`color`,this.col,3],[`uv`,this.uv,2]])e.setAttribute(t,new cc(n,r));return e.setIndex(this.idx),e.computeBoundingSphere(),e}finish(e,t={}){if(!this.p.length)return;let n=new lu(this.make(),this.mat);return Object.assign(n,t),e.add(n),n}},y3=new rd(1,1,1);function b3(e={}){return new wl({side:2,vertexColors:!0,...e})}function x3(e={}){return new om({side:2,vertexColors:!0,...e})}function S3(e,t,n,r,i,a=1,o=0xffffff,s=1){let c=new lu(new yp(n,r),new wl({map:t,transparent:!0,opacity:a,color:o,blending:s,depthWrite:!1,side:0}));return c.rotation.x=-Math.PI/2,c.position.y=i,e.add(c),c}function C3(){return d3(128,128,e=>{let t=e.createRadialGradient(64,64,0,64,64,64);for(let[e,n]of[[0,1],[.045,.88],[.16,.52],[.42,.2],[.68,.07],[1,0]])t.addColorStop(e,`rgba(255,255,255,`+n+`)`);e.fillStyle=t,e.fillRect(0,0,128,128)})}function w3(e,t,n,r,i,a=.65){let o=new _l(new rl({map:t,color:i,blending:2,transparent:!0,depthWrite:!1,opacity:a}));return o.scale.set(r,r,1),o.position.set(...n),e.add(o),o}function T3(e){let t=new Set,n=new Set,r=new Set;e.traverse(e=>{e.geometry&&!e.isSprite&&t.add(e.geometry),e.material&&n.add(e.material),e.material?.map&&!e.material.map.userData.shared&&r.add(e.material.map),e.isInstancedMesh&&e.dispose()});for(let e of[...t,...n,...r])e.dispose();e.removeFromParent(),e.clear()}function E3(t,n,r,i,a){for(let o=0;o<a*2;o++){let s=e*o/(a*2)-Math.PI*.5,c=i*(o%2==0?1:.48);t.lineTo(n+Math.cos(s)*c,r+Math.sin(s)*c)}}var e6=Math.hypot(.5,.517),t6=.025,n6=[[-.448,.102,.625],[.094,.092,.614]],r6=.054,i6=1.828,a6=1.14,o6=class{constructor(){this.reset()}reset(){this.override=!1,this.phase=-1,this.age=3.4,this.angle=r6,this.velocity=0,this.passes=0}start(e=!1){return this.phase>=0?!1:(this.override=e,this.phase=0,!0)}step(e,t=!0,r=.5){e>0&&(this.age+=e,this.phase<0&&t&&this.age>12.8-8.35*n(r)&&this.start(),this.phase<0||(this.phase+=e/a6,this.phase>=1?(this.override=!1,this.passes++,this.phase=-1,this.age=0,this.angle=r6,this.velocity=0):this.seek(this.phase,this.age)))}seek(t,n){this.age=Math.max(0,n),this.phase=t<0||t>=1?-1:t,this.phase<0?(this.angle=r6,this.velocity=0):(this.angle=r6+i6*(.5-.5*Math.cos(e*this.phase)),this.velocity=i6*Math.PI/a6*Math.sin(e*this.phase))}};function s6(){let e=1024,t=l(8165),n=new Uint8Array(e*512*4);for(let r=0;r<3950;r++){let i=t()*e,a=t()*512,o=.57+t()**5*(r<265?5.7:2.04),s=1+t()**3*.85,c=t(),l=Math.max(0,Math.floor(i-o-1)),u=Math.min(e,Math.ceil(i+o+1)),d=Math.max(0,Math.floor(a-o-1)),f=Math.min(512,Math.ceil(a+s*o+1)),p=(t()-.5)*.36;for(let t=d;t<f;t++)for(let r=l;r<u;r++){let l=(t+.5-a)/(o*(t>a?s:1)),u=(r+.5-i)/o+p*l,d=Math.hypot(u,l);if(d>1+.43/o)continue;let f=Math.min(1,.52+(1-d)*o*1.4),m=(t*e+r)*4;f*255<=n[m+3]||(n[m]=Math.round(128+113*u/Math.max(1,d)),n[m+1]=Math.round(128+113*l/Math.max(1,d)),n[m+2]=Math.round(255*c),n[m+3]=Math.round(f*255))}}let r=new fu(n,e,512);return r.generateMipmaps=!0,r.minFilter=it,r.magFilter=nt,r.userData.shared=!0,r.needsUpdate=!0,r}var c6=`
 varying vec2 panel;
 varying vec3 worldPoint;
 varying float front;
 void main(){
   worldPoint=(modelMatrix*vec4(position,1.)).xyz;
   panel=uv;front=color.r;
   gl_Position=projectionMatrix*viewMatrix*vec4(worldPoint,1.);
 }`,l6=`
 varying vec2 panel;
 varying vec3 worldPoint;
 varying float front;
 uniform sampler2D grain,heightMap,beads,sceneCopy;
 uniform vec4 motor;
 uniform vec3 sun,snowLight,lightColor;
 uniform vec3 lamps[3];
 uniform vec2 invBuffer;
 uniform float inside,lens,dusk;
 const float park=${r6}, span=${i6}, stroke=${a6};
 float arc(vec2 q,float x,float from,float to,out float ring,out float delay,out float streak){
   vec2 radial=q-vec2(x,${t6});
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
    vec2 q=vec2((panel.x-.5)*1.5,panel.y*${e6});
    vec3 V=normalize(worldPoint-cameraPosition);
    vec2 frostUV=q*vec2(.95,1.14);
    vec2 micro=texture2D(grain,frostUV*1.39).xy*2.-1.;
    float noise=texture2D(heightMap,frostUV*3.11+micro*.035).r;
    float clump=texture2D(heightMap,frostUV*.91).r;
    float fuzz=micro.y*.13+micro.x*.22+(noise-.46)*.8+(clump-.49)*.54;
    float distEdge=min(min(panel.y,1.-panel.y),min(panel.x,1.-panel.x)*1.5);
    float clean=0.,delay=9.,seam=0.,marks=0.;
    if(front>.5){
      distEdge=min(min(q.y,${e6}-q.y),.749-.105*panel.y-abs(q.x));
      float a,b,ta,tb,sa,sb;
      float left=arc(q,${n6[0].join(`,`)},a,ta,sa);
      float right=arc(q,${n6[1].join(`,`)},b,tb,sb);
      clean=max(left,right);
      seam=max(a*(1.-right),b*(1.-left));
      delay=min(mix(99.,ta,left),mix(99.,tb,right));
      marks=max(sa*left,sb*right);
    }
    float powder=texture2D(heightMap,q*vec2(5.2,6.8)).r;
    float edge=1.-smoothstep(.011,.073,distEdge+.06*fuzz+.027*(powder-.51));
    float settled=clamp((delay-.3)*(.037+.052*motor.z),0.,1.);
    float frost=(1.-clean)*(.051+.05*motor.z+smoothstep(.002,.39,fuzz)*.39);
    float ridge=seam*(.26+.27*noise)*(.51+fuzz+.53*powder);
    float scatter=clean*smoothstep(.115,.41,fuzz+.15*(powder-.46))*settled*.53;
    float snow=clamp(frost+edge*(.36+.58*noise)+ridge+scatter,0.,.98);
    if(front<.5)snow=clamp(.015+.51*edge+.083*smoothstep(.12,.37,fuzz),0.,.94);
    // Accumulation is strongest at the parked blades and the window seals.
    snow=clamp(snow+max(.0,.108-panel.y)*(1.-clean)*(2.3+5.6*noise),0.,.99);
    vec4 drop=texture2D(beads,panel);
    float covered=drop.a*(1.-smoothstep(.0,.12,drop.b-settled*.74-.047));
    if(clean<.25)covered=drop.a;
    float pearl=(1.-clean)*smoothstep(.59,.72,powder+.21*fuzz);
    snow=clamp(snow+pearl*.26,.0,.97);
    covered=clamp(covered*1.36,0.,1.);
    vec2 normal=(drop.rg*2.-1.)*covered;
    float rim=smoothstep(.41,.94,length(normal));
    float direct=pow(max(.0,dot(V,sun)),26.);
    float glow=0.,point=0.;
    for(int i=0;i<3;i++){
       vec3 ray=lamps[i]-cameraPosition;
       float dist=max(.1,length(ray));
       vec3 direction=ray/dist;
       float t=dot(V,direction);
       float power=clamp(1.22-dist*.012,0.,1.)*dusk;
       glow+=power*pow(max(0.,t),59.);
       point+=power*pow(max(0.,t),1460.);
    }
    float shine=direct*.69+glow*1.37;
    vec3 warm=vec3(1.,.79,.51);
    vec3 ice=snowLight*(.72+.44*noise+.83*fuzz)+lightColor*direct*.32+warm*glow*.39;
    vec3 coating=vec3(.48,.63,.75)*(.47+.43*(1.-dusk))+.4*lightColor*direct+warm*glow*.21;
    float film=(.008+marks*.044)*(1.+shine)+(.051+.14*marks)*exp(-max(0.,delay)*7.)*clean;
    vec3 color=mix(coating,ice,snow/max(.001,snow+film));
    float opacity=clamp(snow+film,0.,.985);
    float fleck=pow(max(dot(normal,vec2(-.63,.76)),0.),3.);
    vec3 waterColor=mix(coating,vec3(.038,.07,.105),rim*.93)+vec3(.84,.94,1.)*fleck*(1.46+shine);
    float drops=covered*(.54+rim*.46);
    if(lens>.5){
       vec2 uv=gl_FragCoord.xy*invBuffer;
       vec3 image=texture2D(sceneCopy,uv-normal*vec2(.006,.011)).rgb;
       waterColor=mix(image*(.91-.46*rim),waterColor,.38)+fleck*.81;
       drops=covered*.92;
    }
    color=mix(color,waterColor,drops);
    opacity=max(opacity,drops*.86);
    color+=warm*(point*.41+glow*.051)+shine*vec3(.13,.127,.12)*marks;
    // Scattered light through ice outside the sweep and freshly wiped arcs.
    color+=vec3(.69,.82,1.)*pearl*(.09+.24*shine);
    opacity+=clamp(shine*.046+point*.14,0.,.24);
    if(inside<.5){
      color=mix(color,ice,.61);
      opacity=snow*.64+min(.24,drops*.3);
    }
    gl_FragColor=vec4(max(color,vec3(0.)),clamp(opacity,0.,1.));
 }`;function u6(e,[t,n,r]){let i=new _o,a=new X(x3());i.position.set(t,t6,-.008);let o=2699835,s=527380;a.pipe([0,0,0],[0,0,-.024],.0125,o,14),a.pipe([0,0,-.023],[0,0,-.028],.006,7897226,8);let c=(n+r)/2;a.pipe([0,0,-.014],[c*.76,.018,-.025],.0055,o,7),a.pipe([c*.76,.018,-.025],[c,0,-.025],.0048,s,6),a.box(c,0,.001,r-n,.009,.01,s);for(let e of[-1,1]){a.pipe([c,0,-.023],[c+e*.178,0,-.01],.0045,o,6);for(let t of[-1,1])a.pipe([c+e*.178,0,-.01],[c+e*.178+t*.063,0,-.003],.003,s,4);a.box(c+e*.13,0,-.016,.013,.011,.01,4213079)}return a.box(c,0,-.024,.042,.016,.015,s),a.finish(i),e.add(i),i}function d6(e,t){let n=new _o;n.position.set(0,.847,-.685),n.rotation.x=Math.atan2(.517,.5),e.add(n);let r=n6.map(e=>u6(n,e)),i=new o6;t.beads??(t.beads=s6());let a={motor:{value:new ua},beads:{value:t.beads},grain:{value:t.normal},heightMap:{value:t.disp},sun:t.ice.sun,snowLight:{value:new K},lightColor:{value:new K},inside:{value:0},dusk:t.ice.dusk,invBuffer:{value:new U},sceneCopy:{value:t.glow},lens:{value:0},lamps:{value:[new W,new W,new W]}},o=new X(new rm({uniforms:a,vertexColors:!0,vertexShader:c6,fragmentShader:l6,side:2,transparent:!0,depthWrite:!1})),s=(e,t)=>[e,.847+.5*t+.002,-.685+.517*t-.002],c=(e,t)=>[.5+e/1.5,t];o.quad(s(-.749,0),s(.749,0),s(.644,1),s(-.644,1),0xffffff,[c(-.749,0),c(.749,0),c(.644,1),c(-.644,1)]);for(let e of[-1,1]){let t=(t,n)=>[(.765-(t-.85)*.229+.015)*e,t,n];o.quad(t(.886,-.601),t(.886,.208),t(1.302,.213),t(1.302,-.143),0)}let l=o.finish(e,{renderOrder:17});l.layers.set(0);let u,d=new U,f=!1;l.onBeforeRender=e=>{a.lens.value=0,f&&!e.getRenderTarget()&&(e.getDrawingBufferSize(d),u&&u.image.width===d.x&&u.image.height===d.y||(u?.dispose(),u=new wu(d.x,d.y),u.magFilter=u.minFilter=nt,a.invBuffer.value.set(1/d.x,1/d.y),a.sceneCopy.value=u),e.copyFramebufferToTexture(u),a.lens.value=1)};let p;return{motor:i,pane:l,dispose(){u?.dispose()},update(e,t,n,o){let s=wx[n.theme],c=n.opts.wipers!==!1&&!n.show;o.wipe!==void 0&&!i.override?i.seek(o.wipe,o.wet):i.step(e,c,s.flakes);for(let e of r)e.rotation.z=i.angle;if(a.motor.value.set(i.phase,i.age,s.flakes,n.age),n.theme!==p&&(p=n.theme,a.snowLight.value.set(s.snow).convertLinearToSRGB().multiplyScalar(n.theme===3?1.27:.99),a.lightColor.value.set(s.sun).convertLinearToSRGB()),a.inside.value=+t,f=t&&n.performance===2,l.visible=t||n.performance>0,t){let e=n.closeLamps;for(let t=0;t<3;t++){let n=e?.[t],r=a.lamps.value[t];n?r.set(n.x,n.h,n.z):r.set(0,-300,0)}}}}}var f6=[0xffaa54,0xa9eaff,9565888],p6=e=>f6[e]??f6[0],m6=592912,h6=8817296,g6=[0,0,1];function _6(e,n,r,i,a){let o=a===0,s=a===1,c=a>=2;e.save(),e.translate(n,r),e.scale(i/200,i/200);let l=e.createRadialGradient(0,10,31,0,0,199);l.addColorStop(0,`#191d23`),l.addColorStop(.74,`#0b1016`),l.addColorStop(.918,`#20272c`),l.addColorStop(1,`#020507`),e.fillStyle=l,e.beginPath(),e.arc(0,0,200,0,Math.PI*2),e.fill();let u=c?12:o?40:36,d=c?6:o?5:4,f=c?164:248;e.shadowColor=`#feffe7`,e.shadowBlur=c?6:5,e.textAlign=`center`,e.textBaseline=`middle`,o&&(e.beginPath(),e.arc(0,0,174,((.8-.5)*f-90)*t,(.5*f-90)*t),e.lineWidth=19,e.strokeStyle=`#ec2412`,e.shadowColor=`#fe1c0b`,e.stroke());for(let n=0;n<=u;n++){let r=(n/u-.5)*f*t,i=n%d===0,l=o&&n>=32||c&&n>10;e.save(),e.rotate(r),e.shadowColor=l?`#ee220b`:`#fff8d8`,e.shadowBlur=i?8:4,e.fillStyle=l?`#ff3921`:i?`#fffff5`:`#d0d7d7`;let p=c?i?12:6:i?6:3;if(e.fillRect(-p/2,-182,p,i?25:13),i){e.translate(0,c?-111:-134),e.rotate(-r),e.font=c?`bold 42px Arial`:`bold 29px Arial`;let t=c?[[`50`,`90`,`130`],[`0`,`4`,`8`]][a-2][n/6]:s?n*5:n*2;e.fillText(String(t),0,0)}e.restore()}e.shadowColor=`#fffce7`,e.fillStyle=`#dfebdd`,e.font=c?`bold 31px Arial`:`bold 19px Arial`,e.fillText([`× 100   об/мин`,`км/ч`,`°C`,`кгс/см²`][a],0,c?60:-46),c||(e.font=`bold 14px Arial`,e.fillStyle=`#d8d6c9`,e.fillText(`ВАЗ`,0,65),o?(e.strokeStyle=`#ffa393`,e.lineWidth=4,e.beginPath(),e.arc(0,113,17,0,Math.PI*2),e.stroke(),e.font=`bold 25px Arial`,e.fillText(`P`,0,114),e.fillStyle=`#9d9d90`,e.font=`bold 17px Arial`,e.fillText(`−    +`,0,152)):(e.fillStyle=`#03060c`,e.shadowBlur=0,e.fillRect(-82,86,164,41))),e.shadowBlur=0;let p=e.createLinearGradient(0,-200,0,16);p.addColorStop(0,`rgba(179,215,255,.24)`),p.addColorStop(1,`rgba(91,161,201,0)`),e.fillStyle=p,e.beginPath(),e.arc(0,0,185,3.1,6.5),e.fill(),e.restore()}function v6(){return d3(1024,768,e=>{e.fillStyle=`#080b10`,e.fillRect(0,0,1024,768),_6(e,256,256,249,0),_6(e,768,256,249,1),_6(e,128,640,125,2),_6(e,384,640,125,3),e.fillStyle=`#fdffe9`,e.shadowBlur=6,e.shadowColor=`#fff7d5`,e.font=`600 31px Arial`,e.textAlign=`center`;for(let[t,n]of[`◖≡`,`❄`,`△`,`▤`,`◉`].entries())e.fillText(n,563+101*t,563);e.font=`bold 43px monospace`,e.textAlign=`left`,e.fillText(`БАЛТЫМ`,546,640),e.fillText(`96.6`,879,640),e.font=`bold 21px Arial`,e.fillText(`FM   1`,764,639),e.fillStyle=`#afa997`,e.fillRect(540,658,466,2);for(let t=0;t<62;t++)e.fillRect(543+t*7.54,664,3,t%6==0?13:6);e.fillStyle=`#fdffe9`,e.font=`bold 20px Arial`,e.fillText(` 1          2          3          4          5          6 `,567,721)})}var y6=(e,t,n,r)=>[[e/1024,1-(t+r)/768],[(e+n)/1024,1-(t+r)/768],[(e+n)/1024,1-t/768],[e/1024,1-t/768]],b6=(e,t,n,r,i,a,o,s=0xffffff)=>e.quad([t-i/2,n-a/2,r],[t+i/2,n-a/2,r],[t+i/2,n+a/2,r],[t-i/2,n+a/2,r],s,o);function x6(e,r,i,a,o){let s=o>=2,c=s?.039:.071;r.pipe([a,0,-.014],[a,0,0],c+.004,m6,40),r.ring([a,0,.001],g6,c,.0031,h6,48,6),r.ring([a,0,.004],g6,c-.004,.0021,1975338,48,5);let l=c-.005,u=s?256:512,d=s?(o-2)*u+128:o*u+256,f=s?640:256,p=[],m=[];for(let e=0;e<48;e++){let t=Math.cos(e*Math.PI/24),n=Math.sin(e*Math.PI/24);p.push([a+l*t,l*n,.003]),m.push([(d+t*u*.48)/1024,1-(f-n*u*.48)/768])}i.face(p,0xffffff,m);let h=new X(b3()),g=s?.0016:.0021;h.face([[-g,-l*.29,.005],[g,-l*.29,.005],[g*.34,l*.892,.005],[-g*.34,l*.892,.005]],0xff5824),h.box(0,-l*.19,.006,g*2.72,l*.18,.002,9864823),h.pipe([0,0,.006],[0,0,.008],l*.116,2500915,14),h.pipe([0,0,.008],[0,0,.009],l*.071,1382689,14);let _=h.finish(e);return _.position.x=a,e=>{_.rotation.z=(.5-n(e))*(s?164:248)*t}}function S6(e,t){let r=new X(b3({map:d3(96,704,e=>{e.textAlign=`center`,e.textBaseline=`middle`,e.font=`bold 51px monospace`;for(let t=0;t<2;t++){e.fillStyle=t?`#fffbe1`:`#151922`,e.fillRect(t*48,0,48,704),e.fillStyle=t?`#10151b`:`#fffbe1`;for(let n=0;n<11;n++)e.fillText(n%10,24+48*t,n*64+32)}})}));for(let e=0;e<6;e++){let t=.08+(e-2.5)*.00854,n=e===5?.5:0;b6(r,t,-.035,.00435,.00796,.0121,[[n+.017,.01],[n+.483,.01],[n+.483,.1],[n+.017,.1]])}let i=r.finish(e).geometry.attributes.uv,a=-1;return e=>{if(r.mat.color.copy(t.mat.color),a===e)return;a=e;let o=Math.max(0,e)/100,s=n((o%1-.95)*20),c=Math.floor(o)%1e6,l=!0;for(let e=5;e>=0;e--){let t=c%10,n=t+(l?s:0);for(let t=0;t<4;t++)i.setY(e*4+t,1-(n+(t<2?.98:.02))/11);l=l&&t===9,c=Math.floor(c/10)}i.needsUpdate=!0}}function C6(e,t,n){let r=new _o;e.add(r),r.position.set(-.328,.902,-.245),r.rotation.x=-.247;let a=new X(t(+(n.model===1))),o=new X(b3({map:v6()}));a.box(0,0,-.025,.506,.179,.041,n.model===1?8734756:593429,null,.013),a.box(0,.093,-.068,.535,.021,.194,2106412,[.01,0,0],.009),a.box(0,.081,.014,.508,.006,.014,3949129);for(let e of[-1,1]){a.box(e*.252,-.001,-.051,.023,.188,.139,1514532,null,.009);for(let t of[-.067,.068])a.pipe([e*.229,t,-.008],[e*.229,t,.001],.003,h6,8)}let s=x6(r,a,o,-.08,0),c=x6(r,a,o,.08,1),l=x6(r,a,o,-.198,2),u=x6(r,a,o,.198,3),d=S6(r,o),f=new X(b3());f.ring([-.08,-.037,.006],g6,.0064,.0015,0xff2b09,18,5),f.box(-.08,-.037,.006,.006,.007,.001,0xff3514);let p=f.finish(r),m=new X(b3());for(let e=0;e<3;e++)m.box(-.01+e*.01,.063,.004,.0056,.004,.002,0xff4313);let h=m.finish(r),g=new X(b3());g.box(-.008,-.052,.005,.006,.0038,.001,7536529),g.box(.008,-.052,.005,.006,.0038,.001,6737663),g.finish(r),a.finish(r),o.finish(r);let _=new X(o.mat),v=new X(b3()),y=new X(t(0)),b=new _o;e.add(b),b.position.set(.047,.796,-.242),b.rotation.x=-.184,y.box(0,-.063,-.051,.313,.253,.096,1448739,null,.017);for(let e=0;e<5;e++){let t=(e-2)*.047;y.box(t,.032,.002,.042,.033,.022,526861,null,.005),b6(_,t,.032,.014,.025,.017,y6(513+e*101,513,100,65))}y.box(0,-.033,.003,.268,.072,.025,2895926,null,.007),y.box(0,-.033,.013,.259,.063,.014,329739,null,.004),b6(_,.004,-.024,.022,.172,.034,y6(526,581,493,102)),b6(_,.002,-.053,.022,.161,.013,y6(553,691,411,43));for(let e of[-.108,.109])y.pipe([e,-.029,.018],[e,-.029,.037],.018,4344144,24),y.ring([e,-.029,.037],g6,.015,.0017,9015448,20,5),y.pipe([e,-.029,.035],[e,-.029,.04],.014,m6,20),v.box(e-.004,-.02,.041,.002,.005,.001,0xff8d35);y.box(0,-.099,.002,.245,.045,.041,m6);for(let e=0;e<2;e++)y.box(0,-.09-e*.019,.022,.197,.006,.006,4673112),y.box(-.061+.092*e,-.09-e*.019,.029,.023,.012,.012,2435637),v.box(-.061+.092*e,-.09-e*.019,.035,.014,.002,.002,e?0xe3491f:6070738);y.finish(b),_.finish(b),v.finish(b),o.mat.map.anisotropy=4;let x=new K(0xfff9ea),S=new K,C=0,w=0,T=0;return(e,t,n,r)=>{let a=(e,t,a)=>r||!n?t:i(e,t,a,n);C=a(C,e.rpm||920,19),T=a(T,e.speed*3.6,25),w=a(w,.24+C*67e-6,6.2),s(C/8e3),c(T/180),l(.476+.02*(1-Math.exp(-t.age/22))+.023*e.throttle),u(w),p.visible=e.hand>.11,h.visible=e.rpm>6350,o.mat.color.copy(x).lerp(S.set(p6(t.opts.tint)),[.38,.1,.68,1][t.theme]),t.theme===3&&o.mat.color.multiplyScalar(1.29),d(e.mileage??t.metres??0)}}var w6=790549,T6=2632756,E6=1317152,eb=0xa2a3a4,tb=[0,0,1],nb=.162;function rb(t,n,r){let i=new rf;i.moveTo(.029,-.02),i.lineTo(.089,-.015),i.lineTo(.146,-.019),i.lineTo(.161,-.024),i.lineTo(.161,.024),i.lineTo(.111,.014),i.lineTo(.038,.023),i.lineTo(.029,-.02);for(let t of[.066,.094,.121]){let n=new nf;n.absarc(t,.001,.0077,0,e,!0),i.holes.push(n)}let a=new hp(i,{depth:.004,bevelEnabled:!0,bevelSegments:2,bevelSize:.001,bevelThickness:8e-4,curveSegments:6});for(let e=0;e<n;e++){let n=[-.16,Math.PI+.16,Math.PI*1.5][e];t.add(a,r?9273453:5528935,0,0,-.008,[0,0,n])}a.dispose()}function ib(t){let n=d3(192,192,n=>{n.fillStyle=`#10141b`,n.fillRect(0,0,192,192),n.strokeStyle=`#ff6234`,n.lineWidth=5,n.beginPath(),n.arc(96,96,85,0,e),n.stroke(),n.textAlign=`center`,n.fillStyle=`#f8e7ce`,n.font=`italic 87px "Russo One", Arial`,n.fillText(String(t.number).padStart(2,`0`),94,122,138),n.font=`bold 19px Arial`,n.fillText(`БАЛТЫМ`,96,151)}),r=new lu(new id(.023,32),new wl({map:n,color:0xabb1b6}));return r.position.z=.018,r}function ab(t,n,r){let i=new _o;t.add(i);let a=new X(n),o=r.model===1,s=o?0xe8b759:r.model===2?6343669:0xfa6824,c=(e,t,n,r,i=n)=>a.pipe([0,0,e],[0,0,t],n,r,32,i);c(-.116,-.049,.031,w6,.04);for(let e=0;e<6;e++)c(-.075+e*.006,-.072+e*.006,.041,T6);c(-.042,.003,.043,w6),rb(a,3,o),a.ring([0,0,0],tb,nb,.016,o?3025191:T6,96,12),a.ring([0,0,.009],tb,.149,.0017,527121,72,5),a.ring([0,0,.009],tb,.175,.0014,1382173,84,5);for(let t=0;t<118;t++){let n=t*e/118,r=.151;a.box(r*Math.cos(n),r*Math.sin(n),.0117,.0034,.0044,92e-5,t%2==0?0xb25834:8475716,[0,0,n+(t%2?.42:-.42)])}for(let e of[-1,1]){let t=e*.147;a.pipe([t,.034,-.002],[t,.014,.001],.013,T6,14,.019),a.pipe([t,.014,.001],[t,-.031,.001],.019,T6,14,.014)}for(let e of[-.011,.011])a.pipe([e-.002,.1617,0],[e+.002,.1617,0],.0165,E6,14);a.pipe([-.009,.162,0],[.009,.162,0],.0168,s,18),c(.002,.009,.043,o?4340023:2304049),a.ring([0,0,.01],tb,.041,.0017,6251888,40,5),c(.008,.015,.029,w6),a.ring([0,0,.016],tb,.025,.0017,eb,28,4);for(let t=0;t<6;t++){let n=(t+.5)*e/6,r=.034*Math.cos(n),i=.034*Math.sin(n);a.pipe([r,i,.008],[r,i,.013],.0039,eb,8),a.pipe([r,i,.013],[r,i,.0134],.0019,w6,6)}return a.finish(i),i.add(ib(r)),i}var ob=new bp(1,12,7);function sb(e,t,r,i){let a=new _o;e.add(a);let o=new X(r),s=(e,n,r,i,a,s,c,l=0,u=0,d=0)=>o.add(ob,c,e*t,n,r,[l,u*t,d*t],new W(i,a,s));s(.011,-.006,.024,.039,.048,.0195,E6,-.16,.15,.03),s(.021,-.011,.034,.03,.041,.014,4609126,-.23,.19,-.31);for(let e=0;e<4;e++){let t=.029-e*.0182,n=1-e*.039,r=e===0?-.003:e===3?-.004:0,i=e%2?2304562:2567734;s(.015+r,t,.024,.026*n,.0104,.0115,i,-.02,-.37,.095-e*.024),s(.024+r,t,.003,.012*n,.0103,.0225,i,.03,-.09),s(.008+r,t,-.015,.02*n,.0093,.0106,1382944,.05,.22),s(-.009+r,t,-.012,.011,.009,.01,E6,.05,.26),s(.024+r,t,.023,.012,.0066,.0095,4278096,-.18,-.29)}s(-.009,.001,.027,.015,.031,.014,2435891,-.12,-.45,.48),s(-.021,.024,.018,.0124,.024,.0118,T6,-.49,-.18,.24),s(-.024,.039,.008,.011,.014,.011,E6,-.43,-.12,.13),s(.012,-.046,.05,.031,.04,.025,2107186,-.56,.16,.21);for(let e of[0,1,2])s(.004+e*.006,-.009,.049,.0021,.012,.0025,e===2?i:0xa1a8af,-.17,.08,-.46);for(let e=0;e<3;e++)o.box(.013*t,-.053-e*.005,.07+e*.003,.053,.003,.0035,e===1?i:1185567,[-.57,.14*t,.08*t]);o.finish(a);let c=new X(r);c.pipe([0,0,0],[0,1,0],.059,1844273,16,.038),c.pipe([0,.85,0],[0,1.02,0],.041,3160131,16,.034),c.pipe([0,.872,0],[0,.887,0],.041,i,16,.04),c.pipe([0,.825,0],[0,.838,0],.042,0xa9afb6,16);for(let e=0;e<4;e++){let t=.1+e*.158;c.pipe([0,t,0],[0,t+.13,0],.062-t*.016,2239030,14,.05-t*.014)}let l=c.finish(e),u=new X(r);u.pipe([0,0,0],[0,1,0],.066,2239030,16,.059),u.pipe([0,.24,0],[0,.73,0],.065,2634301,16,.064),u.pipe([0,.61,0],[0,.666,0],.066,4344662,16);let d=u.finish(e),f=new X(r);f.add(ob,2370872,0,0,0,null,new W(.061,.063,.061));let p=f.finish(e),m=new W(.171*t,-.057,.506),h=new W,g=new W,_=new W(0,1,0),v=new W,y=new W,b=(e,t,n)=>{y.copy(n).sub(t),e.position.copy(t),e.scale.y=y.length(),e.quaternion.setFromUnitVectors(_,y.normalize())};return(e,r,i)=>{let o=e+(t<0?Math.PI-.095:.095),s=Math.cos(o)*nb,c=Math.sin(o)*nb;a.position.set(s,c,.001),r>0&&(a.position.lerp(i,r),a.position.z+=.075*Math.sin(Math.PI*r)),a.rotation.set(-.36*r,t*r*.51,e*.56*(1-r)),v.set(.012*t,-.065,.057).applyQuaternion(a.quaternion).add(a.position),y.copy(v).sub(m);let u=Math.max(.04,y.length());y.multiplyScalar(1/u),g.set(.32*t,-1,-.06),g.addScaledVector(y,-g.dot(y)).normalize();let f=(.297**2-.306**2+u*u)/(2*u),_=Math.sqrt(Math.max(4e-4,.297**2-f**2));h.copy(m).addScaledVector(y,f).addScaledVector(g,_),h.x=t*n(h.x*t,.141,.226),p.position.copy(h),b(d,m,h),b(l,h,v)}}function cb(e,t){let n=new X(t);for(let e of[-1,1]){let t=-.329+.105*e,r=[t,.595,-.173],i=[t-.019*e,.615,.32];n.pipe(i,r,.099,2107703,18,.078),n.pipe([t-.011*e,.61,.193],[t-.002*e,.597,-.126],.095,2305597,18,.083),n.pipe([t-.013*e,.7,.17],[t,.676,-.128],.003,5265766,6),n.add(ob,2107703,...r,null,new W(.078,.077,.087)),n.pipe(r,[t,.396,-.386],.077,1910322,15,.049);for(let e=0;e<3;e++)n.pipe([t,.625-e*.012,-.239-e*.007],[t,.615-e*.012,-.243-e*.007],.039,2107702,10);n.pipe([t,.393,-.41],[t,.463,-.531],.048,1185824,14,.043)}let r=n.finish(e);return e=>{r.position.z=-.011*e.brake-.003*e.throttle}}function lb(e,t,r,a,o){let s=new _o;e.add(s),s.position.set(-.329,.882,-.108),s.rotation.x=-.34;let c=ab(s,t,r),l=new _o;s.add(l);let u=new _o;e.add(u);let d=cb(u,t),f=sb(l,-1,t,0xeb531f),p=sb(l,1,t,0xeb531f),m=0,h=0,g=0,_=0,v=0,y=new W,b=new W,x=s.quaternion.clone().invert(),S=(e,t,n,r)=>e.set(0,n,r).applyQuaternion(t.quaternion).add(t.position).sub(s.position).applyQuaternion(x);return(e,t,r,s)=>{let x=-(e.steerL+e.steerR)*2.27;if(m=s||!r?x:i(m,x,33,r),c.rotation.z=m,u.visible=l.visible=t.opts.hands!==!1,!l.visible)return;d(e);let C=.98*Math.tanh(m/.98);g=s||!r?C:i(g,C,24,r),s&&(_=0),_=e.shift>0?.17:Math.max(0,_-r);let w=n(e.hand*2.6),T=_>0?1:w;(h=s?T:i(h,T,T>h?23:14,r))<.001&&(h=0),w>0?v=_>0?i(v,1,30,r):1:_>0&&(v=i(v,0,28,r)),h&&(S(y,a,.143,.028),S(b,o,.171,-.115),y.lerp(b,v)),f(g,0),p(g,h,y)}}function ub(e){let t={...e.cabinLight.uniforms,interiorGrain:{value:e.normal},glowColor:{value:new K},cold:{value:new K},carFrame:{value:new ua},outside:{value:new W},poleLight:{value:new W},dusk:e.ice.dusk},n=(e=0)=>{let n=new am({vertexColors:!0,side:2,shininess:19,specular:2369073});return n.customProgramCacheKey=()=>`baltym-interior`,n.onBeforeCompile=n=>{Object.assign(n.uniforms,t,{timber:{value:e}}),n.vertexShader=`varying vec3 part,localPoint,lampCoord;uniform mat4 trimView; uniform vec4 carFrame;
`+n.vertexShader.replace(`#include <project_vertex>`,`
       #include <project_vertex>
       part=position;
       vec3 point=(modelMatrix*vec4(transformed,1.)).xyz;
       lampCoord=(trimView*vec4(point,1.)).xyz*.5+.5;
       point.xz-=carFrame.xy;
       localPoint=vec3(dot(point.xz,carFrame.zw),point.y,dot(point.xz,vec2(-carFrame.w,carFrame.z)));
     `),n.fragmentShader=`
       varying vec3 part,localPoint,lampCoord;
       uniform highp sampler2DShadow trimShade;
       uniform vec2 softness;
       float litSurface(){
         if(softness.y==0.)return 1.;
         vec3 t=lampCoord;
         t.z-=softness.x*.48;
         vec2 a=vec2(.92,.46)*softness.x;
         vec2 b=vec2(-a.y,a.x);
         return .25*(texture(trimShade,t+vec3(a,0.))+texture(trimShade,t-vec3(a,0.))+
             texture(trimShade,t+vec3(b,0.))+texture(trimShade,t-vec3(b,0.)));
       }
       uniform vec3 glowColor,cold,outside,poleLight;
       uniform vec4 carFrame;
       uniform float dusk,timber;
       uniform sampler2D interiorGrain;
     `+n.fragmentShader.replace(`#include <opaque_fragment>`,`
       vec3 p=localPoint;
       vec3 wn=inverseTransformDirection(normal,viewMatrix);
       vec3 n=vec3(dot(wn.xz,carFrame.zw),wn.y,dot(wn.xz,vec2(-carFrame.w,carFrame.z)));
       float grain=texture2D(interiorGrain,part.xy*2.56+part.z*vec2(1.68,2.13)).g*2.-1.;
       float tint=pow(max(0.,1.-max(0.,dot(normal,normalize(vViewPosition)))),3.);
       float seal=.65+.35*smoothstep(.53,.91,p.y);
       float sun=max(0.,dot(n,outside));
       vec3 intercept=p+outside*max(0.,(1.206-p.y)/max(.14,outside.y));
       float aperture=1.-smoothstep(.54,.68,abs(intercept.x));
       float gate=smoothstep(.18,.33,-intercept.z)*aperture+smoothstep(.56,.79,abs(intercept.x))*.47;
       float incident=litSurface();
       float daylight=mix(1.,.12+.88*incident,step(.5,softness.y));
       float light=(.08+.84*sun)*mix(gate,.52+.48*gate,step(.5,softness.y))*daylight;
       vec3 from=poleLight-p;
       float passing=max(.0,1.-length(from)/25.);
       float local=mix(1.,.04+.96*incident,step(.5,-softness.y));
       float pool=(.13+.87*max(.0,dot(n,normalize(from))))*passing*passing*4.9*local;
       float panel=1.-smoothstep(.08,.48,length(p-vec3(-.334,.914,-.265)));
       float radio=1.-smoothstep(.064,.38,length(p-vec3(.036,.78,-.235)));
       float rim=(.017+.04*dusk)*tint;
       float sparkle=max(0.,grain)*.93;
       vec3 upholstery=diffuseColor.rgb;
       if(timber>.5){
        float line=sin(p.y*564.+8.*sin(p.x*27.+p.z*6.)+6.*sin(p.y*46.+p.x*7.));
        upholstery*=1.+.15*line+grain*.35;
       }
       float strength=.59+.23*max(0.,n.y);
       outgoingLight=outgoingLight*(1.-dusk*.51)*(.32+.1*daylight)+upholstery*(.19+light*1.58)*(1.-dusk*.82);
       outgoingLight+=vec3(1.,.54,.26)*pool*(upholstery+.015)*(.29+dusk*.95);
       outgoingLight+=cold*(.36+.42*light)*(upholstery+.008)*strength;
       outgoingLight+=cold*rim*(.39+max(n.y,0.));
       vec3 ray=normalize(from);
       vec3 eye=normalize(vec3(-.315,1.162,.267)-p);
       float polished=pow(max(.0,dot(n,normalize(ray+eye))),20.+24.*upholstery.r);
       outgoingLight+=vec3(.99,.74,.51)*pool*(.007+polished*(.015+upholstery.r*.24))*dusk;
       outgoingLight+=glowColor*.012*tint*panel;
       outgoingLight+=glowColor*(panel*panel+radio*radio*.61)*(.005+.047*max(n.y,.0))*(.55+upholstery);
       outgoingLight*=seal*(1.+.39*grain+sparkle*.33);
       #include <opaque_fragment>
     `)},n},r=new K(6388116),i=new K(4740714);return{material:n,update(n,a){let o=Math.sin(n.yaw),s=Math.cos(n.yaw);t.carFrame.value.set(n.x,n.z,s,o);let c=a.lighting.sun;t.outside.value.set(c.x*s+c.z*o,Math.max(.31,c.y),-c.x*o+c.z*s).normalize();let l=a.closeLamps?.[0];if(l){let e=l.x-n.x,r=l.z-n.z;t.poleLight.value.set(e*s+r*o,l.h,-e*o+r*s)}else t.poleLight.value.set(0,120,0);t.cold.value.copy(r).lerp(i,e.ice.dusk.value),t.glowColor.value.set(p6(a.opts.tint)).multiplyScalar([.18,.04,.48,1.18][a.theme])}}}var db=2567478,fb=4014665,pb=1383202,mb=461584,hb=0xb6bdc3,gb=[0,0,1];function _b(e,t,n,r,i=.127,a=.061,o=!1){if(o){let i=a*.62;e.pipe([t,n,r-.01],[t,n,r+.004],i,mb,28),e.ring([t,n,r+.005],gb,i,.005,5396055,26,5);for(let a=-3;a<=3;a++){let o=a*i*.25;e.box(t,n+o,r+.006,Math.sqrt(i*i-o*o)*1.93,.003,.005,fb,[-.12,0,0])}e.box(t,n,r+.012,.004,i*1.92,.006,fb)}else{e.box(t,n,r-.012,i,a,.036,fb,null,.007),e.box(t,n,r+.006,i-.009,a-.009,.008,mb);for(let o=-2;o<=2;o++)e.box(t,n+o*a*.154,r+.012,i-.012,.003,.009,5198680,[-.25,0,0]);for(let o of[-.31,-.13,.13,.31])e.box(t+o*i,n,r+.012,.002,a-.014,.006,db);e.box(t-.013,n,r+.018,.02,.006,.012,0xb2b1af,null,.002)}}function vb(t,n,r){let i=r.model===1;t.box(0,.748,-.457,1.458,.127,.389,pb,null,.026);for(let e of[-1,1]){t.box(e*.392,.386,-.08,.535,.021,.986,1317155),t.box(e*.398,.4,-.274,.481,.013,.523,988703);for(let n=0;n<21;n++)t.box(e*.398+(n-10)*.021,.408,-.273,.006,.006,.467,2369585)}t.box(0,.512,-.56,1.39,.307,.118,pb);for(let[e,n,r]of[[-.493,.065,.063],[-.35,.069,.068],[-.209,.047,.106]]){t.pipe([e,.69,-.47],[e,.482,-.433],.009,hb,8),t.box(e,.472,-.431,n,r,.021,3422270,[-.42,0,0],.008);for(let r=-2;r<=2;r++)t.box(e,.48+r*.01,-.415-r*.005,n-.01,.004,.004,mb,[-.42,0,0])}t.box(0,.866,-.491,1.468,.081,.312,db,null,.02);for(let[e,n]of[[.336,.792],[-.666,.124]])t.box(e,.863,-.345,n,.084,.195,db,null,.016),t.box(e,.847,-.262,n,.017,.051,fb,null,.006);t.box(-.328,.895,-.443,.535,.202,.267,pb,null,.027),t.box(-.328,.977,-.384,.52,.04,.213,db,[.037,0,0],.016),t.box(-.329,.756,-.307,.554,.134,.187,1053723,null,.024),t.box(-.329,.729,-.242,.193,.129,.122,db,null,.021),t.pipe([-.329,.791,-.281],[-.329,.865,-.136],.045,pb,22);for(let e of[-1,1]){t.pipe([-.33,.832,-.167],[-.33+e*.166,.841,-.174],.008,2698546),t.pipe([-.33+e*.14,.841,-.174],[-.33+e*.185,.844,-.164],.012,pb,12,.014),t.pipe([-.33+e*.161,.843,-.17],[-.33+e*.164,.843,-.169],.0127,0xc2c6c9,12);for(let n=-6;n<=6;n++){let r=e*.357+n*.031;t.box(r,.908,-.561,.023,.003,.059,mb,[-.07,-.08*e,0]),t.box(r,.909,-.56,.022,.002,.003,fb)}t.box(e*.564,.73,-.255,.017,.038,.024,mb),t.pipe([e*.564,.737,-.241],[e*.564,.737,-.236],.004,hb,6)}t.pipe([-.589,.996,-.304],[-.069,.996,-.304],.002,fb,5),t.box(.416,.777,-.249,.382,.128,.053,mb,null,.014),t.box(.416,.777,-.221,.368,.116,.015,db,null,.006),t.box(.416,.749,-.212,.349,.007,.008,4870228),t.box(.416,.804,-.209,.055,.02,.01,pb),t.pipe([.416,.804,-.205],[.416,.804,-.198],.009,hb,12),t.box(.416,.804,-.197,.002,.009,.002,mb),t.box(.42,.622,-.231,.429,.022,.125,db,[-.21,0,0],.007),t.box(.42,.634,-.172,.427,.026,.014,fb),i&&(n.box(.406,.788,-.207,.365,.111,.006,7881512),t.pipe([.204,.717,-.199],[.607,.717,-.199],.003,hb,5),t.pipe([.204,.847,-.199],[.607,.847,-.199],.003,hb,5)),_b(t,-.65,.837,-.249,.103,.068,i),_b(t,.656,.837,-.249,.103,.068,i);for(let e of[-.002,.119])_b(t,e,.898,-.251,.113,.064,i);t.pipe([.24,.886,-.261],[.24,.886,-.234],.034,mb,30),t.ring([.24,.886,-.233],gb,.033,.002,9147030,32);for(let n=0;n<12;n++){let r=n*e/12;t.box(.24+.027*Math.sin(r),.886+.027*Math.cos(r),-.232,.002,.004,.001,hb,[0,0,-r])}t.pipe([.24,.886,-.231],[.259,.902,-.231],.0013,hb,5),t.pipe([.24,.886,-.23],[.227,.891,-.23],.0016,0xdb7032,5)}function yb(e,t,n,r){let i=n*.719,a=r?6435871:3817803;e.box(i,.63,-.14,.065,.477,.963,db,null,.02),e.box(i,.854,-.121,.089,.049,.932,1383201,null,.015),e.box(i,.889,-.092,.069,.026,.821,3160129,null,.011),e.box(i,.881,-.115,.048,.009,.869,mb),e.box(i-n*.041,.704,-.134,.015,.181,.883,pb,null,.006),t.box(n*.667,.816,-.14,.009,.036,.871,a);for(let t of[.785,.847])e.pipe([n*.66,t,-.573],[n*.66,t,.297],.0031,0x9ba2ac,6);for(let t=0;t<21;t++)e.box(n*.676,.692,-.54+t*.041,.005,.114,.003,fb),e.box(n*.679,.53,-.54+t*.041,.004,.075,.003,fb);e.box(n*.656,.652,-.032,.066,.049,.324,fb,null,.015);for(let t of[-.15,.092])e.pipe([n*.666,.668,t],[n*.607,.73,t+.026],.018,3027769,9),e.pipe([n*.607,.728,t+.026],[n*.604,.728,t+.026],.007,9804710,6);e.box(n*.61,.734,-.006,.037,.032,.268,db,null,.014),e.box(n*.662,.742,-.285,.02,.069,.139,mb,null,.009),e.pipe([n*.651,.728,-.336],[n*.628,.754,-.245],.008,hb,9),e.pipe([n*.655,.722,-.333],[n*.646,.727,-.334],.016,7830916,10),e.pipe([n*.684,.663,-.347],[n*.65,.663,-.347],.028,4343628,16),e.pipe([n*.651,.663,-.347],[n*.638,.597,-.289],.009,r?hb:fb,8),e.pipe([n*.638,.597,-.289],[n*.603,.597,-.289],.016,3159356,14),e.pipe([n*.712,.876,.164],[n*.712,.927,.164],.006,hb,7),e.pipe([n*.712,.909,.164],[n*.712,.929,.164],.01,mb,9);let o=(e,t,r=0)=>[n*(.74-(e-.854)*.229+r),e,t];e.quad(o(.852,-.667),o(.852,-.554),o(1.33,-.065),o(1.33,-.164),pb),e.pipe(o(.893,-.592),o(1.307,-.132),.015,mb,8),e.pipe(o(.897,-.592),o(.916,.297),.014,mb,8),e.box(n*.711,.65,.776,.062,.515,.96,pb,null,.022),e.box(n*.682,.858,.753,.046,.089,.912,db,null,.008),t.box(n*.651,.818,.748,.014,.031,.899,a),e.pipe([n*.648,.787,.307],[n*.648,.787,1.192],.002,hb,6),e.box(n*.638,.698,.716,.054,.06,.352,fb,null,.014),e.box(n*.663,.715,.477,.026,.065,.139,mb,null,.012),e.pipe([n*.652,.704,.442],[n*.631,.725,.514],.007,hb,8),e.box(n*.648,1.281,.735,.06,.066,.936,db,null,.012),e.pipe([n*.554,.432,.307],[n*.554,1.276,.307],.032,pb,14),e.pipe([n*.553,1.009,.307],[n*.553,1.024,.307],.033,mb,14),e.pipe([n*.554,1.271,.313],[n*.212,1.095,.534],.036,db,12),e.pipe([n*.727,.87,-.642],[n*.629,1.322,-.151],.031,1514532,12,.023),e.pipe([n*.731,.884,-.614],[n*.628,1.341,-.121],.013,fb,9),e.pipe([n*.625,1.296,-.211],[n*.626,1.298,.374],.042,db,10),e.box(n*.684,1.076,.254,.056,.443,.124,pb,[0,0,.21*n],.015),e.box(n*.602,1.265,.066,.042,.099,.301,1712165,null,.011),e.pipe([n*.584,1.234,-.016],[n*.584,1.234,.138],.013,fb,10);for(let t of[-.016,.138])e.pipe([n*.584,1.234,t],[n*.625,1.271,t],.012,pb,9)}function bb(e){let t=2370357,n=1185825,r=0xc5361c,i=.345;e.box(i,.838,.214,.435,.511,.132,n,[.2,0,0],.045),e.box(i,.86,.153,.315,.419,.1,t,[.2,0,0],.032),e.box(i,1.143,.257,.239,.196,.144,n,[.2,0,0],.043),e.box(i,1.143,.192,.17,.143,.026,t,[.2,0,0],.011);for(let t=0;t<9;t++)e.box(i,.692+t*.032,.065+t*.0065,.239,.006,.009,db,[.2,0,0],.002);for(let t of[-1,1]){let a=i+t*.173;e.box(a,.844,.106,.09,.384,.158,n,[.2,.18*t,0],.037),e.box(a,.648,.042,.098,.107,.367,n,[0,0,0],.036),e.pipe([a,.694,-.119],[a,.697,.171],.003,fb,6),e.pipe([a,.696,-.002],[a,1.013,.066],.003,fb,6),e.box(i+t*.091,1.02,.125,.095,.042,.022,mb,[.21,0,0],.011);let o=(e,n,r)=>[i+t*e,n,r];e.quad(o(.064,1.026,.112),o(.11,1.026,.112),o(.135,.71,.042),o(.083,.71,.042),r),e.quad(o(.083,.71,.042),o(.135,.71,.042),o(.095,.641,-.052),o(.047,.641,-.052),r),e.box(i+t*.1,.878,.079,.05,.044,.009,mb,[.2,0,t*.083],.003),e.box(i+t*.1,.878,.072,.044,.022,.006,fb,[.2,0,t*.083]),e.box(i+t*.1,.878,.068,.032,.009,.003,hb,[.2,0,t*.083])}e.box(i,.644,-.05,.106,.034,.055,mb,null,.012),e.pipe([i,.635,-.046],[i,.666,-.053],.029,0xd84224,16)}function xb(e,t,n){let r=n.rear,i=-.077,a=-.171;t.box(i,1.258,-.18300000000000002,.213,.068,.023,mb,null,.01),t.pipe([i,1.282,-.188],[i,1.348,-.142],.008,mb,9),t.box(i,1.316,-.144,.059,.038,.04,db,null,.007),t.box(-.105,1.221,-.17600000000000002,.019,.008,.012,2173235);let o=new X(new wl({map:r,side:2}));o.quad([-.176,1.231,a],[.022000000000000006,1.231,a],[.022000000000000006,1.285,a],[-.176,1.285,a],0xffffff,[[.988,.03],[.012,.03],[.012,.97],[.988,.97]]);for(let e of[-1,1]){let t=(t,n)=>[e*.917+t*.982+.002*e,.998+n,-.491+e*.189*t],n=e<0?.988:.49,r=e<0?.51:.012;o.quad(t(-.073,-.038),t(.073,-.038),t(.073,.038),t(-.073,.038),0xffffff,[[n,.06],[r,.06],[r,.94],[n,.94]])}o.finish(e)}function Sb(e,t,r){let i=new _o;e.add(i),i.position.set(-.077,1.224,-.176);let a=new X(t);a.pipe([0,0,0],[0,-.05,0],.001,3154978,5),a.ring([0,-.054,0],gb,.005,.001,9803675,12,4),a.box(0,-.084,0,.036,.054,.005,mb,null,.004),a.finish(i);let o=new X(b3({map:d3(128,192,e=>{e.fillStyle=`#182738`,e.fillRect(0,0,128,192),e.strokeStyle=`#ae5623`,e.lineWidth=7,e.strokeRect(0,0,128,192),e.fillStyle=`#ff6d2b`;for(let t=0;t<3;t++)e.fillRect(21+30*t,14,25,16);e.fillStyle=`#fff7d4`,e.textAlign=`center`,e.font=`italic bold 70px Arial`,e.fillText(String(r.number).padStart(2,`0`),64,109,108),e.font=`bold 19px Arial`,e.fillText(`УРАЛ`,64,145)}),color:9342347}));o.quad([-.017,-.109,.003],[.017,-.109,.003],[.017,-.059,.003],[-.017,-.059,.003]),o.finish(i);let s=0,c=0,l=0,u=0;return(e,t,r,a)=>{r&&(s=c=l=u=0);let o=Math.max(1,Math.ceil(t*120)),d=t/o;for(let t=0;t<o;t++)c+=d*(58*(n(-e.roll*9,-.59,.59)-s)-4.3*c),u+=d*(58*(n(-e.pitch*11,-.5,.5)-l)-4.5*u),s+=d*c,l+=d*u;i.rotation.set(a?l:0,s*.4,a?s:0)}}function Cb(e,t,n){let r=new _o;e.add(r);let a=ub(t),o=a.material(),s=new X(o),c=new X(a.material(+(n.model===1)));vb(s,c,n),bb(s);for(let e of[-1,1])yb(s,c,e,n.model===1);xb(r,s,t),s.box(0,1.34,.32,1.306,.065,.98,2106412);for(let e of[-1,1])s.box(e*.352,1.309,-.083,.419,.026,.155,db,[.16,0,0],.011),s.box(e*.352,1.293,-.117,.217,.006,.072,mb),s.box(e*.333,.55,.185,.415,.144,.48,mb,null,.039),s.box(e*.35,.593,.112,.293,.084,.413,pb,null,.031);s.box(0,.536,.118,.256,.155,.668,1382688,null,.02),s.box(0,.621,.016,.189,.038,.179,2436402,null,.012);let l=new X(o);l.pipe([0,0,0],[0,.132,.032],.009,hb,10);for(let e=0;e<5;e++){let t=e*.012;l.pipe([0,t,t*.21],[0,t+.016,(t+.016)*.21],.067-.009*e,db,15,.053-.01*e)}l.pipe([0,.118,.028],[0,.148,.039],.026,mb,16,.032),l.pipe([0,.148,.039],[0,.164,.042],.032,4344142,16,.023),l.pipe([0,.164,.042],[0,.165,.043],.018,1251100,16);let u=l.finish(r);u.position.set(-.005,.644,-.016);let d=d3(128,128,e=>{e.fillStyle=`#20242b`,e.fillRect(0,0,128,128),e.fillStyle=e.strokeStyle=`#fff5d3`,e.lineWidth=5,e.textAlign=`center`,e.font=`bold 28px Arial`;for(let t=0;t<3;t++){let n=30+34*t;e.fillText(1+2*t,n,40),e.fillText(t===2?`R`:2+2*t,n,109),e.fillRect(n-2,46,5,38)}e.fillRect(30,62,68,5)}),f=new lu(new id(.0161,32),new wl({map:d,color:9671050}));f.rotation.x=-Math.PI/2,f.position.set(0,.1657,.043),u.add(f);let p=new X(o);p.pipe([0,0,0],[0,.13,-.081],.011,hb,10),p.pipe([0,.088,-.055],[0,.205,-.128],.017,db,14),p.pipe([0,.189,-.119],[0,.201,-.127],.018,0xc03922,14),p.pipe([0,.205,-.128],[0,.214,-.134],.009,hb,14);let m=p.finish(r);m.position.set(-.11,.562,.132),s.finish(r),c.finish(r);let h=C6(r,a.material,n),g=lb(r,o,n,u,m),_=Sb(r,o,n);r.traverse(e=>{e.isMesh&&e.layers.enable(3)});let v=!1,y=0,b=0;return{group:r,update(e,t,n,o){r.visible=t;let s=!v||n?.first;if(v=t,!t)return;a.update(e,n),h(e,n,o,s),_(e,o,s,n.opts.motion!==!1);let c=e.gear,l=c<0?-.22:c<3?.15:c<5?0:-.15,d=c%2==0||c<0?.22:-.22;y=s?l:i(y,l,15,o),b=s?d:i(b,d,14,o),u.rotation.set(b,0,y),m.rotation.x=e.hand*.53,g(e,n,o,s)}}}function wb(e,t){let r={value:.12};t.poles??(t.poles={value:[new W(0,120,0),new W(0,120,0)]});for(let n of[`paint`,`glass`,`metal`]){let i=e[n].mat,a=i.onBeforeCompile,o=i.customProgramCacheKey();i.customProgramCacheKey=()=>o+`-winter-`+n,i.onBeforeCompile=function(e,i){a.call(this,e,i),Object.assign(e.uniforms,{salt:r,iceGrain:{value:t.disp},poles:t.poles}),e.vertexShader=`varying vec3 localPanel;
`+e.vertexShader.replace(`#include <project_vertex>`,`
       #include <project_vertex>
       localPanel=position;
     `),e.fragmentShader=`
       uniform float salt;
       uniform vec3 poles[2];
       uniform sampler2D iceGrain;
       varying vec3 localPanel;
     `+e.fragmentShader.replace(`#include <opaque_fragment>`,`
       vec3 p=localPanel;
       vec3 wn=inverseTransformDirection(normal,viewMatrix);
       vec3 ray=normalize(cameraPosition-lampPoint);
       vec2 grainUV=p.xz+vec2(.47,-.615)*p.y;
       float grit=texture2D(iceGrain,grainUV*2.8).r;
       float dust=texture2D(iceGrain,grainUV*.67).r;
       float snow=0.;
       ${n===`glass`?`
          float y=(p.y-.866)*2.09;
          float edge=min(y,1.-y);
          float rear=step(1.022,p.z);
          float strip=.751-.113*y-abs(p.x);
          if(rear>.5&&strip>-.01)edge=min(edge,strip*1.37);
          float thaw=1.-smoothstep(.03,.155,edge+.145*(grit-.48)+.18*(dust-.43));
          snow=thaw*(.21+.31*salt)+.036*smoothstep(.55,.77,grit);
          outgoingLight+=vec3(.005,.009,.016)*max(y,0.);
       `:`
          float arch=abs(min(abs(p.z+1.128),abs(p.z-1.296)));
          float kick=(1.-smoothstep(.25,.756,arch))*smoothstep(.724,.823,abs(p.x));
          float rim=smoothstep(.49,.69,abs(p.x))*(1.-smoothstep(.68,.74,abs(p.x)));
          float gutter=smoothstep(1.26,1.33,p.y)*rim;
          float top=smoothstep(.762,.868,p.y)*max(.0,wn.y);
          float grime=1.-smoothstep(.145,.54+.24*kick,p.y);
          float patches=smoothstep(.527,.724,grit*.68+dust*.32);
          float frosting=patches*(.094*top+.41*gutter+.68*grime);
          snow=(grime*(.04+.186*grit)+frosting+gutter*.057)*(.27+.95*salt);
          outgoingLight=mix(outgoingLight,outgoingLight*(.925+grit*.14),.43);
       `}
       vec3 frost=mix(vec3(.72,.79,.89),vec3(.09,.128,.21),dusk);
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
       #include <opaque_fragment>
     `)}}return(e,t,a)=>{if(a){r.value=.08;return}let o=.18+n(e.off*.76+e.spin*.43+Math.abs(e.beta)*.46)*n(e.speed/9)*.77;r.value=i(r.value,o,o>r.value?1.12:.067,t)}}function Tb(e){e.customProgramCacheKey=()=>`baltym-lenses`,e.onBeforeCompile=e=>{e.vertexShader=`varying vec2 lensUV;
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
   `)}}var Eb=e=>(e?.layers.enable(2),e),e8=`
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
 }`,t8=class{constructor(){let e=new ed(1,1,ut);e.compareFunction=515,e.minFilter=e.magFilter=nt,this.target=new fa(1,1,{depthTexture:e,generateMipmaps:!1}),this.camera=new Sh(-1,1,1,-1,.25,152),this.camera.layers.set(2),this.depthMaterial=new sm({side:2,colorWrite:!1}),this.uniforms={localDepth:{value:e},sunProjection:{value:new ha},penumbra:{value:new U}},this.light=new W,this.center=new W}disable(){this.uniforms.penumbra.value.y=0}draw(e,t,n){if(!n){this.disable();return}let{renderer:r,scene:i,show:a}=e,o=this.camera,s=e.lighting.sun,c=n===2?1280:768,l=a?11:n===2?28:20,u=2*l/c,d=this.uniforms.sunProjection.value;this.light.set(s.x,Math.max(.31,s.y),s.z).normalize();let f=a?0:Math.min(6.2,t.speed*.29),p=this.center.set(t.x+Math.sin(t.yaw-t.beta)*f,0,t.z-Math.cos(t.yaw-t.beta)*f);o.position.copy(this.light).multiplyScalar(76),o.lookAt(0,0,0),o.updateMatrixWorld(),p.applyMatrix4(o.matrixWorldInverse),p.x=Math.round(p.x/u)*u,p.y=Math.round(p.y/u)*u,p.applyMatrix4(o.matrixWorld),o.position.add(p),o.left=o.bottom=-l,o.right=o.top=l,o.updateProjectionMatrix(),o.updateMatrixWorld(),d.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),this.target.setSize(c,c);let m=i.overrideMaterial;i.overrideMaterial=this.depthMaterial,r.setRenderTarget(this.target),r.render(i,o),r.setRenderTarget(null),i.overrideMaterial=m,this.uniforms.penumbra.value.set((a?1.64:1.18)/c,[.46,.38,.48,.19][e.theme])}},n8=[0xf5f5ec,4474955,0xda9247,0xced4dc];function r8(t,n,r){let i=new X(n),a=r?20:36,o=1711394,s=n8[t],c=1646118,l=[1,0,0],u=(e,t,n,r,o=n,s=a,c=!1)=>i.pipe([e,0,0],[t,0,0],n,r,s,o,c);if(u(-.105,-.081,.27,o,.298,a,!0),u(-.081,.075,.298,2501681,.298,a,!0),u(.075,.106,.298,o,.273,a,!0),u(.106,.111,.273,2106153,.239,a,!0),u(.111,.105,.239,o,.195,a,!0),u(-.105,-.104,.27,o),u(-.07,.101,.198,c,.198,a,!0),u(-.07,-.052,.198,c),u(.008,.022,.145,6711403),u(.022,.046,.085,3751234),u(.046,.084,.058,s),u(.084,.094,.027,c),u(.052,.104,.187,s,.196,a,!0),i.ring([.105,0,0],l,.197,.009,s,a,5),!r){i.ring([.11,0,0],l,.214,.0025,3949383,a,4),i.ring([.109,0,0],l,.255,.002,3619648,a,4),i.ring([.027,0,0],l,.133,.003,0x9eabb1,a,4);for(let t=0;t<42;t++){let n=e*t/42,r=Math.cos(n),a=Math.sin(n);i.box(0,r*.297,a*.297,.164,.004,.015,1119514,[n,t%2?.29:-.29,0]),i.box(.085,r*.295,a*.295,.038,.006,.021,1185306,[n,0,-.72])}}let d=[10,6,8,18][t],f=[.032,.045,.037,.023][t];for(let n=0;n<d;n++){let a=n*e/d,o=(e,t,n)=>[e,t*Math.cos(a)-n*Math.sin(a),t*Math.sin(a)+n*Math.cos(a)],c=t===3?.028:0,l=[o(.083,.049,-f*.5),o(.106,.188,c-f*.44),o(.106,.188,c+f*.44),o(.083,.049,f*.5)];i.face(l,s);for(let e of[1,-1])i.quad(o(.06,.049,e*f*.5),o(.082,.188,c+e*f*.44),o(.106,.188,c+e*f*.44),o(.083,.049,e*f*.5),s);t===0&&!r&&i.quad(o(.09,.085,-.004),o(.104,.172,-.004),o(.104,.172,.004),o(.09,.085,.004),0xa0a5a3)}for(let t=0;t<4;t++){let n=t*e/4+.76,r=.043*Math.cos(n),a=.043*Math.sin(n);i.pipe([.082,r,a],[.092,r,a],.009,c,6)}return i.make()}function i8(e,t,n,r,i,a){let o=r8(t.wheels,i,a),s=[];for(let[t,a]of[-n,r].entries())for(let n of[-1,1]){let r=new _o;r.position.set(n*(t?.755:.762),.299,a);let c=Eb(new lu(o,i));c.scale.x=n,r.add(c),e.add(r),s.push({pivot:r,w:c,front:t===0,side:n})}return e=>{for(let{pivot:t,w:n,front:r,side:i}of s)t.rotation.set(0,r?-(i<0?e.steerL:e.steerR):0,(r?.066:.014)*i,`YXZ`),n.rotation.x=r?e.frontSpin:e.rearSpin}}var a8=`#fff9e8`,o8=`#101a28`,s8=`#ff381a`,c8=(e,t,...n)=>{e.beginPath(),e.moveTo(...n[0]);for(let t=1;t<n.length;t++)e.lineTo(...n[t]);e.closePath(),e.fillStyle=t,e.fill()},l8=(e,t,n,r,i,a=a8,o=1200,s=!1)=>{e.save(),e.fillStyle=a,e.textAlign=`center`,e.textBaseline=`middle`,e.font=i+`px "Russo One", Arial, sans-serif`,e.translate(n,r),s&&e.transform(1,0,-.17,1,0,0),e.fillText(t,0,0,o),e.restore()};function u8(e,t,n,r,i){e.save(),e.translate(t,n),e.scale(r,r);for(let t=0;t<3;t++){let n=34*t;c8(e,i,[n,40],[n+26,0],[n+51,0],[n+25,40])}e.restore()}function d8(e,t=!1){let n=t?.5:1;return d3(2048*n,1024*n,t=>{t.scale(n,n);let r=String(e.number).padStart(2,`0`),i=e.paint===1||e.paint===4,a=i?s8:a8,o=e.paint===7||e.paint===5;for(let n=0;n<2;n++){t.save(),t.translate(0,384*n),t.beginPath(),t.rect(0,0,2048,384),t.clip(),n&&(t.translate(2048,0),t.scale(-1,1));let s=(e,r,i,a,o,s,c=!0)=>{t.save(),t.translate(r,i),n&&t.scale(-1,1),l8(t,e,0,0,a,o,s,c),t.restore()};if(e.vinyl===0)c8(t,o8,[-30,303],[950,296],[1390,-5],[2050,-5],[2050,103],[1810,106],[1410,362],[-30,350]),c8(t,a,[-20,265],[916,258],[1295,-20],[1467,-20],[1008,310],[-20,320]),c8(t,a,[1050,309],[1488,-3],[1545,-3],[1097,309]),c8(t,i?a8:`#ff9b26`,[1124,310],[1575,-8],[1631,-8],[1176,310]),c8(t,a,[1198,310],[1434,147],[1388,239],[1306,310]),s(`URAL`,1738,64,87,a8,312),s(`ICE SERIES`,1896,118,22,a8,154),s(`БАЛТЫМ`,1102,331,30,a8,266),s(`DRIFT`,1335,329,31,`#ffb52d`,160),u8(t,35,79,.71,a),s(`RACING`,80,128,21,a,91);else if(e.vinyl===1){c8(t,o8,[0,157],[2048,123],[2048,225],[0,258]);for(let e of[0,111])c8(t,a,[0,143+e],[2048,109+e],[2048,119+e],[0,153+e]);s(`ЖИГУЛИ`,1186,183,59,a8,333)}else if(e.vinyl===3){let e=l(2026);for(let n=0;n<68;n++){let r=1880*e(),i=430*e();c8(t,[`#020e2b`,`#6812dd`,`#00dedb`,`#d4ee51`,a8,`#1b1741`][n%6],[r,i],[r+20+250*e(),i-25],[r+390,i-370*e()])}s(`СЕВЕР`,1180,191,76,a8,260)}e.vinyl!==2&&(t.fillStyle=o8,t.beginPath(),t.roundRect(655,79,246,208,10),t.fill(),t.fillStyle=a8,t.fillRect(661,111,234,170),s(`ICE DRIFT`,777,97,24,a8,192),s(r,775,211,174,o8,211),s(`SPORT`,555,119,36,o?a8:a,115),s(`BALTYM`,570,157,23,o?a8:a,106),t.fillStyle=a,t.fillRect(519,139,104,3),s(`LADA`,394,60,32,a,120),s(`URAL    •    66`,609,335,22,a8,172));let c=l(300+n);for(let e=0;e<3500;e++){let e=c()*2048,n=384-255*c()**4;t.fillStyle=`rgba(217,227,235,`+(.12+c()*.33)+`)`,t.fillRect(e,n,.6+c()*3,1+c()*4)}t.restore()}t.fillStyle=`#12151b`,t.fillRect(0,768,560,122),t.fillStyle=`#f6f6ee`,t.fillRect(5,773,550,112),t.fillStyle=o8,t.fillRect(420,773,5,112),l8(t,`Т`,49,839,74,o8),l8(t,`0`+r,177,835,108,o8,194),l8(t,`ВТ`,345,839,74,o8,125),l8(t,`196`,485,814,64,o8,108),l8(t,`RUS`,461,863,23,o8,55);for(let[e,n]of[`white`,`#214f9b`,`#d12d2d`].entries())t.fillStyle=n,t.fillRect(497,850+e*8,42,8);t.fillStyle=o8,t.fillRect(575,768,1465,124),u8(t,754,790,1.87,s8),l8(t,`БАЛТЫМ`,1254,841,103,a8,536,!0),l8(t,`ДРИФТ`,1700,841,103,`#ff5730`,400,!0),t.fillStyle=o8,t.fillRect(575,904,1465,119),l8(t,`URAL`,1001,972,102,a8,338,!0),l8(t,`ICE`,1334,972,102,`#ff5b34`,235,!0),l8(t,`SERIES`,1720,972,102,a8,493,!0),l8(t,r,147,982,117,`#fff2a8`,203,!0),t.beginPath(),E3(t,361,962,55,5),t.fillStyle=s8,t.fill()})}function f8(e,t,n,r){return[[e/2048,1-(t+r)/1024],[(e+n)/2048,1-(t+r)/1024],[(e+n)/2048,1-t/1024],[e/2048,1-t/1024]]}function p8(e,t,n){let r=(t+1.89)/4.02;return e>0&&(r=1-r),[Math.min(.999,Math.max(.001,r)),1-((e>0?384:0)+Math.max(2,Math.min(382,384*(.895-n)/.755)))/1024]}var Z=1054238,m8=2106668,h8=0xc2c9cd,g8=5398120,_8=0xfb8219,v8=0x991918,y8=.819,b8=-1.89,x8=2.13,S8=(e,t,n,r,i,a,o,s)=>{let c=r<0?-1:1;e.quad([t-i*c/2,n-a/2,r],[t+i*c/2,n-a/2,r],[t+i*c/2,n+a/2,r],[t-i*c/2,n+a/2,r],o,s)};function C8({paint:e,trim:t,decals:i,metal:a,low:o,classic:s,wagon:c,cfg:l,wheelZ:u}){let d=[-1.128,1.296],f=[[b8,.192],[-1.8,.145]],p=.366;for(let e of d){f.push([e-p-.018,.15]);for(let t=0;t<=18;t++){let n=t*Math.PI/18;f.push([e-p*Math.cos(n),.315+p*.956*Math.sin(n)])}f.push([e+p+.018,.15])}f.push([2.02,.15],[x8,.225]);let m=e=>e<-.68?.85+(e+.68)*.038:e>1.5?.88-(e-1.5)*.035:.85+(e+.68)*.0138;for(let r of[-1,1]){let u=(t,n,a,o,s=0xffffff)=>{e.quad(t,n,a,o,s);let c=[t,n,a,o].map(([e,t,n])=>[e+r*.0014,t,n]);i.face(c,0xffffff,c.map(e=>p8(r,e[2],e[1])))},h=([e,t])=>[(.788+n(t*1.9)*.031)*r,t,e],g=(e,t)=>{let n=m(e),[i,a]=[[y8,n-.12],[.826,n-.108],[.822,n-.073],[.796,n-.014],[.767,n]][t];return[i*r,a,e]};for(let e=1;e<f.length;e++){let t=f[e-1],n=f[e],r=t[0],i=n[0];u(h(t),h(n),g(i,0),g(r,0));for(let e=0;e<4;e++)u(g(r,e),g(i,e),g(i,e+1),g(r,e+1));s&&a.pipe(g(r,1),g(i,1),.008,h8,4)}for(let e of d){for(let n=0;n<18;n++){function i(t,n,i){let a=t*Math.PI/18;return[i*r,.315+(p*.956+n)*Math.sin(a),e-(p+n)*Math.cos(a)]}if((s?a:t).quad(i(n,.036,.824),i(n+1,.036,.824),i(n+1,.008,.883),i(n,.008,.883),s?h8:2632756),t.quad(i(n,.008,.883),i(n+1,.008,.883),i(n+1,-.007,.879),i(n,-.007,.879),Z),t.quad(i(n,-.007,.879),i(n+1,-.007,.879),i(n+1,-.015,.58),i(n,-.015,.58),593170),!o&&n%3==0){let[e,t,o]=i(n+.5,.018,.864);a.pipe([e,t,o],[e+r*.006,t,o],.006,h8,6)}}for(let n of[-1,1])t.box(r*.844,.238,e+n*.387,.061,.17,.033,Z,[n*.143,0,0]);t.box(r*.756,.162,e+.391,.22,.204,.017,l.vinyl===0?0xaf2516:Z,[.096,0,0])}t.box(.81*r,.146,.08,.105,.072,1.65,Z),e.box(.823*r,.19,.08,.057,.039,1.62,0xffffff);let _=(e,n,i,a)=>t.pipe([.826*r,e,n],[.826*r,i,a],.0037,2890531,4);_(.8,-.664,.2,-.697),_(.2,-.697,.202,.823),_(.804,.255,.205,.277),_(.794,1.175,.688,1.148),_(.688,1.148,.567,.987);for(let e of[.133,1.018])t.box(.832*r,.715,e,.015,.049,.149,Z),a.box(.841*r,.727,e,.017,.018,.139,s?h8:g8);t.box(.829*r,.662,.135,.018,.019,.02,h8),t.box(.829*r,.676,-1.57,.021,.044,.113,Z),a.box(.842*r,.68,-1.57,.012,.031,.092,_8),c&&t.box(.814*r,.669,1.866,.011,.117,.153,Z)}t.box(0,.183,.067,1.22,.145,3.91,1053463);for(let[e,n]of[[-1.286,1.16],[1.639,.81]])t.box(0,.461,e,1.216,.515,n,Z);t.box(0,.419,.074,.271,.223,1.982,Z),t.box(0,.308,.298,1.573,.141,2.046,Z);for(let e of[-1.714,1.904])t.box(0,.448,e,1.58,.38,.373,Z);for(let[n,i]of[[b8,-.682],[1.477,x8]]){let a=(e,t)=>[t,m(e)+.019*(1-(t/.767)**2),e],o=[-.767,-.705,-.665,-.58,-.365,0,.365,.58,.665,.705,.767],s=[n,r(n,i,.33),r(n,i,.67),i];w8(e,o,s,(e,t)=>{let n=a(s[t],o[e]);return n[1]+=Math.sin(t*Math.PI/3)*.0035*(1-(o[e]/.767)**2),n});for(let r of[-1,1])t.pipe(a(n,.695*r),a(i,.695*r),.0036,Z,4),n<0&&e.pipe(a(n+.06,.645*r),a(i-.055,.645*r),.009,0xffffff,5)}t.box(0,.302,.412,1.552,.134,2.198,Z),t.box(0,.675,1.201,1.353,.274,.544,1185307),e.box(0,.505,-1.858,1.605,.596,.067,0xffffff,null,.029),e.box(0,.516,2.09,1.604,.689,.081,0xffffff,null,.026);for(let e=0;e<11;e++)for(let n of[-1,1])t.box(n*(.175+e*.029),.866,-.748,.013,.008,.09,Z,[-.04,0,0]);if(!o)for(let e of[-1,1]){let n=e*.561;a.pipe([n,.826,-1.717],[n,.842,-1.717],.022,h8,10),t.box(n,.845,-1.717,.013,.006,.058,Z)}if(l.wing===0&&!c&&(e.box(0,.898,2.08,1.584,.079,.123,0xffffff,[.22,0,0],.02),t.box(0,.939,2.09,1.592,.021,.146,m8,[.22,0,0])),c&&l.wing===0&&t.box(0,1.386,1.99,1.375,.056,.235,m8,[-.11,0,0]),l.wing===2){let n=c?1.33:.87,r=c?1.89:2;for(let e of[-1,1])t.box(e*.504,n+.092,r,.027,.23,.132,m8,[.29,0,0]),t.box(e*.826,n+.22,r+.028,.021,.131,.319,Z,[-.19,0,0]);t.box(0,n+.214,r+.03,1.655,.04,.241,m8,[.19,0,0]),e.box(0,n+.247,r+.145,1.654,.022,.02,0xffffff)}}function w8(e,t,n,r){let i=e.p.length/3,a=t.length,o=(e,t,n)=>(t[1]-e[1])/(t[n]-e[n]);for(let t=0;t<n.length;t++)for(let s=0;s<a;s++){let c=r(s,t),l=o(r(Math.max(0,s-1),t),r(Math.min(a-1,s+1),t),0),u=o(r(s,Math.max(0,t-1)),r(s,Math.min(n.length-1,t+1)),2),d=Math.hypot(l,1,u);if(e.p.push(...c),e.n.push(-l/d,1/d,-u/d),e.col.push(1,1,1),e.uv.push(s/(a-1),t/(n.length-1)),s&&t){let n=i+(t-1)*a+s-1;e.idx.push(n,n+a,n+1,n+1,n+a,n+a+1)}}}function T8({paint:e,trim:t,driver:n,decals:i,metal:a,glass:o,classic:s,wagon:c,low:l,cfg:u}){let d=c?1.92:1.047,f=.854,p=-.168,m=c?2.115:1.539,h=d,g=e=>.765-(e-f)*.229,_=0xffffff,v=[-.671,-.647,-.6,-.42,0,.42,.6,.647,.671],y=[-.201,-.127,.142,d-.196,d-.041,d+.024];w8(e,v,y,(e,t)=>[v[e],1.412-[.063,.036,.017,.005,0,.005,.017,.036,.063][e]-[.042,.015,0,0,.008,.041][t],y[t]]),e.box(0,1.339,(d+p)*.5,1.308,.058,d-p+.016,_,null,.025);for(let r of[-1,1]){let h=(e,t,n=0)=>[r*(g(e)+n),e,t],v=(e,t,n=_,r=0,i)=>{let a=t.map(([e,t])=>h(e,t,r));e.face(a,n,i)},y=(e,t,n,r,i=f,a=1.335)=>[[i,e],[i,t],[a,n],[a,r]],b=c?1.88:1.032;v(e,y(-.7190000000000001,-.5840000000000001,-.068,-.20700000000000002,.84,1.343)),v(e,y(m-(c?.142:.356),m+.009,d+.034,b-.112,.848,1.341)),v(e,y(-.639,m,d,p,.836,.91)),v(e,y(-.239,d+.071,d,p,1.265,1.352)),c?v(e,y(1.13,1.225,1.214,1.141,.85,1.342)):v(e,y(1.107,1.293,1.038,.957,.849,1.324)),v(e,y(.199,.307,.305,.202,.85,1.335),_,.004);let x=(e,t,n,r,i,a=.014)=>e.pipe(h(...t,a),h(...n,a),r,i,l?4:6),S=e=>{v(o,e,_,.012);for(let n=0;n<4;n++){let r=e[n],i=e[(n+1)%4];x(t,r,i,.017,Z,.016),s&&x(a,r,i,.005,h8,.033)}};S(y(-.601,.208,.213,-.143,.886,1.302)),S(y(.302,1.118,c?1.13:.947,.292,.886,1.302)),c&&S(y(1.21,1.997,1.835,1.212,.898,1.296)),x(t,[.89,s?-.385:-.494],[s?1.105:1,-.398],.012,Z),s||v(t,[[.897,-.592],[.897,-.447],[1.01,-.442],[1.01,-.469]],Z,.021),x(t,[.894,.904],[1.293,.87],.01,Z),x(t,[.857,-.65],[.882,m-.02],.011,Z,.027),x(e,[1.346,-.21000000000000002],[1.346,d+.043],.016,_,.022),x(s?a:t,[1.331,-.20800000000000002],[1.331,d+.052],.007,s?h8:3488578,.044),t.pipe(h(.929,-.49),[r*.901,.962,-.549],.024,Z),t.box(r*.915,.996,-.545,.178,.107,.084,Z,[0,-r*.19,0],.021),a.box(r*.917,.998,-.504,.154,.085,.015,h8,[0,-r*.19,0]);let C=u.vinyl===2?4476506:0xa7acb3;t.pipe([r*.559,.45,.305],[r*.554,1.285,.307],.023,C),t.pipe([r*.554,1.285,.307],[-r*.482,.707,c?1.79:1.005],.026,C),t.pipe([r*.554,1.307,.307],[r*.605,1.324,-.13],.019,1514789),n.box(r*.345,.853,.187,.44,.477,.149,Z,[.204,0,0],.049),n.box(r*.345,1.128,.231,.239,.216,.139,Z,[.018,0,0],.045);for(let e of[-.087,.087])n.box(r*.345+e,.915,.117,.042,.284,.018,0xdd321a,[.204,0,e*.76]);if(!l){let e=y(.39,.766,.766,.39,1.092,1.276);v(i,r<0?e:[e[1],e[0],e[3],e[2]],_,.026,f8(25,903,246,117))}if(!c)for(let e=0;e<4;e++){let n=1.122+e*.031;x(t,[1.053,n+.049],[1.149,n-.015],.007,Z,.019)}}for(let e of[!1,!0]){let n=e?1:-1,d=e?m:-.685,f=e?h:p,g=e?.875:.847,v=(e,t,i=0)=>[e*r(.749,.644,t),r(g,1.347,t)+i*.45,r(d,f,t)+n*i],y=(e,t,r=1,i=1,a=0)=>[v(-n*r,e,a),v(n*r,e,a),v(n*i,t,a),v(-n*i,t,a)],b=y(0,1);o.face(b,_);for(let e=0;e<4;e++){let r=b[e],i=b[(e+1)%4];t.pipe(r,i,.022,Z,6),s&&a.pipe([r[0],r[1],r[2]+n*.018],[i[0],i[1],i[2]+n*.018],.006,h8,5)}if(u.vinyl!==2&&i.face(y(.801,.977,.975,.971,.007),_,f8(579,e?907:772,1455,e?112:115)),e){if(!l)for(let e=0;e<10;e++){let n=.12+e*.067;t.pipe(v(-.92,n,.0015),v(.92,n,.0015),.0014,5585460,3)}c&&t.pipe(v(-.25,.084,.029),v(.644,.105,.024),.011,Z)}else if(l)for(let e of[-.5,.39])t.pipe(v(e,.021,.024),v(e+.338,.14,.018),.006,Z),t.pipe(v(e-.09,.126,.021),v(e+.625,.144,.021),.009,Z,5)}if(n.box(0,.832,-.437,1.421,.081,.4,Z),t.box(0,.832,1.156,1.454,.073,.602,Z),n.box(0,1.238,-.183,.22,.064,.026,m8),n.pipe([0,1.24,-.179],[0,1.343,-.142],.014,Z),l||(n.ring([-.348,.93,-.225],[0,.38,1],.148,.014,Z),n.pipe([-.348,.93,-.225],[-.348,.782,-.576],.035,Z),n.pipe([-.336,1.004,-.049],[-.336,1.201,-.056],.115,0xd0d6d7,12,.102),n.pipe([-.336,1.2,-.056],[-.336,1.235,-.05],.102,0xd0d6d7,12,.061),n.box(-.339,1.131,-.135,.186,.067,.088,Z,null,.027)),c)for(let e of[-.53,.53]){t.box(e,1.414,.901,.037,.052,1.772,Z);for(let e of[.213,1.596])t.box(0,1.454,e,1.246,.047,.054,m8)}}function E8({paint:e,trim:t,metal:n,decals:r,emissive:i,brakes:a,reversing:o,classic:s,wagon:c,cfg:l,low:u}){let d=l.lights===1?0xe9faff:0xffedb7,f=0xb5bcc1,p=0xffffff;t.box(0,.642,-1.91,1.578,.253,.05,Z,null,.013),t.box(0,.279,-1.89,.967,.106,.028,Z),t.box(0,.446,-1.955,1.686,s?.092:.116,.131,m8,null,.024),n.box(0,.46,-2.02,1.611,s?.072:.039,.009,h8),t.box(0,.18,-1.917,1.592,.087,.104,m8),t.box(0,.132,-1.929,1.711,.03,.206,Z);for(let e=0;e<6;e++)n.box(0,.562+e*.033,-1.946,.764,.013,.02,s?h8:g8);for(let e=0;e<10;e++)t.box(-.341+e*.076,.645,-1.947,.008,.199,.013,2370353);if(t.box(0,.652,-1.967,.072,.119,.025,724498),n.box(0,.655,-1.984,.064,.094,.008,h8),t.box(0,.656,-1.99,.052,.079,.006,9577763),n.box(0,.653,-1.995,.009,.054,.004,h8,[0,0,.22]),t.box(0,.349,-2.018,.565,.138,.026,Z),S8(r,0,.351,-2.035,.53,.116,p,f8(0,768,560,122)),n.ring([.478,.261,-1.989],[0,0,1],.047,.009,0xe52a13,16,5),!u)for(let e=0;e<3;e++)t.box(0,.241+e*.03,-1.912,1,.006,.014,g8);for(let e of[-1,1]){if(t.box(e*.813,.444,-1.796,.071,.109,.365,m8),s){t.box(e*.509,.44,-2.039,.071,.196,.09,Z,null,.016);for(let r=0;r<2;r++){let a=e*(.488+.189*r);n.pipe([a,.647,-1.922],[a,.647,-1.967],.093,h8,24),t.pipe([a,.647,-1.965],[a,.647,-1.973],.086,Z,24),i.pipe([a,.647,-1.97],[a,.647,-1.98],.078,r?d:0xd4cdaf,24),i.pipe([a,.647,-1.979],[a,.647,-1.983],.049,p,20)}n.box(e*.554,.518,-1.95,.178,.036,.049,h8),i.box(e*.554,.518,-1.979,.162,.029,.021,_8)}else if(n.box(e*.583,.649,-1.944,.384,.186,.023,f),i.box(e*.546,.651,-1.963,.296,.163,.025,d),i.box(e*.546,.659,-1.979,.237,.104,.014,0xfffbea),i.box(e*.738,.651,-1.968,.073,.164,.03,_8),t.box(e*.696,.651,-1.986,.01,.176,.021,Z),!u)for(let t=0;t<21;t++){let r=e*(.406+.0142*t);n.box(r,.651,-1.987,.0018,.152,.003,f)}if(l.lights===2){let r=e*.294;t.pipe([r,.535,-1.95],[r,.535,-2.095],.12,Z,22),n.pipe([r,.535,-2.094],[r,.535,-2.11],.108,h8,22),i.pipe([r,.535,-2.108],[r,.535,-2.118],.097,0xffe47b,22)}s&&n.box(0,.737,2.143,1.529,.021,.022,h8);let r=c?.693:.579;if(t.box(e*r,.602,2.139,c?.207:.441,c?.36:.211,.052,s?h8:Z),c)for(let t=0;t<3;t++){let n=.495+t*.112;(t===1?a:t===2?i:o).box(e*r,n,2.171,.184,.098,.023,t===2?0xf0791b:p)}else for(let t=0;t<3;t++){let r=e*(.443+t*.135);if((t===0?o:t===1?a:i).box(r,.643,2.171,.129,.074,.027,t===2?0xed6815:p),a.box(r,.556,2.17,.13,.078,.023,p),!u)for(let e=0;e<5;e++)n.box(r-.055+e*.027,.6,2.186,.002,.158,.003,v8)}t.box(e*.819,.391,2.022,.054,.104,.315,m8),s&&t.box(e*.531,.385,2.239,.068,.183,.09,Z),t.box(e*.596,.298,2.142,.163,.047,.039,v8)}if(t.box(0,.392,2.174,1.69,.114,.121,m8,null,.016),n.box(0,.396,2.236,1.62,s?.072:.035,.01,h8),t.box(0,.591,2.149,.592,.164,.028,Z),S8(r,0,.597,2.17,.535,.116,p,f8(0,768,560,122)),n.box(0,.704,2.155,.278,.037,.027,g8),n.box(.527,.796,2.138,.242,.027,.019,h8),t.box(.526,.797,2.149,.206,.012,.011,Z),n.pipe([-.538,.204,1.877],[-.538,.21,2.266],.058,h8,18),t.pipe([-.538,.21,2.255],[-.538,.21,2.269],.049,Z,18),!u)for(let e of[-1.128,1.296])t.pipe([-.764,.292,e],[.764,.292,e],.05,g8),t.box(0,.26,e,.32,.195,.222,Z)}function ex(e,t,r,i,a){let o=Math.sin(r.yaw),s=-Math.cos(r.yaw);e.carLight.value[t].set(r.x-a*o,r.z-a*s,o,s),e.beam.value[t].set(+(i.lights===1),i.lights===2?1.38:1,n(Math.max(r.brake,r.hand)),+(r.gear<0)),e.lightsOn.value=t+1}function tx(e){let t=e.lightsOn.value;for(let n=0;n<t;n++){let r=e.carLight.value[n],i=e.blocker.value[n];i.set(0,40,0,0);for(let a=0;a<t;a++){if(n===a)continue;let t=e.carLight.value[a],o=t.x-r.x,s=t.y-r.y,c=o*r.z+s*r.w-2,l=s*r.z-o*r.w;if(c<=.34||c>=i.y||c>20)continue;let u=Math.abs(r.z*t.z+r.w*t.w),d=Math.abs(r.z*t.w-r.w*t.z),f=.83*u+2.06*d;Math.abs(l)>f+1.36+.27*c||i.set(l,c,f,.83*d+2.06*u)}}}var nx=`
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
    float z=s-2.;
    if(z>0.){
      float reach=19.+13.*dusk+9.*(bulb.y-1.);
      float spread=.40+z*.163;
      float delta=abs(x-.595-.034*z);
      float lobe=1.-smoothstep(.18*spread,1.28*spread,delta);
      float fill=1.-smoothstep(.38,1.27+.31*z,x);
      float cutoff=1.-smoothstep(.61+.012*z,1.06+.028*z,p.y);
      float core=(.69*lobe+.31*fill)*smoothstep(.0,1.72,z);
      float flood=core*(1.-smoothstep(2.,reach,z))/(1.+(.011-.006*dusk)*z*z);
      float near=.24*fill*smoothstep(0.,.48,z)*(1.-smoothstep(.2,4.,z));
      vec4 car=blocker[i];
      if(z>car.y){
        float ratio=car.y/z;
        float blur=.14+.64*(1.-ratio);
        float projected=abs(across*ratio-car.x);
        float occ=1.-smoothstep(car.z-blur,car.z+blur,projected);
        cutoff*=1.-.91*occ*smoothstep(0.,.38+car.w*.6,z-car.y);
      }
      float facing=mix(.24+.89*max(0.,-dot(n.xz,lamp.zw)),1.,ground);
      vec3 tint=mix(vec3(1.,.705,.388),vec3(.515,.82,1.),bulb.x);
      power+=tint*bulb.y*(.26+.52*dusk)*cutoff*facing*(flood+near);
    } else if(s< -1.78 && s> -9. && x<4.){
      float back=-s-2.17;
      float stripe=abs(x-.605);
      float width=.41+max(0.,back)*.25;
      float tail=1.-smoothstep(.02,width*1.68,stripe);
      tail*=smoothstep(-.35,.34,back)*(1.-smoothstep(.1,2.85+1.9*bulb.z,back));
      float glow=.22*tail+(.42+.47*bulb.z)*tail*tail;
      float shine=(1.-smoothstep(.0,.23+abs(back)*.14,stripe))*
         (1.-smoothstep(0.,4.9,abs(back)))*ground;
      vec3 tint=vec3(1.,.025,.006)*(.057+.144*dusk+bulb.z*.59)+vec3(.74,.73,.57)*bulb.w;
      power+=tint*(glow+.21*shine)*(1.-smoothstep(.28,1.36,p.y));
    }
  }
  return power;
}`;function rx(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();return e.customProgramCacheKey=()=>r+`-lamps`,e.onBeforeCompile=function(e,r){n.call(this,e,r);for(let n of[`carLight`,`beam`,`blocker`,`lightsOn`,`dusk`])e.uniforms[n]=t[n];e.vertexShader=`varying vec3 lampPoint;
`+e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
lampPoint=(modelMatrix*vec4(transformed,1.)).xyz;`),e.fragmentShader=`varying vec3 lampPoint;
`+nx+`
`+e.fragmentShader.replace(`#include <opaque_fragment>`,`
      vec3 wlNormal=inverseTransformDirection(normal,viewMatrix);
      outgoingLight+=(diffuseColor.rgb*.78+.035)*lightSpill(lampPoint,wlNormal,0.);
      #include <opaque_fragment>`)},e}function ix(e,t,n){let r=new bc,i=t.model===1?.681:.55,a=[];for(let e of[-i,i])for(let[t,n]of[[-1,0],[1,0],[1,1],[-1,1]])a.push(e,t,n);r.setAttribute(`position`,new cc(a,3)),r.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);let o=new rm({uniforms:{dusk:n.dusk,color:{value:new K(t.lights===1?0xb4e3ff:0xffd18f)},power:{value:t.lights===2?1.24:1}},transparent:!0,depthWrite:!1,blending:2,side:2,vertexShader:`
      varying vec4 state;
      void main(){
        float t=position.z;
        vec3 root=(modelMatrix*vec4(position.x,.651,-2.025,1.)).xyz;
        vec3 ray=normalize(mat3(modelMatrix)*vec3(position.x*.08,-.073,-1.));
        vec3 view=normalize(cameraPosition-root);
        vec3 across=cross(ray,view);
        float facing=length(across);
        vec3 p=root+ray*(t*13.)+across/max(.001,facing)*position.y*(.155+t*1.66);
        state=vec4(position.y,t,p.y,facing);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      uniform vec3 color;
      uniform float power,dusk;
      varying vec4 state;
      void main(){
        float core=pow(max(0.,1.-abs(state.x)),2.1);
        float fall=pow(max(0.,1.-state.y),3.6);
        float a=core*fall*smoothstep(.0,.23,state.z)*smoothstep(.05,.48,state.w);
        gl_FragColor=vec4(color,a*(.12+.27*dusk)*power);
        #include <colorspace_fragment>
      }`});o.forceSinglePass=!0;let s=new lu(r,o);return s.frustumCulled=!1,s.renderOrder=5,e.add(s),s}function ax(e,r,a,o,s){let l=Math.sign(r),u=Math.abs(r)/t,d=(e.ay*Math.cos(r)+e.ax*Math.sin(r))/Math.max(4.2,a),f=c(8,23,u+n(l*(e.r-d)/t*.145,0,9))*c(6,12,u)*c(4.2,8.7,a);if(l*e.turn>.44&&l*o>.25&&f>.05)e.swingLoad*l<=0&&(e.swingLoad=0),e.flick=i(e.flick,0,14,s),e.swingLoad=i(e.swingLoad,l*f,f>Math.abs(e.swingLoad)?12:3,s);else if(e.swingLoad){let n=Math.sign(e.swingLoad),a=n*r<1.2*t&&n*e.r>-.034,c=f<.1&&Math.abs(e.r)<.23&&u<9;n*o<-.25&&n*r>3*t&&(e.flick=i(e.flick,Math.abs(o),8,s)),e.swingLoad=i(e.swingLoad,0,a?2.1:c?7:.05,s),Math.abs(e.swingLoad)<.001&&(e.swingLoad=e.flick=0)}let p=1-c(.05,.65,Math.abs(e.turn)),m=.72+.28*e.throttle**.88;return n(Math.abs(e.swingLoad)*1.08)*p**1.26*m}function ox(e,n,a,o,s,l){let u=Math.sign(n),d=e.throttle,f=c(7,20,Math.abs(n)/t)*c(4.2,8,a),p=c(.08,.62,o*u)*f,m=c(43,53,e.spec.lock)*c(35,51,Math.abs(n)/t)*c(.54,.88,e.charge);e.charge=i(e.charge,d,d>=e.charge?13:r(12,2.05-1.06*m,p),s);let h=l===2?1:.76,g=e.anchor*o<-.02;return e.hand>.15&&f>.25&&u*o>-.15&&!g?(e.anchor=e.hang?i(e.anchor,n,3.8,s):n,e.hang=.44*h):e.hang=Math.max(0,e.hang-s),(g||e.anchor*n<0||a<4.2||e.brake>.6)&&(e.hang=0),e.hang||(e.anchor=0),r(d,Math.max(d,e.charge),p*h*(.91+.064*m))}function sx(e,i,a,o,s,l,u,d,f,p,m){let h=e.spec,g=e.turn,_=e.throttle,v=g*h.lock*t/(1+a*(f===0?.055:.115));if(f===0||e.gear<0||i<=1.5)return e.swingLoad=e.flick=0,e.charge=e.throttle,e.anchor=e.hang=0,v;let y=c(2,8,a),b=ax(e,o,a,p,m)*y,x=-Math.sign(e.swingLoad)*o/t,S=1+.32*e.flick,C=c(6*S,29*S,x),w=r(r(1.05,.32,e.flick),3.5,C),T=r(14.6,r(4.3,2.1,e.flick),b*c(-6,6,x))*r(.97,1.08,h.trim/3),E=r(6.18,w,b),D=ox(e,o,a,p,m,f),O=6+(D+D*(1-D)*.59)*(h.lock-10)+e.hand*20+4*e.brake,k=31+32*c(4.4,11.8,a),A=(g+g*(1-g*g)*.16)*Math.min(O,k)*t*y;if(e.hang){let i=c(0,.27,e.hang)*c(0,8,Math.abs(e.anchor)/t),a=Math.sign(e.anchor),o=n(Math.abs(e.anchor)+1.6*t,0,Math.min(53,k)*t);A=r(A,a*Math.max(o,a*A),i)}let j=g*d*9.81/Math.max(5,a)*(.92-.16*_),ee=n((((A-o)*T+(j-e.r)*E)*h.inertia-u)/(e.a*l),-.91,.91),M=ee/Math.sqrt(1-ee*ee)*.105,te=Math.atan2(s,Math.max(3.8,Math.abs(i)))+M,N=c(41,56,Math.abs(o)/t);return r(v,te,c(.8,2.6,i)*c(1.6,5.5,a)*(f===2?1:r(.91,.993,N)))}function cx(e,t){let n=e.car,r=e.track,i=n.speed;if(i<8||n.u<3||n.hand>.1||!t.gas)return e.bendTick=0,0;if(e.bendTick++%6==0){let t=1/0,a=n.spec.mu/.674,o=Math.min(i*3.5+10,90);for(let n=0;n<o;n+=4){let o=Math.abs(r.path[(e.near.index+Math.round(n/r.ds))%r.n].curv),s=Math.max(0,n-i*.48)*6.82;t=Math.min(t,(5.41/Math.max(.001,o)+s)*a)}e.bendLimit=Math.sqrt(t)}return .56*c(-.2,2.35,i-e.bendLimit)*c(8,11,i)}var lx=1/120,ux=2.424,dx=1.44,fx=9.81,px=.298,mx=[3.67,2.1,1.36,1,.82].map(e=>e*4.1),hx=Math.sign,gx=Math.abs,_x=Math.sqrt;function vx(e){return e/_x(1+e*e)*(.875+.125/(1+.155*e*e))}var yx=class{constructor(e={}){this.spec=v(e),this.a=ux*(1-this.spec.front),this.b=ux-this.a,this.reset({x:0,z:0,yaw:0})}reset(e,t=0){Object.assign(this,{x:e.x,z:e.z,yaw:e.yaw,r:0,steer:0,turn:0,swingLoad:0,charge:0,anchor:0,hang:0,flick:0,slipFL:0,slipFR:0,slipRear:0,vx:Math.sin(e.yaw)*t,vz:-Math.cos(e.yaw)*t,u:t,v:0,speed:t,beta:0,ax:0,ay:0,wheel:t,throttle:0,brake:0,hand:0,slip:0,spin:0,gear:1,rpm:950,shift:0,roll:0,pitch:0,rollV:0,pitchV:0,off:0,snowDepth:0,paceBrake:0,guard:0,impact:0,nudge:0,scrape:0,reverseDelay:0,frontSpin:0,rearSpin:0,steerL:0,steerR:0})}step(e,o=lx,l=2,u=this.snowDepth){let d=this.spec,f=d.mass,p=Math.cos(this.yaw),m=Math.sin(this.yaw),h=this.vx*m-this.vz*p,g=this.vx*p+this.vz*m,_=Math.hypot(h,g),v=this.r,y=Math.atan2(-g,Math.max(.5,gx(h))),b=n(e.steer||0,-1,1),x=n(e.gas||0),S=n(e.brake||0);this.hand=a(this.hand,n(e.hand||0),o*10),this.turn=i(this.turn,b,gx(b)>gx(this.turn)?6.3:8,o),this.off=c(.03,2.25,u),this.nudge=a(this.nudge,0,o*2.9),this.scrape=a(this.scrape,0,o*5),this.impact=a(this.impact,0,o*2.5);let C=this.hand,w=this.off;S>.05&&x<.05&&_<1.15?this.reverseDelay+=o:(!S||x)&&(this.reverseDelay=0),this.reverseDelay>.24&&_<1.15&&(this.gear=-1),this.gear<0&&x>.01&&h>-.55&&(this.gear=1);let T=this.gear<0;this.brake=a(this.brake,T?x:S,o*7.8),this.throttle=i(this.throttle,T?S:x,10+d.hp/55,o);let E=this.throttle,D=this.brake,O=this.turn,k=l>0&&!T,A=d.mu*r(1,.68,w),j=f*fx,ee=r(this.ax,this.pitch*165*d.stiffness/.91,.28),M=r(this.ay,this.roll*157*d.stiffness/1.19,.34),te=n(d.front-ee*d.height/(fx*ux),.32,.72),N=n(M*d.height/(fx*dx),-.28,.28),ne=Math.max(4,gx(h))*o,re=c(2,7,_),ie=1-re*Math.exp(-ne/.37),ae=1-re*Math.exp(-ne/.49),P=j*te,oe=j-P,F=0,I=0,se=0,ce=0,le=g-this.b*v;this.slipRear+=ae*(le-this.slipRear);for(let e=-1;e<2;e+=2){let t=e*dx*.5,n=h-t*v,r=oe*(.5-e*N),i=9.8/Math.max(4,gx(n)),a=(this.wheel-n)*i,o=-this.slipRear*i,s=_x(a*a+o*o)+1e-7,c=r*A*vx(s)/s*(1+.055*e*N*2),l=c*a,u=c*o;F+=l,I+=u,se-=this.b*u+t*l,ce+=l}let ue=gx(this.wheel),de=this.shift=Math.max(0,this.shift-o),fe=e=>ue*mx[e-1]*60/(px*2*Math.PI);!T&&!de&&C<.2&&(this.gear<5&&fe(this.gear)>6940&&ue<Math.max(14,_*1.55)?(this.gear++,this.shift=.13):this.gear>1&&fe(this.gear)<2760&&fe(this.gear-1)<6520&&(this.gear--,this.shift=.09));let pe=fe(T?1:this.gear);this.rpm=i(this.rpm,n(Math.max(940+1550*E,pe,C*E*5200),900,7440),15,o);let me=E*(d.hp*1.245*(1-.28*((this.rpm-4400)/3800)**2))*mx[T?0:this.gear-1]*.9/px*(this.shift?.18:1),he=(.13+(.045+.04*E)*gx(O))*Math.max(6,_)+gx(le)*(.58+.27*gx(O))+.45,ge=Math.max(0,T?-h:h)+he*(k?l===2?1:1.12:1.45);me*=1-c(ge*.93,ge+.5,ue),me*=1-c(6950,7530,pe),T&&(me*=-.69*(1-c(6,10,-h)));let _e=(1-E)*r(110,270,ue/38);this.wheel+=o*(me*(1-C)-ce)/44,this.wheel=a(this.wheel,0,(_e+D*oe*.73+C*8500)*o/44),this.slip=gx(this.wheel-h),this.spin=n(this.slip/Math.max(_,5));let ve=g+this.a*v,ye=d.lock*t,be=sx(this,h,_,y,ve,P*A,se,A,l,b,o);this.steer=a(this.steer,n(be,-ye,ye),d.rackRate*t*o);let L=.14*dx/ux*Math.sin(this.steer)**2;this.steerL=this.steer-L,this.steerR=this.steer+L;for(let e=-1;e<2;e+=2){let t=e*dx*.5,r=h-v*t,i=e<0?this.steerL:this.steerR,a=Math.sin(i),o=Math.cos(i),s=r*o+ve*a,c=ve*o-r*a,l=P*(.5-e*N)*A*(1+.01*d.trim)*(1+.055*e*N*2),u=e<0?this.slipFL+=ie*(c-this.slipFL):this.slipFR+=ie*(c-this.slipFR),f=-D*.93*n(s*2,-1,1),p=-vx(10.2*u/Math.max(3.8,gx(s)))*_x(1-f**2),m=l*(o*f-a*p),g=l*(o*p+a*f);F+=m,I+=g,se+=this.a*g-t*m}let xe=(.14+52e-5*_**2+w*(2.8+.026*_*_))/Math.max(1,_),Se=F/f-h*xe,Ce=I/f-g*xe;this.ax=i(this.ax,Se,d.stiffness*8,o),this.ay=i(this.ay,Ce,d.stiffness*8,o),this.vx+=(Se*m+Ce*p)*o,this.vz+=(-Se*p+Ce*m)*o,this.r=n(v+o*(se/d.inertia-(.35+w*1.6)*v),-3.4,3.4),_<.24&&E<.04&&ue<.24&&(this.vx=a(this.vx,0,o),this.vz=a(this.vz,0,o),this.r=a(this.r,0,o*1.5)),this.x+=this.vx*o,this.z+=this.vz*o,this.yaw=s(this.yaw+this.r*o),this.u=h,this.v=g,this.beta=y,this.speed=_,this.frontSpin=s(this.frontSpin-o*(h*Math.cos(this.steer)+ve*Math.sin(this.steer))/px),this.rearSpin=s(this.rearSpin-o*this.wheel/px);let R=d.stiffness;this.rollV+=o*(1.19*this.ay-157*R*this.roll-15*R*this.rollV),this.pitchV+=o*(.91*this.ax-165*R*this.pitch-16*R*this.pitchV),this.roll+=this.rollV*o,this.pitch+=this.pitchV*o}bank(e,t,r=lx){let i=hx(e.offset),a=e.rx*i,o=e.rz*i,s=Math.cos(this.yaw),c=Math.sin(this.yaw),l=a*c-o*s,u=a*s+o*c,d=l>0?1.88:2.1,f=.68,p=gx(l)*d+gx(u)*f+.115,m=gx(e.offset)+p-t,h=gx(l)*(l>0?this.a:this.b);if(this.snowDepth=Math.max(0,gx(e.offset)+h+gx(u)*.79+.38-t),m<=0)return 0;let g=d*n(l*8,-1,1)*u-f*n(u*8,-1,1)*l,_=this.vx*a+this.vz*o,v=_+g*this.r,y=g*this.spec.mass/this.spec.inertia*.36,b=Math.max(0,m*21+v*5.7)*r/(1+g*y);this.vx-=a*b,this.vz-=o*b,this.r=n(this.r-b*y,-3.4,3.4),v>2.8&&m>.16&&(this.impact=Math.max(this.impact,n(v/9)));let x=1.47;if(m>x){this.x-=a*(m-x),this.z-=o*(m-x);let e=Math.max(0,_-b);this.vx-=a*e*1.11,this.vz-=o*e*1.11,e>0&&(this.r*=.75)}return m}};function bx(e,t,n,r,i={}){let a=new am({vertexColors:!0,side:2,envMap:e,combine:1,reflectivity:n,color:t,shininess:r,specular:6714234,...i});return a.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <envmap_fragment>`,q.envmap_fragment.replaceAll(`reflectivity`,`(reflectivity+(1.0-reflectivity)*0.76*pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),4.0))`))},a}function xx(){return d3(256,512,e=>{let t=e.createImageData(256,512),n=t.data;for(let e=0;e<512;e++)for(let t=0;t<256;t++){let r=4*(e*256+t),i=Math.abs(t-128),a=Math.abs(e-256),o=1-c(6,68,Math.hypot(Math.max(0,i-56),Math.max(0,a-181))),s=1-c(5,20,Math.hypot(i-67,a-116));n[r]=n[r+1]=n[r+2]=255,n[r+3]=Math.round(255*Math.max(s,o))}e.putImageData(t,0,0)})}function Sx(e,t,r,i=!1){let a=new _o,o=new _o,s=new _o,c=_(t),l=v(c),u=p[c.paint][1],d=r.env,f=c.lights===1?0xe0f7ff:0xffc87a,m={paint:new X(bx(d,u,.047,83)),trim:new X(x3()),driver:new X(x3()),metal:new X(bx(d,0xffffff,.31,43)),glass:new X(bx(d,1648699,.27,111,{transparent:!0,opacity:.85,depthWrite:!0})),decals:new X(x3({map:d8(c,i),alphaTest:.42,alphaToCoverage:!0,polygonOffset:!0,polygonOffsetFactor:-.3,polygonOffsetUnits:-1})),emissive:new X(b3()),brakes:new X(b3({color:0xd62012})),reversing:new X(b3({color:0xbfc5c8})),classic:c.model===1,wagon:c.model===2,low:i,cfg:c},h=wb(m,r);Tb(m.brakes.mat),Tb(m.reversing.mat);for(let e of[m.paint,m.trim,m.metal,m.glass,m.decals])rx(e.mat,r.ice);let g=ix(s,c,r.ice);a.add(o),o.add(s),e.add(a),o.position.z=1.128-ux*(1-l.front),C8(m),T8(m),E8(m);for(let e of Object.values(m))if(e instanceof X&&e!==m.driver){let t=e.finish(s);[m.paint,m.trim,m.glass,m.metal].includes(e)&&Eb(t)}let y=m.driver.finish(s),b=null,x=i?null:d6(s,r),S=i8(o,c,1.128,1.296,m.trim.mat,i),C=S3(o,r.contact,2.91,5.37,.016,.92,1120039);C.position.z=.099,C.renderOrder=1;let w=S3(o,r.contact,3.2,5.83,.012,.35,1846082);w.position.z=.11;let T=[],E=[];for(let e of[-1,1]){let t=(m.classic?.681:.55)*e,n=w3(s,r.glow,[t,.65,-2.02],1.03,f,.62),i=w3(s,r.glow,[t,.655,-2.03],1.38,0xffefc5,.46);i.scale.y=.145,T.push(n,i),E.push(w3(s,r.glow,[e*(m.wagon?.69:.58),.587,2.222],.83,0xff3314,.27))}for(let e of[-1,1])for(let t of[-1.128,1.296]){let n=S3(o,r.contact,.61,.52,.021,.98,197904);n.position.set(.769*e,.021,t),n.renderOrder=2}a.name=`ВАЗ-`+l.id;let D=new W;return{group:a,body:s,cfg:c,shadow:C,trail:w,bulbs:T,beams:g,rearGlows:E,center:o.position.z,windscreen:x,update(e,t,o,l=!1,u=0,d=null){h(e,u,d?.show),d&&x?.update(u,l,d,e),l&&!i&&(b??(b=Cb(s,r,c))),b?.update(e,l,d,u),y&&(y.visible=!l),m.decals.mat.visible=!l,m.glass.mat.visible=!l,a.position.set(e.x,0,e.z),a.rotation.y=-e.yaw,s.rotation.set(e.pitch,0,e.roll),s.position.y=-c.springs*.009,S(e),D.copy(t.position).sub(a.position).normalize();let f=Math.cos(e.yaw),p=Math.sin(e.yaw),_=D.x*p-D.z*f,v=Math.max(e.brake,e.hand);m.brakes.mat.color.set(v>.19?0xff4931:0xdc160d),m.reversing.mat.color.set(e.gear<0?0xfff9db:9149087);let C=r.ice.dusk.value;for(let e of T)e.material.opacity=(.62+C*.36)*n(_*1.7);g.visible=!l,w.material.opacity=.36-.18*C;for(let e of E)e.material.opacity=(.2+C*.17+.59*v)*n(-_*2);let O=o.x*f+o.z*p,k=-o.x*p+o.z*f;w.position.x=-O*.51,w.position.z=.09-k*.51,w.scale.x=1+.25*Math.abs(O),w.scale.y=1+.15*Math.abs(k)},dispose(){x?.dispose(),b?.dispose?.(),T3(a)}}}var Cx={x:0,z:0,vx:0,vz:0,v:0,off:0,yaw:0,roll:0,pitch:0,steerL:-.27,steerR:-.25,frontSpin:0,rearSpin:0,brake:0,hand:0,gear:1,speed:0,spin:0,beta:0},wx=[{name:`Рассвет`,tint:0xfff8f2,fog:0xced7de,sun:0xffdbac,power:2.03,top:0xe6f1ff,fill:1.94,snow:0xcbdbec,dir:[.71,.117,.703],flakes:.34},{name:`День`,tint:0xc7e7ff,fog:0xb0cfe3,sun:0xfff6e3,power:1.58,top:0xd7eeff,fill:2.32,snow:0xccdfef,dir:[.6,.41,-.82],flakes:.87},{name:`Закат`,tint:0xffbca1,fog:0xf2bfa4,sun:0xffad70,power:2.32,top:0xc8daff,fill:1.75,snow:0xcfc9e0,dir:[-.34,.11,-.93],flakes:.22},{name:`Ночь`,tint:3493240,fog:4018285,sun:0xa4c5ff,power:.71,top:0xc1d5ff,fill:.75,snow:4347769,dir:[-.71,.263,.68],flakes:.55}];async function Tx(){let e=new sh,[t,n,r]=await Promise.all([`lake`,`nor_gl`,`disp`].map(t=>e.loadAsync(`./`+t+`.webp`)));t.colorSpace=yr,t.wrapS=z;for(let e of[n,r])e.wrapS=e.wrapT=z,e.anisotropy=4;let i={sky:t,normal:n,disp:r,glow:C3(),contact:xx()};for(let e of Object.values(i))e.userData.shared=!0;return i}function Ex(e,t){let n=new W,r=new lh(0xd3ecff,9608117,1.65),i=new wh(0xffd6a0,2),a=new wh(0xc1defe,.64);e.add(r,i,a);let o=new rm({depthTest:!0,depthWrite:!1,side:1,uniforms:{panorama:{value:t.sky},uSun:{value:n},tint:{value:new K},fogTint:{value:new K},warm:{value:1},night:{value:0}},vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,fragmentShader:`
      uniform sampler2D panorama;
      varying vec3 ray;
      uniform vec3 uSun,tint,fogTint;
      uniform float warm,night;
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
      }`}),s=new lu(new bp(1,32,16),o);s.renderOrder=20,s.frustumCulled=!1,e.add(s);let c=new v_(128,{generateMipmaps:!0,minFilter:it});t.env=c.texture,t.env.userData.shared=!0;let l=new eg(.15,1100,c);function u(t=0){let s=wx[t];e.fog=new To(s.fog,t===1?.0042:.0031),e.background=new K(s.fog),n.set(...s.dir).normalize(),i.color.set(s.sun),i.intensity=s.power,i.position.set(n.x,Math.max(.31,n.y),n.z).normalize().multiplyScalar(150),a.position.set(-n.x,.4,-n.z).multiplyScalar(80),r.color.set(s.top),r.intensity=s.fill,a.intensity=t===3?.57:.64;let c=o.uniforms;c.tint.value.set(s.tint),c.fogTint.value.set(s.fog),c.warm.value=[.63,.18,1.08,0][t],c.night.value=+(t===3)}return u(0),{sun:n,set:u,sky:s,capture:l,cube:c}}function e5(){return d3(1024,1024,(t,n,r)=>{let i=l(432);t.fillStyle=`#7f0000`,t.fillRect(0,0,n,r);for(let e=0;e<14e3;e++){let e=i()*n,a=i()*r,o=i()**4*10+.7;t.fillStyle=`rgba(`+(i()<.54?255:0)+`,0,0,`+(.03+i()*.22)+`)`,t.fillRect(e,a,o*.5,o*.6)}for(let a=0;a<1100;a++){let a=i()*n,o=i()*r,s=i()**3*154+6,c=i()*e;t.beginPath(),t.moveTo(a,o);for(let e=0;e<6;e++)a+=Math.sin(c)*s/6,o+=Math.cos(c)*s/6,t.lineTo(a,o),c+=(i()-.5)*.21;t.lineWidth=.6+i()*1.2,t.strokeStyle=`rgba(169,255,0,`+(.13+i()*.59)+`)`,t.stroke()}for(let a=0;a<28;a++){let a=i()*n,o=i()*r,s=i()*e;for(let e=0;e<42;e++){s+=(i()-.5)*.49;let n=i()*16;t.beginPath(),t.moveTo(a,o),a+=Math.sin(s)*n,o+=Math.cos(s)*n,t.lineTo(a,o),t.lineWidth=.9+i()*.7,t.strokeStyle=`rgba(230,255,0,`+.28*(1-e/42)+`)`,t.stroke()}}for(let a=0;a<18;a++){let a=380+i()*1700,o=i()*e,s=i()*n+Math.cos(o)*a,c=i()*r+Math.sin(o)*a;for(let n=0;n<6;n++)t.beginPath(),t.arc(s,c,a+n*2.5,0,e),t.strokeStyle=`rgba(90,0,255,`+(.047+i()*.15)+`)`,t.lineWidth=1+i()*4,t.stroke()}},{srgb:!1,repeat:!0})}var t5=`
  uniform mat4 uMatrix;
  varying vec2 vUv;
  varying vec3 p;
  varying vec4 refl;
  void main(){
    p=(modelMatrix*vec4(position,1.)).xyz;
    vUv=uv;
    refl=uMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,n5=`
  varying vec2 vUv;
  varying vec3 p;
  varying vec4 refl;
  uniform sampler2D scratches, snowNormal, heightTex, mirrorTex;
  uniform vec3 sun, snowColor,fogColor,sunTint;
  uniform float surface,mirrorPower,haze;
  ${nx}
  ${e8}
  uniform vec3 poles;
  void main(){
    vec3 cam=cameraPosition-p;
    float dist=length(cam);
    vec3 eye=cam/dist;
    vec2 q=p.xz;
    vec3 grain=texture2D(scratches,q*.105).rgb;
    vec3 micro=texture2D(scratches,q.yx*.372+vec2(.41,.09)).rgb;
    vec3 tiny=texture2D(snowNormal,q*.53).xyz*2.-1.;
    vec3 n=texture2D(snowNormal,q*.0881).xyz*2.-1.;
    float flake=texture2D(heightTex,q.yx*.066).r;
    float h=texture2D(heightTex,q*.0165).r;
    float edge=abs(vUv.x*2.-1.);
    float worn=texture2D(scratches,vUv*vec2(1.3,1.1)).b;
    float powder=smoothstep(.28,.8,.5*flake+.39*h+edge*.58-.19+tiny.y*.35);
    if(surface<.5)powder=1.;
    if(surface>1.5)powder=smoothstep(.48,.76,flake*.32+.59*h+tiny.y*.32)*.72;
    if(surface>.5 && surface<1.5)powder=max(powder,smoothstep(.88,1.,edge));
    vec3 snowN=normalize(vec3(tiny.x*.76+n.x,1.,-(tiny.y*.76+n.y)));
    vec3 iceN=normalize(vec3(tiny.x*.031+n.x*.051,1.,tiny.y*.031+n.y*.051));
    float lit=dot(sun,snowN)*.54+.78;
    vec3 diffuse=snowColor*(.98+.24*(flake-.47)+.17*(h-.55))*lit;
    vec3 base=snowColor*vec3(.428,.556,.67)*(.92+.23*flake+.3*(grain.r-.5));
    float view=clamp(dot(eye,iceN),0.,1.);
    float fres=pow(1.-view,3.);
    vec3 reflection=fogColor;
    if(mirrorPower>.5){
      vec2 st=refl.xy/max(refl.w,.0001);
      st+=(iceN.xz+vec2(micro.r-.5,grain.r-.5)*.015)*vec2(.36,.81);
      float strength=1.34+powder*2.34+flake*.69+.39*grain.r;
      reflection=textureLod(mirrorTex,clamp(st,.002,.998),strength).rgb;
    }
    vec3 R=reflect(-eye,iceN);
    float sunD=max(dot(R,sun),0.);
    float spec=pow(sunD,119.)*.55+pow(sunD,460.)*.85+pow(sunD,16.)*.13;
    vec3 ice=mix(base,reflection,(.21+.43*fres)*mirrorPower);
    ice+=sunTint*spec*(.56+micro.r*.37);
    float highlights=(.63*grain.g+.31*micro.g);
    ice+=vec3(.43,.54,.57)*highlights;
    ice*=1.-.27*grain.b-.083*micro.b;
    if(surface>.5 && surface<1.5) {
      float path=vUv.x+.058*sin(vUv.y*1.74)+.038*sin(vUv.y*.77+1.);
      float furrow=.5+.5*cos(path*86.);
      float rut=1.-smoothstep(.004,.023,abs(abs(path-.51)-.034));
      ice*=.99-.057*pow(furrow,9.)-.20*worn-.08*rut*(.6+grain.r);
    }
    vec3 finalColor=mix(ice,diffuse,powder);
    if(surface>.5 && surface<1.5){
      // Pole positions are periodic along the centreline. Their soft spill and
      // long, broken highlights need no per-pole lighting or extra render pass.
      float s=vUv.y*24.+6.;
      float ds=mod(s+poles.x*.5,poles.x)-poles.x*.5;
      float dx=(1.-edge)*poles.y;
      float pool=1.-smoothstep(1.,13.2,length(vec2(ds,(dx-2.)*1.06)));
      float glint=exp(-abs(ds)*.12)*exp(-abs(dx-2.+n.x*3.1)*.82)*(.32+grain.r+.33*grain.g);
      finalColor+=vec3(1.,.69,.37)*poles.z*(pool*.49+glint);
      float lip=1.-smoothstep(.0,2.13,dx-1.6+tiny.x*.55);
      finalColor*=1.-.29*lip;
    }
    finalColor*=1.-vec3(1.,.87,.68)*castShade(p);
    vec3 litPool=lightSpill(vec3(q.x+.039*tiny.x, p.y,q.y+.039*tiny.y),iceN,1.);
    finalColor+=litPool*(.54+.45*grain.r+.37*powder+.41*highlights+.23*flake);
    float fog=1.-exp(-haze*haze*dist*dist);
    gl_FragColor=vec4(mix(finalColor,fogColor,fog),1.);
    #include <colorspace_fragment>
  }`;function r5(e,t,n,r){e.scratches=e5(),e.scratches.userData.shared=!0;let i={scratches:{value:e.scratches},snowNormal:{value:e.normal},heightTex:{value:e.disp},mirrorTex:{value:n.rt.texture},uMatrix:{value:n.matrix},sun:{value:t.sun},surface:{value:0},snowColor:{value:new K},fogColor:{value:new K},sunTint:{value:new K},haze:{value:.003},...function(){let e=()=>Array.from({length:4},()=>new ua);return{carLight:{value:e()},beam:{value:e()},blocker:{value:e()},lightsOn:{value:0},dusk:{value:0}}}(),...e.sunShadow.uniforms,poles:{value:new W},mirrorPower:{value:1}};e.ice=i;let a=new rm({uniforms:i,vertexShader:t5,fragmentShader:n5,side:2}),o=new rm({uniforms:{...i,surface:{value:1}},vertexShader:t5,fragmentShader:n5,side:2}),s=new lu(new yp(1700,1700),a);s.rotation.x=-Math.PI/2,s.renderOrder=8,r.add(s);let c=new lu(new bc,o);return c.renderOrder=7,r.add(c),{road:c,ground:s,set:function(e,t,n){let a=wx[t];if(i.surface.value=n?2:0,s.position.set(n?0:e.cx,n?0:-.064,n?0:e.cz),i.snowColor.value.set(a.snow),i.fogColor.value.set(a.fog),i.haze.value=r.fog.density,i.sunTint.value.set(a.sun).multiplyScalar(t===3?.34:1),i.dusk.value=[.18,0,.38,1][t],i.lightsOn.value=0,i.poles.value.set(e.spacing*(t===3?1:2),e.half+1.72,t===3?.276:t===2?.105:.024),c.visible=!n,!n){let t=new X(o),n=(t,n)=>{let r=e.at(t*e.ds,(e.half+1.72)*n);return[r.x,0,r.z]};for(let r=0;r<e.n;r++){let i=r*e.ds/24,a=(r+1)*e.ds/24;t.quad(n(r,-1),n(r,1),n(r+1,1),n(r+1,-1),0xffffff,[[0,i],[1,i],[1,a],[0,a]])}c.geometry.dispose(),c.geometry=t.make()}},light:function(e,t,r=0){ex(i,r,e,t.cfg,t.center),i.mirrorPower.value=+!!n.enabled},uniforms:i}}var i5=[`Орбита`,`У трассы`,`Дрон`],a5=class{constructor(){this.reset()}reset(){this.angle=-.92,this.height=1.55,this.anchor=null,this.clock=0}update(e,r,a,o,l){let{cam:u,track:d,viewport:f}=e,p=e.first||o!==e.lastMode,m=f.width/f.height,h=c(1.3,.44,m),g=0,_=0,v=1,y=0;for(let e of a){let t=e.x-r.x,n=e.z-r.z,i=Math.hypot(t,n),a=1-c(7,13,i);g+=t*a,_+=n*a,v+=a,y=Math.max(y,i*a)}let b=(e,t,n)=>p?t:i(e,t,n,l);this.x=b(this.x,g/v,5.2),this.z=b(this.z,_/v,5.2),this.span=b(this.span,y,y>this.span?8:2.9);let x=r.yaw-r.beta*.69;this.heading=p?x:this.heading+s(x-this.heading)*(1-Math.exp(-l*6.25));let S=r.x+this.x,C=r.z+this.z;if(u.up.set(0,1,0),u.clearViewOffset(),o===5){let e=d.nearest(r.x,r.z);if(p||!this.anchor||d.delta(e.s,this.s)>9||d.delta(e.s,this.s)<-42){this.s=e.s+17;let t=d.delta(e.s,0),n=s(d.at(this.s+5).yaw-d.at(this.s-6).yaw);this.anchor=d.at(this.s,(Math.abs(n)<.038?t>0?1:-1:Math.sign(n))*(d.half-1.75))}let{x:i,z:a}=this.anchor,o=Math.hypot(i-S,a-C);u.position.set(i,1.25+c(7,1.8,o)*2.15,a),u.lookAt(S,.73,C),u.fov=n(2*Math.atan((2.64+this.span*.38+.15*o)/(Math.max(2.7,o)*Math.min(m,1.61)))/t,18,79+h*18)}else{let e=o===6,t=e?this.clock*.23-.93:this.heading+this.angle,n=(e?10.4:5.92)+this.span*(.69+.48*h)+h*(e?1.9:2.56),i=e?10.64+2.32*Math.sin(this.clock*.51):this.height+this.span*.18;u.position.set(S+n*Math.sin(t),i,C-n*Math.cos(t)),u.lookAt(S,.67,C),u.fov=(e?49:42)+h*33,e||u.rotateZ(-r.roll*.12)}u.updateMatrixWorld();let w=u.matrixWorldInverse.elements,T=0;for(let e of[r,...a]){let t=e===r?1:1-c(7,13,Math.hypot(e.x-r.x,e.z-r.z));if(!t)continue;let n=Math.sin(e.yaw),i=Math.cos(e.yaw);for(let r=0;r<4;r++){let a=r&1?.94:-.94,o=r&2?2.31:-2.15,s=e.x+a*i-o*n,c=e.z+a*n+o*i,l=Math.max(1,-(w[2]*s+w[6]*.71+w[10]*c+w[14])),u=Math.abs(w[0]*s+w[4]*.71+w[8]*c+w[12]),d=Math.abs(w[1]*s+w[5]*.71+w[9]*c+w[13]);T=Math.max(T,t*Math.max(u/(m*.91),(d+.7)/.73)/l)}}let E=Math.min(104,Math.max(u.fov,2*Math.atan(T)/t));this.fov=b(this.fov,E,E>this.fov?14:4),u.fov=this.fov,u.updateProjectionMatrix()}},o5=class{constructor(e,t){this.renderer=e,this.scene=t,this.rt=new fa(512,256,{minFilter:it,generateMipmaps:!0}),this.cam=new xh,this.matrix=new ha,this.dir=new W,this.enabled=!0}resize(e,t,n){let r=Math.min(1,(n?1024:560)/Math.max(e,t));this.rt.setSize(Math.max(2,Math.round(e*r)),Math.max(2,Math.round(t*r)))}draw(e,t){if(!this.enabled)return;let n=this.cam,r=this.dir;n.position.copy(e.position),n.position.y*=-1,e.getWorldDirection(r),r.y*=-1,n.up.set(0,1,0).applyQuaternion(e.quaternion),n.up.y*=-1,n.lookAt(r.add(n.position)),n.projectionMatrix.copy(e.projectionMatrix),n.projectionMatrix.elements[8]*=-1,n.projectionMatrixInverse.copy(n.projectionMatrix).invert(),n.updateMatrixWorld(),this.matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),this.matrix.multiply(n.projectionMatrix).multiply(n.matrixWorldInverse);let i=t.filter(e=>e&&e.visible);for(let e of i)e.visible=!1;this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,n),this.renderer.setRenderTarget(null);for(let e of i)e.visible=!0}};function s5(e,t,n,r=1,i=1){let a=[[-.48,-.085],[-.16,.017],[.08,.124],[.31,.38],[.58,.595],[1.02,.69],[1.58,.55],[2.13,.31],[3.32,.123],[4.95,-.118]],o=t.length-1,s=a.length,c=e.p.length/3,u=l(198+Math.round(t[0].rx*30)),d=new vp(1,0),f=[];for(let l=0;l<o;l++){let d=t[l],p=(.78+n()*.23+.145*Math.sin(d.s*.56)+.09*Math.sin(d.s*.204))*r;for(let t=0;t<s;t++){let[r,u]=a[t],f=(r+(n()-.5)*.228)*i;e.p.push(d.x+f*d.rx,u*p*(.88+.21*n()),d.z+f*d.rz);let m=.885+.13*n();if(e.col.push(m,m,m),e.uv.push(0,0),t<s-1){let n=c+l*s+t,r=c+(l+1)%o*s+t;e.idx.push(n,r,n+1,r,r+1,n+1)}}if(u()<(o>300?.29:.56)){let e=1+Math.floor(u()*5);for(let t=0;t<e;t++){let e=u()*.78-.63,t=u()*1.27-.63,n=.046+u()**2*.151;f.push([d.x+e*d.rx-t*d.rz,Math.max(0,e*.49)+.02,d.z+e*d.rz+t*d.rx,n])}}}let p=(t,n)=>new W().fromArray(e.p,(c+(t+o)%o*s+n)*3);for(let t=0;t<o;t++)for(let n=0;n<s;n++){let r=p(t+1,n).sub(p(t-1,n)),i=p(t,Math.min(s-1,n+1)).sub(p(t,Math.max(0,n-1))),a=r.cross(i).normalize();a.y<0&&a.negate(),e.n.push(a.x,a.y,a.z)}for(let[t,n,r,i]of f)e.add(d,0xfafcff,t,n,r,[.37,u()*6.28,0],new W(1.2*i,.66*i,i));d.dispose()}var c5=5,l5=class{constructor(e){this.position=e.attributes.position,this.pressure=e.attributes.uv.setUsage(Tr),this.pressure.array.fill(0),this.cells=new Map,this.changed=!1;let t=this.position;for(let e=0;e<t.count;e++){if(t.getY(e)<-.045)continue;let n=Math.floor(t.getX(e)/c5)*2048+Math.floor(t.getZ(e)/c5),r=this.cells.get(n);r||this.cells.set(n,r=[]),r.push(e)}}clear(){this.changed&&(this.pressure.array.fill(0),this.pressure.clearUpdateRanges(),this.pressure.needsUpdate=!0,this.changed=!1)}press(e){let t=Math.sin(e.yaw),n=Math.cos(e.yaw),r=e.spec?.bodyOffset||0,i=e.x-t*r,a=e.z+n*r,o=this.position,s=this.pressure,l=0,u=0,d=0;for(let e=Math.floor((i-3.12)/c5);e<=Math.floor((i+3.12)/c5);e++)for(let r=Math.floor((a-3.12)/c5);r<=Math.floor((a+3.12)/c5);r++){let f=this.cells.get(e*2048+r);if(!f)continue;let p=1/0,m=-1;for(let e of f){let r=o.getX(e)-i,f=o.getZ(e)-a,h=Math.abs(r*t-f*n)-2.09,g=Math.abs(r*n+f*t)-.832,_=Math.max(h,g);if(_>.57)continue;let v=1-c(-.13,.34,_),y=1-c(0,.29,Math.abs(_-.28));if(v<=s.getX(e)+.004&&y<=s.getY(e)+.008)continue;let b=(v-s.getX(e))*Math.min(1,o.getY(e)*6);b>l&&(l=b,u=o.getX(e),d=o.getZ(e)),s.setXY(e,Math.max(v,s.getX(e)),Math.max(y,s.getY(e))),p=Math.min(p,e),m=e}m>=p&&(s.addUpdateRange(p*2,(m-p+1)*2),s.needsUpdate=!0,this.changed=!0)}return l>.042?{x:u,z:d,strength:l}:null}},u5=1122096,d5=0xf3f5ff,f5=0xfa481d,p5=2569033,m5=0xabb9c7;function h5(e,{plain:t,lit:n,banner:r,shade:i,flag:a,tires:o}){let s=e.at(18,-e.half-9.5),c=Math.cos(s.yaw),l=Math.sin(s.yaw),u=(e,t,n)=>[s.x+e*c+n*l,t,s.z+e*l-n*c],d=(e,n,r,i,a,o,c,l=t)=>l.box(...u(e,n,r),i,a,o,c,[0,-s.yaw,0]),f=(e,n,r,i,a=r,o=7)=>t.pipe(u(...e),u(...n),r,i,o,a),p=(e,t,n,i,a)=>r.quad(u(e,t,n-i*.5),u(e,t,n+i*.5),u(e,t+a,n+i*.5),u(e,t+a,n-i*.5),d5);function m(e,r){let a=u(0,3.91,e),[s,,c]=u(0,0,e);i(s,c,7.2,8.2,-.051);let l=[[-2.7,-3.12],[2.7,-3.12],[2.7,3.12],[-2.7,3.12]];for(let n=0;n<4;n++){let[i,o]=l[n],[s,c]=l[(n+1)%4],f=u(i,2.73,o+e),p=u(s,2.73,c+e),m=u((i+s)*.5,2.63,(o+c)*.5+e);t.tri(f,m,a,r),t.tri(m,p,a,r),t.quad(f,p,u(s,2.25,c+e),u(i,2.25,o+e),u5),d(i*.964,1.23,e+o*.965,.068,2.62,.068,m5),d(i*.964,.13,e+o*.965,.22,.3,.22,p5)}d(-2.56,1.21,e,.066,2.56,5.93,p5),d(-1.06,.47,e,1.16,.91,3.52,u5),d(-1.06,.91,e,1.2,.093,3.66,m5),d(-.46,.72,e,.033,.19,3.48,f5),p(2.71,2.264,e,3.59,.447),d(1.09,2.46,e,.052,.055,3.83,0xffde98,n);for(let t of[-1,1]){let[n,,r]=u(1.31,0,e+2.38*t);o(n,r,1.29)}}m(1.57,f5),m(8.32,1723516);let h=-5.25,[g,,_]=u(.18,0,h);i(g,_,5.87,7.65,-.05),d(0,1.33,h,3.47,2.79,5.64,u5),d(0,1.3,h,3.5,.21,5.67,f5),d(0,3.21,h,3.55,1.92,5.85,3429227),d(0,2.38,h,3.6,.46,5.96,m5),d(0,3.93,h,4.12,.31,6.47,u5),d(0,4.16,h,4.32,.22,6.69,d5);for(let e=-2;e<=2;e++)if(d(1.795,3.186,h+e*1.413,.079,1.22,.066,u5),e===2||e===-2)for(let t=-1;t<=1;t++)d(t*1.64,3.185,h+e*1.48,.088,1.22,.12,u5);d(1.785,3.644,h,.024,.117,5.64,0xffde9d,n),p(1.74,1.48,h,5.32,.67),f([.93,4.26,-6.75],[.93,6.77,-6.75],.033,u5,.017),f([-.26,4.26,-6.75],[-.26,6.31,-6.75],.046,u5,.028),d(.93,6.79,-6.75,.092,.117,.09,0xff3322,n);for(let e of[-8.64,-1.77,5,11.8]){let[t,,n]=u(2.77,0,e);a(t,n,s.yaw-Math.PI*.46,1.29,e>2?0:1)}function v(e,t,n,r=0){let a=2437188,o=1841952,[s,,c]=u(e,0,t);i(s,c,1.14,1.3,-.046);for(let i of[-1,1]){let s=t+.118*i;f([e,.89,s],[e,.08,s+.04*i],.111,a,.078),d(e+.043,.021,s+.04*i,.28,.155,.181,o);let c=r&&i<0?[e+.245,1.78,s-.38]:[e+.276,1.054,s+.087*i],l=[e+.026,r&&i<0?1.47:1.12,s+.182*i];f([e,1.341,s+.066*i],l,.096,n,.091),f(l,c,.094,n,.069),d(...c,.139,.142,.14,o)}f([e,.78,t],[e,1.392,t],.243,n,.226,9),f([e,.958,t],[e,1.019,t],.246,d5,.246,9),f([e,1.239,t],[e,1.282,t],.239,d5,.237,9),f([e,1.33,t],[e,1.481,t],.192,a,.15),f([e,1.414,t],[e,1.678,t],.113,0xb87855,.124),f([e,1.595,t],[e,1.711,t],.144,u5,.101),d(e+.116,1.575,t,.043,.065,.218,p5)}for(let e=0;e<6;e++){let t=-6.5+e*3.19;d(4.82,.476,t,.23,1.054,3.22,e%2?d5:f5),d(4.82,.99,t,.31,.15,3.24,d5),d(4.82,.557,t,.26,.14,3.22,u5)}v(3.73,-5.91,f5,1),v(3.52,-4.77,0xfeac25),v(3.75,2.31,3499922),v(3.42,3.15,f5),v(3.74,9.17,0xfcc927)}var g5=1318963,_5=2503233,v5=0xfa3d17,y5=0xe2ebf1,b5=1449252;function x5(e,t,n,r,i,a,o=`#f8fafc`){e.font=i+`px "Russo One", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=o,e.save(),e.translate(n,r),e.transform(1,0,-.16,1,0,0),e.fillText(t,0,0,a),e.restore()}function S5(){return d3(1024,512,e=>{for(let t=0;t<2;t++){e.save(),e.translate(0,t*256),e.fillStyle=t?`#ff451a`:`#142033`,e.fillRect(0,0,1024,256),e.fillStyle=t?`#cb230a`:`#293649`;for(let t=0;t<4;t++)e.beginPath(),e.moveTo(45*t,256),e.lineTo(124+45*t,0),e.lineTo(155+45*t,0),e.lineTo(30+45*t,256),e.fill();x5(e,t?`ДРИФТ`:`БАЛТЫМ`,601,139,182,747),e.restore()}})}function C5(){return d3(2048,256,e=>{e.fillStyle=`#111d2e`,e.fillRect(0,0,2048,256),e.fillStyle=`#ff491e`,e.fillRect(0,232,2048,24);for(let t=0;t<6;t++)for(let n=0;n<7;n++){e.fillStyle=(n+t)%2?`#fffdf5`:`#111d2e`;for(let r of[0,1775])e.fillRect(r+n*39,t*39,39,39)}u8(e,362,63,2.38,`#ff4514`),x5(e,`БАЛТЫМ`,944,134,171,589),x5(e,`ДРИФТ`,1482,134,173,454,`#ff5125`)})}function w5(e,t,n=!1){e.flags??(e.flags=S5()),e.flags.userData.shared=!0,e.gate??(e.gate=C5()),e.gate.userData.shared=!0;let r=new _o;r.userData.lamps=[];let i=new X(x3()),a=new X(b3()),o=new X(x3({map:e.flags})),s=new X(x3({map:e.gate})),c=new X(function(e){let{snowNormal:t,heightTex:n,snowColor:r,sun:i,sunTint:a,fogColor:o,haze:s,carLight:c,beam:l,blocker:u,lightsOn:d,dusk:f}=e.ice;return new rm({side:2,vertexColors:!0,uniforms:{...e.sunShadow.uniforms,snowNormal:t,heightTex:n,snowColor:r,sun:i,sunTint:a,fogColor:o,haze:s,carLight:c,beam:l,blocker:u,lightsOn:d,dusk:f},vertexShader:`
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
      uniform float haze;
      ${nx}
      ${e8}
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
        snow+=lightSpill(p,normal,.44)*(.5+h);
        float d=length(cameraPosition-p);
        gl_FragColor=vec4(mix(snow,fogColor,1.-exp(-haze*haze*d*d)),1.);
        #include <colorspace_fragment>
      }`})}(e));for(let t of[i,o,s])rx(t.mat,e.ice);let l=new X(b3({transparent:!0,opacity:.27,depthWrite:!1,map:e.contact})),u=wx[t],d=t===3,f=new X(b3({transparent:!0,opacity:d?.61:.28,map:e.glow,depthWrite:!1,blending:2,fog:!1}));f.mat.forceSinglePass=!0;function p(e,t,n,r,i=.009){let a=n*.5,o=r*.5;l.quad([e-a,i,t-o],[e+a,i,t-o],[e+a,i,t+o],[e-a,i,t+o],3557211)}return{root:r,plain:i,lit:a,flags:o,banner:s,shade:p,cone:function(e,t,n=1){i.box(e,.045*n,t,n*.35,.067*n,n*.35,b5);for(let r=0;r<3;r++)i.pipe([e,(.068+.141*r)*n,t],[e,(.209+.141*r)*n,t],(.144-r*.04)*n,r===1?0xfffdfa:v5,7,(.104-r*.04)*n);p(e,t,+n,.75*n)},flag:function(e,t,n,r=1,a=1){i.pipe([e,.05,t],[e,4.51*r,t],.031*r,_5,6);let s=(i,a)=>{let o=r*(i*.879+Math.sin(a*4.91+.39)*a*.094);return[e+o*Math.cos(n)+i*.09*Math.sin(a*8),(.77+3.7*a-i*i*.245*a)*r,t+o*Math.sin(n)+Math.cos(a*4.43)*i*r*.13]},c=(e,t)=>[t*.992+.004,1-(a+e*.98+.01)*.5];for(let e=0;e<8;e++){let t=e/8,n=(e+1)/8;o.quad(s(0,t),s(1,t),s(1,n),s(0,n),0xffffff,[c(0,t),c(1,t),c(1,n),c(0,n)])}p(e,t,1.44,.88)},tires:function(e,t,n=1){for(let r=0;r<3;r++){let a=n*(.346-.009*r),o=e+Math.sin(r*6)*.1;i.pipe([o,r*.193*n,t],[o,n*(r*.193+.18),t],a,r===1?3681580:2172720,12),i.pipe([o,n*(r*.193+.18),t],[o,n*(r*.193+.193),t],a*.91,r===2?y5:1316637,12)}i.pipe([e,.58*n,t],[e,.586*n,t],.182*n,b5,12),p(e,t,1.72*n,1.42*n)},stake:function(e,t,n=1,r=v5){i.box(e,n*.5,t,.055,n,.055,5858420),a.box(e,n*.84,t,.092,n*.32,.093,r),a.box(e,n*.827,t,.094,n*.056,.095,0xffffed)},lamp:function(e,n,o=7.8){r.userData.lamps.push({x:e,z:n,h:o}),i.pipe([e,0,n],[e,o,n],.088,_5,7,.045),i.box(e,o,n,1.64,.45,.32,b5);for(let t of[-1,1])a.box(e+t*.38,o,n,.699,.326,.341,d?0xfff8d1:0xffe0a2),i.pipe([e,o-.83,n],[e+t*.62,o,n],.026,_5,5);if(d||t===2){for(let t of[-1,1]){let r=n+.23*t;for(let[t,n]of[[3.94,2.67],[5.41,.42]])f.quad([e-t,o-n,r],[e+t,o-n,r],[e+t,o+n,r],[e-t,o+n,r],0xffdf95)}f.quad([e,o-2.3,n-3.4],[e,o-2.3,n+3.4],[e,o+2.3,n+3.4],[e,o+2.3,n-3.4],0xffdf95)}i.box(e,.6,n,.47,1.2,.47,v5),i.box(e,1.025,n,.48,.106,.48,0xfefefe)},hills:c,finish:()=>{for(let e of[i,a,o,s])Eb(e.finish(r));let e=c.finish(r);return n?r.userData.snow=new l5(e.geometry):e.geometry.attributes.uv.array.fill(0),l.finish(r,{renderOrder:1}),f.finish(r,{renderOrder:4}),r},wx:u}}function T5(e,t,n=e.theme){let r=w5(t,n,!0),{plain:i,lit:a,banner:o,shade:s,cone:c,flag:u,stake:d,tires:f,lamp:p,hills:m}=r,h=l(136+e.id),g=(t,n,r=0)=>e.at(t,n*(e.half+r));for(let t of[-1,1]){let r=[];for(let n=0;n<=e.n*2;n++){let i=n*e.ds*.5,a=g(i,t);r.push({...a,rx:t*Math.cos(a.yaw),rz:t*Math.sin(a.yaw),s:i})}s5(m,r,h,1.1);for(let n=0;n<Math.ceil(e.length/10);n++){let r=n*e.length/Math.ceil(e.length/10);if(r<6||r>e.length-5)continue;let i=g(r,t,n%4==1?-.56:.22);n%4==1?c(i.x,i.z,1.22):d(i.x,i.z,1.24,t<0?0xff4818:2324414)}for(let r=0;r<e.gates;r++){let i=r*e.spacing;if(r>0){let e=g(i,t,.6);u(e.x,e.z,e.yaw+(t===1?0:Math.PI),.775,(r+1)%2)}if(r%2==0||n===3){let e=g(i-6,t,3);p(e.x,e.z,6.86+h()*2.4)}}}for(let t of e.clips){let e=t.side,n=t.s;for(let t=-3;t<=3;t++){let r=g(n+t*2,e,-.29);if(d(r.x,r.z,1.23,0xffb21a),t<3){let i=g(n+(t+1)*2,e,-.29);a.quad([r.x,.23,r.z],[i.x,.23,i.z],[i.x,.45,i.z],[r.x,.45,r.z],t%2?0xff7821:0xffce4c)}}for(let t=-1;t<=1;t++){let r=g(n+t*4.1,e,1),o=r.yaw+e*1.04,s=(e,t,n=.03)=>[r.x+Math.cos(o)*e-n*Math.sin(o),t,r.z+Math.sin(o)*e+Math.cos(o)*n];i.box(r.x,.8,r.z,.085,1.65,.081,g5),i.quad(s(-1.55,.92,0),s(1.55,.92,0),s(1.55,2.32,0),s(-1.55,2.32,0),g5);for(let t=-1;t<=1;t++){let n=(n,r)=>s(t*.97-n*e,r);a.quad(n(-.43,1.06),n(-.04,1.06),n(.45,1.62),n(.06,1.62),0xff6124),a.quad(n(-.43,2.18),n(-.04,2.18),n(.45,1.62),n(.06,1.62),0xff6124)}}}h5(e,r);let _=e.at(0),v=_.x,y=_.z,b=e.half+.6,x=(e,t,n=0)=>[v+Math.cos(_.yaw)*e+Math.sin(_.yaw)*n,t,y+Math.sin(_.yaw)*e-Math.cos(_.yaw)*n];for(let e of[-1,1]){let t=x(e*b,0);i.box(t[0],2.955,t[2],.72,5.91,.79,g5),i.box(t[0],1.125,t[2],.87,2.25,.91,v5),i.box(t[0],2.024,t[2],.88,.123,.94,y5);for(let t=0;t<4;t++){let n=g(-4.8-t*4.63,e,1.02);u(n.x,n.z,n.yaw+Math.PI*(e<0),1.05,t%2);let r=g(4+t*4,e,-.46);c(r.x,r.z,1.2)}let n=g(-2,e,-.14);f(n.x,n.z,1.28)}i.box(v,5.915,y,2*b+.72,1.52,.74,g5,[0,-_.yaw,0]);for(let e of[-1,1]){let t=(t,n)=>x(t,n,-.398*e);o.quad(t(-6*e,5.18),t(6*e,5.18),t(6*e,6.642),t(-6*e,6.642),0xffffff);for(let e of[-1,1])for(let n=0;n<3;n++){let r=t(e*(6.56+n*.63),5.946);a.box(...r,.31,.314,.04,7726999)}}let S=Math.ceil(e.width/.58);for(let t=0;t<S;t++)for(let n=0;n<2;n++){let r=(t/S-.5)*e.width,a=((t+1)/S-.5)*e.width,o=(e,t)=>x(e,.014,t*.56);i.quad(o(r,n),o(a,n),o(a,n+1),o(r,n+1),(t+n)%2?0xd5dfe8:3359832)}return r.finish()}function E5(t){let n=w5(t,0),{plain:r,lit:i,cone:a,tires:o,flag:s,stake:c,lamp:u,hills:d}=n,f=l(17),p=[];for(let t=0;t<=246;t++){let n=e*t/246,r=22+6*Math.cos(4*n-.8)+5*Math.cos(n);p.push({s:t,rx:Math.cos(n),rz:Math.sin(n),x:r*Math.cos(n),z:r*Math.sin(n)})}s5(d,p,f,1.08,1.18);for(let[e,t]of[8,10,12,22,27,30,38,40,43,46,49,51,54,57,60,65,69,71,74,77,81,83,87,100,124,145,151,155,160,176,179,182,189,197,209,221,225,231,235].entries()){let n=p[t],r=n.x-n.rx*1.64,i=n.z-n.rz*1.64;[30,40,43].includes(t)||(e%7==0?o(r,i,1.35):e%4==1?s(r,i,2.68,1.05,e%3==0?0:1):a(r,i,1.28))}for(let e=0;e<2;e++)s(18+e*2.71,6.2+e*2.75,2.78,.94-e*.12,1-e%2),s(-1.3-e*2.5,12.7+e*1.06,2.38,1-e*.06,1-e%2);u(22,1,7.8),u(-11.4,12,7.1);for(let e of[-1,1])for(let t=0;t<8;t++)a(e*(11.8-.81*t),-6.6+t*.89,.91+f()*.19);return n.finish()}function e7(){return d3(1024,1024,e=>{let t=l(116),n=[`#784e3b`,`#405063`,`#755039`,`#58362c`,`#977060`,`#3d4b55`,`#746358`,`#633f39`];for(let r=0;r<8;r++){e.save(),e.translate(r%2*512,Math.floor(r/2)*256),e.beginPath(),e.rect(0,0,512,256),e.clip(),e.fillStyle=n[r],e.fillRect(0,0,512,256);for(let t=0;t<20;t++)e.fillStyle=`rgba(20,19,31,.34)`,e.fillRect(0,t*13,512,3),e.fillStyle=`rgba(253,228,208,.10)`,e.fillRect(0,t*13+3,512,2);let i=e.createLinearGradient(0,0,0,256);i.addColorStop(0,`rgba(11,24,35,.88)`),i.addColorStop(.38,`rgba(20,31,43,.13)`),i.addColorStop(.87,`rgba(23,34,43,.23)`),i.addColorStop(1,`rgba(19,29,47,.87)`),e.fillStyle=i,e.fillRect(0,0,512,256);for(let t of[15,483])e.fillStyle=`#abaaa9`,e.fillRect(t,0,13,256);for(let n=0;n<3;n++){let i=64+153*n;if(r%2==0&&n===1){e.fillStyle=`#24272d`,e.fillRect(i-6,62,92,165),e.fillStyle=`#7b503d`,e.fillRect(i+1,71,78,156),e.fillStyle=`#322c2a`,e.fillRect(i+6,137,9,6),e.fillStyle=`#47546a`,e.fillRect(i+12,83,56,43),e.fillStyle=`#c3d1da`,e.fillRect(i-22,220,124,11),e.fillRect(i-30,234,140,13);continue}e.fillStyle=`#271f25`,e.fillRect(i-8,66,96,119),e.fillStyle=`#c6b4a2`,e.fillRect(i-5,69,90,109);let a=t()>.28,o=e.createLinearGradient(i,74,i,170);if(o.addColorStop(0,a?`#ffedb3`:`#71889d`),o.addColorStop(1,a?`#e58b36`:`#2e4157`),e.fillStyle=o,e.fillRect(i,74,80,99),e.fillStyle=`#483832`,e.fillRect(i+40-2,74,4,99),e.fillRect(i,101,80,4),e.fillStyle=`#352d29`,e.fillRect(i-12,179,104,8),e.fillStyle=`#e4effa`,e.fillRect(i-10,168,100,12),a){let t=e.createRadialGradient(i+38,117,5,i+38,117,95);t.addColorStop(0,`rgba(255,177,76,.4)`),t.addColorStop(1,`rgba(255,125,25,0)`),e.fillStyle=t,e.fillRect(i-58,20,190,190)}}e.fillStyle=`#43393a`,e.fillRect(0,243,512,13),e.restore()}})}function t7(e,t,n,r,{x:i,z:a,w:o,l:s,h:c,i:u,snow:d,timber:f}){let p=l(u*1087+52);for(let r of[-1,1]){t.box(i+o*.26*r,c+o*.12,a,o*.654,.44,s+1.3,d,[0,0,-r*.48]),t.box(i+o*.26*r,c+o*.12-.31,a,o*.64,.21,s+1.12,4863538,[0,0,-r*.48]),t.tri([i-o*.5,c-.09,a+s*.5*r],[i+o*.5,c-.09,a+s*.5*r],[i,c+o*.24,a+s*.5*r],f);let l=(t,n,r,i,a)=>{let o=a%2*.5,s=1-Math.floor(a/2)*.25;e.quad(t,n,r,i,0xffffff,[[o+.003,s-.247],[o+.497,s-.247],[o+.497,s-.003],[o+.003,s-.003]])},m=a+s*.5*r,h=i+o*.5*r;if(l([i-o/2,-.1,m],[i+o/2,-.1,m],[i+o/2,c,m],[i-o/2,c,m],u%4*2),l([h,-.1,a-s/2],[h,-.1,a+s/2],[h,c,a+s/2],[h,c,a-s/2],u%4*2+1),u%3==1&&r>0){let e=c+o*.305;t.box(i+o*.18,e-.67,a-.81,.62,1.73,.84,6768962),t.box(i+o*.18,e+.26,a-.81,.8,.17,1.04,d)}let g=Math.hypot(i,a);for(let e=0;e<4;e++){let t=r*(9+e*3.7+p()*2),o=p()*9.6-2,s=i+(-t*a+o*i)/g,c=a+(t*i+o*a)/g,l=Math.floor(p()*5),u=(l+.006)/6,d=(l+.994)/6,f=6+p()*10,m=f*.208,h=m*a/g,_=-m*i/g;n.quad([s-h,-.67,c-_],[s+h,-.67,c+_],[s+h,f,c+_],[s-h,f,c-_],[0x9ca9b9,0x9ca9b9,0xffffff,0xffffff],[[u,0],[d,0],[d,1],[u,1]])}}let m=o*.97,h=s*.91;r.quad([i-m,-.041,a-h],[i+m,-.041,a-h],[i+m,-.041,a+h],[i-m,-.041,a+h],1715520)}function n7(){let e=l(7866),t=d3(1536,768,t=>{t.lineCap=`round`;let n=(e,n,r,i,a,o)=>{t.lineWidth=a,t.strokeStyle=o,t.beginPath(),t.moveTo(e,n),t.lineTo(r,i),t.stroke()};for(let r=0;r<6;r++){if(t.save(),t.translate(r*256,0),t.beginPath(),t.rect(3,0,250,768),t.clip(),r<4){let t=[`#172f39`,`#1e4145`,`#1b3540`,`#243b44`],i=[`#819aac`,`#b5c6d7`,`#e0edf2`,`#eaf5f7`],a=[.93,.7,.3,.96][r],o=[.77,1,.81,.99][r];n(128,27,128,747,7,`#4f4845`),n(125,27,125,747,1.5,`#d4dcdf`);for(let s=0;s<81;s++){let c=(r===2?583:697)-s*(r===2?6.86:8.3),l=128+3*Math.sin(s/16),u=(c/692)**.77;for(let s of[-1,1]){let d=(.31+.68*e())*u*122*o,f=(.25+e()*.41)*d+8;n(l,c,l+d*s,c+f,2+u*4,t[r]);let p=e()<a;for(let r=0;r<27;r++){let a=r/27,o=l+d*a*s,m=c+f*a+Math.sin(a*3.14)*11,h=5+e()*19*(1.25-a*.75)*Math.min(1,u+.35),g=s*(1+e()*13);if(n(o,m-5,o+g,m+h,2+e()*5,t[Math.floor(e()*4)]),p||e()<.4){let t=3+e()*4;n(o-1,m-3,o+g,m-3+h*.56,t,i[0]),n(o-2,m-6,o+g,m-7+h*.55,t*.83,i[p?1+Math.floor(e()*3):1])}}}}n(128,8,128,72,4,`#839499`),n(126,8,126,72,2,`#effaff`)}else{let t=(r,i,a,o,s)=>{let c=r+Math.sin(a)*o,l=i-Math.cos(a)*o;n(r,i,c,l,Math.max(.93,s*1.28),s<3?`#475963`:`#494746`),s>1&&n(r-1,i-2,c-1,l-1,s*.84,`#d7e1e8`),s>0&&(t(c,l,a+(e()-.5)*.72,o*.82,s-1),t(c,l,a+(e()-.5)*1.33,o*.74,s-1))};for(let r=0;r<3;r++){let i=48+r*77,a=323+e()*213,o=(e()-.5)*44;n(i,740,i+o,740-a,7,`#374650`),n(i-2,740,i+o-2,740-a,4,`#c7d4de`);for(let n=0;n<21;n++){let r=.39+.59*n/20;t(i+o*r,740-a*r,(n%2?1:-1)*(.18+e()*.89),27+e()*25,4)}}}t.restore()}});return t.userData.shared=!0,t}function r7(t,n=0){let r=new _o,i=l(320+n);t.forest??(t.forest=n7());let a=new X(b3({map:t.forest,alphaTest:.38,alphaToCoverage:!0})),o=new X(x3()),s=new X(b3({map:e7()})),c=new X(b3({map:t.contact,transparent:!0,depthWrite:!1,opacity:.52}));r.userData.adjust=e=>{a.mat.color.set([0xe8f2ff,0xe7edfa,0xf8dbcc,4150390][e]),s.mat.color.set([0xf4eff0,0xe9f4ff,0xffe3d8,7964845][e])};let u=new X(x3()),d=new X(b3()),f=0xd0ddeb,p=e=>247+18*Math.sin(e*6)+22*Math.sin(e*4-4);function m(e,t){return t===0?0:t===1?1.23:t===2?5+3.4*Math.sin(3*e)+2*Math.sin(7*e):17+12*Math.sin(3*e+.92)+6*Math.cos(e*12)+3*Math.sin(e*19.1)}for(let t=0;t<4;t++){let r=[535,554,697,981][t],s=[0,12,50,113][t];for(let o=0;o<r;o++){let c=e*(o+i()*.8)/r,l=p(c)+i()*16+s,u=m(c,t)-1.2,d=Math.floor(i()*6),f=(.5+.5*i())*(d>3?16:23)*(1+Math.sin(17*c)*.23),h=f*(.151+.115*i()),g=Math.cos(c)*l,_=Math.sin(c)*l,v=Math.sin(c)*h,y=-Math.cos(c)*h,b=(d+.003)/6,x=(d+.997)/6,S=new K().setScalar(.55+i()*.43).multiplyScalar(n===3?.34:1),C=S.clone().multiplyScalar(.58);a.quad([g-v,u,_-y],[g+v,u,_+y],[g+v,u+f,_+y],[g-v,u+f,_-y],[C,C,S,S],[[b,0],[x,0],[x,1],[b,1]])}let c=(n,r)=>{let i=e*n/188,a=p(i)+s+(r?14:-19);return[Math.cos(i)*a,r?m(i,t)+1.6:-.32,Math.sin(i)*a]};for(let e=0;e<188;e++)o.quad(c(e,0),c(e+1,0),c(e+1,1),c(e,1),t===0?f:8032415)}for(let t=0;t<47;t++){let n=e*t/47+(i()-.5)*.093,r=p(n)-6-i()*16;if([0,3,4,5,8].includes(t%9))continue;let o=r*Math.cos(n),l=r*Math.sin(n),d=5+i()*6,m=6+i()*7,h=2.6+i()*2.5,g=[7357753,9001025,5400691,5583921,3752267][t%5];t7(s,u,a,c,{x:o,z:l,w:d,l:m,h,i:t,snow:f,timber:g})}for(let e of[-1.37,1.24]){let t=228*Math.cos(e),n=228*Math.sin(e);for(let e=0;e<9;e++){let r=e%2?0xf4e5e1:0xd23c29;u.pipe([t,e*5,n],[t,e*5+5,n],.79-e*.065,r,6,.72-e*.065)}d.box(t,45,n,.61,.59,.65,0xff3830);for(let e of[-1,1])u.pipe([t,35,n],[t+34*e,.1,n+12*e],.04,5390408,3)}return s.finish(r),c.finish(r),o.finish(r),a.finish(r),u.finish(r),d.finish(r),r}var i7={depthWrite:!1,transparent:!0};function a7(e,t){let r=14e3,i=l(752),a=new bc,o=new Float32Array(r*3),s=new Float32Array(r*2);for(let e=0;e<r;e++){let t=e%3==0?14:36;for(let n=0;n<3;n++)o[e*3+n]=i()*t;s[e*2]=t,s[e*2+1]=i()}a.setAttribute(`position`,new ac(o,3)),a.setAttribute(`seeds`,new ac(s,2));let c=new rm({...i7,uniforms:{...t,clock:{value:0},height:{value:1},motion:{value:new W},street:{value:new W}},vertexShader:`
      ${nx}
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
      }`}),u=new Su(a,c);u.frustumCulled=!1,u.renderOrder=12,e.add(u);let d=780;return u.onBeforeRender=e=>{let t=e.getRenderTarget();c.uniforms.height.value=t?t.height:d},{snow:u,update(e,t,i,o,s){let l=c.uniforms;l.clock.value+=e,d=n(i,440,1620),l.motion.value.set(o?.vx||0,0,o?.vz||0),s?l.street.value.set(s.x,s.h,s.z):l.street.value.set(0,120,0),a.setDrawRange(0,Math.floor(r*n(t)))}}}function o7(){let e=l(35);return d3(128,128,(t,n,r)=>{for(let n=0;n<170;n++){let n=e()*6.28,r=e()**1.17*47,i=64+Math.cos(n)*r,a=64+Math.sin(n)*r,o=t.createRadialGradient(i,a,0,i,a,6+e()*15);o.addColorStop(0,`rgba(255,255,255,.39)`),o.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=o,t.fillRect(i-24,a-24,48,48)}})}var s7=class{constructor(e,t,n=540){let r=new bc,i=new rm({...i7,uniforms:{...t,uMap:{value:o7()},res:{value:700},reflected:{value:0},hue:{value:new K}},vertexShader:`
        ${nx}
        attribute vec4 data;
        uniform float res,reflected;
        varying vec4 state;
        varying vec3 ice,light;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mv;
          state=data;
          light=lightSpill(position,vec3(0.,1.,0.),1.);
          gl_PointSize=clamp(data.x*res/max(1.,-mv.z),1.,310.);
          state.y*=smoothstep(.3,1.4,-mv.z)*mix(1.,.42*smoothstep(1.8,6.,-mv.z),reflected);
          // World elevation across the billboard, including camera roll.
          // Fade the plume before it intersects the flat ice.
          float metric=gl_PointSize*2.*max(1.,-mv.z)/max(1.,res);
          ice=vec3(position.y,metric*viewMatrix[1][0]/projectionMatrix[1][1],-metric*viewMatrix[1][1]/projectionMatrix[1][1]);
        }`,fragmentShader:`
        varying vec4 state;
        varying vec3 ice,light;
        uniform sampler2D uMap;
        uniform vec3 hue;
        void main(){
          vec2 v=(gl_PointCoord-.5);
          float s=sin(state.z),c=cos(state.z);
          vec2 t=mat2(c,-s,s,c)*v+.5;
          float edge=length(v);
          float alpha=texture2D(uMap,t).a*(1.-smoothstep(.32,.495,edge));
          float elevation=ice.x+dot(v,ice.yz);
          vec3 tint=hue;
          if(state.w>1.5){
            float veil=texture2D(uMap,vec2(.38,.61)+v*.78).a;
            alpha=mix(alpha,veil*.61,.46)*(1.-smoothstep(.17,.49,edge));
            tint=mix(hue,vec3(.64,.72,.81),.48);
          }else if(state.w>.5) {
            vec2 shard=abs(t-.5);
            alpha=1.-smoothstep(.24,.49,max(shard.x*.9,shard.y*1.25)+.15*edge);
          }else {
            tint*=.79+.17*alpha;
            alpha*=smoothstep(.0,.19,elevation);
          }
          gl_FragColor=vec4(tint+light*.71,state.y*alpha);
          #include <colorspace_fragment>
        }`});this.material=i,this.group=new Su(r,i),this.group.frustumCulled=!1,this.group.renderOrder=8,e.add(this.group),this.count=n,this.queue=Array.from({length:n},()=>({alive:!1})),this.position=new ac(new Float32Array(n*3),3).setUsage(Tr),this.data=new ac(new Float32Array(n*4),4).setUsage(Tr),r.setAttribute(`position`,this.position),r.setAttribute(`data`,this.data),this.index=0,this.fumes=new WeakMap}reset(){for(let e of this.queue)e.alive=!1;this.fumes=new WeakMap,this.group.geometry.setDrawRange(0,0)}particle(){let e=this.queue[this.index];return this.index=(this.index+1)%this.count,e.alive=!0,e.age=0,e.rot=Math.random()*6.28,e.kind=0,e.bounced=!1,e}exhaust(e,t,r,i,a,o){let s=n(((e.rpm||900+e.speed*180)-900)/5200),c=(this.fumes.get(e)||0)+t*(19+12*s)*Math.sqrt(r);this.fumes.set(e,c%1);let l=Math.random;for(let n=0;n<Math.floor(c);n++){let r=this.particle(),u=2.29+o,d=t*(n+l())/Math.floor(c),f=1.44+s*1.4+l()*.56;r.kind=2,r.x=e.x-.539*a-u*i-e.vx*d,r.z=e.z-.539*i+u*a-e.vz*d,r.y=.215-2.2*e.pitch-.54*e.roll,r.vx=.53*e.vx-i*f+.25*(l()-.5),r.vz=.53*e.vz+a*f+.24*(l()-.5),r.vy=.085+l()*.13,r.size=.104+l()*.09,r.grow=.72+.48*l(),r.ttl=1.23+l()*.67,r.alpha=.166+.07*l()+.095*s}}scatter(e,t,n){let r=Math.random,i=Math.min(27,Math.ceil((5+e.strength*24)*n));for(let n=0;n<i;n++){let i=this.particle(),a=n%3!=0,o=e.x-t.x,s=e.z-t.z;i.kind=+!!a,i.x=e.x+(r()-.5)*.51,i.z=e.z+(r()-.5)*.51,i.y=.09+r()*.23,i.vx=.21*t.vx+o*r()*.75+(r()-.5)*3,i.vz=.21*t.vz+s*r()*.75+(r()-.5)*3,i.vy=a?1.2+3.95*r():.35+r()*.84,i.size=a?.047+r()*.143:.48+r()*.48,i.grow=a?0:1.35,i.ttl=a?1.1+r()*.32:1+r()*.58,i.alpha=a?.97:.47}}emit(e,t,r=1,i=null,a=0){if(!t)return;let o=Math.sin(e.yaw),s=Math.cos(e.yaw),c=Math.random;this.exhaust(e,t,r,o,s,a),i&&e.speed>.92&&this.scatter(i,e,r);let l=n(Math.abs(e.beta)*1.28+e.spin*.56+e.hand*.8+e.off*.94),u=171*(n(e.speed/10)*(.052+l))*t*r;u=Math.floor(u)+ +(c()<u%1);for(let n=0;n<u;n++){let n=this.particle(),r=c()<.5?1:-1,i=e.off<.09||c()<.62,u=r*.775,d=(i?1.31:-1.09)+a,f=c()<.38,p=(i?-e.v*.25:r*e.off)*(c()*.35+.79)+r*(.6+c()*.84),m=(e.spin*4+1.23)*c(),h=c()*t;n.x=e.x+u*s-d*o-e.vx*h,n.y=.089,n.z=e.z+u*o+d*s-e.vz*h,n.vx=.15*e.vx+p*s-m*o,n.vz=.15*e.vz+p*o+m*s,n.vy=f?c()*4:.22+c()*(.34+l*.69),n.size=f?.027+c()*.068:.28+c()*.45,n.grow=f?0:1.15+c()*.97,n.ttl=f?.41+c()*.44:.56+c()*.96,n.alpha=f?.84:.247+c()*.34,n.kind=+!!f}}tick(e,t,n){let r=0;for(let t of this.queue){if(!t.alive)continue;if(t.age+=e,t.age>t.ttl||t.y<0){t.alive=!1;continue}let n=t.age/t.ttl;if(t.x+=(t.vx+t.age*.43)*e,t.y+=t.vy*e,t.z+=t.vz*e,t.kind===1)t.vy-=e*9.81,t.y<.01&&!t.bounced&&(t.y=.017,t.vy*=-.25,t.vx*=.55,t.vz*=.55,t.bounced=!0);else if(t.kind===2){let n=Math.exp(-e*2.24);t.vx=t.vx*n+Math.sin(t.rot+t.age*2.6)*e*.58,t.vz=t.vz*n+Math.cos(t.rot-t.age*2.4)*e*.54,t.vy+=e*.54}this.position.setXYZ(r,t.x,t.y,t.z),this.data.setXYZW(r,t.size+t.age*t.grow,t.alpha*(1-n)**1.55,t.rot+.56*t.age,t.kind),r++}this.position.needsUpdate=!0,this.data.needsUpdate=!0,this.group.geometry.setDrawRange(0,r),this.group.material.uniforms.res.value=t,this.group.material.uniforms.hue.value.set([0xfff8ee,0xf4fbff,0xffe4cd,9743308][n])}},c7=class{constructor(e,t){this.capacity=6144,this.count=0,this.top=0,this.previous=new Map;let n=new bc,r=this.position=new ac(new Float32Array(this.capacity*12),3).setUsage(Tr),i=this.fade=new ac(new Float32Array(this.capacity*16),4).setUsage(Tr),a=[];for(let e=0;e<this.capacity;e++){let t=e*4;a.push(t,t+1,t+3,t+3,t+1,t+2)}n.setAttribute(`position`,r),n.setAttribute(`fade`,i),n.setIndex(a);let o=new rm({...i7,side:2,uniforms:{now:{value:0},dusk:t.dusk},vertexShader:`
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
          float ridge=1.-smoothstep(.0,.18+aa,abs(x-.736));
          // Narrow centre grooves and staggered V-shaped winter tread.
          // Fade the tread at distance instead of letting it shimmer.
          float grooves=1.-smoothstep(.015,.068+aa,abs(x-.245));
          float stride=imprint.z*8.6+.63*x;
          float tread=1.-smoothstep(.0,.19,abs(fract(stride)-.5));
          float detail=(1.-smoothstep(.19,.74,fwidth(stride)))*(1.-imprint.w*.86);
          float ink=(.71+.19*imprint.w)-(grooves*.41+tread*.32)*detail;
          vec3 ice=mix(vec3(.13,.24,.34),vec3(.030,.070,.14),dusk);
          vec3 lip=mix(vec3(.924,.981,1.),vec3(.465,.58,.72),dusk);
          gl_FragColor=vec4(mix(ice,lip,ridge),imprint.y*(core*ink+.39*ridge));
        }`});o.forceSinglePass=!0,this.mesh=new lu(n,o),this.mesh.renderOrder=2,this.mesh.frustumCulled=!1,e.add(this.mesh),this.clear()}clear(){this.top=0,this.count=0,this.previous.clear(),this.now=0,this.mesh.geometry.setDrawRange(0,0)}push(e,t,r=0){let i=this.previous.get(t),a=i?Math.hypot(e.x-i.x,e.z-i.z):0;if(i&&a<.16)return;let o=Math.cos(e.yaw),s=Math.sin(e.yaw),c={x:e.x,z:e.z,wheels:[]},l=n(Math.abs(e.beta)+e.spin*.68+e.hand*.67),u=a>.1&&a<2.85;for(let t=0;t<4;t++){let n=t%2==0?-1:1,a=t>1,d=(a?1.296:-1.128)+r,f=e.x+n*.762*o-s*d,p=e.z+n*.762*s+o*d,m=e.yaw+(a?0:n<0?e.steerL:e.steerR),h=.17*Math.cos(m),g=.17*Math.sin(m),_={x:f,z:p,dx:h,dz:g,length:0};if(c.wheels.push(_),!u)continue;let v=i.wheels[t],y=this.top*4,b=this.position;_.length=v.length+Math.hypot(f-v.x,p-v.z);let x=a?.2+.32*l:.102+.106*l;b.setXYZ(y,v.x-v.dx,.011,v.z-v.dz),b.setXYZ(y+1,v.x+v.dx,.011,v.z+v.dz),b.setXYZ(y+2,f+h,.011,p+g),b.setXYZ(y+3,f-h,.011,p-g);for(let e=0;e<4;e++)this.fade.setXYZW(y+e,x,this.now,e<2?v.length:_.length,l);this.top=(this.top+1)%this.capacity,this.count=Math.min(this.capacity,this.count+1)}if(u){let e=(this.top||this.capacity)-4;this.position.addUpdateRange(e*12,48),this.fade.addUpdateRange(e*16,64),this.dirty=!0}this.previous.set(t,c)}tick(e){this.now+=e,this.mesh.material.uniforms.now.value=this.now,this.dirty&&(this.position.needsUpdate=!0,this.fade.needsUpdate=!0,this.mesh.geometry.setDrawRange(0,this.count*6),this.dirty=!1)}},l7=new W,u7=[`Погоня`,`Сверху`,`С капота`,`Из салона`],d7=class{constructor(e,t=`auto`,n={}){this.opts=n,this.eyes=new s3(e),this.renderer=new b2({canvas:e,antialias:!0,alpha:!1,powerPreference:`high-performance`}),this.renderer.info.autoReset=!1,this.quality=t,this.mobile=matchMedia(`(pointer:coarse)`).matches,this.auto=this.mobile?1:2,this.resScale=1,this.sampleTime=0,this.frames=0,this.lowFrames=this.fastFrames=this.upgradeDelay=0,this.scene=new Eo,this.cam=new xh(52,1,.085,1100),this.mirror=new o5(this.renderer,this.scene),this.angle=-.83,this.orbitTarget=this.angle,this.age=0,this.foes=new Map,this.film=new a5,this.resize()}async init(){let e=this.maps=await Tx(),t=this.scene;this.rearCamera=new xh(24,3.5,.21,800),this.rearBuffer=new fa(336,96),e.rear=this.rearBuffer.texture,e.rear.userData.shared=!0,this.lastRear=-1,this.cabinLight=e.cabinLight=new o3,this.sunShadow=e.sunShadow=new t8,this.renderer.initRenderTarget(this.sunShadow.target),this.lighting=Ex(t,e),this.ice=r5(e,this.lighting,this.mirror,t),this.shore=r7(e),t.add(this.shore),this.pad=E5(e),t.add(this.pad),this.flakes=a7(t,e.ice),this.spray=new s7(t,e.ice),this.traces=new c7(t,e.ice),this.show=null,this.mirrorHidden=[this.ice.road,this.ice.ground,this.traces.mesh,this.spray.group,this.flakes.snow]}get performance(){return this.quality===`auto`?this.auto:this.quality===`high`?2:+(this.quality===`medium`)}setQuality(e){this.quality=e,this.auto=this.mobile?1:2,this.resScale=1,this.frames=0,this.sampleTime=0,this.lowFrames=this.fastFrames=this.upgradeDelay=0,this.resize(!1)}resize(e=!0){let t=innerWidth,n=innerHeight;if(!t||!n)return;this.viewport={width:t,height:n};let r=this.performance,i=[84e4,162e4,338e4][r],a=Math.max(.55,Math.min(Math.max(devicePixelRatio,[1,1.09,1.36][r]),[1.22,1.83,2.35][r],Math.sqrt(i/(t*n)))*this.resScale);this.renderer.setDrawingBufferSize(t,n,a),this.cam.aspect=t/n,this.cam.clearViewOffset(),this.mirror.resize(t,n,r===2),this.mirror.enabled=r>0,this.px=n*a,this.mirrorSkip=0,e&&(this.first=!0)}setLocation(e,t=!0,n=e.theme){let r=this.show!==t||this.theme!==n||!t&&e!==this.track;if(this.track=e,this.show=t,!r)return;this.clearRivals(),this.age=0,this.first=!0,this.angle=this.orbitTarget=-.835,this.dragged=!1,this.traces.clear(),this.spray.reset(),this.theme=n,this.lighting.set(n),this.ice.set(e,n,t),this.shore.userData.adjust(n),this.shore.position.set(t?0:e.cx,0,t?0:e.cz),this.pad.visible=t,t||this.built===e&&this.builtTheme===n||(this.route&&T3(this.route),this.route=T5(e,this.maps,n),this.builtTheme=n,this.built=e,this.scene.add(this.route)),this.route&&(this.route.visible=!t),this.driver&&(this.driver.group.visible=!1);let i=this.lighting.capture;this.ice.uniforms.mirrorPower.value=0,this.flakes.snow.visible=!1,this.sunShadow.disable(),i.position.set(0,1.12,0),i.update(this.renderer,this.scene),this.flakes.snow.visible=!0,this.driver&&(this.driver.group.visible=!0),this.mirrorSkip=0}setCar(e){let t=JSON.stringify(e);t!==this.config&&(this.config=t,this.driver?.dispose(),this.driver=Sx(this.scene,e,this.maps),this.mirrorSkip=0)}prepareCabin(e,t){if(this.driver.ready||this.show||(this.driver.ready=!0,t===3))return;let n=this.renderer;n.setScissor(0,0,1,1),n.setScissorTest(!0);try{this.render(0,e,[],3)}finally{n.setScissorTest(!1),n.setScissor(0,0,this.viewport.width,this.viewport.height),this.eyes.active=!1,this.first=!0}}clearRivals(){for(let e of this.foes.values())e.dispose();this.foes.clear()}introduce(e,t){this.foes.get(e)?.dispose(),this.foes.set(e,Sx(this.scene,t,this.maps,!0))}remove(e){this.foes.get(e)?.dispose(),this.foes.delete(e)}showcase(e,n=!1){let r=this.cam,{width:a,height:o}=this.viewport,s=a/o,c=s<.94,l=this.orbitTarget+(this.dragged?0:.054*Math.sin(this.age*.27));this.angle=i(this.angle,l,10,e);let u=c?.024:n?o<530?-.213:-.183:.177,d=c?n?-.235:-.018:n?-.041:.021,f=n?6.8:6.55,p=c?n?5.42:5.03:n?Math.max(8.29,4.23*s):Math.max(7.18,3.91*s);r.fov=2*Math.atan(p/(2*f*s))/t;let m=n?.196:.124;r.position.set(Math.sin(this.angle)*f,.66+f*m,-Math.cos(this.angle)*f),r.up.set(0,1,0),r.lookAt(0,.66,.07),r.setViewOffset(a,o,-u*a,-d*o,a,o),r.updateMatrixWorld()}follow(e,t,r,a){let o=this.cam,l=this.first||this.lastMode!==t;o.clearViewOffset();let u=innerWidth/innerHeight<.94,d=e.u<-.72,f=e.yaw-e.beta*(d?0:.78)*c(1.5,6.7,e.speed),p=n(e.speed/32),m=t===1?.07:0;l&&(this.followAngle=f),this.followAngle+=s(f-this.followAngle)*(1-Math.exp(-r*(t===1?6:8.65)));let h=this.followAngle+m*e.r,g=Math.sin(h),_=-Math.cos(h),v=e.impact*Math.sin(this.age*74)*.045;if(o.up.set(0,1,0),t===3)this.eyes.update(this,e,r,l);else if(t===2){let t=e.yaw-e.beta*.27,n=Math.sin(e.yaw),r=-Math.cos(e.yaw);o.position.set(e.x+n*.67+r*.244,1.228+e.pitch*.74+v,e.z+r*.67-n*.244),o.lookAt(o.position.x+Math.sin(t)*13,.37,o.position.z-Math.cos(t)*13),o.fov=(u?85:68)+p*8,o.rotateZ(-e.roll*.74)}else{let s=t===1,d=0,f=0,m=0,h=0,y=0,b=c(.8,.47,innerWidth/innerHeight);for(let t of a){let r=t.x-e.x,i=t.z-e.z,a=1-c(7,14,Math.hypot(r,i)),o=r*g+i*_,s=(i*g-r*_)*a*(1-c(5,12,Math.abs(o)));y=Math.max(y,s),h=Math.min(h,s),d=Math.max(d,a*n(-o-4,0,3.4)),f=Math.max(f,a*c(.8,3.4,-o)),m=Math.max(m,a*c(.8,3.4,o))}this.reach=l?d:i(this.reach,d,d>this.reach?6:2.6,r),this.behind=l?f:i(this.behind,f,f>this.behind?3.4:1.8,r),this.ahead=l?m:i(this.ahead,m,2.5,r);let x=n((h+y)*.36,-2,2)*b,S=c(1.75,6,y-h)*b;this.pairPan=l?x:i(this.pairPan,x,3.4,r),this.pairWidth=l?S:i(this.pairWidth,S,3.2,r);let C=this.behind,w=this.ahead*(1-C),T=(s?8.4:5.73)+p*1.12+(u?1.28:0)+(this.mobile?.55:0)+(s?2.5:5.15)*C+this.reach*(u?.6:.99)+.26*w+2.9*this.pairWidth,E=s?11.42+p*1.84+1.32*C:3.06+p*.48+(u?.86:0)+1.85*C+.75*w+1.15*this.pairWidth,D=(s?3.43:2.76)+(u?1.36:0)+p*1.03-(s?5.14:5.58)*C-this.reach*.35-.28*w,O=e.x-_*this.pairPan,k=e.z+g*this.pairPan;if(o.position.set(O-g*T,E+v,k-_*T),o.lookAt(O+g*D,.61+v*.38,k+_*D),o.fov=(s?56:60)+p*5+(u?15:0),o.rotateZ(s?0:-e.roll*.19),this.mobile||u){let e=s?.038:u?.062+.022*b:.041;o.setViewOffset(innerWidth,innerHeight,0,e*innerHeight,innerWidth,innerHeight)}}o.updateProjectionMatrix(),o.updateMatrixWorld(),this.lastMode=t}project(e){return l7.set(e.x,1.96,e.z).project(this.cam),l7.z<0||l7.z>=1||Math.abs(l7.x)>.95||Math.abs(l7.y)>.97?null:{x:(l7.x*.5+.5)*this.viewport.width,y:(.5-l7.y*.5)*this.viewport.height}}render(e,t=Cx,n=[],r=0,i=!1,a=e){(innerWidth!==this.viewport.width||innerHeight!==this.viewport.height)&&this.resize(),this.age+=e,this.eyes.active=r===3&&!this.show;let o=this.performance,s=this.cam;this.show?this.showcase(e,i):r>=4?(this.film.update(this,t,n,r,e),this.lastMode=r):this.follow(t,r,r===3?a:e,n);{let e=(this.show?this.pad:this.route).userData.lamps;for(let n of e)n.d2=(n.x-t.x)**2+(n.z-t.z)**2;e.sort((e,t)=>e.d2-t.d2),this.closeLamps=e;for(let t=0;t<2;t++){let n=e[t],r=this.maps.poles.value[t];n?r.set(n.x,n.h,n.z):r.set(0,120,0)}}this.driver.update(t,s,this.lighting.sun,r===3&&!this.show,e,this),this.ice.light(t,this.driver);let c=this.show?null:this.route.userData.snow,l=[this.driver];for(let[r,i]of this.foes){let a=n.find(e=>e.id===r);i.group.visible=!!a&&Math.hypot(a.x-t.x,a.z-t.z)<150,i.group.visible&&(i.update(a,s,this.lighting.sun,!1,e,this),this.ice.light(a,i,l.length),l.push(i),this.spray.emit(a,e,o===0?.41:.64,c?.press(a),i.center),this.traces.push(a,r,i.center))}tx(this.ice.uniforms),this.show||this.traces.push(t,`self`,this.driver.center),this.traces.tick(e),this.flakes.update(e,wx[this.theme].flakes*[.34,.77,1][o],this.px,this.show||r>3?null:t,this.show?null:this.closeLamps[0]),this.spray.emit(t,e,o===0?.57:1,c?.press(t),this.driver.center),this.spray.tick(e,this.px,this.theme);let u=this.renderer;if(u.info.reset(),this.sunShadow.draw(this,t,o),this.eyes.active&&this.cabinLight.draw(this,t,o),this.first||o===2||this.mirrorSkip++%2==0){let e=[...this.mirrorHidden];this.eyes.active&&e.push(this.driver.group);for(let t of l)e.push(t.shadow,t.trail);this.mirror.draw(s,e)}if(r===3&&!this.show&&(this.first||this.age<this.lastRear||this.age-this.lastRear>[.078,.031,.015][o])){this.lastRear=this.age;let e=this.rearCamera,n=Math.sin(t.yaw),r=Math.cos(t.yaw);e.position.set(t.x-.64*n,1.276,t.z+.64*r),e.lookAt(e.position.x-n*15,.52,e.position.z+r*15),this.driver.group.visible=!1,this.ice.uniforms.mirrorPower.value=0,this.spray.material.uniforms.reflected.value=1,u.setRenderTarget(this.rearBuffer),u.render(this.scene,e),u.setRenderTarget(null),this.ice.uniforms.mirrorPower.value=+!!this.mirror.enabled,this.driver.group.visible=!0,this.spray.material.uniforms.reflected.value=0}u.render(this.scene,s),this.first=!1}adapt(e){if(e<=0||this.age<1.2||this.quality!==`auto`||(this.sampleTime+=Math.min(.12,e),this.frames++,this.sampleTime<1.6))return;let t=this.frames/this.sampleTime;if(this.sampleTime=this.frames=0,this.upgradeDelay=Math.max(0,this.upgradeDelay-1),this.lowFrames=t<(this.auto?43:36)?this.lowFrames+1:0,this.fastFrames=t>56&&!this.upgradeDelay?this.fastFrames+1:0,(this.lowFrames>=2||t<24)&&(this.auto>0||this.resScale>.731))this.auto>0?this.auto--:this.resScale=Math.max(.73,this.resScale-.09),this.upgradeDelay=10;else if(this.fastFrames>=6&&(this.auto<2||this.resScale<.999))this.resScale<.999?this.resScale=Math.min(1,this.resScale+.09):this.auto++;else return;this.fastFrames=this.lowFrames=0,this.resize(!1)}},f7=2.135,p7=.845;function m7(e,t=0){let n=e.yaw+(e.r||0)*t,r=Math.sin(n),i=Math.cos(n),a=e.spec?.bodyOffset||0;return{x:e.x-r*a+(t?e.vx*t:0),z:e.z+i*a+(t?e.vz*t:0),s:r,c:i}}function h7(e,t,n){return f7*Math.abs(t*e.s-n*e.c)+p7*Math.abs(t*e.c+n*e.s)}function g7(e,t){let n=-1/0,r=0,i=0,a=t.x-e.x,o=t.z-e.z;for(let s=0;s<4;s++){let c=s<2?e:t,l=s%2?c.c:c.s,u=s%2?c.s:-c.c,d=a*l+o*u,f=Math.abs(d)-h7(e,l,u)-h7(t,l,u);if(f>n){n=f;let e=d<0?-1:1;r=l*e,i=u*e}}return{gap:n,nx:r,nz:i}}function _7(e,t,n=0){return g7(m7(e,n),m7(t,n)).gap}function v7(e,t){let n=1/0;for(let r=0;r<4;r++){let i=r<2?-2.135:f7,a=r%2?-.845:p7,o=e.x-t.x+e.s*i+e.c*a,s=e.z-t.z-e.c*i+e.s*a,c=Math.max(0,Math.abs(o*t.s-s*t.c)-f7),l=Math.max(0,Math.abs(o*t.c+s*t.s)-p7);n=Math.min(n,c*c+l*l)}return n}function y7(e,t){let n=m7(e),r=m7(t);return g7(n,r).gap>0?Math.sqrt(Math.min(v7(n,r),v7(r,n))):0}function b7(e,t,n,r,i){return e.vx*r+e.vz*i+(t*i-n*r)*(e.r||0)}function x7(e,t,r,i,a,o){let s=e.spec.mass;e.vx+=t/s,e.vz+=r/s,e.r=n(e.r+(i*r-a*t)*.68/e.spec.inertia,-3.4,3.4);let c=Math.sin(e.yaw),l=Math.cos(e.yaw);e.u=c*e.vx-l*e.vz,e.v=l*e.vx+c*e.vz,e.speed=Math.hypot(e.vx,e.vz),e.beta=Math.atan2(-e.v,Math.max(.5,Math.abs(e.u))),e.rollV!==void 0&&(e.rollV+=n((t*l+r*c)/s,-4,4)*.066,e.pitchV+=n((t*c-r*l)/s,-4,4)*.043,e.impact=Math.max(e.impact,n(o*.116)),e.nudge=Math.max(e.nudge||0,n(o*.25)))}function S7(e,t,r=!1){if(!t||t.finished||t.stale||(e.x-t.x)**2+(e.z-t.z)**2>25)return null;let i=m7(e),a=m7(t),{gap:o,nx:s,nz:c}=g7(i,a);if(o>=0)return null;let l=a.x-i.x,u=a.z-i.z,d=-c,f=s,p=l*d+u*f,m=h7(i,d,f),h=h7(a,d,f),g=(Math.max(-m,p-h)+Math.min(m,p+h))*.5,_=h7(i,s,c)+o*.5,v=i.x+s*_+d*g,y=i.z+c*_+f*g,b=v-e.x,x=y-e.z,S=v-t.x,C=y-t.z,w=1/e.spec.mass,T=1/(t.spec?.mass||1050),E=.68/e.spec.inertia,D=.68/(t.spec?.inertia||1300),O=(n,r)=>b7(e,b,x,n,r)-b7(t,S,C,n,r),k=(e,t)=>w+T+(b*t-x*e)**2*E+(S*t-C*e)**2*D,A=Math.max(0,O(s,c)),j=-o,ee=r?8:24,M=(1+.085*n(A/3))*Math.min(ee,A)/k(s,c),te=O(d,f),N=n(te/k(d,f),-.15*M,.15*M),ne=n(Math.abs(te)*.34);e.scrape=Math.max(e.scrape||0,ne),r||(t.scrape=Math.max(t.scrape||0,ne));let re=s*M+d*N,ie=c*M+f*N,ae=j+.002,P=r?Math.min(ae*.62,.095):ae*w/(w+T);return e.x-=s*P,e.z-=c*P,t.x+=s*(ae-P),t.z+=c*(ae-P),M>0&&(x7(e,-re,-ie,b,x,A),t.spec&&x7(t,re,ie,S,C,A),r&&Math.abs(s*a.s-c*a.c)>.55&&M*T>.42&&Number.isFinite(t.predictedTo)&&(t.hitAt===void 0||t.predictedTo-t.hitAt>=280)&&(t.hitAt=t.predictedTo)),{closing:A,depth:j,x:v,z:y}}function C7(e,t,n,r){let i=null,a=-1/0;for(let o of[0,7,14])for(let s of[0,3,-3,6,-6]){let c=t-o,l=e.at(c,s),u={...l,spec:n,vx:3*Math.sin(l.yaw),vz:-3*Math.cos(l.yaw)},d=1/0;for(let e of r)e.stale||e.finished||(d=Math.min(d,_7(u,e),_7(u,e,.25),_7(u,e,.5)));if(d>=1.08)return{spot:l,s:c};d>a&&(i={spot:l,s:c},a=d)}return i}var w7={nose:5.09,tail:3.6,pressure:.5,zone:.32,short:3.6,span:4.34,turn:1.35,bias:.72,offset:1,mirror:.94,match:.6,fast:.72,slow:.19};function T7(e,a,o){let l=a.car,u=e.car,d=e.near,f=u.speed,p=a.lead,m=p?-1:1,h=e.dist-a.distance,g=e.track.at((e.dist+a.distance)*.5),_=Math.cos(g.yaw),v=Math.sin(g.yaw),y=u.x-l.x,b=u.z-l.z,x=y*v-b*_,S=y*_+b*v,C=1-c(12,24,Math.abs(h)),w=1-c(.1,.55,Math.abs(s(u.yaw-l.yaw))),T=u.beta*l.beta>0?c(.2,.54,Math.min(Math.abs(u.beta),Math.abs(l.beta)))*w:0,E=r(w7.nose,w7.tail,n(T*w7.turn))-(p?.36:0),D=m*E-r(h,x,C),O=n(S,-5,5)*g.k*(f+l.speed)*.5,k=(l.vx-u.vx)*v-(l.vz-u.vz)*_-O*C*.88,A=n(l.ax*Math.cos(l.beta)-l.ay*Math.sin(l.beta),-5,3.45),j=n((p?1:1-c(.1,1.7,D)*c(.4,3.2,-A))*.85*A+1.48*D+2.55*k+(p?w7.fast:w7.slow),-6,4),ee=n(l.beta/.46,-1,1)*(p?w7.bias:-w7.offset),M=n(a.near.offset*(p?.32:.18)+ee,-3.7,3.7);e.offset=i(e.offset,M,2.65,o);let te=e.steer,N=p?c(.674,.772,l.spec.mu):0;e.plan(n(1.072+.11*N+.024*D,.92,1.32));let ne=u.yaw-u.beta,re=n(f*1.3,9,30),ie=e.track.at(d.s+re,e.offset),ae=s(Math.atan2(ie.x-u.x,u.z-ie.z)-ne),P=2*Math.sin(ae)/re*Math.max(40,f*f)/4.6,oe=n(r(e.steer,P,.18),-1,1),F=s(ne-(l.yaw-l.beta)-g.k*n(x,-7,7)),I=-S*.075-F*1.9,se=.55*(1-c(43,55,l.spec.lock)),ce=p?r(l.turn,l.beta/.66,se)*.82+I:r(l.turn,l.beta/.66,.22),le=C*(1-c(1.5,5,Math.abs(S)))*(1-c(.23,.61,Math.abs(ae)))*(1-c(2,6,Math.abs(d.offset)));e.steer=i(te,r(oe,n(ce,-1,1),le*(p?w7.mirror:w7.match)),p?12:6.5,o);let ue=c(.08,.63,Math.abs(e.steer)),de=Math.min(j,(e.desiredSpeed+1.62-f)*2),fe=Math.max(.135+ue*.82,p?.68*l.throttle:0);if(e.gas=n(fe+Math.max(de,0)*.36)*(1-c(2,5.1,-de)),e.brake=n((fe*3.25-ue*1.84-de)*.17),f<.55&&de<=0&&(e.gas=e.brake=0),l.speed<.68&&Math.abs(h)>E-.3&&m*x>=0&&(e.gas=0,e.brake=f>.42?.87:0),l.throttle>.025&&l.gear>0&&l.speed<4&&m*h>0&&(h<6.6||p)&&(e.gas=1,e.brake=0),p&&x<0&&x>-7&&f>.5){let t=c(.07,.46,l.brake-l.paceBrake)*(1-c(.84,1,l.throttle))*c(-1.4,-.18,f-l.speed);e.brake=Math.max(e.brake,t),e.gas*=1-t,l.speed<1.9&&-x<4.95&&l.throttle<.1&&f>l.speed-.15&&(e.gas=0,e.brake=Math.max(e.brake,.82))}let pe=Math.abs(u.beta)/t-u.spec.lock;if(f>4.5&&pe>-1&&(e.gas*=1-.93*c(-1,6,pe)),u.guard=0,!p&&x>=0&&f>=2.5&&C){let e=1-c(.5,2.15,Math.min(_7(l,u),_7(l,u,.45)));u.guard=n(((w7.span-x)*.47+k*.53)*C)*e}}function E7(e,t,i=!1){if(e.speed<3.4||t.speed<2.5||e.u<2||t.gear===-1||e.hand>.3)return 0;let a=t.x-e.x,o=t.z-e.z,l=Math.hypot(a,o);if(l>13||l<.4)return 0;let u=(e.vx*t.vx+e.vz*t.vz)/(e.speed*t.speed);if(u<.65)return 0;let d=e.vx/e.speed,f=e.vz/e.speed;if(a*d+o*f<1.2)return 0;let p=Math.abs(o*d-a*f),m=((e.vx-t.vx)*a+(e.vz-t.vz)*o)/l,h=c(.25,.56,Math.min(Math.abs(e.beta),Math.abs(t.beta)))*(1-c(.07,.37,Math.abs(s(t.yaw-e.yaw)))),g=-Math.min(l-r(4.97,w7.short,h),_7(e,t)-w7.pressure)*.48+m*.39+Math.max(0,m)**2*.013,_=1-c(1.42,i?2.45:3.68,p),v=_7(e,t,i?.26:.71),y=(w7.zone-v)*.87,b=n(Math.max(g*_,y),0,.9)*c(.64,.92,u);return i?e.beta*t.beta>0?Math.min(.22,b)*c(.12,.3,Math.abs(e.beta))*_:0:b}function e9(e,t,n,r,a=!1,o=0){let s=Math.max(o,a?0:n[0]?.guard||0);for(let t of n)s=Math.max(s,E7(e,t,a));let l=e.paceBrake=i(e.paceBrake,s,s>e.paceBrake?16:8,r);return l<.015||e.speed<2.4||e.u<2||t.hand>.06?t:{gas:(t.gas||0)*(1-c(.23,.74,l)*(s===o?.52:1)),brake:Math.max(t.brake||0,l),steer:t.steer,hand:t.hand}}var t9=class{constructor(e,t={},n=0,r=`solo`,i=!1,a=1){this.track=e,this.mode=r,this.car=new yx(t),this.slot=n,this.lead=r===`pair`&&i;let o=-11+(r===`pair`&&!this.lead?-6:r===`online`?-5*Math.floor(n/2):0),s=r===`online`?n%2?1.75:-1.75:0;this.car.reset(e.at(o,s)),this.near=e.nearest(this.car.x,this.car.z),this.distance=o,this.bestProgress=0,this.check=0,this.lapLimit=j(a),this.completed=0,this.lastLap=null,this.lapStart=0,this.lapBase=0,this.bestLapTime=1/0,this.bestLapScore=0,this.earned=0,this.stopEarly=!1,this.clipCount=0,this.score=0,this.pending=0,this.combo=1,this.idle=0,this.chain=0,this.angle=0,this.maxAngle=0,this.topSpeed=0,this.driftTime=0,this.metres=0,this.pairTime=0,this.pairBoost=1,this.closeTime=0,this.closeBest=0,this.closeGrace=0,this.pairGap=1/0,this.following=null,this.bestBoost=1,this.contact=null,this.lastTouch=-10,this.hardTouch=-10,this.touches=0,this.bestChain=0,this.transitions=0,this.direction=0,this.onEdge=!1,this.wrong=!1,this.pair=0,this.partner=null,this.clips=new Set,this.done=!1,this.started=!1,this.time=0,this.resetCount=0,this.bendTick=0,this.bendLimit=1/0,this.crashed=!1,this.lastCrash=-10}get fraction(){return this.done&&!this.stopEarly?1:n(this.bestProgress/this.track.length-this.completed)}get total(){return Math.floor(this.score+this.pending)}get stars(){let e=this.stopEarly?this.bestLapScore:this.completed?Math.max(this.bestLapScore,this.total-this.lapBase):this.total;return this.track.goals.filter(t=>e>=t).length}get reward(){let e=Math.floor((this.score-this.lapBase)/10);return this.earned+e+(this.done&&!this.completed&&!this.stopEarly?350+this.stars*100:0)}bank(e=1){let t=Math.floor(this.pending*e);this.score+=t,this.bestChain=Math.max(this.bestChain,t),this.pending=0,this.combo=1,this.chain=0,this.direction=0,this.idle=0}recover(e=[]){if(!this.started||this.done)return;this.bank(.5),this.resetCount++,this.closeTime=this.closeGrace=0,this.following=null;let{spot:t,s:n}=C7(this.track,Math.max(0,this.bestProgress-3),this.car.spec,e);this.distance=n,this.bendTick=0,this.car.reset(t,3),this.near=this.track.nearest(this.car.x,this.car.z),this.wrong=!1,this.crashed=!1,this.time+=2}updateTandem(e,r){let i=this.car,a=this.time-this.hardTouch<.65||this.crashed;if(this.pair=0,this.partner=null,this.pairGap=1/0,this.pairBoost=1,this.drifting&&!a)for(let n of e){if(n.finished||n.stale||n.speed<=4||n.gear<0||n.u<1.8||Math.abs(n.beta)<7*t||Math.abs(n.beta)>78*t||n.beta*i.beta<=0)continue;let e=Math.hypot(i.x-n.x,i.z-n.z);if(e>=16||Math.abs(s(n.yaw-i.yaw))>.63)continue;let r=y7(i,n);r<this.pairGap&&(this.pairGap=r,this.pair=Math.max(1-c(4,16,e),1-c(2,4,r)),this.partner=n)}if(this.pairGap<=1.75?(this.following!==this.partner&&(this.closeTime=0),this.following=this.partner,this.closeGrace=1.1,this.closeTime+=r,this.closeBest=Math.max(this.closeTime,this.closeBest)):(this.closeGrace-=r,(a||this.closeGrace<=0)&&(this.closeTime=this.closeGrace=0,this.following=null)),!this.partner)return;this.pairTime+=r;let o=1-c(.75,2.35,this.pairGap),l=this.partner===this.following?n(this.closeTime/4):0;this.pairBoost=1+this.pair+o*(2+4*l),this.bestBoost=Math.max(this.bestBoost,this.pairBoost)}step(e,r=2,i=[],a=lx){if(this.done||(!this.started&&(e.gas>0||e.brake>0)&&(this.started=!0),!this.started))return;let o=this.car,s=this.track;this.time+=a;let c=r===2?e9(o,e,this.lead?[]:i,a,this.mode===`online`,cx(this,e)):e;o.step(c,a,r),this.metres+=o.speed*a,this.contact=null;let l=i.length>1?5:1;for(let e=0;e<l;e++){let e=!1;for(let t of i){let n=S7(o,t,this.mode===`online`);n&&(e=!0,this.time-this.lastTouch>.36&&this.touches++,this.lastTouch=this.time,(!this.contact||n.closing>this.contact.closing)&&(this.contact=n),n.closing>3.4||n.depth>.42)&&(this.hardTouch=this.time)}if(!e)break}let u=s.nearest(o.x,o.z,this.near.index),d=o.bank(u,s.half,a),f=s.delta(u.s,this.near.s);this.near=u,Math.abs(f)<1.3&&(this.distance+=f);let p=this.bestProgress;this.bestProgress=Math.max(p,this.distance);let m=o.vx*u.rz-o.vz*u.rx;this.wrong=m<-2.5,this.onEdge=d>0,this.angle=Math.abs(o.beta)/t,this.topSpeed=Math.max(this.topSpeed,o.speed);let h=this.angle>80||o.u<-1;(d>.25||h)&&!this.crashed&&this.time-this.lastCrash>.85&&(this.bank(.45),this.lastCrash=this.time),this.crashed=d>.25||h;let g=n(this.bestProgress-p,0,o.speed*a*1.6);if(this.drifting=this.angle>8.5&&this.angle<78&&o.u>1.8&&o.speed>4.6&&g>.001&&!this.onEdge&&m>1.8,this.updateTandem(i,a),this.drifting){this.driftTime+=a,this.chain+=a;let e=Math.sign(o.beta);this.direction&&e!==this.direction&&this.chain>.6&&(this.transitions++,this.pending+=90*this.combo),this.direction=e,this.maxAngle=Math.max(this.maxAngle,this.angle),this.idle=0,this.combo=1+Math.min(4,Math.floor(this.chain/2.3))*.5;let t=(.38+Math.min(this.angle,58)/36)*(.52+Math.min(o.speed,28)/27),n=g*6.9*t*this.combo;this.pending+=n*this.pairBoost;for(let e of s.clips)Math.abs(u.s-e.s)<6&&u.offset*e.side>s.half-4.9&&!this.clips.has(e)&&(this.clips.add(e),this.clipCount++,this.pending+=250)}else this.pending>0&&(this.idle+=a,this.idle>1.65&&this.bank());this.distance>=this.completed*s.length+(this.check+1)*s.spacing-.03&&this.check<s.gates&&m>0&&(this.check++,this.check===s.gates&&this.completeLap())}completeLap(){this.bank();let e=this.score-this.lapBase,t=this.time-this.lapStart,n=this.track.goals.filter(t=>e>=t).length,r=Math.floor(e/10)+350+100*n;this.completed++,this.lastLap={score:e,time:t,stars:n,credits:r},this.bestLapTime=Math.min(this.bestLapTime,t),this.bestLapScore=Math.max(this.bestLapScore,e),this.lapBase=this.score,this.lapStart=this.time,this.earned+=r,this.lapLimit&&this.completed>=this.lapLimit?this.done=!0:(this.check=0,this.clips.clear())}finishSession(){this.done||(this.stopEarly=!0,this.done=!0,this.bank())}},n9=class{constructor(e,t=1.45,n={},r=!1){this.track=e,this.offset=t,this.car=new yx({model:1,tires:n.tires>=2?3:2,rack:Math.round((n.rack||0)*(r?.33:.55)),engine:Math.max(1,n.engine||0),springs:n.springs}),this.reset(-11)}reset(e,t=0){this.car.reset(this.track.at(e,this.offset),t),this.dist=e,this.near=this.track.nearest(this.car.x,this.car.z),this.steer=0,this.gas=0,this.brake=0,this.hand=0,this.counter=0,this.stalled=0}plan(e,t=1/0){let r=this.car,i=this.track,a=this.near,o=a.s,l=r.speed,u=Math.min(19*e,t);if(t<.28&&l<2){this.steer=0,this.gas=0,this.brake=+(l>.49);return}for(let t=0;t<=72;t+=4){let n=Math.abs(i.at(o+t).k);u=Math.min(u,Math.sqrt(4.5*e*e/Math.max(.001,n)+Math.max(0,t-l*.45)*7.5))}this.desiredSpeed=u;let d=n(l*1.42,10,32),f=i.at(o+d,this.offset),p=r.yaw-r.beta,m=s(Math.atan2(f.x-r.x,r.z-f.z)-p),h=s(i.at(o+d*.75).yaw-a.yaw)/(.75*d),g=2*Math.sin(m)/d;this.steer=n((g*.84+h*.16)*Math.max(32,l*l)/4.65,-1,1);let _=n(Math.abs(this.steer)*1.35),v=.17+.83*_;this.gas=n(Math.max(.99*c(.14,.51,_)*(1-c(1.8,4.8,l-u)),v+(u-l)*.71)),this.brake=n((l-u+.2)*.31),this.gas*=1-c(.2,2.8,l-t)}tandem(e,t=lx){let n=this.dist-e.distance,r=e.car.speed;(n<-55||this.stalled>2.2)&&this.reset(e.distance-16,Math.min(12,r)),this.stalled=this.car.speed<.43&&r>6&&n<0?this.stalled+t:0,this.counter++%4==0&&T7(this,e,t*4),this.advance(t,e.lead?e9(this.car,this,[e.car],t):this)}step(e=1,t=lx,n=1/0){this.counter++%6==0&&this.plan(e,n),this.advance(t)}advance(e,t=this){this.car.step(t,e,2);let n=this.track.nearest(this.car.x,this.car.z,this.near.index);this.car.bank(n,this.track.half,e),this.dist+=this.track.delta(n.s,this.near.s),this.near=n}},r9=class extends t9{constructor(e,t){super(e,t,0,`practice`),this.distance=this.bestProgress=629,this.check=Math.floor(this.distance/e.spacing),this.car.reset(e.at(this.distance),12.5),this.car.gear=2,this.near=e.nearest(this.car.x,this.car.z),this.entry=0,this.exit=0,this.releasedAt=0,this.crossedAt=0,this.countered=!1,this.lifted=!1,this.success=!1}get cue(){return this.started?this.success?`caught`:this.releasedAt?`swing`:this.entry>=26?`release`:`build`:`ready`}step(e,n,r,i=lx){if(this.done||!this.started&&!(e.gas>.5&&e.steer>.6))return;super.step(e,2,[],i);let a=this.car.beta/t;this.entry=Math.max(this.entry,a),this.entry>=22&&e.steer<.2&&!this.releasedAt&&(this.releasedAt=this.time),this.releasedAt&&(e.steer<-.24&&(this.countered=!0),e.gas||(this.lifted=!0),this.exit=Math.max(this.exit,-a),this.exit>=10&&!this.crossedAt&&(this.crossedAt=this.time),this.success=this.exit>=10&&!this.onEdge),this.done=this.onEdge||this.time>=5||this.crossedAt>0&&this.time-this.crossedAt>=.79}},i9=`baltym-camera-v1`;function a9(){let e;try{e=JSON.parse(localStorage.getItem(i9))}catch{}return{auto:e?.auto===!0,telemetry:e?.telemetry===!0,level:[0,1,2].includes(e?.level)?e.level:1}}function o9(e){try{localStorage.setItem(i9,JSON.stringify(e))}catch{}}function s9(){return new Promise((e,t)=>{let n=indexedDB.open(`baltym-runs-v1`,1);n.onupgradeneeded=()=>{let e=n.result;e.createObjectStore(`info`,{keyPath:`id`}),e.createObjectStore(`movies`)},n.onerror=()=>t(n.error),n.onblocked=()=>t(Error(`Обновление хранилища занято`)),n.onsuccess=()=>e(n.result)})}async function c9(e,t){let n=await s9();try{return await new Promise((r,i)=>{let a=n.transaction([`info`,`movies`],e?`readwrite`:`readonly`);a.onabort=a.onerror=()=>i(a.error);let o=t(a.objectStore(`info`),a.objectStore(`movies`),a);a.oncomplete=()=>r(o?.result)})}finally{n.close()}}var l9=class{constructor(){this.temporary=new Map,this.items=[],this.ready=this.list()}async saveReplay(e){return c9(!0,(t,n)=>e?n.put(e,`replay`):n.delete(`replay`))}async loadReplay(){return c9(!1,(e,t)=>t.get(`replay`))}async list(){let e=[];try{e=await c9(!1,e=>e.getAll())}catch{}for(let{info:t}of this.temporary.values())e.push(t);return this.items=e.sort((e,t)=>t.id-e.id),this.items}async save(e,t){try{await c9(!0,(n,r,i)=>{let a=n.count();a.onsuccess=()=>{a.result>=8?i.abort():(n.add(e),r.add(t,e.id))}})}catch{e.temporary=!0,this.temporary.set(e.id,{info:e,blob:t})}await this.list()}async get(e){let t=this.temporary.get(e);return t?t.blob:c9(!1,(t,n)=>n.get(e))}async remove(e){this.temporary.delete(e)||await c9(!0,(t,n)=>{t.delete(e),n.delete(e)}),await this.list()}},u9=180,d9=0x6000000,f9=e=>Math.floor(e/60)+`:`+String(Math.floor(e%60)).padStart(2,`0`);function p9(e,t,n){let[r,i]=[[854,480],[1280,720],[1920,1080]][n],a=e>=t,o=Math.min((a?r:i)/e,(a?i:r)/t);return[e,t].map(e=>Math.max(2,2*Math.round(e*o/2)))}function m9(e,t){let n=e.getAudioTracks().length>0,r=[`video/mp4;codecs=avc1.42E028`+(n?`,mp4a.40.2`:``),`video/mp4`,`video/webm;codecs=vp9`+(n?`,opus`:``),`video/webm;codecs=vp8`+(n?`,opus`:``),`video/webm`,``],i={videoBitsPerSecond:[23e5,48e5,79e5][t],audioBitsPerSecond:128e3};for(let t of r)try{if(t&&MediaRecorder.isTypeSupported&&!MediaRecorder.isTypeSupported(t))continue;return new MediaRecorder(e,t?{...i,mimeType:t}:i)}catch{}throw Error(`Нет кодека`)}function h9(e,t,n,r){let i=Math.min(t,n)/570,a=Math.round(r.car.speed*3.6),o=Math.round(Math.abs(r.car.beta)*180/Math.PI);e.save(),e.translate(22*i,n-64*i),e.scale(i,i),e.fillStyle=`rgba(4,15,29,0.76)`,e.fillRect(0,0,222,43),e.fillStyle=`#ffc64d`,e.fillRect(0,0,4,43),e.font=`22px "Russo One", sans-serif`,e.fillStyle=`white`,e.textAlign=`right`,e.fillText(a,67,29),e.fillText(o+`°`,202,29),e.font=`bold 13px "Golos Text Variable",sans-serif`,e.fillStyle=`#c3d5e6`,e.fillText(`КМ/Ч`,114,28),e.fillStyle=`#7f94a9`,e.fillRect(131,10,1,23),e.restore()}var g9=class{constructor(e,t,n){this.source=e,this.sound=t,this.toast=n,this.available=typeof e.captureStream==`function`&&typeof MediaRecorder==`function`,this.prefs=a9(),this.store=new l9,this.active=null,this.pending=0,this.ticket=0}begin(e,t=!0){this.end(),this.button=document.querySelector(`#hud [data-action=record]`),this.paint(),t&&this.prefs.auto&&this.available&&this.start(e)}toggle(e){this.active?this.end():this.start(e)}async start(e){if(!this.available){this.toast(`Этот браузер не поддерживает съёмку заезда`);return}let t=++this.ticket;if(this.sound.unlock(),await this.store.ready,t!==this.ticket||this.active||document.hidden)return;if(this.store.items.length+this.pending>=8){this.toast(`Галерея заполнена. Освободи место в «Записях».`);return}let{level:n,telemetry:r}=this.prefs,i=document.createElement(`canvas`);[i.width,i.height]=p9(this.source.width,this.source.height,n);let a=i.getContext(`2d`,{alpha:!1}),o,s,c=()=>{s&&this.sound.closeTap(s),o?.getTracks().forEach(e=>e.stop()),i.width=i.height=1};try{if(!a)throw Error(`Нет Canvas`);o=i.captureStream(30),(s=this.sound.tap())&&o.addTrack(s.stream.getAudioTracks()[0]);let t=m9(o,n),l=Date.now(),u={canvas:i,ctx:a,media:t,telemetry:r,last:-1,next:0,parts:[],size:0,elapsed:0,start:performance.now(),release:c,info:{id:l*1e3+Math.floor(Math.random()*1e3),date:l,track:e.track.id,car:e.car.spec.id,mode:e.mode,width:i.width,height:i.height,audio:!!s}};t.ondataavailable=e=>{e.data.size&&(u.parts.push(e.data),u.size+=e.data.size,u.size>=d9&&this.active===u&&this.end(`Достигнут лимит размера`))},t.onerror=()=>{u.error=!0,this.active===u&&this.end()},t.onstop=()=>this.save(u),this.active=u,e.hasClip=!0,this.paint()}catch{c(),this.toast(`Не удалось начать запись. Попробуй другое качество или браузер.`)}}paint(){let e=this.button;if(!e)return;let t=!!this.active;e.title=e.ariaLabel=t?`Сохранить запись`:`Записать заезд`,e.setAttribute(`aria-pressed`,String(t)),e.innerHTML=Y(t?`stop`:`record`)+(t?`<small>0:00</small>`:``),this.clock=e.querySelector(`small`)}time(e){let t=this.active;return t?t.elapsed+(t.start===null?0:Math.max(0,e-t.start)/1e3):0}pause(){let e=this.active;if(e&&e.start!==null&&(e.elapsed=this.time(performance.now()),e.start=null,e.started))try{e.media.pause()}catch{this.end()}}resume(){let e=this.active;if(e&&e.start===null&&(e.start=performance.now(),e.next=0,e.started))try{e.media.resume()}catch{this.end()}}frame(e,t){let n=this.active;if(!n||n.start===null||e<n.next)return;let{ctx:r,canvas:{width:i,height:a}}=n;n.next=(e-n.next>50?e:n.next)+1e3/30;let o=this.source.width/this.source.height,s=Math.min(i,a*o),c=s/o;try{(i-s>1||a-c>1)&&(r.fillStyle=`#08101d`,r.fillRect(0,0,i,a)),r.drawImage(this.source,(i-s)/2,(a-c)/2,s,c),n.telemetry&&h9(r,i,a,t),n.started||(n.start=performance.now(),n.elapsed=0,n.media.start(1e3),n.started=!0)}catch{n.error=!0,this.end();return}let l=Math.floor(this.time(e));n.last!==l&&(n.last=l,this.clock&&(this.clock.textContent=f9(l)),l>=u9&&this.end(`Снято 3 минуты`))}end(e){++this.ticket;let t=this.active;if(t){if(t.info.seconds=this.time(performance.now()),t.reason=e,this.active=null,this.pending++,this.paint(),!t.started)this.save(t);else try{t.media.state!==`inactive`&&t.media.stop()}catch{t.error=!0,this.save(t)}}}async save(e){if(e.saved)return;e.saved=!0,e===this.active&&this.end();let{info:t,parts:n,media:r}=e;e.release();try{if(!e.size){this.toast(`Видео не сохранилось. Попробуй записать несколько секунд.`);return}let i=(n[0]?.type||r.mimeType||`video/webm`).split(`;`)[0],a=new Blob(n,{type:i});t.size=a.size,t.type=i,n.length=0,await this.store.save(t,a);let o=e.error?`Запись прервалась. Проверь ролик в галерее.`:e.reason?e.reason+` · Видео сохранено`:`Заезд сохранён в «Записях»`;this.toast(t.temporary?`Не хватает места. Скачай видео из «Записей» до выхода.`:o)}finally{this.pending--,this.onchange?.()}}},_9=new Intl.DateTimeFormat(`ru-RU`,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`}),v9=e=>(e/1024/1024).toFixed(1).replace(`.`,`,`)+` МБ`,y9=e=>C2[e.track].name+` · ВАЗ-`+String(e.car).replace(/\D/g,``).slice(0,5),b9=(e,t,n=``)=>`<button class="textButton" data-action="${e}">${n?Y(n):``}${t}</button>`,x9=class{constructor(e,t,n,r){this.replays=r,this.rec=e,this.open=t,this.toast=n,this.seq=0,e.onchange=()=>{this.shown&&this.display()}}handle(e,t){if(e===`clips`)return this.shown=!0,this.display(),!0;if(!this.shown)return!1;let n=this.rec;if(e===`clip-select`)this.display(t);else if(e===`clip-forget`)this.forget?(this.replays.remove(),this.forget=!1,this.display()):(this.forget=!0,document.querySelector(`[data-action=clip-forget]`).textContent=`Удалить?`);else if(e===`clip-remove`)this.confirm(!0);else if(e===`clip-cancel`)this.confirm(!1);else if(e===`clip-erase`)this.erase();else if(e===`clip-share`)this.share();else if(e===`clip-end`)n.end(),this.display();else if([`clip-level`,`clip-telemetry`,`clip-auto`].includes(e))e===`clip-level`&&(n.prefs.level=t),e===`clip-telemetry`&&(n.prefs.telemetry=!!t),e===`clip-auto`&&(n.prefs.auto=!n.prefs.auto),o9(n.prefs),this.display(this.id);else return!1;return!0}confirm(e){document.getElementById(`clipConfirm`).hidden=!e,document.getElementById(`clipActions`).hidden=e}async erase(){try{await this.rec.store.remove(this.id),this.shown&&this.display()}catch{this.toast(`Не удалось удалить запись`)}}async share(){if(this.file)try{await navigator.share({files:[this.file],title:`Балтым Дрифт`})}catch(e){e.name!==`AbortError`&&this.toast(`Не удалось поделиться. Скачай файл на устройство.`)}}release(){++this.seq;let e=document.getElementById(`clipVideo`);e&&(e.pause(),e.removeAttribute(`src`),e.load()),this.url&&URL.revokeObjectURL(this.url),this.url=this.file=null}close(){this.release(),this.shown=!1,this.forget=!1}async display(e){this.release();let t=this.seq,n=this.rec;await Promise.all([n.store.ready,this.replays.ready]);let r=this.replays.latest,i=r&&document.body.dataset.screen!==`pause`;if(t!==this.seq||!this.shown)return;let{auto:a,level:o,telemetry:s}=n.prefs,c=n.store.items,l=c.find(t=>t.id===e)||c[0];if(this.id=l?.id,this.open(`clips`,l4(`Записи`,`
  <div class="clipLayout ${l?``:`empty`}">
  ${l?`<section class="clipPlayer">
   <video id="clipVideo" controls playsinline preload="metadata" aria-label="Просмотр заезда"></video>
   <p>${y9(l)} · ${l.width}×${l.height} · ${v9(l.size)}</p>
   ${l.temporary?`<p class="temporary">Скачай файл до закрытия игры. Видео хранится только в этой вкладке.</p>`:``}
   <div class="clipControls" id="clipActions"><a id="clipDownload" class="textButton">${Y(`download`)}Скачать</a>
    <button class="textButton" hidden data-action="clip-share">${Y(`share`)}Поделиться</button>
    ${b9(`clip-remove`,`Удалить`)}</div>
   <div class="clipControls" hidden id="clipConfirm"><span>Удалить ролик?</span>${b9(`clip-cancel`,`Отмена`)}${b9(`clip-erase`,`Удалить`)}</div>
  </section>`:``}
  <div class="clipSide">
   ${i?`<div class="savedReplay"><button data-action="replay">${Y(`play`)}<span><b>Последний повтор</b><small>${C2[r.track].name} · ${f9(r.duration)} · 7 камер</small></span></button><button data-action="clip-forget" title="Удалить повтор" aria-label="Удалить повтор">${Y(`close`)}</button></div>`:``}
   <div class="line"><b>На устройстве · ${c.length} из 8</b>
    ${n.active?b9(`clip-end`,`Сохранить`,`stop`):n.pending?`<small>Сохраняем…</small>`:``}
   </div>
   ${c.length?`<div class="clipList">${c.map(e=>`<button class="${l===e?`current`:``}" data-action="clip-select" data-value="${e.id}">${Y(`film`)}<span><b>${y9(e)}</b><small>${_9.format(e.date)} · ${e.audio?`со звуком`:`без звука`}</small></span><b>${f9(e.seconds)}</b></button>`).join(``)}</div>`:``}
   ${n.available?`<p class="helpText">Нажми ${Y(`record`)} на трассе или клавишу K. Ещё одно нажатие сохранит ролик. До 3 минут или 96 МБ.</p>
   <div class="line"><label>Снимать со старта</label><button class="textButton" aria-pressed="${a}" data-action="clip-auto">${a?`Вкл.`:`Выкл.`}</button></div>
   ${u4(`clip-telemetry`,[`Чистый кадр`,`Скорость и угол`],+s)}
   ${u4(`clip-level`,[`До 480p`,`До 720p`,`До 1080p`],o)}
   <p class="helpText">Записываются только игра и её звук. Голоса и музыка остаются за кадром. Скачай любимые заезды перед очисткой данных браузера.</p>`:`<p class="helpText">Браузер не поддерживает запись видео. После заезда можно смотреть повтор и менять камеры.</p>`}
  </div>
  </div>`,`clips`)),l)try{let e=await n.store.get(this.id);if(t!==this.seq)return;let r=document.getElementById(`clipVideo`),i=document.getElementById(`clipDownload`),a=`Baltym-`+new Date(l.date).toISOString().slice(0,19).replace(/[:T]/g,`-`)+(e.type.includes(`mp4`)?`.mp4`:`.webm`);r.src=i.href=this.url=URL.createObjectURL(e),i.download=a,typeof File<`u`&&navigator.canShare&&navigator.share&&(this.file=new File([e],a,{type:e.type}),navigator.canShare({files:[this.file]})&&(document.querySelector(`[data-action=clip-share]`).hidden=!1))}catch{t===this.seq&&this.toast(`Не удалось открыть запись на устройстве`)}}},S9=`x.z.yaw.vx.vz.r.steerL.steerR.roll.pitch.frontSpin.rearSpin.speed.u.v.beta.spin.off.brake.hand.throttle.rpm.impact.nudge.scrape.shift.gear`.split(`.`),C9=S9.length,w9=40,T9=Math.round(1/(w9*lx)),E9=7201;function eS(e,t,n,i){return e===`gear`?i>=.5?n:t:e===`yaw`||e===`frontSpin`||e===`rearSpin`?s(t+s(n-t)*i):r(t,n,i)}var tS=class{constructor(){this.cache=new WeakMap}capture(e){let t=this.cache.get(e);t||(t={before:{},view:{id:e.id,spec:e.spec}},this.cache.set(e,t));for(let n of S9)t.before[n]=e[n]||0}sample(e,t){let n=this.cache.get(e);if(!n)return e;let{before:r,view:i}=n;if((r.x-e.x)**2+(r.z-e.z)**2>4)return e;for(let n of S9)i[n]=eS(n,r[n],e[n]||0,t);return i}};function nS(e,t){let n={id:e,spec:v(t)};return{id:e,cfg:_(t),car:n,data:new Float32Array(E9*C9),present:new Uint8Array(E9)}}function rS(e,t,n){if(e.present[t]=+!!n,!n)return;let r=t*C9;for(let t of S9)e.data[r++]=n[t]||0}function iS(e,t,n,r){if(!e.present[t])return null;e.present[n]||(n=t);let i=e.data,a=t*C9,o=n*C9;(i[a]-i[o])**2+(i[a+1]-i[o+1])**2>12.25&&(o=a);for(let t of S9)e.car[t]=eS(t,i[a++],i[o++],r);return e.car}var aS=class e{constructor(e,t,n,r,i=[]){this.track=e,this.theme=t,this.mode=n,this.drivers=[nS(`self`,r),...i.map(([e,t])=>nS(e,t))],this.dashboard=new Float32Array(E9*3),this.count=0,this.next=0,this.step=0}get duration(){return Math.max(0,(this.count-1)/w9)}capture(e,t,n=0,r=null){if(this.step++%T9)return;let i=this.next;this.next=(i+1)%E9,this.count=Math.min(E9,this.count+1),rS(this.drivers[0],i,e),this.dashboard[3*i]=n,this.dashboard[3*i+1]=r?.phase??-1,this.dashboard[3*i+2]=r?.age??0;for(let e=1;e<this.drivers.length;e++){let n=this.drivers[e];rS(n,i,t.find(e=>e.id===n.id))}}sample(e){let t=n(e*w9,0,Math.max(0,this.count-1)),i=Math.floor(t),a=(this.next+E9-this.count+i)%E9,o=i===this.count-1?a:(a+1)%E9,s=iS(this.drivers[0],a,o,t-i),c=[];for(let e=1;e<this.drivers.length;e++){let n=iS(this.drivers[e],a,o,t-i);n&&c.push(n)}let l=this.dashboard;if(l&&s){let e=t-i;s.mileage=r(l[a*3],l[o*3],e);let n=l[a*3+1],c=l[o*3+1],u=l[a*3+2],d=l[o*3+2];s.wipe=n===-1&&c>=0?e*c:c===-1&&n>=0?r(n,1,e):r(n,c,e),s.wet=d<u&&e<1?u:r(u,d,e)}return{car:s,others:c}}pack(){return{version:1,track:this.track,theme:this.theme,mode:this.mode,count:this.count,next:this.next,dashboard:this.dashboard?.slice(0,this.count*3),drivers:this.drivers.map(({id:e,cfg:t,data:n,present:r})=>({id:e,cfg:t,data:this.count===E9?n:n.slice(0,this.count*C9),present:r.slice(0,this.count)}))}}static restore(t,n){if(!t||t.version!==1||!n[t.track]||!Number.isInteger(t.track)||![0,1,2,3].includes(t.theme)||!Number.isInteger(t.count)||t.count<2||t.count>E9||!Number.isInteger(t.next)||t.next<0||t.next>=E9||t.count<E9&&t.next!==t.count||!Array.isArray(t.drivers)||t.drivers.length<1||t.drivers.length>4)return null;let r=Object.create(e.prototype);r.track=t.track,r.theme=t.theme,r.mode=t.mode,r.count=t.count,r.next=t.next,r.drivers=[],t.dashboard instanceof Float32Array&&t.dashboard.length===r.count*3&&t.dashboard.every(Number.isFinite)&&(r.dashboard=t.dashboard);for(let e of t.drivers){if(!(e?.data instanceof Float32Array)||e.data.length!==r.count*C9||!(e.present instanceof Uint8Array)||e.present.length!==r.count)return null;let t=_(e.cfg),n=`car`+r.drivers.length;r.drivers.push({id:n,cfg:t,data:e.data,present:e.present,car:{id:n,spec:v(t)}})}return r}},oS=[...u7,...i5],sS=[1,.5,.25,1.5],cS=e=>document.getElementById(e),lS=class{constructor(e,t,n){this.rec=e,this.sound=t,this.toast=n,this.latest=null,this.current=null,this.dirty=!1,this.ready=e.store.loadReplay().then(e=>{this.changed||(this.latest=aS.restore(e,C2))}).catch(()=>{}),this.bindCanvas(e.source)}bindCanvas(e){let t=null;e.addEventListener(`pointerdown`,n=>{if(!this.active||this.view!==4)return;let r=this.world.film;t={x:n.clientX,y:n.clientY,id:n.pointerId,angle:r.angle,height:r.height},e.setPointerCapture(n.pointerId)}),e.addEventListener(`pointermove`,e=>{if(!this.active||this.view!==4||t?.id!==e.pointerId)return;let r=this.world.film;r.angle=t.angle+(e.clientX-t.x)*6/Math.min(innerWidth,innerHeight),r.height=n(t.height+(e.clientY-t.y)*7/innerHeight,.52,6),this.dirty=!0}),e.addEventListener(`lostpointercapture`,()=>{t=null})}begin(e,t){this.finish(),this.current=new aS(t.track.id,e.theme,t.mode,e.driver.cfg,Array.from(e.foes,([e,t])=>[e,t.cfg]))}finish(){let e=this.current;return this.current=null,!e||e.duration<.65?!1:(this.latest=e,this.changed=!0,this.rec.store.saveReplay(e.pack()).catch(()=>{this.latest===e&&(this.temporary=!0)}),!0)}async remove(){this.changed=!0,this.latest=null,this.temporary=!1;try{await this.rec.store.saveReplay(null)}catch{this.toast(`Не удалось удалить сохранённый повтор.`)}}start(e,t,n){let r=this.latest;if(!r)return;this.origin=t,this.active=!0,this.world=e,this.time=0,this.rateIndex=0,this.view=4,this.running=!0,this.track=C2[r.track],this.mode=r.mode,this.car=r.drivers[0].car,this.hasClip=!1,e.setLocation(this.track,!1,r.theme),e.setCar(r.drivers[0].cfg),e.clearRivals();for(let t of r.drivers.slice(1))e.introduce(t.id,t.cfg);e.prepareCabin(r.sample(0).car,this.view),e.driver.windscreen.motor.reset(),e.metres=0,e.film.reset(),this.cut(!0);let i=cS(`hud`);i.classList.remove(`practice`,`inCabin`),i.hidden=!1,i.innerHTML=`
    <button data-action="replay-close" class="filmBack">${Y(`prev`)}Повтор</button>
    <div class="hudTools">
      ${n?n.markup(!0):``}
      ${e4(`wiper`,`wiper`,`Взмах дворников · B`)}
      ${e4(`record`,`record`,`Записать повтор`)}
      ${e4(`close`,`replay-close`,`Выйти из повтора`)}
    </div>
    <div class="director">
      <div class="directorViews">${e4(`prev`,`replay-prev`,`Предыдущая камера`)}
      <button data-action="camera" id="replayView"></button>
      ${e4(`next`,`camera`,`Следующая камера`)}</div>
      <div class="directorTime">
       ${e4(`pause`,`replay-toggle`,`Пауза`)}
       <span id="replayAt"></span>
       <input id="replaySeek" aria-label="Перемотка" type="range" min="0" max="${r.duration}" value="0" step="0.01">
       <span>${f9(r.duration)}</span>
       <button data-action="replay-speed">×1</button>
      </div>
    </div>`,n?.render(),this.seek=cS(`replaySeek`),this.timer=cS(`replayAt`),this.seek.addEventListener(`input`,()=>{this.time=+this.seek.value,this.rec.active&&this.rec.end(),this.play(!1),this.cut(!0)}),this.playBtn=i.querySelector(`button[data-action=replay-toggle]`),this.camera(0),this.rec.begin(this,!1),this.sound.unlock()}cut(e=!1){let t=this.world;t.first=!0,this.dirty=!0,e&&(t.driver.windscreen.motor.reset(),t.traces.clear(),t.spray.reset(),t.route.userData.snow.clear())}camera(e){this.view=o(this.view+e,oS.length),cS(`replayView`).textContent=oS[this.view],cS(`hud`).classList.toggle(`inCabin`,this.view===3),this.cut()}play(e){e&&this.time>=this.latest.duration-.001&&(this.time=0,this.cut(!0)),this.running=e,this.playBtn.innerHTML=Y(e?`pause`:`play`),this.playBtn.title=this.playBtn.ariaLabel=e?`Пауза`:`Продолжить`,e?(this.rec.resume(),this.sound.unlock()):(this.rec.pause(),this.sound.mute())}stop(){this.active=!1,this.rec.end(),this.sound.mute(),this.world.clearRivals(),this.world.first=!0}handle(e){e===`record`?(!this.rec.active&&!this.running&&this.play(!0),this.rec.toggle(this)):e===`replay-speed`?(this.rateIndex=o(this.rateIndex+1,sS.length),document.querySelector(`[data-action=replay-speed]`).textContent=`×`+String(sS[this.rateIndex]).replace(`.`,`,`)):e===`replay-toggle`||e===`pause`?this.play(!this.running):(e===`camera`||e===`replay-prev`)&&this.camera(e===`camera`?1:-1)}tick(e,t,n,r){let i=this.view===3?this.world.eyes:null;if(!this.running&&!this.dirty&&!n&&!i?.moving())return;let a=this.running&&!this.dirty?e*sS[this.rateIndex]:0;this.dirty=!1;let o=this.latest;this.time=Math.min(o.duration,this.time+a);let{car:s,others:c}=o.sample(this.time);this.car=s,this.world.film.clock=this.time,this.world.render(a,s,c,this.view,!1,this.running?a:e),i&&cS(`hud`).querySelector(`[data-action=wiper]`).classList.toggle(`sweeping`,this.world.driver.windscreen.motor.phase>=0),this.rec.active&&this.rec.frame(t,this),this.sound.update(s,this.running&&!r,this.view===3?this.world.driver.windscreen.motor:null),this.timer.textContent=f9(this.time),this.seek.value=this.time,this.running&&this.time>=o.duration&&(this.play(!1),this.rec.end())}},uS=`https://music.yandex.ru`,dS=`baltym-player-v1`,fS=uS+`/playlists/de915f07-14cc-79e5-8f6c-8ae0f2851a06`;function pS(e){let t=String(e||``).trim().slice(0,5e3),n=t.match(/\bsrc\s*=\s*["'](https:\/\/music\.yandex\.[^"'\s<>]+)["']/i)?.[1]||t.match(/https:\/\/music\.yandex\.[^"'\s<>]+/i)?.[0]||t,r;try{r=new URL(n.startsWith(`music.yandex.`)?`https://`+n:n)}catch{return null}if(r.protocol!==`https:`||!/^music\.yandex\.(ru|com|by|kz|uz|az|kg|tj|md|ge|am)$/i.test(r.host)||r.username||r.password)return null;let i=((r.pathname===`/iframe/`||r.pathname===`/iframe`)&&r.hash?r.hash.slice(1):r.pathname).split(`?`)[0].replace(/^\/?(iframe\/)?/,``).replace(/\/$/,``),a=i.match(/^track\/(\d{1,14})\/(\d{1,14})$/),o=i.match(/^(?:users\/([\w.@-]{1,90})\/playlists|playlist\/([\w.@-]{1,90}))\/(\d{1,14})$/),s,c;if(o){let e=o[1]||o[2];if(/^\.+$/.test(e))return null;s=`playlist/`+e+`/`+o[3],c=`users/`+e+`/playlists/`+o[3]}else if(a)s=c=`album/`+a[2]+`/track/`+a[1];else if(/^playlists\/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(i)||/^(?:track|album)\/\d{1,14}$/.test(i)||/^album\/\d{1,14}\/track\/\d{1,14}$/.test(i))s=c=i;else return null;return{widget:uS+`/iframe/`+s,href:uS+`/`+c}}var mS=class{constructor(){this.root=document.createElement(`aside`),this.root.id=`musicPanel`,this.root.hidden=!0,this.root.innerHTML=l4(`Яндекс Музыка`,`
  <form id="musicForm">
   <label for="musicLink">Ссылка на плейлист, альбом или трек</label>
   <div class="musicInput"><input type="text" id="musicLink" placeholder="https://music.yandex.ru/…" maxlength="5000" inputmode="url" spellcheck="false" autocomplete="off">
    <button class="textButton" type="submit">Открыть</button></div>
  </form>
  <p class="helpText" id="musicStatus" role="status"></p>
  <div class="musicOptions">
    <button class="textButton" data-action="ym-demo">${Y(`music`)} Фонк для заезда</button>
    <a href="${uS}/" rel="noopener noreferrer" target="_blank">Моя волна</a>
    <a id="musicExternal" rel="noopener noreferrer" target="_blank" hidden>В приложении</a>
  </div>
  <div id="musicFrame" hidden></div>
  <p class="helpText" id="musicTip">В Яндекс Музыке выбери «Поделиться» и скопируй ссылку. Вставь её здесь или открой подборку фонка. Доступность треков и длительность воспроизведения определяет Яндекс.</p>
  <div class="musicOptions bottom">
   <button data-action="ym-stop" class="textButton" id="musicStop" hidden>${Y(`stop`)} Отключить</button>
   <button class="primary skew" data-action="ym-hide"><span>К игре</span>${Y(`tick`)}</button>
  </div>`,`musicBox`,`ym-hide`),document.body.append(this.root),this.el=e=>this.root.querySelector(`#`+e),this.input=this.el(`musicLink`),this.frame=this.el(`musicFrame`),this.status=this.el(`musicStatus`);try{this.input.value=pS(localStorage.getItem(dS))?.href||``}catch{}this.el(`musicForm`).addEventListener(`submit`,e=>{e.preventDefault(),this.load(this.input.value)})}get shown(){return!this.root.hidden}show(){if(!this.shown){this.blocked=[`ui`,`overlay`,`hud`,`controls`].map(e=>document.getElementById(e)).filter(e=>!e.inert);for(let e of this.blocked)e.inert=!0;this.root.hidden=!1,this.root.querySelector(`.window`).scrollTop=0,this.root.querySelector(`[data-action=ym-hide]`).focus({preventScroll:!0})}}hide(){if(this.shown){this.root.hidden=!0;for(let e of this.blocked)e.inert=!1;this.blocked=[],window.focus()}}load(e){let t=pS(e);if(!t){this.status.textContent=`Нужна прямая ссылка на music.yandex.ru. Для плейлиста подойдёт и HTML-код плеера.`,this.status.classList.add(`invalid`);return}this.status.classList.remove(`invalid`),this.input.value=t.href,this.el(`musicExternal`).href=t.href;try{localStorage.setItem(dS,t.href)}catch{}if(this.frame.firstChild?.src===t.widget){this.status.textContent=`Плеер уже открыт.`;return}let n=document.createElement(`iframe`);n.title=`Плеер Яндекс Музыки`,n.allow=`autoplay; encrypted-media; fullscreen`,n.referrerPolicy=`strict-origin-when-cross-origin`,n.src=t.widget,this.status.textContent=`Нажми ▶ в плеере, затем «К игре». Музыка не попадёт в видео.`,this.el(`musicTip`).textContent=`Если трек недоступен или звучит только фрагмент, открой его в приложении Яндекс Музыки.`,this.frame.replaceChildren(n),this.frame.hidden=this.el(`musicExternal`).hidden=this.el(`musicStop`).hidden=!1,document.body.classList.add(`hasMusic`)}stop(){this.frame.replaceChildren(),this.status.textContent=`Плеер отключён.`,this.frame.hidden=this.el(`musicExternal`).hidden=this.el(`musicStop`).hidden=!0,this.input.value=``,this.status.classList.remove(`invalid`),this.el(`musicTip`).textContent=`Вставь ссылку из меню «Поделиться» или выбери подборку фонка.`,document.body.classList.remove(`hasMusic`);try{localStorage.removeItem(dS)}catch{}}handle(e){return e===`music`?(this.show(),!0):this.shown?(e===`ym-demo`&&this.load(fS),e===`ym-stop`&&this.stop(),[`escape`,`ym-hide`,`pause`].includes(e)&&this.hide(),!0):!1}},hS={steer:`Руль`,gas:`Газ`,brake:`Тормоз`,hand:`Ручник`,camera:`Камера`,wiper:`Дворники`,recover:`На трассу`,pause:`Пауза`};function gS(e,t){return e?e.type===`button`?`Кнопка `+e.i:`Ось `+e.i+(e.sign>0?` +`:` −`):y[t]}var _S=e=>document.querySelector(e),vS=`#overlay button,#overlay input,#overlay select,#ui button,#ui input,#ui select`,yS=class{constructor(e){this.h=e,this.index=-1,this.now={},this.previous={},this.cooldown=0,this.nextPulse=0,this.active=!1,this.focused=!0,this.lastAt=0,this.supported=!!navigator.getGamepads,window.addEventListener(`blur`,()=>{this.focused=!1,this.h.controls.applyPad(),this.release()}),window.addEventListener(`focus`,()=>{this.focused=!0,this.previous={}}),window.addEventListener(`gamepaddisconnected`,e=>{e.gamepad.index===this.index&&this.disconnect()});let t=()=>this.display(!1);window.addEventListener(`pointerdown`,t,{passive:!0}),window.addEventListener(`keydown`,t,{passive:!0})}get config(){return this.h.p.settings.pad}display(e){e!==this.active&&(this.active=e,document.body.classList.toggle(`usingPad`,e))}release(){this.wait=null,this.cooldown=performance.now()+165}disconnect(){let e=this.active&&this.h.controls.active&&this.h.canPause();this.h.controls.applyPad(),this.display(!1),this.release(),this.index=-1,this.previous={},this.device=null,e&&this.h.action(`pause`),this.h.dialog()===`controller`&&this.open(),this.h.toast(`Геймпад отключён`)}vibrate(e){if(!this.config.on||!this.active||performance.now()<this.nextPulse)return!1;let t=this.device?.vibrationActuator;if(!t?.playEffect)return!1;try{let n=Array.isArray(e)||e>=35;return this.nextPulse=performance.now()+175,t.playEffect(`dual-rumble`,{startDelay:0,duration:n?125:68,weakMagnitude:n?.88:.32,strongMagnitude:n?.53:.16})?.catch(()=>{}),!0}catch{return!1}}open(){let e=this.config,t=Object.entries(hS).map(([t,n])=>`<button type="button" data-action="pad-bind" data-value="${t}" ${this.device&&e.on?``:`disabled`}><span>${n}</span><b>${this.wait?.key===t?`Жду…`:gS(e.map[t],t)}</b></button>`).join(``),n=this.supported?e.on?this.wait?this.wait.key===`steer`?`Отклони стик вправо и верни его в центр.`:`Нажми нужную кнопку или выжми курок.`:this.device?`Коснись действия, чтобы переназначить кнопку.`:`Подключи по Bluetooth или USB и нажми кнопку на геймпаде.`:`Управление с геймпада выключено.`:`Браузер не предоставляет доступ к геймпадам.`;this.h.open(`controller`,l4(`Геймпад`,`
   <div class="padDevice">${Y(`gamepad`)}<strong id="padName"></strong><button data-action="pad-on" class="textButton">${e.on?`Вкл.`:`Выкл.`}</button></div>
   <p class="helpText">${n}</p>
   <div class="padMonitor">${[`steer`,`gas`,`brake`,`hand`].map(e=>`<div><span>`+hS[e]+`</span><div><i id="axis-`+e+`"></i></div></div>`).join(``)}</div>
   <div class="padBind">${t}<button data-action="pad-reset"><span>${this.wait?`Отмена`:`Сбросить`}</span>${Y(`reset`)}</button></div>
   ${[[`dead`,`Мёртвая зона`,35],[`curve`,`Плавность у центра`,85]].map(([t,n,r])=>`<label class="padOption"><span>${n}</span><input type="range" min="0" max="${r}" value="${e[t]}" data-stick="${t}"><b>${e[t]}%</b></label>`).join(``)}
   <p class="helpText">В меню используй крестовину, A / × для выбора и B / ○ для возврата. Start запускает заезд. На трассе крестовина тоже управляет машиной.</p>
  `,`padWindow`,`settings`)),document.getElementById(`padName`).textContent=this.device?.id||`Нет подключения`,this.meters=[`steer`,`gas`,`brake`,`hand`].map(e=>[e,_S(`#axis-`+e)])}handle(e,t){return e===`controller`?(this.release(),this.open(),!0):e.startsWith(`pad-`)?(e===`pad-on`&&(this.config.on=!this.config.on,this.release(),this.display(!1),this.h.controls.applyPad()),e===`pad-reset`&&(this.wait||(this.h.p.settings.pad=C()),this.release()),e===`pad-bind`&&this.device&&this.config.on&&(this.wait={key:t,start:performance.now()+300,base:null}),this.h.save(),this.open(),!0):!1}slider(e){let t=e.dataset.stick;return[`dead`,`curve`].includes(t)?(this.config[t]=+e.value,e.nextElementSibling.textContent=e.value+`%`,this.h.save(),!0):!1}poll(e){if(!this.supported||!this.focused||document.hidden)return;let t;try{t=navigator.getGamepads()}catch{this.supported=!1,this.h.controls.applyPad();return}let n=t[this.index];if(!n?.connected){this.index!==-1&&this.disconnect();for(let e of t)if(e&&e.connected){n=e;break}if(!n?.connected)return;this.index=n.index,this.device=n,this.config.on&&this.h.toast(`Геймпад подключён`),this.h.dialog()===`controller`&&this.open(),this.cooldown=e+200}this.device=n;let r=this.h.dialog()===`controller`;if(r||(this.wait=null),!this.config.on)return;let i=D(n,this.config,this.now);if(r){if(e-this.lastAt>32){for(let[e,t]of this.meters||[])t.style.transform=e===`steer`?`translateX(`+i[e]*130+`%)`:`scaleX(`+i[e]+`)`;this.lastAt=e}let t=this.wait;if(t){if(e<t.start)return;if(e-t.start>9e3){this.release(),this.open();return}if(!t.base){t.base={axes:Array.from(n.axes),buttons:Array.from(n.buttons,(e,t)=>w(n,t))};return}let r=O(n,t.base,t.key);r&&(S(this.config,t.key,r)||this.h.toast(`Эта ось уже занята. Сначала переназначь руль или педали.`),this.h.save(),this.release(),this.open());return}}let a=this.previous,o=e=>w(n,e)>.55,s=o(0),c=o(1),l=o(9),u=o(12)||n.axes[1]<-.7?`up`:o(13)||n.axes[1]>.7?`down`:o(14)||n.axes[0]<-.7?`left`:o(15)||n.axes[0]>.7?`right`:``,d=s&&!a.confirm,f=c&&!a.back,p=l&&!a.start,m=u&&(u!==a.dir||e>this.repeat);m&&(this.repeat=e+(u===a.dir?155:380));let h=i.pause&&!a.pause?`pause`:i.camera&&!a.camera?`camera`:i.recover&&!a.recover?`recover`:i.wiper&&!a.wiper?`wiper`:``;if(Object.assign(a,{confirm:s,back:c,start:l,dir:u,pause:i.pause,camera:i.camera,recover:i.recover,wiper:i.wiper}),!(e<this.cooldown)){if(this.h.controls.active)this.h.controls.applyPad(i.steer,i.gas,i.brake,i.hand),(h||Math.abs(i.steer)>.08||i.brake+i.gas+i.hand>.08)&&this.display(!0),h&&this.h.action(h);else if(document.body.dataset.screen===`replay`)f?this.h.action(`escape`):d||p?this.h.action(`replay-toggle`):h===`wiper`?this.h.action(`wiper`):h===`camera`||m&&u===`right`?this.h.action(`camera`):m&&u===`left`?this.h.action(`replay-prev`):m&&u===`up`&&this.h.action(`replay-speed`);else if(d||f||p||m){if(this.display(!0),f)return this.h.action(`escape`);let e=_S(`#overlay .window`)||_S(`#ui`);if(p||d||m){let t=e.querySelector(`button.primary:not(:disabled)`)||e.querySelector(`button:not(:disabled)`),n=document.activeElement,r=e.contains(n)&&n.matches(`button,input,select`)?n:null;if(p){let t=e.querySelector(`[data-action=resume],[data-action=start],[data-action=launch],[data-action=restart],[data-action=lobby]`);t?t.click():this.h.dialog()===`exit`&&this.h.action(`escape`)}else d?r?.tagName===`SELECT`?this.adjust(r,1):(r||t)?.click():m&&(r&&(u===`right`||u===`left`)&&r.matches(`input[type=range],select`)?this.adjust(r,u===`right`?1:-1):this.moveFocus(r,t,u))}}}}adjust(e,t){e.tagName===`SELECT`?e.selectedIndex=(e.selectedIndex+e.options.length+t)%e.options.length:e.value=+e.value+t*5,e.dispatchEvent(new Event(`input`,{bubbles:!0})),e.dispatchEvent(new Event(`change`,{bubbles:!0}))}moveFocus(e,t,n){let r=t,i=1/0;if(e){let t=e.getBoundingClientRect(),a=n===`left`||n===`right`;for(let o of document.querySelectorAll(vS)){if(o===e||o.closest(`[hidden],[inert]`)||o.disabled)continue;let s=o.getBoundingClientRect();if(!s.width||!s.height)continue;let c=s.left+s.width/2-t.left-t.width/2,l=s.top+s.height/2-t.top-t.height/2,u=(a?c:l)*(n===`right`||n===`down`?1:-1);if(u<6)continue;let d=u+Math.abs(a?l:c)*2.2;d<i&&(i=d,r=o)}}r?.focus({preventScroll:!0}),r?.scrollIntoView({block:`nearest`,inline:`nearest`})}},bS=()=>`
  <div id="steer-pad" class="pad">
    <button data-pad="left" aria-label="Влево">${Y(`prev`)}</button>
    <button data-pad="right" aria-label="Вправо">${Y(`next`)}</button>
    <div id="slider"><i></i>${Y(`steer`)}</div>
  </div>
  <div class="pedals">
    <button class="handbrake" data-pad="hand" aria-label="Ручник">${Y(`hand`)}<span>РУЧНИК</span></button>
    <button class="pedal stop" data-pad="brake" aria-label="Тормоз и задний ход"><i></i><span>ТОРМОЗ</span></button>
    <button class="pedal gas" data-pad="gas" aria-label="Газ"><i></i><span>ГАЗ</span></button>
  </div>
`,xS=[`KeyW`,`KeyA`,`KeyS`,`KeyD`,`ArrowUp`,`ArrowLeft`,`ArrowDown`,`ArrowRight`,`Space`,`ShiftLeft`,`ShiftRight`],SS={KeyR:`recover`,Escape:`escape`,KeyC:`camera`,KeyP:`pause`,KeyM:`audio`,KeyF:`fullscreen`,KeyV:`mic`,KeyK:`record`,KeyB:`wiper`},CS=matchMedia(`(pointer: coarse)`).matches||navigator.maxTouchPoints>0;function wS(e,t,n){return t>=e.left&&t<=e.right&&n>=e.top&&n<=e.bottom}var TS=class{constructor(e,t,n,r){this.el=e,this.settings=t,this.active=!1,this.keys=new Set,this.pad={steer:0,gas:0,brake:0,hand:0},this.touches=new Map,this.nodes={},this.value={steer:0,gas:0,brake:0,hand:0},this.touchMode=CS,e.innerHTML=bS(),this.left=e.querySelector(`#steer-pad`);for(let t of e.querySelectorAll(`[data-pad]`))this.nodes[t.dataset.pad]=t;this.render(),e.addEventListener(`contextmenu`,e=>e.preventDefault()),e.addEventListener(`pointerdown`,t=>{if(!this.active||t.button!==0)return;let n=t.target.closest(`[data-pad]`)?.dataset.pad||(this.left.contains(t.target)?`turn`:``);n&&(t.preventDefault(),r(),e.setPointerCapture(t.pointerId),this.touches.set(t.pointerId,{start:n,x:t.clientX,y:t.clientY,origin:t.clientY,travel:n===`gas`?Math.max(22,Math.min(innerHeight-t.clientY-12,this.nodes.gas.offsetHeight*.49)):1}),this.read())}),e.addEventListener(`pointermove`,e=>{let t=this.touches.get(e.pointerId);t&&(t.x=e.clientX,t.y=e.clientY,this.read())});for(let t of[`pointerup`,`pointercancel`,`lostpointercapture`])e.addEventListener(t,e=>{this.touches.delete(e.pointerId)&&this.read()});window.addEventListener(`pointerdown`,e=>{e.pointerType===`touch`&&!this.touchMode&&(this.touchMode=!0,this.render())}),window.addEventListener(`keydown`,e=>{e.ctrlKey||e.metaKey||e.altKey||[`INPUT`,`TEXTAREA`,`SELECT`].includes(e.target.tagName)&&e.code!==`Escape`||(!e.repeat&&SS[e.code]?(e.preventDefault(),n(SS[e.code])):this.active&&xS.includes(e.code)&&(e.preventDefault(),e.repeat||(this.keys.add(e.code),r(),this.read())))}),window.addEventListener(`keyup`,e=>{this.keys.delete(e.code)&&this.read()}),window.addEventListener(`blur`,()=>this.reset()),window.addEventListener(`orientationchange`,()=>this.reset())}render(){document.body.classList.toggle(`hasTouch`,this.touchMode),this.left.classList.toggle(`analog`,this.settings.controls===`slider`)}enable(e){this.active=e,this.reset(),this.render()}reset(){this.keys.clear(),this.touches.clear(),Object.assign(this.pad,{steer:0,gas:0,brake:0,hand:0}),this.read()}applyPad(e=0,t=0,n=0,r=0){if(!this.active)return;let i=this.pad;(i.steer!==e||i.gas!==t||i.brake!==n||i.hand!==r)&&(i.steer=e,i.gas=t,i.brake=n,i.hand=r,this.read())}read(){let e=(...e)=>+!!e.some(e=>this.keys.has(e)),t=e(`ArrowRight`,`KeyD`)-e(`ArrowLeft`,`KeyA`)||this.pad.steer,r=e(`ArrowUp`,`KeyW`)||this.pad.gas,i=e(`ArrowDown`,`KeyS`)||this.pad.brake,a=e(`Space`,`ShiftLeft`,`ShiftRight`)||this.pad.hand;for(let{start:e,x:o,y:s,origin:c,travel:l}of this.touches.values())if([`left`,`right`,`turn`].includes(e)){let e=this.left.getBoundingClientRect(),r=n((o-e.left-e.width*.5)/(.38*e.width),-1,1);t=this.settings.controls===`slider`?Math.abs(r)<.07?0:r:Math.abs(r)<.14?0:Math.sign(r)}else if(e===`gas`){let e=n(1-(s-c-7)/l);r=Math.max(r,e),wS(this.nodes.hand.getBoundingClientRect(),o,s)&&(a=1)}else e===`brake`?i=1:a=1;Object.assign(this.value,{steer:t,gas:r,brake:i,hand:a}),this.left.style.setProperty(`--turn`,t),this.nodes.gas.style.setProperty(`--pedal`,(100*r).toFixed(1)+`%`);for(let[e,n]of Object.entries(this.nodes)){let r=e===`left`?t<0:e===`right`?t>0:this.value[e];n.classList.toggle(`pressed`,!!r)}}},ES=e=>e.toFixed(1).replace(`.`,`,`),eC=e=>`×`+ES(e),tC=e=>Number.isFinite(e)?(e<10?ES(e):Math.min(999,Math.round(e)))+` м`:`— м`,nC={ready:[`Зажми газ и вправо`,`Старт с хода · 45 км/ч`],build:[`Держи газ и вправо`,`Набери угол 26°`],release:[`Отпусти руль`,`Газ держи`],swing:[`Только газ`,`Дай машине переложиться`],caught:[`Получилось!`,`Выход влево`]},rC=(e,t)=>{e.textContent!==String(t)&&(e.textContent=t)},iC=class{constructor(e){this.root=e}start(e){let t=e.track,n=e.mode===`online`;this.root.hidden=!1,this.view=-1,this.sweeping=!1,this.root.innerHTML=`
      <div class="raceInfo">
        <div class="trackTop"><b>${t.name}</b><span id="progress">0%</span></div>
        <div class="lapBar"><i id="lapFill"></i></div>
        <div class="lapInfo">${Y(`timer`)} <span id="timer">0:00.00</span><span id="gate"></span></div>
      </div>
      <div class="hudTools">${e4(`wiper`,`wiper`,`Взмах дворников · B`)}${e4(`record`,`record`,`Записать заезд`)}${n?e4(`micOff`,`mic`,`Включить микрофон`):``}${e4(`camera`,`camera`,`Сменить камеру`)}${e4(`reset`,`recover`,`Вернуть машину`)}${e4(n?`home`:`pause`,n?`exit`:`pause`,n?`Выйти из заезда`:`Пауза`)}</div>
      <div class="points">
        <div class="scoreLine"><span id="total">0</span><small>очк.</small><b id="combo">×1,0</b></div>
        ${n||e.mode===`pair`?`<div id="proximity" aria-label="Зазор, серия рядом и парный множитель">
          ${Y(`users`)}<span id="gap">— м</span><span id="close">0,0 с</span><b id="pairBonus">×1,0</b>
          <i id="closeFill"></i></div>`:``}
      </div>
      <div id="raceHint">
        <span id="prompt"></span>
        <div class="keyGuide"><b>W A S D</b> управление <b>Пробел</b> ручник <b>C</b> камера</div>
        <span class="padGuide">RT / R2 — газ · LT / L2 — тормоз · А / × — ручник</span>
        <span class="touchGuide">Удерживай газ, чтобы начать</span>
      </div>
      <div class="meter">
        <div class="digits"><span id="kmh">0</span><div><b id="gear">1</b><small>КМ/Ч</small></div></div>
        <div class="tach"><i id="rpm"></i></div>
        <div class="angle">${Y(`steer`)}<span>Угол</span><b id="angle">0°</b></div>
      </div>
      <div class="mapBox"><canvas id="map" width="240" height="194"></canvas></div>
      <div id="rank"></div><div id="myCar" hidden aria-hidden="true"></div>
      <div id="countdown" hidden></div>`,this.nodes=Object.fromEntries([...this.root.querySelectorAll(`[id]`)].map(e=>[e.id,e])),this.map=new r4(this.nodes.map,t),this.root.classList.toggle(`practice`,e.mode===`practice`),this.gap=1/0,this.lastProximity=this.lastRank=-1,this.lastForward=0,this.scorePanel=this.root.querySelector(`.points`),this.lastDraw=-1,this.ranking=``,this.steeringWheel=this.root.querySelector(`.angle .icon`),e.mode===`practice`?(this.root.querySelector(`.trackTop b`).textContent=`Тренировка`,this.root.querySelector(`.mapBox`).hidden=!0,this.nodes.raceHint.innerHTML=`<b id="lessonCue"></b><span id="lessonHint"></span>`,this.cue=this.root.querySelector(`#lessonCue`),this.cueText=this.root.querySelector(`#lessonHint`)):this.nodes.prompt.textContent=e.mode===`pair`?e.lead?`Задавай темп · до ×8 в паре`:`Догоняй · 4 с рядом для ×8`:e.mode===`online`?`Заезд с друзьями`:``}hide(){this.root.hidden=!0}update(e,t,r,a=0,o=[]){let s=this.nodes,c=e.car;this.view!==r.lastMode&&(this.view=r.lastMode,this.root.classList.toggle(`inCabin`,this.view===3));let l=this.view===3&&r.driver.windscreen.motor.phase>=0;this.sweeping!==l&&(this.sweeping=l,this.root.querySelector(`[data-action=wiper]`).classList.toggle(`sweeping`,l));let f=Math.floor(100*e.fraction);rC(s.timer,u(e.time-e.lapStart)),e.wrong||(this.lastForward=e.time);let p=e.time-this.lastForward>.8;if(rC(s.gate,p?`↶ Назад`:`Круг `+(e.completed+1)+`/`+(e.lapLimit||`∞`)),s.gate.classList.toggle(`wrong`,p),rC(s.progress,f+`%`),s.lapFill.style.transform=`scaleX(`+e.fraction+`)`,rC(s.total,d(e.total)),s.total.classList.toggle(`large`,e.total>=1e6),rC(s.kmh,Math.round(c.speed*3.6)),rC(s.gear,c.gear===-1?`R`:c.gear),s.rpm.style.transform=`scaleX(`+n(c.rpm/7400)+`)`,rC(s.angle,(c.u<0?0:Math.round(e.angle))+`°`),s.angle.classList.toggle(`drifting`,!!e.drifting),this.steeringWheel.style.transform=`rotate(`+Math.round(c.steer*110)+`deg)`,e.mode===`practice`){let t=e.cue,n=t===`ready`||t===`build`?1:t===`release`?2:3;rC(this.cue,nC[t][0]),rC(this.cueText,t===`caught`?nC[t][1]+` · `+Math.round(e.exit)+`°`:nC[t][1]),s.raceHint.dataset.cue!==t&&(s.raceHint.dataset.cue=t),rC(s.progress,n+` / 3`),rC(s.gate,`Помощь`),s.lapFill.style.transform=`scaleX(`+n/3+`)`,this.scorePanel.hidden=!0;return}if(rC(s.combo,eC(e.combo)),s.proximity&&e.time-this.lastProximity>.095){let n=e.pairGap;if(!e.partner)for(let e of t)n=Math.min(n,y7(c,e));let r=e.time-this.lastProximity;this.lastProximity=e.time,this.gap=Math.abs(this.gap-n)<1.5?i(this.gap,n,17,r):n,rC(s.gap,tC(this.gap)),rC(s.close,ES(e.closeTime)+` с`),rC(s.pairBonus,eC(e.pairBoost)),s.closeFill.style.transform=`scaleX(`+Math.min(1,e.closeTime/4)+`)`,s.proximity.classList.toggle(`active`,e.closeTime>0)}s.raceHint.hidden=e.started||a>0,this.scorePanel.hidden=!e.started,s.countdown.hidden=a<=0,a>0&&rC(s.countdown,Math.ceil(a)),(this.lastDraw<0||e.time-this.lastDraw>1/28||!e.started)&&(this.map.draw(e,t),this.lastDraw=e.time);let m=s.myCar,h=t.length&&r.lastMode<2&&r.behind>(m.hidden?.48:.16)&&r.project(c);if(m.hidden=!h,h&&(m.style.transform=`translate(`+h.x+`px,`+h.y+`px) translate(-50%, -65%)`),o.length>0&&e.time-this.lastRank>.26){this.lastRank=e.time;let t=o.map(e=>e.slot).join();t!==this.ranking&&(this.ranking=t,s.rank.replaceChildren(...o.map(e=>{let t=document.createElement(`div`);return t.append(document.createElement(`span`),document.createElement(`b`)),t.classList.toggle(`mine`,!!e.me),t}))),o.forEach((e,t)=>{let n=s.rank.children[t];rC(n.firstChild,e.place+`. `+e.name),rC(n.lastChild,d(e.score))})}}},aC=class{constructor(e){this.options=e}unlock(){if(!this.options.sound)return;if(this.ctx){this.ctx.state!==`running`&&this.ctx.resume().catch(()=>{});return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;let t=this.ctx=new e,n=(e,n)=>{let r=t.createGain();return r.gain.value=e,r.connect(n),r},r=(e,n,r,i)=>{let a=t.createBiquadFilter();return a.type=e,a.frequency.value=n,a.Q.value=r,a.connect(i),a},i=t.createDynamicsCompressor();i.threshold.value=-12,i.knee.value=9,i.ratio.value=4,this.output=i,i.connect(t.destination),this.master=n(0,i),this.tone=r(`lowpass`,600,1.15,this.master),this.engine=n(0,this.tone);let a=[0,.82,.43,.29,.35,.22,.07,.2,.16,.16,.1,.083,.1,.03,.03,.05,.044,.035,.025,.024,.014],o=t.createPeriodicWave(Float32Array.from(a),Float32Array.from(a,(e,t)=>Math.sin(t*2.95)*e*.71));this.tones=[1,.502,1.997].map((e,r)=>{let i=t.createOscillator();return i.setPeriodicWave(o),i.frequency.value=32*e,i.connect(n([.72,.43,.14][r],this.engine)),i.start(),{o:i,factor:e}});let s=t.sampleRate*2,c=t.createBuffer(1,s,t.sampleRate),l=c.getChannelData(0);for(let e=0;e<s;e++)l[e]=Math.random()*2-1;let u=t.createBufferSource();u.buffer=c,u.loop=!0,this.exhaust=n(0,this.master),this.wind=n(0,this.master),this.ice=n(0,this.master),this.slide=n(0,this.master),this.skid=r(`bandpass`,1740,.82,this.slide),u.connect(r(`bandpass`,133,1.84,this.exhaust)),u.connect(r(`lowpass`,625,.64,this.wind)),u.connect(r(`highpass`,5300,.5,this.ice)),u.connect(this.skid),this.rubber=n(0,this.master),this.brush=r(`bandpass`,620,1.6,this.rubber),u.connect(this.brush),this.clack=n(0,this.master),u.connect(r(`bandpass`,249,3,this.clack)),this.lastSweep=0,u.start(),this.hit=n(0,this.master),u.connect(r(`lowpass`,272,.74,this.hit)),this.scrape=n(0,this.master),this.metal=n(0,this.master),u.connect(r(`bandpass`,1540,.91,this.scrape)),u.connect(r(`bandpass`,326,3.1,this.metal)),u.connect(r(`bandpass`,925,5.8,this.metal)),this.previousNudge=0,this.lastKnock=-1,this.lastImpact=-1,this.gear=1,t.resume().catch(()=>{})}tap(){if(!this.options.sound||!this.output||!this.ctx?.createMediaStreamDestination)return null;try{let e=this.ctx.createMediaStreamDestination();return this.output.connect(e),e}catch{return null}}closeTap(e){try{this.output.disconnect(e)}catch{}for(let t of e.stream.getTracks())t.stop()}ping(e=730,t=1){if(!this.ctx||!this.options.sound)return;let n=this.ctx;for(let r=0;r<t;r++){let t=n.currentTime+r*.062,i=n.createOscillator(),a=n.createGain();i.type=`sine`,i.frequency.value=e*(1+r*.24),i.connect(a),a.connect(n.destination),a.gain.setValueAtTime(.033*this.options.volume/100,t),a.gain.exponentialRampToValueAtTime(1e-4,t+.138),i.start(t),i.stop(t+.16)}}mute(){this.ctx&&this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.03)}update(e,t,r=null){if(!this.ctx)return;if(!t||!this.options.sound){this.mute();return}let i=this.ctx.currentTime,a=(e,t,n=.042)=>e.setTargetAtTime(t,i,n),o=e.throttle;a(this.master.gain,this.options.volume/100,.08);let s=e.rpm/30+.59*Math.sin(i*14)+.24*Math.sin(i*36);for(let{o:e,factor:t}of this.tones)a(e.frequency,s*t,.028);a(this.engine.gain,(.112+.166*o+.033*e.spin)*(e.shift>0?.46:1)),a(this.tone.frequency,(337+o*457+e.rpm*.21)*(r?.68:1)),a(this.exhaust.gain,(.19+.25*o)*(r?.63:1)),a(this.wind.gain,n(e.speed/32)*(r?.137:.29),.12);let c=r?.velocity||0,l=n(Math.abs(c)*.21);(l||this.lastSweep)&&(a(this.brush.frequency,370+439*l+c*34,.045),a(this.rubber.gain,l**.71*(c>0?.071:.055),.023),r&&this.lastSweep!==Math.sign(c)&&(this.clack.gain.cancelScheduledValues(i),this.clack.gain.setValueAtTime(c===0?.093:.049,i),a(this.clack.gain,0,.025)),this.lastSweep=Math.sign(c));let u=n(Math.abs(e.beta)*1.2+e.hand*.77+e.off*.8+e.spin*.49);a(this.ice.gain,(.015+.058*u)*n(e.speed/16)*(r?.58:1)),a(this.slide.gain,(.024+.238*u)*n(e.speed/7)*(r?.71:1)),a(this.skid.frequency,710+u*810+e.speed*15+Math.sin(i*27)*84),a(this.scrape.gain,e.scrape*.117,.036),e.nudge>this.previousNudge+.075&&i-this.lastKnock>.33&&(this.metal.gain.cancelScheduledValues(i),this.metal.gain.setValueAtTime(.097+.32*e.nudge,i),a(this.metal.gain,0,.051),this.lastKnock=i),this.previousNudge=e.nudge,(e.impact>.35&&i-this.lastImpact>.53||this.gear!==e.gear)&&(this.hit.gain.cancelScheduledValues(i),this.hit.gain.setValueAtTime(e.impact>.35?.85:.32,i),a(this.hit.gain,0,.086),this.gear=e.gear,this.lastImpact=i)}},oC=/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;function sC(){return[...crypto.getRandomValues(new Uint8Array(6))].map(e=>`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`[e%32]).join(``)}function cC(e){if(!Array.isArray(e)||!e.length||e.length>4)return null;let t=new Set,n=[];for(let r of e){if(!r||typeof r!=`object`||!Number.isInteger(r.slot)||r.slot<0||r.slot>=4||t.has(r.slot))return null;t.add(r.slot);let e=typeof r.voicePeer==`string`&&/^[a-zA-Z0-9_-]{1,80}$/.test(r.voicePeer)?r.voicePeer:``;n.push({slot:r.slot,name:ne(r.name),cfg:_(r.cfg),voicePeer:e,talk:r.talk===!0})}return n}function lC(e,t){let n=e.car;return[t,Math.round(n.x*100),Math.round(n.z*100),Math.round(n.yaw*1e3),Math.round(n.vx*100),Math.round(n.vz*100),Math.round(n.r*1e3),Math.round(n.steer*1e3),Math.round(n.beta*1e3),Math.round(n.roll*1e3),Math.round(n.pitch*1e3),Math.round(n.wheel*100),Math.round(n.spin*100),Math.round(n.brake*100),Math.round(n.hand*100),n.gear,e.total,Math.round(e.fraction*1e3),+!!e.done]}function uC(e){return!Array.isArray(e)||e.length!==19||!e.every(Number.isSafeInteger)?!1:e[0]>=0&&e[0]<1e8&&Math.abs(e[1])<55e3&&Math.abs(e[2])<55e3&&Math.abs(e[3])<=3142&&Math.abs(e[4])<7800&&Math.abs(e[5])<7800&&Math.abs(e[6])<=3600&&Math.abs(e[7])<=1300&&Math.abs(e[8])<=1571&&Math.abs(e[9])<500&&Math.abs(e[10])<500&&Math.abs(e[11])<=9e3&&e.slice(12,15).every(e=>e>=0&&e<=100)&&e[15]>=-1&&e[15]<=5&&e[16]>=0&&e[16]<=1e12&&e[17]>=0&&e[17]<=1e3&&(e[18]===1||e[18]===0)}function dC(e,t){e.x+=e.vx*t,e.z+=e.vz*t,e.yaw=s(e.yaw+e.r*t),e.predictedTo+=t*1e3}var fC=class{constructor(e){this.id=`player`+e.slot,this.name=e.name,this.slot=e.slot,this.list=[],this.score=0,this.progress=0,this.done=!1,this.pose={spec:v(e.cfg),id:this.id,name:this.name,rearSpin:0,frontSpin:0,off:0},this.last=0}push(e,t){!uC(e)||this.list.length&&e[0]<=this.list[this.list.length-1].a[0]||(this.list.push({a:e,time:Math.max(t,(this.list.at(-1)?.time??-1/0)+.1)}),this.list.length>8&&this.list.shift(),this.score=e[16],this.progress=e[17],this.done=!!e[18])}sample(e,t=!1){let i=this.list.at(-1);if(!i||e-i.time>2200&&!this.done)return null;let a=t?e:e-72;for(;this.list.length>=3&&this.list[1].time<=a;)this.list.shift();let o=this.list[0],c=this.list[1]||o,l=o.a,u=c.a,d=n((a-o.time)/Math.max(1,c.time-o.time)),f=n((e-this.last)*.001,0,.1),p=this.done?0:n((a-c.time)*.001,0,t?.26:.12),m=(e,t=100)=>r(l[e],u[e],d)/t,h=this.pose,g=(e-h.predictedTo)*.001,_=t&&!this.done&&g>=-.002&&g<.135;_&&dC(h,g);let v=h.x,y=h.z,b=h.yaw,x=_&&e-h.hitAt<260&&i.time<h.hitAt+9;if(h.predictedTo=e,h.finished=this.done,h.stale=e-i.time>350,!x&&(h.x=m(1)+m(4)*p,h.z=m(2)+m(5)*p,h.r=this.done?0:m(6,1e3),h.yaw=s(l[3]/1e3+s((u[3]-l[3])/1e3)*d+h.r*p),h.vx=m(4),h.vz=m(5),h.speed=this.done?0:Math.hypot(h.vx,h.vz),_&&(h.x-v)**2+(h.z-y)**2<1.44&&Math.abs(s(h.yaw-b))<.45)){let e=1-Math.exp(-f*32);h.x=r(v,h.x,e),h.z=r(y,h.z,e),h.yaw=s(b+s(h.yaw-b)*e)}return h.steerL=h.steerR=m(7,1e3),x||(h.beta=m(8,1e3)),h.roll=m(9,1e3),h.pitch=m(10,1e3),h.v=-Math.sin(h.beta)*h.speed,h.wheel=m(11),h.spin=m(12),h.brake=m(13),h.hand=m(14),h.gear=u[15],h.u=h.speed*Math.cos(h.beta)*(h.gear<0?-1:1),this.done||(h.frontSpin=s(h.frontSpin-h.speed*f/.298),h.rearSpin=s(h.rearSpin-h.wheel*f/.298)),this.last=e,h}},pC=class{constructor(e){this.net=e,this.outgoing=new Map,this.incoming=new Map,this.backoff=new Map,this.sequence=0,this.listen=!0,this.pending=!1,this.stream=null,this.blocked=!1,document.addEventListener(`pointerdown`,()=>{this.blocked&&this.play()},{passive:!0}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&(this.stream||this.pending)&&this.off(),this.play()})}attach(e){this.peer=e,e.on(`call`,t=>{if(e!==this.peer||!this.net.ready||t.metadata?.kind!==`baltym-audio`||t.metadata?.room!==this.net.code||!this.member(t.peer)){t.close();return}let n=t.peer;this.incoming.get(n)&&this.drop(this.incoming,n);let r={call:t};this.incoming.set(n,r);let i=()=>{this.incoming.get(n)===r&&this.drop(this.incoming,n)};t.on(`close`,i),t.on(`error`,i),t.on(`stream`,e=>{if(this.incoming.get(n)!==r||!this.member(n)||e.getVideoTracks().length||!e.getAudioTracks().length){i();return}if(r.audio)return;let t=document.createElement(`audio`);t.setAttribute(`playsinline`,``),t.autoplay=!0,t.hidden=!0,t.dataset.radio=``,r.audio=t,t.srcObject=e,document.body.append(t),e.getAudioTracks()[0].addEventListener(`ended`,i,{once:!0}),this.play(),this.render()});try{t.answer()}catch{i()}})}member(e){return e&&this.net.roster.find(t=>t.slot!==this.net.slot&&t.voicePeer===e)}drop(e,t){let n=e.get(t);if(n){e.delete(t),clearTimeout(n.timer),n.audio&&(n.audio.pause(),n.audio.srcObject=null,n.audio.remove());try{n.call.close()}catch{}}}play(){this.blocked=!1;for(let{audio:e}of this.incoming.values())e&&(!this.listen||document.hidden?e.pause():e.paused&&e.play().catch(()=>{this.listen&&e.isConnected&&!document.hidden&&(this.blocked=!0,this.render())}))}sync(){for(let e of this.outgoing.keys())this.member(e)&&this.stream||this.drop(this.outgoing,e);for(let e of this.incoming.keys())this.member(e)?.talk||this.drop(this.incoming,e);if(this.stream&&this.peer&&!this.peer.destroyed&&this.net.ready)for(let e of this.net.roster)e.voicePeer&&e.slot!==this.net.slot&&this.dial(e.voicePeer);this.render()}dial(e,t=0){if(this.outgoing.has(e)||!this.stream||!this.member(e)||this.backoff.has(e))return;let n,r=()=>{if(!this.stream||!this.net.ready||!this.member(e)||this.backoff.has(e))return;if(t>=3){this.net.h.toast(`Голосовая связь нестабильна. Переподключи микрофон.`);return}let n=setTimeout(()=>{this.backoff.delete(e),this.dial(e,t+1)},650*(t+1));this.backoff.set(e,n)};try{n=this.peer.call(e,this.stream,{metadata:{kind:`baltym-audio`,room:this.net.code}})}catch{}if(!n){r();return}let i={call:n};this.outgoing.set(e,i);let a=()=>{this.outgoing.get(e)===i&&(this.drop(this.outgoing,e),r())};n.on(`error`,a),n.on(`close`,a);let o=n.peerConnection;o?.addEventListener(`connectionstatechange`,()=>{o.connectionState===`failed`&&a(),o.connectionState===`connected`&&clearTimeout(i.timer)}),i.timer=setTimeout(()=>{(!n.open||o&&o.connectionState===`failed`)&&a()},1e4)}async toggle(){if(!this.net.ready)return;if(this.stream||this.pending){this.off();return}if(!navigator.mediaDevices?.getUserMedia){this.net.h.toast(`Микрофон недоступен. Открой игру по HTTPS.`);return}this.pending=!0,this.render();let e=++this.sequence;try{let t=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0,channelCount:1},video:!1});if(e!==this.sequence||!this.net.ready||document.hidden){t.getTracks().forEach(e=>e.stop());return}if(!t.getAudioTracks().length)throw t.getTracks().forEach(e=>e.stop()),Error(`no track`);this.pending=!1,this.stream=t,t.getAudioTracks()[0].addEventListener(`ended`,()=>{this.stream===t&&this.off()},{once:!0}),this.net.announceMic(!0),this.sync(),this.play()}catch(t){if(e!==this.sequence)return;this.off();let n=t.name===`NotAllowedError`?`Разреши микрофон в настройках сайта и попробуй ещё раз.`:t.name===`NotFoundError`?`Микрофон не найден.`:`Не удалось включить микрофон.`;this.net.h.toast(n)}}off(e=!0){++this.sequence,this.pending=!1;let t=this.stream;this.stream=null;for(let e of this.backoff.values())clearTimeout(e);this.backoff.clear();for(let e of t?.getTracks()||[])e.stop();for(let e of this.outgoing.keys())this.drop(this.outgoing,e);t&&e&&this.net.ready&&this.net.announceMic(!1),this.render()}close(){this.off(!1);for(let e of this.incoming.keys())this.drop(this.incoming,e);this.listen=!0,this.blocked=!1,this.peer=null}action(e){return e===`mic`?(this.toggle(),!0):e===`listen`&&(this.listen=this.blocked||!this.listen,this.play(),this.render(),!0)}get label(){return this.pending?`Отменить запрос микрофона`:this.stream?`Выключить микрофон`:`Включить микрофон`}markup(e=!1){let t=e4(this.stream?`mic`:`micOff`,`mic`,this.label);return e?t:`<div class="radioBar">${t}<button data-action="mic" class="radioLabel">${this.caption()}</button>${e4(this.listen?`sound`:`mute`,`listen`,`Голоса игроков`)}</div>`}caption(){return this.pending?`Жду разрешения…`:this.stream?`Микрофон включён`:`Микрофон выключен`}render(){for(let e of document.querySelectorAll(`button[data-action="mic"]`))e.setAttribute(`aria-pressed`,String(!!this.stream)),e.title=e.ariaLabel=this.label,e.classList.contains(`radioLabel`)?e.textContent=this.caption():e.innerHTML=Y(this.stream?`mic`:`micOff`),e.classList.toggle(`pending`,this.pending);for(let e of document.querySelectorAll(`button[data-action="listen"]`))e.innerHTML=Y(this.listen&&!this.blocked?`sound`:`mute`),e.title=e.ariaLabel=this.listen&&!this.blocked?`Выключить голоса`:`Включить голоса`,e.classList.toggle(`silent`,!this.listen||this.blocked);for(let e of document.querySelectorAll(`[data-voice-slot]`))e.hidden=!this.net.roster.some(t=>t.slot===+e.dataset.voiceSlot&&t.talk)}},mC=`modulepreload`,hC=function(e,t){return new URL(e,t).href},gC={},_C={},vC=function(e){return e.pathname.endsWith(`.css`)},yC=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},bC=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=hC(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=vC(i);return yC(gC,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?_C[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:mC,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete _C[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(_C[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})};function xC(){let e=new URLSearchParams(location.hash.slice(1)).get(`room`)?.toUpperCase();return oC.test(e)?e:``}var SC=`baltym-ice-v3-`,CC=e=>Number.isInteger(e)&&!!C2[e]&&e>=0,wC=e=>`<label>Твой ник<input id="netName" aria-label="Твой ник" autocomplete="off" type="text" maxlength="14" value="${e.name}"></label>`,TC=e=>`#`+p[e.paint][1].toString(16).padStart(6,`0`),EC={full:`Все четыре места заняты. Попроси друзей освободить место.`,running:`Заезд уже идёт. Войди, когда все финишируют.`,failed:`Не удалось установить соединение. Попробуй другую сеть или отключи VPN.`,"peer-unavailable":`Комната не найдена. Проверь код и попроси ведущего оставить игру открытой.`,"unavailable-id":`Не получилось занять код. Создай комнату ещё раз.`,"browser-incompatible":`В этом браузере нет WebRTC. Открой игру в Chrome или Safari.`,closed:`Ведущий закрыл комнату.`,network:`Нет связи с сервером комнат. Проверь сеть и повтори попытку.`};function ew(e,t){if(!e?.open)return!1;try{return e.send(t),!0}catch{return!1}}var tw=class{constructor(e){this.h=e,this.voice=new pC(this),this.p=e.p,this.active=!1,this.configuring=!1,this.connections=new Map,this.drivers=new Map,this.roster=[],this.finished=new Set,this.finals=new Map,this.epoch=0,this.raceNo=0,this.code=``,this.live=!1,window.addEventListener(`hashchange`,()=>{let e=xC();e&&!this.active&&!this.h.isRacing()&&this.open(e)})}clearHash(){xC()&&history.replaceState(null,``,location.pathname+location.search)}open(e=``,t=``){this.configuring=!0;let n=oC.test(e)?e:``,r=C2[this.p.track];this.h.openDialog(`online`,l4(`Онлайн`,`
      ${t?`<p class="warning">${t}</p>`:`<p class="helpText">Два–четыре пилота. Отправь друзьям ссылку или войди по коду.</p>`}
      <form class="roomFields" id="roomForm">
       ${wC(this.p)}
       <div class="roomJoin">
        <label>Код комнаты<input type="text" id="roomCode" aria-label="Код комнаты" maxlength="6" autocapitalize="characters" spellcheck="false" autocomplete="off" value="${n}" placeholder="6 знаков"></label>
        <button type="submit" class="skew ${n?`primary`:`secondary`}"><span>Войти</span>${Y(`go`)}</button>
       </div>
       <div class="divider">или</div>
       <button type="button" class="line roomRoute" data-action="pick-online">${Y(`route`)} <span>${r.name}<small>${te(this.p.lapLimit)} · ${k[M(r,this.p.daylight)]}</small></span> ${Y(`next`)}</button>
       ${i4(`host`,`Создать комнату`,`users`,n?`secondary`:`primary`).replace(`<button `,`<button type="button" `)}
      </form><p class="helpText fine">Заезд идёт напрямую между устройствами. Ведущий должен оставаться в игре.</p>`,`online`))}rememberNick(){let e=document.getElementById(`netName`);e&&(this.p.name=ne(e.value),this.h.save())}submit(e){if(e!==`roomForm`)return;this.rememberNick();let t=document.getElementById(`roomCode`).value.trim().toUpperCase();oC.test(t)?this.connect(!1,t):this.h.toast(`Введи код из шести латинских букв и цифр`)}handle(e){if(this.voice.action(e))return!0;switch(e){case`online`:this.open();break;case`pick-online`:return this.rememberNick(),!1;case`host`:this.rememberNick(),this.connect(!0,sC());break;case`launch`:this.launch();break;case`copy-code`:this.copy(this.code);break;case`invite`:this.invite();break;case`exit`:this.exitPrompt();break;case`lobby-course`:case`lobby-laps`:case`lobby-day`:this.nextCourse(e);break;case`lobby-car`:this.nextVehicle();break;case`continue-online`:this.resume();break;case`leave`:this.h.home();break;case`lobby`:this.returnToLobby();break;default:return!1}return!0}cancel(){this.leave(),this.clearHash(),this.h.openDialog(``,``),this.h.drawSetup()}announceMic(e){this.ready&&(this.isHost?this.setSpeaker(this.slot,e):ew(this.hostConn,{op:`mic`,talk:e}))}setSpeaker(e,t){let n=this.roster.find(t=>t.slot===e);n&&typeof t==`boolean`&&n.talk!==t&&(n.talk=t,this.isHost&&this.broadcast({op:`mic`,slot:e,talk:t}),this.voice.sync())}assign(e){return{slot:e,name:this.p.name,cfg:_(P(this.p)),voicePeer:this.peer?.id||``,talk:!!this.voice.stream}}async connect(e,t){if(navigator.onLine===!1){this.open(e?``:t,`Для сетевой комнаты нужен интернет. Без сети доступны «Соло» и «В паре».`);return}this.leave(),this.active=!0,this.configuring=!1,this.isHost=e,this.code=t,this.slot=e?0:-1,this.track=this.p.track,this.rules=N(this.p),this.raceNo=0,this.roster=[],this.live=!1;let n=this.epoch;this.h.openDialog(`online`,l4(e?`Открываем комнату`:`Подключаемся`,`<div class="netWait"><i></i> Устанавливаем связь…</div>`+i4(`close`,`Отмена`,`close`,`secondary`),`short`)),this.timeout=setTimeout(()=>{this.epoch===n&&this.fail(`failed`)},18e3);try{let{Peer:r}=await bC(async()=>{let{Peer:e}=await import(`./bundler-BgeIjRUe.js`);return{Peer:e}},[],import.meta.url);if(n!==this.epoch)return;let i=this.peer=new r(e?SC+t:void 0,{debug:0});this.voice.attach(i),i.on(`error`,e=>{n===this.epoch&&(this.ready?i.destroyed?this.fail(`network`):e.type===`network`&&this.h.toast(`Сервер комнат недоступен. Текущие соединения сохранены`):this.fail(e.type))}),i.on(`disconnected`,()=>{n!==this.epoch||i.destroyed||(clearTimeout(this.retry),this.retry=setTimeout(()=>{i.disconnected&&!i.destroyed&&i.reconnect()},2200))}),i.on(`open`,()=>{if(!(n!==this.epoch||this.ready||this.hostConn)){if(e)this.roster=[this.assign(0)],this.enter();else{let e=this.hostConn=i.connect(SC+t,{reliable:!0,serialization:`json`,label:`baltym-v1`});e.on(`open`,()=>ew(e,{op:`hi`,...this.assign(-1)})),e.on(`data`,e=>{this.epoch===n&&this.fromHost(e)}),e.on(`close`,()=>{this.epoch===n&&this.fail(this.ready?`closed`:`failed`)}),e.on(`error`,()=>{this.epoch===n&&this.fail(`failed`)})}}}),i.on(`connection`,t=>{!e||t.label!==`baltym-v1`||this.epoch!==n?t.close():this.accept(t,n)})}catch{n===this.epoch&&this.fail(`network`)}}accept(e,t){let n=-1,r=!1,i=0,a=!1,o=()=>{t!==this.epoch||a||(a=!0,r&&(this.connections.delete(n),this.h.remove(`player`+n),this.drivers.delete(n),this.finished.delete(n),this.finals.delete(n),this.roster=this.roster.filter(e=>e.slot!==n),this.broadcastRoster(),this.refreshLobby(),this.h.isRacing()&&this.h.toast(`Пилот покинул комнату`)))},s=setTimeout(()=>{!r&&t===this.epoch&&e.close()},1e4);e.on(`data`,c=>{if(t===this.epoch&&!a&&typeof c==`object`&&c){if(!r){if(c.op!==`hi`)return;if(clearTimeout(s),this.roster.length>=4||this.live){ew(e,{op:`refuse`,reason:this.live?`running`:`full`}),a=!0,setTimeout(()=>e.close(),650);return}if(!(n=[1,2,3].find(e=>!this.connections.has(e))))return;r=!0,this.connections.set(n,e);let t={slot:n,name:ne(c.name),cfg:_(c.cfg),voicePeer:e.peer,talk:!1};this.roster.push(t),this.roster.sort((e,t)=>e.slot-t.slot),ew(e,{op:`seat`,slot:n,track:this.track,rules:this.rules,roster:this.roster,race:this.raceNo}),this.broadcastRoster(),this.refreshLobby()}else if(c.op===`leave`)o(),e.close();else if(c.op===`mic`)this.setSpeaker(n,c.talk);else if(c.op===`ping`)ew(e,{op:`pong`,stamp:c.stamp,hostTime:Date.now()});else if(c.op===`car`&&!this.live&&c.race===this.raceNo&&c.cfg&&Number.isInteger(c.cfg.model)){let e=this.roster.find(e=>e.slot===n);e&&(e.cfg=_(c.cfg),this.broadcastRoster())}else if(this.live&&c.race===this.raceNo){if(c.op===`motion`){let e=performance.now();if(e-i<21&&!c.state?.[18]||(i=e,!uC(c.state)))return;this.receiveState(n,c.state,e,c.tick),this.broadcast({op:`motion`,race:this.raceNo,slot:n,state:c.state,tick:c.tick},n)}else c.op===`ready`&&(this.finished.add(n),this.checkLobby())}}}),e.on(`close`,o),e.on(`error`,o)}enter(){clearTimeout(this.timeout),this.ready=!0,this.live=!1,this.voice.sync(),this.h.openDialog(`lobby`,this.lobby()),this.isHost||(this.ping(),this.interval=setInterval(()=>this.ping(),4500))}ping(){ew(this.hostConn,{op:`ping`,stamp:Date.now()})}fromHost(e){if(e&&typeof e==`object`){if(e.op===`refuse`)this.fail(e.reason===`full`?`full`:`running`);else if(e.op===`stop`)this.fail(`closed`);else if(e.op===`seat`&&!this.ready){let t=cC(e.roster);if(!t||!CC(e.track)||!t.find(t=>t.slot===e.slot)||e.slot===0)return this.fail(`failed`);this.slot=e.slot,this.raceNo=Number.isSafeInteger(e.race)&&e.race>=0?e.race:0,this.roster=t,this.track=e.track,this.rules=N(e.rules),this.enter()}else if(this.ready)switch(e.op){case`mic`:this.setSpeaker(e.slot,e.talk);break;case`course`:if(this.live||!CC(e.track))return;this.track=e.track,this.rules=N(e.rules),this.finals.clear(),this.refreshLobby();break;case`list`:{let t=cC(e.roster);if(!t)return;for(let e of this.roster)t.some(t=>t.slot===e.slot)||(this.drivers.delete(e.slot),this.finals.delete(e.slot),this.h.remove(`player`+e.slot));this.roster=t,this.voice.sync();let n=t.find(e=>e.slot===this.slot);n&&this.pendingCar===n.cfg.model&&(this.p.model=this.pendingCar,this.pendingCar=null,this.h.save()),this.refreshLobby();break}case`pong`:{let t=Date.now()-e.stamp;Number.isFinite(e.hostTime)&&t>=0&&t<3e3&&(!this.bestPing||t<this.bestPing)&&(this.bestPing=t,this.offset=e.hostTime+t*.5-Date.now());break}case`run`:{if(!Number.isInteger(e.race)||e.race<=this.raceNo||!CC(e.track)||!Number.isFinite(e.time))return;this.raceNo=e.race,this.track=e.track,this.rules=N(e.rules);let t=this.bestPing?Math.max(0,Math.min(4e3,e.time-Date.now()-this.offset)):3200;this.go(performance.now()+t);break}case`motion`:e.race===this.raceNo&&this.live&&this.receiveState(e.slot,e.state,performance.now(),e.tick);break;case`standings`:if(e.race!==this.raceNo||!Array.isArray(e.done))return;this.finished=new Set(e.done.filter(e=>Number.isInteger(e)&&e>=0&&e<4)),this.live=!!e.live,this.refreshLobby()}}}receiveState(e,t,n,r){let i=this.drivers.get(e);if(!i||!uC(t))return;let a=Number.isSafeInteger(r)?Math.min(n,Math.max(n-260,this.runStart+r)):n;i.push(t,a),i.done&&this.finals.set(e,i.score)}broadcast(e,t=-1){for(let[n,r]of this.connections)n!==t&&ew(r,e)}broadcastRoster(){this.broadcast({op:`list`,roster:this.roster}),this.voice.sync(),this.checkLobby()}checkLobby(){this.isHost&&(this.live=this.live&&!this.roster.every(e=>this.finished.has(e.slot)),this.broadcast({op:`standings`,race:this.raceNo,done:[...this.finished],live:this.live}),this.refreshLobby())}nextCourse(e){this.isHost&&!this.live&&this.ready&&(e===`lobby-day`?this.p.daylight=(M(C2[this.track],this.rules.daylight)+1)%k.length:e===`lobby-laps`?this.p.lapLimit=A[(A.indexOf(this.rules.lapLimit)+1)%A.length]:this.track=(this.track+1)%C2.length,this.p.track=this.track,this.rules=N(this.p),this.h.save(),this.finals.clear(),this.broadcast({op:`course`,track:this.track,rules:this.rules}),this.refreshLobby())}nextVehicle(){if(this.live||!this.ready||this.pendingCar!=null)return;let e=(this.p.model+1)%f.length;this.isHost?(this.p.model=e,this.h.save(),this.roster[0]=this.assign(0),this.broadcastRoster()):ew(this.hostConn,{op:`car`,race:this.raceNo,cfg:_(this.p.garage[e])})&&(this.pendingCar=e)}lobby(){let e=C2[this.track],t=[];for(let e=0;e<4;e++){let n=this.roster.find(t=>t.slot===e),r=n?`<i style="background:${TC(n.cfg)}"></i>
         <b>${n.name}${this.slot===e?` · ты`:``}</b><em data-voice-slot="${e}" ${n.talk?``:`hidden`}>${Y(`mic`)}</em>
         <span>${this.finals.has(e)?d(this.finals.get(e))+` очк.`:`ВАЗ-`+f[n.cfg.model].id}</span>`:`<i></i><span>Свободно</span>`;t.push(`<div class="roomRow">`+r+`</div>`)}let n=this.isHost&&this.roster.length>=2&&!this.live,r=Math.max(...this.finals.values()),i=this.roster.filter(e=>this.finals.get(e.slot)===r),a=this.isHost?`Выбери трассу, круги и время суток для всей комнаты.`:`Выбери машину. Заезд запустит ведущий.`,o=this.live?`Ждём остальных на финише.`:this.finals.size>0?(i.length>1?`Ничья`:`Победитель — `+i[0]?.name)+` · `+d(r)+` очк.`:this.roster.length>1?a:`Пригласи друзей. Для старта нужны хотя бы два пилота.`;return l4(`Комната`,`
      <div class="codeBar">
       <button data-action="copy-code" aria-label="Скопировать код" class="bigCode">${this.code} ${Y(`copy`)}</button>
       <button class="textButton" data-action="invite">Пригласить ${Y(`users`)}</button>
      </div>
      <div class="line roomSetup">
        ${this.isHost&&!this.live?`<button data-action="lobby-course" aria-label="Сменить трассу">`+e.name+Y(`next`)+`</button>`:`<b>`+e.name+`</b>`}
        <button data-action="lobby-car" aria-label="Сменить мою машину" ${this.live?`disabled`:``}>ВАЗ-${f[this.p.model].id}${Y(`next`)}</button>
        <span>${this.roster.length} / 4</span>
      </div>
      <div class="line roomSetup roomRules">
        <button data-action="lobby-laps" aria-label="Сменить число кругов" ${!this.isHost||this.live?`disabled`:``}>${Y(`flag`)}${te(this.rules.lapLimit)}${this.isHost&&!this.live?Y(`next`):``}</button>
        <button data-action="lobby-day" aria-label="Сменить время суток" ${!this.isHost||this.live?`disabled`:``}>${Y([`dawn`,`sun`,`dusk`,`moon`][M(e,this.rules.daylight)])}${k[M(e,this.rules.daylight)]}${this.isHost&&!this.live?Y(`next`):``}</button>
      </div>
      <div class="drivers">${t.join(``)}</div>
      ${this.voice.markup()}
      <p class="helpText">${o}</p>
      ${this.isHost?i4(`launch`,`Старт`,`go`).replace(`<button `,`<button `+(n?``:`disabled `)):``}
      <button class="leaveBtn" data-action="leave">${this.isHost?`Закрыть комнату`:`Выйти из комнаты`}</button>`,`online lobby`,`leave`)}refreshLobby(){this.h.isLobby()&&this.h.openDialog(`lobby`,this.lobby())}launch(){!this.isHost||!this.ready||this.live||this.roster.length<2||(this.raceNo++,this.broadcast({op:`run`,time:Date.now()+3200,track:this.track,rules:this.rules,race:this.raceNo}),this.go(performance.now()+3200))}go(e){this.pendingCar=null,this.finished.clear(),this.finals.clear(),this.drivers.clear(),this.live=!0,this.runStart=e,this.lastSent=-100,this.seq=0,this.h.startRace(this.track,this.slot,e)}prepare(){for(let e of this.roster)e.slot!==this.slot&&(this.drivers.set(e.slot,new fC(e)),this.h.introduce(`player`+e.slot,e.cfg))}opponents(e){let t=[];for(let n of this.drivers.values()){if(n.done||this.finished.has(n.slot))continue;let r=n.sample(e,!0);r&&!r.stale&&t.push(r)}return t}publish(e,t,n=!1){if(!this.live||!n&&t-this.lastSent<48)return;this.lastSent=t;let r={op:`motion`,race:this.raceNo,slot:this.slot,tick:Math.round(t-this.runStart),state:lC(e,this.seq++)};this.isHost?this.broadcast(r):ew(this.hostConn,r)}ranking(e){let t=[{slot:this.slot,name:this.p.name,score:e.total,me:!0}];for(let e of this.drivers.values())t.push({slot:e.slot,name:e.name,score:e.score});for(let e of t)e.place=1+t.filter(t=>t.score>e.score).length;return t.sort((e,t)=>e.slot-t.slot)}finish(e){this.publish(e,performance.now(),!0),this.finals.set(this.slot,e.total)}returnToLobby(){if(!this.active)return this.h.home();this.h.leaveRace(),this.isHost?(this.finished.add(0),this.checkLobby()):ew(this.hostConn,{op:`ready`,race:this.raceNo}),this.h.openDialog(`lobby`,this.lobby())}exitPrompt(){this.h.openDialog(`exit`,l4(`Сетевой заезд`,`<p class="helpText">Заезд продолжается. ${this.isHost?`Если закроешь комнату, остальные выйдут из неё.`:``}</p>
      ${this.voice.markup()}
      ${i4(`music`,`Музыка`,`music`,`secondary`)}
      ${i4(`continue-online`,`Продолжить`,`play`)}
      ${this.rules.lapLimit===1?``:i4(`finish`,`Завершить заезд`,`flag`,`secondary`)}
      ${i4(`lobby`,`В комнату`,`users`,`secondary`)}
      <button class="leaveBtn" data-action="leave">Выйти в меню</button>`,`short`,`continue-online`))}resume(){this.h.openDialog(``,``)}async copy(e){try{await navigator.clipboard.writeText(e),this.h.toast(e===this.code?`Код скопирован`:`Ссылка скопирована`)}catch{this.h.toast(`Код для друзей — `+this.code)}}async invite(){let e=location.origin+location.pathname+`#room=`+this.code;if(navigator.share)try{await navigator.share({url:e,title:`Балтым Дрифт`,text:`Заходи в комнату `+this.code});return}catch(e){if(e.name===`AbortError`)return}await this.copy(e)}fail(e){let t=this.isHost?``:this.code;this.leave(),this.h.home(),this.open(t,EC[e]||EC.failed)}leave(){this.voice.close(),this.epoch++,clearTimeout(this.timeout),clearTimeout(this.retry),clearInterval(this.interval),this.isHost?this.broadcast({op:`stop`}):ew(this.hostConn,{op:`leave`}),this.peer?.destroy(),this.peer=null,this.hostConn=null,this.pendingCar=null,this.finished.clear(),this.finals.clear(),this.connections.clear(),this.drivers.clear(),this.active=!1,this.ready=!1,this.live=!1,this.configuring=!1,this.bestPing=0,this.offset=0}},nw=e=>document.getElementById(e),rw=nw(`ui`),iw=nw(`overlay`),aw=nw(`lake`),ow=nw(`controls`),sw=nw(`loading`),Q=function(e){let t=ae();try{let e=JSON.parse(localStorage.getItem(re));if(!e)return t;let n=e.settings||{},r={...t,name:ne(e.name),credits:ie(e.credits,999999999,650),model:ie(e.model,2),track:ie(e.track,3),...N(e),mode:e.mode===`pair`?`pair`:`solo`,lead:e.lead===!0,laps:ie(e.laps,9999999)};r.garage=r.garage.map((t,n)=>_({...t,...e.garage?.[n],model:n})),r.owned=Array.isArray(e.owned)?e.owned.filter(e=>typeof e==`string`&&e.length<16):[],r.settings={sound:n.sound!==!1,pad:C(n.pad),camera:ie(n.camera,3),hands:n.hands!==!1,wipers:n.wipers!==!1,motion:n.motion!==!1,tint:ie(n.tint,2),seat:ie(n.seat,2,1),assist:ie(n.assist,2,2),controls:n.controls===`slider`?`slider`:`keys`,vibration:n.vibration!==!1,volume:ie(n.volume,100,64),quality:[`auto`,`high`,`medium`,`low`].includes(n.quality)?n.quality:`auto`};for(let t=0;t<4;t++){let n=e.records?.[t];n&&Number.isFinite(n.time)&&n.time>0&&(r.records[t]={time:n.time,score:ie(n.score,1e9),stars:ie(n.stars,3)})}return r}catch{return t}}(),cw=new mS,lw=new _e(Q),uw=new a3(lw,uT,sT),dw=new iC(nw(`hud`)),fw=new aC(Q.settings),pw=new g9(aw,fw,sT),mw=new lS(pw,fw,sT),hw=new x9(pw,uT,sT,mw),gw=new tS,_w=new TS(ow,Q.settings,wT,()=>fw.unlock()),vw=`boot`,yw=``,bw,$=null,xw,Sw=!1,Cw=null,ww=0,Tw=0,Ew=0,eT=0,tT=0,nT=!1,rT=!1,iT=new yS({p:Q,controls:_w,action:wT,dialog:()=>yw,open:uT,canPause:()=>$?.mode!==`online`,save:oT,toast:sT}),aT=new tw({p:Q,overlay:iw,toast:sT,save:oT,drawSetup:dT,openDialog:uT,leaveRace:()=>{lw.end(),pw.end(),mw.finish()&&$&&($.hasReplay=!0),$=null,Ew=0,lT(`home`),bw.clearRivals(),dT()},startRace:(e,t,n)=>gT(`online`,e,t,n),home:()=>fT(`home`),introduce:(e,t)=>bw.introduce(e,t),remove:e=>bw.remove(e),isRacing:()=>vw===`drive`,isLobby:()=>yw===`lobby`});function oT(){lw.name!==lw.state.lastName&&lw.flush(),function(e,t){try{return localStorage.setItem(re,JSON.stringify(e)),!0}catch{return!1}}(Q)||sT(`Браузер не разрешил сохранить прогресс`)}function sT(e){let t=nw(`toast`);t.textContent=e,t.classList.add(`on`),clearTimeout(eT),eT=setTimeout(()=>t.classList.remove(`on`),2450)}function cT(e){if(!(Q.settings.vibration&&iT.vibrate(e))&&Q.settings.vibration&&navigator.vibrate&&performance.now()>tT){try{navigator.vibrate(e)}catch{}tT=performance.now()+300}}function lT(e){vw===`replay`&&e!==`replay`&&mw.stop(),cw.hide(),nw(`toast`).classList.remove(`on`),vw=e,document.body.dataset.screen=vw;let t=e===`drive`;ow.hidden=!t,_w.enable(t),t||(dw.hide(),fw.mute()),nT=!0}function uT(e,t){e!==`clips`&&hw.shown&&hw.close();let n=e&&yw===e,r=n?iw.querySelector(`.window`)?.scrollTop:0;yw=e,rw.inert=!!e,dw.root.inert=!!e,ow.inert=!!e,vw===`drive`&&_w.active===!!e&&_w.enable(!e),iw.innerHTML=t||``,aT.ready&&e===`result`&&iw.querySelector(`header h2`)?.insertAdjacentHTML(`afterend`,aT.voice.markup(!0)),(e===`lobby`||e===`exit`||e===`result`)&&aT.voice.render();let i=iw.querySelector(`.window`);n&&i&&(i.style.animation=`none`,i.scrollTop=r||0)}function dT(){(function(){let e=C2[Q.track];bw.setLocation(e,!0,M(e,Q.daylight))})(),rw.innerHTML=vw===`garage`?g4(Q,Sw,Cw):c4(Q),bw.setCar({...P(Q),...Cw?{[Cw.key]:Cw.value}:{}}),nT=!0}function fT(e=`home`){lw.end(),pw.end(),mw.finish()&&$&&($.hasReplay=!0),aT.active&&aT.leave(),aT.clearHash(),[`#practice`,`#night`,`#stats`,`#clips`,`#salon`].includes(location.hash)&&history.replaceState(null,``,location.pathname+location.search),Cw=null,Sw=!1,xw=$=null,Ew=0,lT(e),uT(``,``),bw.clearRivals(),dT()}function pT(e){var t;e===`tracks`?uT(e,d4(Q,aT.configuring)):e===`profile`?uT(e,(t=Q,l4(`Пилот`,`<form id="pilotForm" class="pilotForm">
    <label>Твой ник<input aria-label="Твой ник" id="nickname" type="text" maxlength="14" autocomplete="off" value="${t.name}"></label>
    <div class="line"><span>Кругов пройдено</span><b>${t.laps}</b></div>
    <p class="helpText">Гараж хранится на устройстве. В комнате друзья увидят твой ник. Общий зачёт по умолчанию использует случайный позывной. Публикация настраивается в статистике.</p>
    <button class="primary skew" type="submit"><span>Сохранить</span>${Y(`tick`)}</button>
  </form>`,`short`))):e===`settings`?uT(e,v4(Q)):e===`cabin`?uT(e,y4(Q,$?.view)):e===`how`?uT(e,_4()):e===`pause`&&uT(e,x4($))}function mT(){if(yw===`stats`&&location.hash===`#stats`&&history.replaceState(null,``,location.pathname+location.search),yw===`clips`&&(location.hash===`#clips`&&history.replaceState(null,``,location.pathname+location.search),vw===`result`))return xT();if(yw===`controller`||yw===`cabin`)return pT(`settings`);if(yw===`pause`)return yT();if(yw===`exit`)return aT.resume();if(yw===`tracks`&&aT.configuring)return aT.open();if(yw===`online`||yw===`lobby`)return aT.cancel();if(vw===`pause`)return pT(`pause`);if(vw===`result`)return fT();uT(``,``),dT()}function hT(){vw!==`home`||yw||aT.active||(location.hash===`#clips`?hw.handle(`clips`):location.hash===`#stats`?uw.handle(`stats`):location.hash===`#practice`?gT(`practice`,1):location.hash===`#salon`?gT(`pair`,0,0,0,{lead:!1,lapLimit:0,daylight:3,view:3}):location.hash===`#night`&&gT(`pair`,0,0,0,{lead:!1,lapLimit:0,daylight:3}))}function gT(e=Q.mode,t=Q.track,n=0,r=0,i=e===`online`?aT.rules:Q){let a=C2[t];$=e===`practice`?new r9(a,P(Q)):new t9(a,P(Q),n,e,i.lead,i.lapLimit),$.view=i.view,lw.begin($),$.odometer=lw.local().metres,bw.metres=$.odometer,Tw=0,Ew=r,rw.replaceChildren(),uT(``,``),lT(`drive`),bw.setLocation(a,!1,M(a,i.daylight)),bw.setCar(P(Q)),bw.prepareCabin($.car,$.view??Q.settings.camera),bw.driver.windscreen.motor.reset(),bw.clearRivals(),bw.first=!0,bw.traces.clear(),bw.route.userData.snow.clear(),bw.spray.reset(),(xw=e===`pair`?new n9(a,1.15,P(Q),$.lead):null)&&($.lead&&xw.reset(-17),bw.introduce(`coach`,{model:1,number:96,paint:Q.garage[Q.model].paint===2?4:2,lights:2,wheels:0,vinyl:1})),e===`online`&&aT.prepare(),dw.start($),gw=new tS,mw.begin(bw,$),pw.begin($),e===`online`&&aT.voice.render(),ww=performance.now(),navigator.userActivation?.hasBeenActive!==!1&&fw.unlock()}function _T(){if($?.mode===`practice`)return gT(`practice`,1);!$?.started||$.done||Ew>performance.now()||($.recover($.mode===`online`?aT.opponents(performance.now()):[]),bw.first=!0,xw&&xw.reset($.distance+($.lead?-6:6),3),_w.reset(),cT(36))}function vT(){vw===`drive`&&$.mode!==`online`&&(lw.checkpoint(),pw.pause(),lT(`pause`),pT(`pause`))}function yT(){vw===`pause`&&(lT(`drive`),uT(``,``),pw.resume(),dw.root.hidden=!1,ww=performance.now(),fw.unlock())}function bT(){if(lw.end(),pw.end(),mw.finish()&&$&&($.hasReplay=!0),lT(`result`),$.mode===`practice`)return xT();I(Q,$),oT(),fw.ping(551,3),cT([27,40,38]),xT(),$.mode===`online`&&aT.finish($)}function xT(){uT(`result`,$.mode===`practice`?b4($):S4($,Q,$.reward,$.mode===`online`))}function ST(){let e=rw.querySelector(`.garagePanel`)?.scrollTop;dT();let t=rw.querySelector(`.garagePanel`);t&&e&&(t.scrollTop=e)}async function CT(){try{document.fullscreenElement?await document.exitFullscreen():document.documentElement.requestFullscreen?await document.documentElement.requestFullscreen():document.documentElement.webkitRequestFullscreen?document.documentElement.webkitRequestFullscreen():sT(`Открой игру с домашнего экрана, чтобы скрыть панель браузера`)}catch{sT(`Полный экран недоступен в этом браузере`)}}function wT(e,t){if(vw===`boot`||e===`mic`&&(!aT.active||!aT.ready))return;let n=Number(t);if(!(cw.handle(e)||hw.handle(e,n))){if(e===`replay`&&mw.latest&&[`home`,`result`].includes(vw)){let e=vw;uT(``,``),rw.replaceChildren(),lT(`replay`),mw.start(bw,e,aT.ready?aT.voice:null),ww=performance.now()}else if(vw===`replay`&&![`fullscreen`,`audio`,`mic`,`wiper`].includes(e)){if(e===`escape`||e===`replay-close`){let e=mw.origin;lT(e),e===`result`?xT():(dT(),hw.handle(`clips`))}else mw.handle(e)}else if(e===`wiper`)!yw&&[`replay`,`drive`].includes(vw)&&bw.driver.windscreen.motor.start(vw===`replay`);else if(e===`record`)vw===`drive`&&!yw&&pw.toggle($);else{if(e===`escape`)return yw===`lobby`?fT():yw?mT():vw===`drive`?$.mode===`online`?aT.exitPrompt():vT():vw===`garage`?fT():void 0;if(e===`audio`)Q.settings.sound=!Q.settings.sound,oT(),Q.settings.sound?(fw.unlock(),fw.ping()):fw.mute(),yw===`settings`?pT(`settings`):vw===`home`&&dT();else{if(e===`fullscreen`)return CT();if(e===`close`)return mT();if(e===`resume`)return yT();if(e===`home`||e===`garage`)return fT(e);if(e===`finish`&&$&&!$.done&&$.mode!==`practice`&&(yw===`pause`||yw===`exit`))return $.finishSession(),bT();if(e===`pause`){if(yw===`exit`)return aT.resume();vw===`pause`?yT():$?.mode===`online`?aT.exitPrompt():vT()}else if(e===`camera`||e===`recover`){if(vw!==`drive`||yw)return;e===`recover`?_T():(Q.settings.camera=(($.view??Q.settings.camera)+1)%u7.length,$.view=void 0,oT(),sT(u7[Q.settings.camera]))}else if(!iT.handle(e,t)&&!uw.handle(e,n)&&!aT.handle(e,t)){if(e===`pick-online`)return pT(`tracks`);if(e===`practice`||e===`restart`&&$?.mode===`practice`)return gT(`practice`,1);if(e===`practice-pair`)return Q.mode=`pair`,fT(),pT(`tracks`);if(e===`restart`&&$&&$.mode!==`online`)return gT($.mode,$.track.id,0,0,{lead:$.lead,lapLimit:$.lapLimit,daylight:bw.theme,view:$.view});if(e===`start`)return gT();if(e===`prev-car`||e===`next-car`)return function(e){Q.model=o(Q.model+e,f.length),Cw=null,oT(),ST()}(e===`prev-car`?-1:1);if([`how`,`profile`,`tracks`,`settings`].includes(e))return pT(e);if(e===`mode`)return Q.mode=n?`pair`:`solo`,oT(),pT(`tracks`);if(e===`role`)return Q.lead=n===1,oT(),pT(`tracks`);if(e===`laps`||e===`daylight`)return e===`laps`?Q.lapLimit=A[n]:Q.daylight=n,oT(),pT(`tracks`);if(e===`route`)return Q.track=n,oT(),pT(`tracks`);if(e===`category`)Sw=n===1,Cw=null,ST();else if(e===`paint`)P(Q).paint=n,oT(),ST();else if(e===`upgrade`)(function(e,t){let n=m.find(e=>e.key===t),r=P(e),i=n?.costs[r[t]];return!Number.isFinite(i)||e.credits<i?!1:(e.credits-=i,r[t]++,!0)})(Q,t)?(oT(),fw.ping(510,2),sT(`Улучшение установлено`),ST()):sT(`Не хватает кредитов. Заверши ещё круг`);else{if(e===`style-next`||e===`style-previous`)return function(e,t){let n=o((Cw?.key===e?Cw.value:P(Q)[e])+t,h.find(t=>t.key===e).levels.length);oe(Q,e,n)===0?(F(Q,e,n),oT(),Cw=null):Cw={key:e,value:n},ST()}(t,e===`style-next`?1:-1);if(e===`apply-style`&&Cw)F(Q,Cw.key,Cw.value)?(oT(),fw.ping(510,2),Cw=null,ST()):sT(`Не хватает кредитов`);else{if(e===`cabin`)return pT(`cabin`);if(e.startsWith(`cab-`)&&yw===`cabin`){let t=e.slice(4);if(t===`start`||t===`camera`)Q.settings.camera=t===`start`?3:n,$&&($.view=void 0);else if(t===`tint`||t===`seat`)Q.settings[t]=n;else if([`hands`,`wipers`,`motion`].includes(t))Q.settings[t]=!Q.settings[t];else return;return oT(),t===`start`?vw===`pause`?yT():gT():pT(`cabin`)}if(e===`assist`)Q.settings.assist=n;else if(e===`steering`)Q.settings.controls=n?`slider`:`keys`;else if(e===`quality`)Q.settings.quality=[`auto`,`low`,`medium`,`high`][n],bw.setQuality(Q.settings.quality);else if(e===`vibration`)Q.settings.vibration=!Q.settings.vibration,cT(32);else return;oT(),_w.render(),pT(`settings`)}}}}}}}document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-action]`);t&&!t.disabled?(t.dataset.action!==`audio`&&(fw.unlock(),fw.ping(660)),wT(t.dataset.action,t.dataset.value)):e.target.dataset.backdrop&&wT(e.target.dataset.backdrop)}),document.addEventListener(`submit`,e=>{e.preventDefault(),e.target.id===`pilotForm`?(Q.name=ne(nw(`nickname`).value),oT(),mT()):e.target.id===`roomForm`&&aT.submit(e.target.id)}),document.addEventListener(`input`,e=>{iT.slider(e.target)||(e.target.id===`volume`&&(Q.settings.volume=+e.target.value,oT(),fw.ping(510)),e.target.id===`number`&&(e.target.value=e.target.value.replace(/\D/g,``).slice(0,2)))}),document.addEventListener(`change`,e=>{if(!uw.select(e.target)&&e.target.id===`number`){let t=P(Q);t.number=n(parseInt(e.target.value)||t.number,1,99),e.target.value=t.number,oT(),bw.setCar({...t,...Cw?{[Cw.key]:Cw.value}:{}})}});var TT=null;aw.addEventListener(`pointerdown`,e=>{!yw&&[`home`,`garage`].includes(vw)&&(TT={x:e.clientX,id:e.pointerId,a:bw.orbitTarget},aw.setPointerCapture(e.pointerId))}),aw.addEventListener(`pointermove`,e=>{e.pointerId===TT?.id&&(bw.dragged=!0,bw.orbitTarget=TT.a+(e.clientX-TT.x)/Math.min(innerHeight,innerWidth)*4.6)});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])aw.addEventListener(e,()=>{TT=null});document.addEventListener(`visibilitychange`,()=>{document.hidden&&(_w.reset(),fw.mute(),vw===`replay`&&mw.play(!1),$?.mode===`online`&&pw.end(),vT()),ww=performance.now()}),window.addEventListener(`blur`,()=>{rT=!0,fw.mute()}),window.addEventListener(`focus`,()=>{rT=!1,ww=performance.now()}),window.addEventListener(`resize`,()=>{nT=!0,_w.reset()}),document.addEventListener(`fullscreenchange`,()=>{vw===`home`&&!yw&&dT()}),window.addEventListener(`online`,()=>lw.flush(!0)),window.addEventListener(`pagehide`,()=>{lw.checkpoint(),aT.leave(),mw.finish(),pw.end(),fw.mute()}),aw.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),vT(),sT(`Восстанавливаем графику…`)}),aw.addEventListener(`webglcontextrestored`,()=>{nT=!0,bw.first=!0,sT(`Графика восстановлена`)});function ET(e,t){let r=$.mode===`online`,i=Math.max(0,(Ew-t)/1e3);i||(Tw+=e);let a=r?aT.opponents(t-1e3*Tw):[];for(xw&&(xw.car.id=`coach`,a=[xw.car]);Tw>=.008333333333333333&&!$.done;){if(Tw<.016666666666666666){gw.capture($.car);for(let e of a)gw.capture(e)}if(xw&&($.started||_w.value.gas>0)&&xw.tandem($),r){$.started=!0;for(let e of a)dC(e,lx)}$.step(_w.value,Q.settings.assist,a),bw.metres=$.odometer+($.metres||0),$.started&&mw.current?.capture($.car,a,bw.metres,bw.driver.windscreen.motor),Tw-=lx}!$.done&&$.mode!==`practice`&&$.completed>($.paidLaps||0)&&(I(Q,$),oT()),lw.step($),r&&aT.publish($,t),$.car.impact>.48?cT(42):$.car.nudge>.36&&cT(14);let o=$.done?1:n(Tw/lx);bw.render(e,gw.sample($.car,o),a.map(e=>gw.sample(e,o)),$.view??Q.settings.camera),pw.active&&pw.frame(t,$),dw.update($,a,bw,i,r?aT.ranking($):[]),fw.update($.car,!rT&&!document.hidden,bw.lastMode===3?bw.driver.windscreen.motor:null),$.done&&bT()}function eE(e){cw.shown||iT.poll(e);let t=(e-ww)/1e3,r=vw===`home`||vw===`garage`;if(r&&!nT&&!TT&&t<.031){requestAnimationFrame(eE);return}ww=e;let i=n(t,0,.1);document.hidden||(vw===`drive`?(ET(i,e),bw.adapt(t)):vw===`replay`?mw.tick(i,e,nT,rT):r?bw.render(i,void 0,[],0,vw===`garage`):nT&&bw.render(0,$.car,xw?[xw.car]:[],$.view??Q.settings.camera),nT=!1),requestAnimationFrame(eE)}(async function(){bw=new d7(aw,Q.settings.quality,Q.settings);let e=Promise.allSettled([...[`66`,`БАЛТЫМ`].map(e=>document.fonts.load(`100px "Russo One"`,e)),document.fonts.load(`650 18px "Golos Text Variable"`,`Первый лёд`)]);await Promise.all([bw.init(),Promise.race([e,new Promise(e=>setTimeout(e,1700))])]),lw.flush();let t=xC();lT(`home`),dT(),bw.render(0),sw.hidden=!0,t?aT.open(t):hT(),window.addEventListener(`hashchange`,hT),requestAnimationFrame(eE),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`,updateViaCache:`none`}).catch(()=>{sT(`Игру не удалось сохранить для запуска без сети`)})})().catch(e=>{console.error(e),sw.innerHTML=`<p>Не удалось открыть игру. Проверь WebGL 2 и подключение к сети.</p><button class="textButton">Попробовать снова</button>`,sw.querySelector(`button`).onclick=()=>location.reload()});