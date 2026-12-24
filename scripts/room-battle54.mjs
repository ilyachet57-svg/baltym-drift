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
const server=await preview({preview:{host:'127.0.0.1',open:false,port:4254},
  ...(mini?{build:{outDir:resolve('../garage-mini46/qa/mini-release')}}:{})});
const root=server.resolvedUrls.local[0], errors=[], pages=[];
const action=(p,id)=>p.locator('[data-action="'+id+'"]').first().click();
let browser, calls=0, closing=false;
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
      // Closing the room ends outstanding long polls with Gone.
      if(!r.ok && !(closing && r.status===410)) errors.push('radio '+r.status);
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
  const host=await create('Беркут');
  await action(host,'online-code');
  const mode=(kind)=>host.locator('[data-battle="'+kind+'"]');
  await mode('').waitFor();
  assert.equal(await mode('').getAttribute('aria-pressed'),'true');
  assert.equal(await host.locator('#driverLimit').inputValue(),'8');
  assert.equal(await host.locator('#allowSpectators').isChecked(),false);
  await host.locator('[data-room-route="8"]').click();
  await host.locator('#driverLimit').selectOption('3');
  await mode('score').click();
  assert.equal(await host.locator('#roomCapacity').inputValue(),'10');
  await host.locator('#allowSpectators').uncheck();
  assert.equal(await host.locator('#roomCapacity').inputValue(),'2');
  await host.locator('#allowSpectators').check();
  await mode('').click();
  assert.equal(await host.locator('#driverLimit').inputValue(),'3');
  assert.equal(await host.locator('#allowSpectators').isChecked(),false);
  await mode('task').click();
  await host.locator('#taskId').selectOption('pair');
  assert.equal(await host.locator('#roomCapacity').inputValue(),'10');
  const shot=(p,n)=>process.argv.includes('--check-ui')?p.screenshot({path:'qa/room54-'+n+'.png'}):null;
  assert.equal(await mode('task').getAttribute('aria-pressed'),'true');
  await host.waitForTimeout(250);
  await shot(host,'form');
  await action(host,'host');
  await host.locator('.duelDesk').waitFor();
  const code=(await host.locator('.bigCode').innerText()).trim();
  const join=async(name,view)=>{
    const page=await create(name,view);
    await action(page,'online-code');
    await page.locator('#roomCode').fill(code);
    await page.locator('#roomForm button[type=submit]').click();
    await page.locator('.duelDesk').waitFor();
    assert.equal(await page.locator('[data-action=duel-chat]').count(),view?1:0);
    return page;
  };
  const pilot=await join('Урал',false);
  const a=await join('Снег',true), b=await join('Кедр',true);
  const ready=p=>p.locator('.lobby .duelOrder').waitFor();
  await ready(host);
  await shot(host,'grid');
  console.log('Auto-seating OK');
  const race=async (drivers,stand)=>{
    await action(host,'launch');
    for (const p of drivers) {
      await p.locator('body[data-screen=drive] #battleStatus').filter({hasText:/Дверь/}).waitFor();
      assert.equal(await p.locator('[data-action=duel-chat]').count(),0);
    }
    for (const p of stand) {
      await p.locator('.viewSelect small').filter({hasText:'км/ч'}).waitFor();
      const name=await p.locator('.viewSelect strong').innerText();
      await action(p,'watch-next');
      assert.notEqual(await p.locator('.viewSelect strong').innerText(),name);
      await action(p,'watch-camera');
      assert.equal(await p.locator('#controls').isVisible(),false);
    }
    if (stand.includes(host)) {
      await action(host,'watch-exit');
      await host.getByText('Закрыть комнату для всех').waitFor();
      await action(host,'continue-online');
    }
    const [from,to]=stand;
    await action(from,'duel-chat');
    await from.locator('.standTalk input').fill('Тест с трибуны');
    await from.locator('.standTalk input').press('Enter');
    await to.locator('[data-stand-count]').filter({hasText:'1'}).waitFor();
    await action(to,'duel-chat');
    await to.locator('.standTalk p').filter({hasText:'Тест с трибуны'}).waitFor();
    await shot(to,'talk');
    await action(to,'duel-hide');
    for (const p of drivers) {
      await action(p,'exit');
      await action(p,'lobby');
    }
    for (const p of pages) {
      await ready(p);
      await p.locator('.battlePanel').filter({hasText:'Оба сошли'}).waitFor();
      assert.equal(await p.locator('.standTalk').count(),0);
    }
  };
  await race([host,pilot],[a,b]);
  console.log('Round one OK');
  await action(host,'duel-seats');
  await host.setViewportSize({width:360,height:740});
  const rotate=async(old,name)=>{
    await host.locator('[data-action=duel-out]').filter({hasText:old}).click();
    await shot(host,'swap');
    await host.locator('[data-action=duel-in]').filter({hasText:name}).click();
    await host.locator('.duelOrder').filter({hasText:name}).waitFor();
  };
  await rotate('Урал','Снег');
  await rotate('Беркут','Кедр');
  assert.equal(await host.locator('.duelDesk').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await host.setViewportSize({width:812,height:375});
  console.log('Both swaps OK');
  await race([a,b],[host,pilot]);
  console.log('Round two OK');
  assert.deepEqual(errors,[]);
  closing=true;
  await action(host,'leave');
  await host.locator('body[data-screen=home]').waitFor();
  assert.deepEqual(errors,[]);
  for (const p of pages) await p.close();
  pages.length=0;
  closing=false;
  const classic=await create('Озеро');
  await action(classic,'online-code');
  await classic.locator('[data-room-route="1"]').click();
  await classic.locator('#openLaps').selectOption('3');
  await action(classic,'host');
  const classicCode=(await classic.locator('.bigCode').innerText()).trim();
  const friend=await create('Север');
  await action(friend,'online-code');
  await friend.locator('#roomCode').fill(classicCode);
  await friend.locator('#roomForm button[type=submit]').click();
  for(const p of pages) {
    await p.locator('.roomSetup span').filter({hasText:/2\s*\/\s*8/}).first().waitFor();
    assert.equal(await p.locator('.duelDesk,.watchBadge').count(),0);
    await p.locator('[data-action=lobby-laps]').filter({hasText:/3/}).waitFor();
  }
  await action(classic,'launch');
  for(const p of pages) {
    await p.locator('body[data-screen=drive]').waitFor();
    assert.equal(await p.locator('#battleStatus').count(),0);
  }
  await action(classic,'exit');
  closing=true;
  await action(classic,'leave');
  assert.deepEqual(errors,[]);
  console.log('Classic race OK');
  console.log({wk,mini,full,calls,passed:true});
} catch(e){
  for(const p of pages) console.log(await p.locator('body').innerText({timeout:1300}).then(t=>t.slice(-420)).catch(()=>'-'));
  throw e;
} finally {
  await browser?.close();
  await server.close();
  await worker.terminate();
}
