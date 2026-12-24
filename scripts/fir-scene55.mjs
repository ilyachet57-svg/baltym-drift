// Local fixture for inspecting the holiday landmark at a fixed scale.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const server = await createServer({server:{host:'127.0.0.1',port:5199,open:false,hmr:false}});
let browser;
try {
  await mkdir('qa',{recursive:true});
  await server.listen();
  const origin=server.resolvedUrls.local[0], errors=[];
  browser=await chromium.launch({executablePath:process.env.BALTYM_CHROMIUM,
    args:['--mute-audio','--enable-unsafe-swiftshader','--disable-background-networking']});
  const page=await browser.newPage({viewport:{width:1100,height:760},serviceWorkers:'block'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{
    if(m.type()==='error' || /shader error|failed to compile|invalid_operation|context lost|feedback loop|webgl.*error/i.test(m.text()))
      errors.push(m.text().slice(-480));
  });
  await page.route('**/*',route=>{
    const url=route.request().url();
    if(url===origin+'scene')return route.fulfill({contentType:'text/html',body:
      '<!doctype html><body style="margin:0"><canvas style="position:fixed;width:100%;height:100%"></canvas>'});
    if(url.startsWith(origin))return route.continue();
    return route.abort();
  });
  await page.goto(origin+'scene');
  await page.evaluate(async()=>{
    const {World}=await import('/src/world.js');
    const {PLAZA}=await import('/src/plaza.js');
    const {Run}=await import('/src/session.js');
    const {TRACKS}=await import('/src/tracks.js');
    const world=new World(document.querySelector('canvas'),'high');
    await world.init();
    await world.panelsReady;
    const cfg={model:0,paint:0,tires:1,rack:1,engine:1,springs:1};
    const run=new Run(PLAZA,cfg,0,'solo');
    world.setCar(cfg);
    const context=world.renderer.getContext();
    const checkGL=()=>{
      const code=context.getError();
      if(context.isContextLost() || code!==context.NO_ERROR)
        throw Error('GL error or context loss: 0x'+code.toString(16));
    };
    const stockFollow=world.follow;
    const watchResources=tree=>{
      const pending=new Map();
      const watch=(resource,label)=>{
        if (!resource || pending.has(resource)) return;
        pending.set(resource,label);
        resource.addEventListener('dispose',()=>pending.delete(resource));
      };
      tree?.traverse(mesh=>{
        if(!mesh.material) return;
        watch(mesh.geometry,mesh.name+' geometry');
        const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];
        for(const material of materials){
          watch(material,mesh.name+' material');
          if(!material.map?.userData.shared) watch(material.map,mesh.name+' texture');
        }
      });
      const count=pending.size;
      return ()=>{
        if(pending.size)throw Error('Fir GPU resources still live: '+[...pending.values()].join(', '));
        return count;
      };
    };
    window.frame=(theme)=>{
      const t=performance.now();
      const released=watchResources(world.route?.getObjectByName('Ёлка Балтыма'));
      world.setLocation(theme<0?TRACKS[0]:PLAZA,false,Math.abs(theme));
      const disposed=released();
      checkGL();
      const fir=world.route.getObjectByName('Ёлка Балтыма');
      if(theme<0)return {removed:!fir,disposed};
      const camera=world.cam;
      const gl=world.renderer;
      const close=theme===2;
      world.follow=()=>{
        camera.clearViewOffset();
        camera.position.set(close?-9:5,close?2.25:2.30,close?16:48);
        camera.lookAt(0,close?5.5:10.7,0);
        camera.fov=close?55:46;
        camera.updateMatrixWorld();
        camera.updateProjectionMatrix();
      };
      run.car.reset({x:close?-4:8,yaw:-.98,z:close?10:34.25});
      world.first=true;
      world.render(1/60,run.car,[],0);
      world.follow=stockFollow;
      checkGL();
      const info=gl.info;
      const lights=fir.getObjectByName('Огни гирлянды');
      const star=fir.getObjectByName('Ель и золотая звезда');
      const triangles=()=>fir.children.reduce((s,m)=>s+Math.min(m.geometry.drawRange.count,
        m.geometry.index?.count ?? m.geometry.attributes.position.count)/3,0);
      const full=triangles();
      for(const m of fir.children) {
        const idx=m.geometry.index?.array;
        if(idx && idx.some(i=>i>=m.geometry.attributes.position.count)) throw Error('Invalid mesh index');
      }
      world.route.userData.firView({x:0,y:3,z:122},run.car,0);
      const distant=triangles();
      world.route.userData.firView(camera.position,run.car,0);
      if (full!==triangles() || distant>=full*.75) throw Error('Invalid detail change');
      return {theme,disposed,draws:fir.children.length,scene:info.render.calls,
        triangles:full,distant,
        bulbs:lights.geometry.attributes.position.count/4,
        clock:lights.material.uniforms.clock===world.ice.uniforms.clock,
        reflective:fir.children.every(e=>e.layers.isEnabled(1)),
        top:star.geometry.boundingSphere && Math.max(...star.geometry.attributes.position.array.filter((v,i)=>i%3===1)),
        maps:info.memory.textures,geometries:info.memory.geometries,elapsed:Math.round(performance.now()-t)};
    };
    window.inspectFir=(view)=>{
      const camera=world.cam;
      const routes={
        near:{x:-1.8,z:6.5,yaw:0},
        cabin:{x:-0.7,z:10,yaw:.08},
        // At the exit the chase camera is on the opposite side of the trunk.
        exit:{x:0,z:-3.95,yaw:0},
        detail:{x:0,z:38,yaw:0},
      };
      run.car.reset(routes[view]);
      world.first=true;
      if(view==='detail')world.follow=()=>{
        camera.clearViewOffset();
        camera.up.set(0,1,0);
        camera.position.set(0,1.6,12.8);
        camera.lookAt(0,5.4,0);
        camera.fov=52;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      };
      world.render(1/60,run.car,[],view==='cabin'?3:0);
      world.follow=stockFollow;
      checkGL();
      const gl=world.renderer.info;
      return {view,cam:camera.position.toArray(),car:[run.car.x,run.car.z],
        cabin:world.eyes.active,calls:gl.render.calls};
    };
  });
  const stats=[];
  for (const theme of [3,1,2,4,-1,3]){
    const s=await page.evaluate(t=>window.frame(t),theme);
    if(errors.length)console.log(errors.slice(0,2));
    assert.deepEqual(errors,[]);
    if(theme<0){assert.ok(s.removed && s.disposed>0);continue}
    console.log(s);
    assert.ok(s.top>27 && s.bulbs>400 && s.draws<=5 && s.reflective && s.clock);
    if(stats.length<4)await page.screenshot({path:'qa/fir55-view-'+theme+'.png'});
    stats.push(s);
  }
  assert.ok(stats.at(-1).geometries<=stats[0].geometries+2);
  assert.ok(stats.at(-1).maps<=stats[0].maps+2);
  for(const view of ['near','cabin','exit','detail']){
    if(view==='detail') await page.setViewportSize({width:800,height:1000});
    const info=await page.evaluate(k=>window.inspectFir(k),view);
    console.log(info);
    assert.ok(info.calls>0 && info.cam.every(Number.isFinite));
    assert.equal(info.cabin,view==='cabin');
    if(view==='exit') assert.ok(info.cam[2]>0 && info.car[1]<0 && Math.abs(info.cam[0])<1,
      'The support must be between the stock chase camera and the car');
    await page.screenshot({path:'qa/fir55-'+view+'.png'});
    assert.deepEqual(errors,[]);
  }
  const exit=await page.evaluate(()=>window.frame(-1));
  assert.ok(exit.removed && exit.disposed>0, 'Clean up the second visit too');
  assert.deepEqual(errors,[]);
  console.log('Second exit, disposed',exit.disposed,'fir resources');
} finally {
  await browser?.close();
  await server.close();
}
