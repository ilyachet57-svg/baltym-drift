import { createServer } from 'vite';
import { chromium, webkit } from '@playwright/test';
import assert from 'node:assert/strict';

const server = await createServer({
  server:{host:'127.0.0.1',port:5354,hmr:false,watch:null,open:false},
  cacheDir:'qa/vite-pair35',
});
try {
  await server.listen();
  const base=server.resolvedUrls.local[0];
  for (const [engine, lite] of [[webkit,true],[chromium,false]]) {
    const browser=await engine.launch({headless:true,...(!lite && {args:['--mute-audio','--enable-unsafe-swiftshader']})});
    try {
      const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:lite?{width:844,height:390}:{width:667,height:375},serviceWorkers:'block',locale:'ru-RU'});
      await ctx.route('**/*',r=>r.request().url().startsWith(base) ? r.continue() : r.abort());
      await ctx.routeWebSocket(/.*/, s=>s.close());
      const p=await ctx.newPage(), errors=[];
      p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
      p.on('console',e=>{if(/shader error|invalid_operation|failed to compile/i.test(e.text())){errors.push(e.text());console.error(e.text())}});
      await p.addInitScript(()=>{
        localStorage.setItem('baltym-results-v1', JSON.stringify({policy:'off',key:'',tag:'',lastName:'',pending:[],local:{}}));
        localStorage.setItem('baltym-drift-v1', JSON.stringify({
          enrolled:true,country:'RU',name:'Пилот',mode:'pair',track:0,lapLimit:1,settings:{quality:'medium',controls:'wheel',sound:false},
        }));
      });
      p.setDefaultTimeout(18000);
      await p.goto(base+(lite?'?lite=1':''),{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>window.baltym, null, {timeout:42000});
      assert.equal(await p.evaluate(()=>!!window.baltym.world.lite),lite);
      const current=()=>p.evaluate(()=>{
        const {p,stats,network}=window.baltym;
        return {track:p.track,records:p.records,pending:stats.state.pending,local:stats.state.local,network:!!network.active};
      });
      const initial=await current();
      const tap=(id,n)=>p.locator('[data-action="'+id+'"]'+(n!=null?'[data-value="'+n+'"]':'')+':visible').first().tap();
      const check=async id=>{
        await p.waitForFunction(id=>window.baltym.run?.track.id===id && window.baltym.coach,id);
        assert.equal(await p.evaluate(()=>{
          const {run,stats}=window.baltym;
          return run.track.localPair && run.mode==='pair' && !stats.current;
        }),true);
      };
      for(const id of [5,6]){
        await tap('tracks');
        await tap('mode',0);
        assert.equal(await p.locator('[data-action="pair-reverse"]').count(),0);
        await tap('mode',1);
        assert.equal(await p.locator('[data-action="pair-reverse"]').count(),2);
        await tap('role',id-5);
        if(id===5 && process.argv.includes('--shots')){
          await p.locator('.reversePair').scrollIntoViewIfNeeded();
          await p.screenshot({path:'qa/routes35-'+engine.name()+'.jpg',quality:92});
        }
        await tap('pair-reverse',id);
        await check(id);
        await p.keyboard.down('w');
        await p.waitForFunction(()=>window.baltym.run.car.speed>3);
        await p.keyboard.up('w');
        if(id===5 && process.argv.includes('--shots'))
          await p.screenshot({path:'qa/race35-'+engine.name()+'.jpg',quality:92});
        // Position fixtures check the rendered cue independently of the lap tests.
        if(id===5){
          const place=offset=>p.evaluate(offset=>{
            const {run,coach,world}=window.baltym, t=run.track;
            const s=t.clips[0].s+offset;
            run.car.reset(t.at(s));
            run.near=t.nearest(run.car.x,run.car.z);
            run.distance=run.bestProgress=s;
            coach.reset(s+29);
            world.first=true;
          },offset);
          await place(-16);
          await p.waitForFunction(()=>/^OZ 1 [→←]$/.test(document.querySelector('#gate').textContent));
          if(process.argv.includes('--shots'))
            await p.screenshot({path:'qa/clip35-'+engine.name()+'.jpg',quality:94});
          await place(11);
          await p.waitForFunction(()=>document.querySelector('#gate').textContent==='OZ 1 ×');
          await p.evaluate(()=>{const {run}=window.baltym;run.clips.add(run.track.clips[0])});
          await p.waitForFunction(()=>document.querySelector('#gate').textContent==='OZ 1 ✓');
        }
        await p.evaluate(()=>window.firstTry=window.baltym.run);
        await tap('pause');
        await tap('restart');
        await p.waitForFunction(()=>window.baltym.run!==window.firstTry);
        await check(id);
        assert.equal(await p.evaluate(()=>{
          const run=window.baltym.run;
          return run.lead===window.firstTry.lead && run.partnerId===window.firstTry.partnerId && run.car.speed<1;
        }),true);
        if(id===6){
          await p.evaluate(()=>window.baltym.run.completeLap());
          await p.locator('.finishScore').waitFor();
        }else await tap('pause');
        await tap('home');
        await p.locator('[data-action="tracks"]:visible').waitFor();
        assert.deepEqual(await current(),initial);
        console.log(engine.name(),lite?'lite':'3D','ok',id);
      }
      await tap('start');
      await p.waitForFunction(()=>window.baltym.run?.track.id===0 && window.baltym.stats.current?.r===window.baltym.run);
      assert.deepEqual(errors,[]);
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
