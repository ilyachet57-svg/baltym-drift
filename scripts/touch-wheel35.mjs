import {createServer} from 'vite';
import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {returning} from './returning.mjs';
const server=await createServer({server:{host:'127.0.0.1',port:5353,hmr:false,watch:null,open:false},cacheDir:'qa/touch35'});
try{
  await server.listen();
  const url=server.resolvedUrls.local[0]+'?lite=1';
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch({headless:true});
    try{
      const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390},serviceWorkers:'block',locale:'ru-RU'});
      const p=await ctx.newPage();
      await ctx.route('**/*',r=>r.request().url().startsWith(server.resolvedUrls.local[0])?r.continue():r.abort());
      await ctx.routeWebSocket(/.*/, s=>s.close());
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await returning(p);
      await p.addInitScript(()=>localStorage.setItem('baltym-results-v1', JSON.stringify({policy:'off',key:'',tag:'',lastName:'',pending:[],local:{}})));
      p.setDefaultTimeout(46000);
      await p.goto(url+'#controls',{waitUntil:'domcontentloaded'});
      await p.locator('[data-action="steering"][data-value="3"]').tap();
      await p.locator('[data-action="pedals"]').tap();
      await p.locator('[data-action="gear-mode"][data-value="1"]').tap();
      await p.goto(url+'&phone=1#ice',{waitUntil:'domcontentloaded'});
      await p.locator('#wheel:visible').waitFor();
      const assess = () => p.evaluate(()=>{
        const controls=window.baltym.controls;
        const items=[...document.querySelectorAll('#controls [data-piece]')].filter(k=>!k.hidden).map(k=>{
          const {x,y,width,height}=k.getBoundingClientRect();
          return {key:k.dataset.piece,x,y,w:width,h:height};
        });
        const failures=[];
        for(const [i,r] of items.entries()){
          if(r.x<-.01||r.y<-.01||r.x+r.w>innerWidth+.01||r.y+r.h>innerHeight+.01||r.w<40||r.h<40)failures.push(r);
          for(const s of items.slice(i+1)){
            if(r.x<s.x+s.w&&r.x+r.w>s.x&&r.y<s.y+s.h&&r.y+r.h>s.y)failures.push([r,s]);
          }
        }
        return {controls:controls.settings.controls,pieces:items.map(x=>x.key),failures};
      });
      for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[932,347],[844,390]]){
        await p.setViewportSize({width,height});
        await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height]);
        await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const {controls,pieces,failures}=await assess();
        if(process.argv.includes('--shots') && [320,844].includes(width)) await p.screenshot({path:'qa/tw35-'+engine.name()+width+'.jpg',quality:90});
        assert.equal(controls,'wheel');
        assert.ok(['gas','hand','clutch','wheel','brake','up','down'].every(k=>pieces.includes(k)),pieces.join(','));
        if(failures.length) console.log({width,height});
        assert.deepEqual(failures,[]);
      }
      const point=async key=>{
        const {x,y,width,height}=await p.locator('#controls [data-piece="'+key+'"]').boundingBox();
        return {x:x+width*.5,y:y+height*.5,r:width*.4};
      };
      const rim=await point('wheel'), gas=await point('gas'), hand=await point('hand'),clutch=await point('clutch');
      const read=()=>p.evaluate(()=>{
        const {touches,value}=window.baltym.controls;
        return {touches:touches.size,steer:value.steer,gas:value.gas,hand:value.hand,clutch:value.clutch,analog:value.analog};
      });
      const cdp=engine===chromium?await ctx.newCDPSession(p):null;
      const touches=new Map();
      const input=async (type,id,pos)=>{
        const ending=touches.get(id);
        if(type==='touchEnd'||type==='touchCancel')touches.delete(id);else touches.set(id,{x:pos.x,y:pos.y,id});
        if(cdp){
          await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchCancel'?[]:type==='touchEnd'?[ending]:[...touches.values()]});
        }else{
          await p.evaluate(({type,id,pos})=>{
            const node=type==='touchStart'?document.elementFromPoint(pos.x,pos.y):window;
            const events={touchStart:'pointerdown',touchMove:'pointermove',touchEnd:'pointerup',touchCancel:'pointercancel'};
            node.dispatchEvent(new PointerEvent(events[type],{pointerId:id,clientX:pos?.x||0,clientY:pos?.y||0,button:0,buttons:1,pointerType:'touch',cancelable:true,bubbles:true}));
          },{type,id,pos});
        }
      };
      await input('touchStart',11,{x:rim.x,y:rim.y-rim.r});
      await input('touchStart',22,gas);
      await input('touchStart',33,hand);
      await input('touchStart',44,clutch);
      await input('touchMove',11,{x:rim.x+rim.r,y:rim.y});
      await p.waitForTimeout(90);
      const q=await read();
      assert.ok(q.touches===4 && q.steer>.62 && q.steer<.71 && q.gas>.98 && q.hand>.5 && q.clutch===1 && q.analog,JSON.stringify(q));
      await input('touchEnd',33);
      await p.waitForTimeout(70);
      const held=await read();
      assert.ok(held.touches===3 && held.steer>.62 && held.gas>.98 && !held.hand && held.clutch===1,JSON.stringify(held));
      await input('touchCancel',11);
      if(!cdp){await input('touchCancel',22);await input('touchCancel',44);}
      await p.waitForTimeout(70);
      const released=await read();
      assert.ok(!released.touches && !released.steer && !released.gas && !released.clutch && !released.hand,JSON.stringify(released));
      await p.mouse.move(gas.x,gas.y);
      await p.mouse.down();
      assert.ok((await read()).gas>0);
      await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
      assert.equal((await read()).gas,0);
      await p.mouse.up();
      await p.evaluate(()=>{
        const root=document.documentElement;
        for(const [side,v] of Object.entries({mt:44,ml:59,mr:48,mb:22})) root.style.setProperty('--'+side,v+'px');
        window.baltym.controls.relayout();
      });
      const bounds=await p.locator('#controls .driverArea').boundingBox();
      assert.ok(bounds.x>=59 && bounds.y>=130 && bounds.x+bounds.width<=796 && bounds.y+bounds.height<=368);
      assert.deepEqual((await assess()).failures,[]);
      assert.deepEqual(errors,[]);
      console.log(engine.name(),'6 screen layouts, 4 pointers, individual release, cancellation, focus loss OK');
    }finally{await browser.close()}
  }
}finally{await server.close()}
