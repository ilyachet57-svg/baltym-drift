// Run the actual game locally. No synthetic rAF or network players.
// node scripts/soak35.mjs [seconds] [optional label]
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import {mkdir, writeFile, appendFile} from 'node:fs/promises';
import {returning} from './returning.mjs';
import assert from 'node:assert/strict';
const duration = Number(process.argv[2] || 900);
const tag = process.argv[3] || 'drive';
assert.ok(duration>=10 && duration<=3600 && /^\w+$/.test(tag));
await mkdir('qa',{recursive:true});
const log='qa/soak35-'+tag+'.jsonl';
await writeFile(log,'');
async function collect(v) { console.log(v); await appendFile(log,JSON.stringify(v)+'\n'); }
const server=await createServer({server:{host:'127.0.0.1',port:5351,hmr:false,watch:null,open:false},cacheDir:'qa/vite-soak35-'+tag});
let browser;
try {
  await server.listen();
  const url=server.resolvedUrls.local[0];
  browser=await chromium.launch({args:['--mute-audio','--enable-unsafe-swiftshader','--enable-precise-memory-info']});
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390},deviceScaleFactor:1,locale:'ru-RU',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror', e=>errors.push(e.message));
  p.on('console',e=>{if(/shader error|gl_invalid|failed to compile|invalid_operation/i.test(e.text()))errors.push(e.text().slice(0,250));});
  await p.context().route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  await p.context().routeWebSocket(/.*/, s=>s.close());
  await returning(p);
  await p.addInitScript(()=>localStorage.setItem('baltym-results-v1', JSON.stringify({policy:'off',key:'',tag:'',lastName:'',pending:[],local:{}})));
  await p.goto(url+'#ice',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.baltym?.run?.car && window.baltym?.coach?.car && window.baltym?.world?.renderer,undefined,{timeout:75000});
  // Use the same driver as the phone road test. Keep both vehicles on
  // the ice when a slow software GL cannot repeat keyboard timings.
  await p.evaluate(()=>{
    const {coach,run}=window.baltym, step=run.step;
    const pilot=new coach.constructor(run.track,0);
    pilot.car=run.car;
    let tick=0;
    run.step=function(_input,_help,rivals){
      if(++tick%6===1){pilot.near=this.near;pilot.plan(1.02);}
      return step.call(this,pilot,2,rivals);
    };
  });
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.baltym.run.car.speed>3,undefined,{timeout:45000});
  const session=await p.context().newCDPSession(p);
  await session.send('Performance.enable');
  await collect(await p.evaluate(()=>{
    const {world,run}=window.baltym,ctx=world.renderer.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info');
    const data=window.bench35={frames:0,passes:0,interval:[],calls:0,tris:0,cpu:0,moving:0,loss:0};
    ctx.canvas.addEventListener('webglcontextlost',()=>data.loss++);
    const draw=world.drawViews,mir=world.mirror.draw;
    world.mirror.draw=function(...args){data.passes++;return mir.apply(this,args)};
    world.drawViews=function(...args){
      const t=performance.now();
      if(data.t) data.interval.push(t-data.t);
      data.t=t;
      draw.apply(this,args);
      data.cpu+=performance.now()-t;
      data.frames++;
      data.calls+=this.renderer.info.render.calls;
      data.tris+=this.renderer.info.render.triangles;
      data.moving+=window.baltym.run.car.speed>3?1:0;
    };
    return {start:new Date().toISOString(),mode:run.mode,quality:world.quality,renderer:ext?ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL):ctx.getParameter(ctx.RENDERER)};
  }));
  const sweep=tag==='sweep';
  const start=Date.now(); let last=start;
  if(sweep) await p.evaluate(()=>{
    const {world,p}=window.baltym;
    world.setQuality('medium');
    p.settings.video.frameLimit=60;
  });
  let step=0;
  for(let i=0; Date.now()-start<duration*1000;i++){
    await p.waitForTimeout(1200);
    if(!(i%10) && await p.evaluate(()=>window.baltym.run.car.speed<2.8)) await p.keyboard.press('r');
    if(Date.now()-last<(sweep?12000:30000) && Date.now()-start<duration*1000)continue;
    const elapsed=(Date.now()-last)/1000;last=Date.now();
    const row=await p.evaluate(elapsed=>{
      const b=window.bench35,{world,run}=window.baltym,r=world.renderer;
      const n=b.frames,round=x=>Math.round(x*100)/100;
      b.interval.sort((a,b)=>a-b);
      const note={frames:n,fps:round(n/elapsed),p95:round(b.interval[Math.floor(.95*b.interval.length)]||0),cpuDrawMs:round(b.cpu/n),
        avgDrawCalls:round(b.calls/n),avgTriangles:Math.round(b.tris/n),mirrorsHz:round(b.passes/elapsed),moving:round(b.moving/n),
        ...r.info.memory,programs:r.info.programs.length,buffer:[r.domElement.width,r.domElement.height],
        target:world.frameCeiling,cap:window.baltym.p.settings.video.frameLimit,foes:world.foes.size,km:round((run.metres||0)/1000),loss:b.loss};
      b.frames=b.cpu=b.calls=b.tris=b.passes=b.moving=0;
      b.interval.length=0;
      return note;
    },elapsed);
    const perf=await session.send('Performance.getMetrics');
    const metric=name=>perf.metrics.find(q=>q.name===name)?.value;
    await collect({seconds:Math.round((Date.now()-start)/1000),...row,heapMiB:+(metric('JSHeapUsedSize')/1048576).toFixed(2),nodes:metric('Nodes'),listeners:metric('JSEventListeners')});
    assert.ok(row.frames>0 && !row.loss && row.foes>0); assert.deepEqual(errors,[]);
    if(sweep){
      if(++step>2) break;
      await p.evaluate(cap=>{window.baltym.p.settings.video.frameLimit=cap},step===1?90:120);
    }
  }
  await p.keyboard.up('w');
  await collect({end:new Date().toISOString(),errors});
} finally { await browser?.close(); await server.close(); }
