// node scripts/test-room-recovery.mjs --server=/path/to/server [--webkit]
// Intercept signalling inside the test, allow no other service, use real
// local RTC. Without --server use an existing loopback fixture on :8796.
import { chromium, webkit } from '@playwright/test';
import { createServer } from 'vite';
import { roomCode } from '../src/netcode.js';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Worker } from 'node:worker_threads';
import { resolve } from 'node:path';

const root=process.argv.find(s=>s.startsWith('--server='))?.slice(9);
const worker=root && new Worker(new URL('./load35-server.mjs',import.meta.url), {
  workerData:{root:resolve(root)},env:{}
});
if(worker){
  const [{origin}]=await once(worker,'message');
  worker.unref();
  assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
  process.env.VITE_RADIO_URL=origin+'/api/radio';
}else process.env.VITE_RADIO_URL='http://127.0.0.1:8796/api/radio';

const server = await createServer({
  server: { host: '127.0.0.1', port: 4225, hmr:false, open:false },
  plugins:[{name:'network-fixture',configureServer(s) {
    s.middlewares.use('/test-network', (_req,res)=>{
      res.setHeader('content-type','text/html');
      res.end('<!doctype html><meta charset="utf-8"><main id="box"></main>');
    });
  }}],
});
await server.listen();
const web = process.argv.includes('--webkit');
const chrome = await chromium.launch({args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const safari = web ? await webkit.launch() : null;
const peers = new Map(), errors = [];
async function participant(index,relay) {
  const b = web && index===1 ? safari : chrome;
  const p = await b.newPage({
    viewport: index ? {width:844,height:390} : {width:1280,height:720},
    isMobile: !!index, hasTouch: !!index, serviceWorkers:'block',
  });
  p.on('pageerror', e=>errors.push(e.message));
  p.on('response', r=>{if(r.url().includes('/api/radio') && r.status()>=500)errors.push('relay '+r.status())});
  p.setDefaultTimeout(15500);
  await p.route(/^https?:\/\/(?!127\.0\.0\.1:)/,r=>r.abort());
  await p.routeWebSocket(/^wss?:\/\/(?!127\.0\.0\.1:)/, ws=>{
    const id = new URL(ws.url()).searchParams.get('id');
    if (!id) return ws.close();
    peers.set(id,ws);
    ws.onClose(()=>peers.delete(id));
    ws.onMessage(raw=>{
      const msg=JSON.parse(raw);
      if (msg.dst && peers.has(msg.dst)) peers.get(msg.dst).send(JSON.stringify({...msg,src:id}));
    });
    ws.send(JSON.stringify({type:'OPEN'}));
  });
  await p.goto(server.resolvedUrls.local[0]+'test-network');
  await p.evaluate(async ({index,relay})=>{
    if(index) window.TelegramWebviewProxy={};
    if(relay) window.RTCPeerConnection=undefined;
    else window.RTCPeerConnection=class extends RTCPeerConnection {
      constructor(conf,...args){super({...conf,iceServers:[]},...args)}
    };
    const {Multiplayer}=await import('/src/multiplayer.js');
    const {newProfile}=await import('/src/profile.js');
    const {motionStatus}=await import('/src/connection-status.js');
    const profile=newProfile();
    profile.name='Балтым '+index;
    const box=document.getElementById('box');
    const noop=()=>{};
    window.starts=0;
    window.g=new Multiplayer({
      p:profile,overlay:box,toast:noop,home:noop,save:noop,remove:noop,introduce:noop,
      openDialog:(name,content)=>{box.innerHTML=content;window.popup=name},
      startRace:()=>{window.starts++;g.prepare();window.popup=''},
      isRacing:()=>window.starts>0,isLobby:()=>window.popup==='lobby',
    });
    window.currentPing=()=>motionStatus(g,performance.now())?.pingText;
  },{index,relay});
  return p;
}
async function run(meet) {
  const host=await participant(0,false), guest=await participant(1,web);
  const code=roomCode();
  try{
    await host.evaluate(({code,meet})=>g.connect(true,code,meet,false,null,false,'host'),{code,meet});
    await host.waitForFunction(()=>g.ready && g.radio?.running && g.listed);
    await guest.evaluate(({code,meet})=>g.connect(false,code,meet),{code,meet});
    await guest.waitForFunction(()=>g.ready && g.roster.length===2);
    await host.waitForFunction(()=>g.roster.length===2);
    assert.equal(await guest.evaluate(()=>g.radioOnly),web);
    if(worker) await host.waitForFunction(async endpoint=>{
      const response=await fetch(endpoint+'?kind=all',{cache:'no-store'});
      const data=await response.json();
      return data.online===2 && data.available===1 && data.rooms?.[0]?.seats===2;
    },process.env.VITE_RADIO_URL,{polling:270});
    if(!meet)await host.evaluate(()=>g.launch());
    await guest.waitForFunction(()=>g.live && g.drivers.size===1);
    const before = await guest.evaluate(()=>[g.slot,g.raceNo,g.runStart,g.track]);
    const secretAbsent = await host.evaluate(()=>g.roster.every(p=>!('ticket' in p)));
    assert.ok(secretAbsent);
    const cutAt=Date.now();
    if(web){
      await guest.context().setOffline(true);
      await guest.waitForTimeout(1450);
      await guest.context().setOffline(false);
      await guest.waitForFunction(()=>g.radio.running && g.radio.lastStatus===200 && performance.now()-g.radio.last<500);
    }else{
      assert.ok(await guest.evaluate(()=>!!g.ticket));
      // Drop the reliable channel as well as the fast motion path.
      await guest.evaluate(()=>g.hostConn.close());
      await guest.waitForFunction(()=>g.radioOnly&&g.ready&&!g.resuming&&g.hostConn?.open);
    }
    const restoredMs=Date.now()-cutAt;
    await host.waitForFunction(()=>g.connections.size===1&&g.connections.get(1)?.radio);
    assert.deepEqual(await guest.evaluate(()=>[g.slot,g.raceNo,g.runStart,g.track]),before);
    for(const p of [guest,host]){
      assert.equal(await p.evaluate(()=>window.starts),1);
      assert.equal(await p.evaluate(()=>g.drivers.size),1);
      assert.equal(await p.evaluate(()=>g.roster.length),2);
      await p.waitForFunction(()=>currentPing()?.includes('мс'));
    }
    await guest.evaluate(()=>g.chatSend('В пару?'));
    await host.waitForFunction(()=>g.meeting.log.length>0);
    await guest.evaluate(()=>g.leave());
    await host.waitForFunction(()=>g.roster.length===1 && g.connections.size===0);
    console.log(meet?'meeting':'race',web?'Chromium + WebKit offline':'RTC → HTTPS',restoredMs+'ms, seat, clock, chat, ping, exit OK');
  }catch(e){
    for(const p of [host,guest])console.log(await p.evaluate(()=>[g.ready,g.radioOnly,g.resuming,g.live,g.roster.length,g.radio?.lastStatus,g.drivers.size,currentPing(),document.querySelector('.warning')?.innerText]));
    console.log(errors);
    throw e;
  }finally{
    for(const p of [guest,host]){
      await p.evaluate(()=>g.leave()).catch(()=>{});
      await p.close();
    }
  }
}
try {
  await run(false);
  await run(true);
  assert.deepEqual(errors,[]);
} finally {
  await chrome.close(); await safari?.close(); await server.close();
  await worker?.terminate();
}
