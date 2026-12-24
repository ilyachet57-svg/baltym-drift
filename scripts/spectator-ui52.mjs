// Production bundles, isolated browsers and the local radio/SQLite harness.
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { Worker } from 'node:worker_threads';
import { once } from 'node:events';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
assert.ok(process.argv[2], 'Supply a local server checkout');
const worker = new Worker(new URL('./load35-server.mjs',import.meta.url),
  {workerData:{root:resolve(process.argv[2])},env:{}});
const [{origin}] = await once(worker,'message');
const wk=process.argv.includes('--webkit');
const mini=process.argv.includes('--mini');
const full=process.argv.includes('--3d');
const server=await preview({preview:{host:'127.0.0.1',open:false,port:4252},
  ...(mini?{build:{outDir:resolve('../garage-mini46/qa/mini-release')}}:{})});
const root=server.resolvedUrls.local[0], errors=[], pages=[];
const action=(p,id)=>p.locator('[data-action="'+id+'"]').first().click();
let browser, calls=0;
const create=async (name,watch=false,hash='#rooms')=>{
  const p=await browser.newPage({viewport:watch?{width:844,height:390}:{width:812,height:375},
    hasTouch:true,isMobile:true,locale:'ru-RU',serviceWorkers:'block'});
  pages.push(p);
  p.setDefaultTimeout(full ? 48000 : 12500);
  p.on('pageerror',e=>{console.log('ERR',e.stack?.slice(0,360));errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error' && /WebGL|Uncaught/.test(m.text())) errors.push(m.text().slice(0,160))});
  await p.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.pathname==='/api/radio') {
      const cors={'Access-Control-Allow-Origin':new URL(root).origin,'Access-Control-Allow-Headers':'content-type',
        'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Content-Type':'application/json'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
      const r=await fetch(origin+u.pathname+u.search,{method:req.method(),headers:{Origin:origin},body:req.postData()});
      ++calls;
      if(!r.ok) errors.push('radio '+r.status);
      return route.fulfill({status:r.status,headers:cors,body:await r.text()});
    }
    if(u.origin!==new URL(root).origin || u.pathname.startsWith('/api/')) return route.abort();
    return route.continue();
  });
  await p.addInitScript(name=>{
    window.RTCPeerConnection=undefined;
    if (!localStorage.getItem('baltym-drift-v1')) localStorage.setItem('baltym-drift-v1',JSON.stringify({name,country:'RU',enrolled:true}));
    localStorage.setItem('baltym-results-v1',JSON.stringify({policy:'off',key:'',tag:'',lastName:'',pending:[],local:{}}));
  },name);
  await p.goto(root+((full&&(watch || name==='Беркут'))?'':'?lite=1')+hash);
  return p;
};
try {
  browser=await (wk?webkit:chromium).launch(wk?{}:{
    executablePath:process.env.BALTYM_CHROMIUM,
    args:['--mute-audio','--enable-unsafe-swiftshader','--disable-background-timer-throttling',
      '--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  const host=await create('Беркут',false,'');
  if (full) {
  await action(host,'rally-tools');
  await action(host,'settings');
  await action(host,'cabin');
  const zoom=host.locator('[data-action=cab-pairZoom]');
  assert.equal(await zoom.getAttribute('aria-pressed'),'false');
  await zoom.click();
  assert.equal(await zoom.getAttribute('aria-pressed'),'true');
  await host.reload();
  await action(host,'rally-tools');
  await action(host,'settings');
  await action(host,'cabin');
  assert.equal(await zoom.getAttribute('aria-pressed'),'true');
  await zoom.click();
  // Keep only one software WebGL context rendering a full track at once.
  await host.goto(root+'?lite=1');
  }
  await host.goto(root+'?lite=1#sprint');
  await host.locator('.routeItem.chosen[data-value="8"]').waitFor();
  await host.locator('.routeItem[data-value="1"]').click();
  await host.locator('.tracks [data-action=laps]').first().waitFor();
  await host.locator('.routeItem[data-value="8"]').click();
  await host.locator('.routeItem.chosen[data-value="8"]').waitFor();
  assert.equal(await host.locator('.tracks [data-action=laps]').count(),0);
  await host.locator('.routeItem.chosen .map polyline').waitFor({state:'attached'});
  await host.locator('.sprintLine').waitFor();
  await host.reload();
  await action(host,'online');
  await action(host,'rooms-create');
  assert.equal(await host.locator('#openTrack').inputValue(),'8');
  assert.equal(await host.locator('#openLaps').count(),0);
  await host.locator('#openSprint').waitFor();
  assert.equal(await host.locator('#openSpectators').isChecked(),false);
  assert.equal(await host.locator('#openDriverLimit').inputValue(),'8');
  await host.locator('#openDriverLimit').selectOption('2');
  await host.locator('#openSpectators').check();
  await action(host,'host-open');
  await host.locator('.lobby').waitFor();
  assert.equal(await host.locator('.lobby .duelDesk').count(),0);
  await host.locator('.roomSetup span').filter({hasText:/1\s*\/\s*2/}).first().waitFor();
  console.log('host ready');
  const pilot=await create('Урал');
  await action(pilot,'join-open');
  await pilot.locator('.lobby').waitFor();
  console.log('second pilot ready');
  await action(host,'launch');
  await Promise.all([host,pilot].map(p=>p.locator('body[data-screen=drive]').waitFor()));
  await pilot.locator('#gate').filter({hasText:/м$/}).waitFor({state:'attached'});
  console.log('sprint active');
  const spectator=await create('Трибуна',true);
  await spectator.locator('.openBroadcast').getByText(/Идёт заезд/).waitFor();
  assert.equal(await spectator.locator('[data-action=join-open]').count(),0);
  await action(spectator,'watch-open');
  await spectator.locator('body[data-screen=watch] .viewSelect').waitFor();
  console.log('watch active');
  await spectator.locator('.viewSelect small').filter({hasText:'км/ч'}).waitFor();
  const car=()=>spectator.locator('.viewSelect strong').innerText();
  const first=await car();
  assert.ok(['Беркут','Урал'].includes(first));
  assert.equal(await spectator.locator('#controls').isVisible(),false);
  await action(spectator,'watch-next');
  assert.notEqual(await car(), first);
  await action(spectator,'watch-camera');
  await spectator.setViewportSize({width:390,height:844});
  await action(spectator,'watch-prev');
  assert.equal(await car(), first);
  await spectator.waitForTimeout(550);
  if(full) assert.ok(await spectator.evaluate(()=>!!document.getElementById('lake').getContext('webgl2')));
  assert.ok(await spectator.locator('.viewSelect').evaluate(s=>s.getBoundingClientRect().right<=innerWidth));
  await action(spectator,'watch-exit');
  await action(spectator,'continue-online');
  await action(spectator,'watch-exit');
  await action(spectator,'leave');
  await spectator.locator('body[data-screen=home]').waitFor();
  assert.equal(await spectator.locator('.spectator').count(),0);
  assert.equal(await host.locator('body').getAttribute('data-screen'),'drive');
  assert.deepEqual(errors,[]);
  console.log({wk,mini,full,calls,first,passed:true});
} catch(e){
  for(const p of pages) console.log(await p.locator('body').innerText({timeout:1300}).then(t=>t.slice(-420)).catch(()=>'-'));
  throw e;
} finally {
  await browser?.close();
  await server.close();
  await worker.terminate();
}
