import assert from 'node:assert/strict';
import {chromium,webkit} from '@playwright/test';
import {preview} from 'vite';
import {returning} from './returning.mjs';
const web=await preview({preview:{host:'127.0.0.1',port:5806,open:false}});
const address=web.resolvedUrls.local[0],problems=[];
try{
 for(const engine of [webkit,chromium]){
   const b=await engine.launch({headless:true});
   const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(7500);
   p.on('pageerror',e=>problems.push(e.message));
   await returning(p);
   await p.route('**/*',r=>r.request().url().startsWith(address)?r.continue():r.abort());
   const tap=async(id,value)=>p.locator('[data-action="'+id+'"]'+(value==null?'':'[data-value="'+value+'"]')+':visible').first().tap();
   const load=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('baltym-drift-v1')));
   const view=async name=>{
     for(const [width,height] of [[320,568],[390,844],[844,390]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(140);
      const issues=await p.evaluate(()=>{
        const list=[...document.querySelectorAll('.window,.garagePanel,.garageHeader,.buildGrid,.configCards,.adjustmentGrid,.roadbook,.bookActions')];
        return list.filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+3).map(x=>[x.className,x.scrollWidth,x.clientWidth]);
      });
      if(issues.length)problems.push([name,width,issues]);
      if(engine===webkit)await p.screenshot({path:'qa/g35-'+width+name+'.jpg',quality:92,scale:'css'});
     }
   };
   try{
    await p.goto(address+'?lite=1#garage',{waitUntil:'domcontentloaded'});
    await tap('prev-car');assert.equal((await load()).model,3);
    await tap('category',1);await tap('extra-kit');await tap('wb-fit','noRear:1');
    assert.equal((await load()).garage[3].detail,2);
    await view('parts');await tap('category',0);await tap('setup');await view('tune');
    await tap('config-list');await tap('wb-save',0);
    const code=await p.locator('#tuneOut').inputValue();
    assert.equal(code,(await load()).library[0]);
    await view('slots');await p.locator('#tuneIn').fill(code);
    await tap('wb-read');await tap('wb-apply');
    await tap('close');await tap('home');await tap('profile');await tap('career');
    await view('career');await tap('season');await view('season');await tap('close');
    if (await p.locator('#ui:not([inert]) .home [data-action=rally-tools]').isVisible()) await tap('rally-tools');
    await tap('settings');await view('assist');
    await p.locator('#assistLevel').evaluate(x=>{x.value=37;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))});
    assert.equal((await load()).settings.assistPercent,37);
    await p.reload({waitUntil:'domcontentloaded'});await p.locator('.home').waitFor();
    assert.equal((await load()).settings.assistPercent,37);
    assert.equal((await load()).garage[3].detail,2);
    console.log(engine.name(),'OK');
   }catch(e){console.log('Issues',problems);await p.screenshot({path:'qa/g35-issue.jpg',quality:90});throw e}
   finally{await b.close()}
 }
 console.log(JSON.stringify(problems));assert.equal(problems.length,0);
}finally{await web.close()}
