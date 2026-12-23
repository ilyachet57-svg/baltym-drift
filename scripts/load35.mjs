// Node 24+. Examples:
// node scripts/load35.mjs
// node scripts/load35.mjs --server="C:/path/to/sites-checkout" --seconds=15 --counts=20,50,100
// Actual RadioRoom/RadioLink protocol, /api/radio and SQL. No public traffic.
// "direct" models already-open data channels with MessagePort, not WebRTC/ICE.
import assert from 'node:assert/strict';
import { Agent, request as httpRequest } from 'node:http';
import { MessageChannel, Worker } from 'node:worker_threads';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { RadioRoom } from '../src/radio.js';
import { DriveLink } from '../src/drive-link.js';
import { MeetRelay } from '../src/meetnet.js';
import { validState, validRoster, ROOM_SIZE } from '../src/netcode.js';
import { PLAZA_SIZE } from '../src/plaza.js';
import { cleanConfig } from '../src/specs.js';

const {values:flags} = parseArgs({options:{
  server:{type:'string'}, counts:{type:'string',default:'20,50,100'}, seconds:{type:'string',default:'12'},
  modes:{type:'string',default:'race,meet'}, transports:{type:'string',default:'relay,direct'},
}});
const counts = flags.counts.split(',').map(Number), seconds=Number(flags.seconds);
const modes = flags.modes.split(','), transports=flags.transports.split(',');
assert.ok(counts.every(n=>[20,50,100].includes(n)) && counts.length<=3);
assert.ok(Number.isInteger(seconds)&&seconds>=3&&seconds<=60);
assert.ok(modes.length<=2&&modes.every(m=>['race','meet'].includes(m)));
assert.ok(transports.length<=2&&transports.every(t=>['relay','direct'].includes(t)));
const root=flags.server?resolve(flags.server):fileURLToPath(new URL('../../../../baltym-rating-cup/.sites-checkout-drivers31/.sites-checkout/',import.meta.url));
const worker = new Worker(new URL('./load35-server.mjs',import.meta.url),{workerData:{root},env:{}});
const [{origin,source}] = await once(worker,'message');
assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
const port = Number(new URL(origin).port);
const url = origin+'/api/radio';
const agent=new Agent({keepAlive:true,maxSockets:350,maxFreeSockets:200});
const db = async()=>{
  const ready=once(worker,'message');
  worker.postMessage('counts');
  return (await ready)[0];
};
const now=()=>performance.now();
const round=n=>Math.round(n*10)/10;
const percentile=(v,p)=>round(v.sort((a,b)=>a-b)[Math.max(0,Math.ceil(v.length*p)-1)]??0);
const deadline = async (test,timeout=9000)=>{
  const end=now()+timeout;
  while(!test() && now()<end) await sleep(12);
  return !!test();
};
const fresh=()=>({bytes:0,requests:0,errors:0,over:0,peak:0,trips:[],statuses:{}});
let globalStats, sample, active=0, disallowed=0;
// Explicit numeric host, no redirects, no proxy, no DNS. Reject any other URL
// before constructing a socket, including any public endpoint in a source file.
globalThis.fetch=async (target,init={})=>{
  const endpoint=new URL(target);
  if(endpoint.origin!==origin||endpoint.pathname!=='/api/radio'){
    disallowed++; throw Error('Only the local radio worker is accessible');
  }
  const body=init.body??'', size=Buffer.byteLength(body);
  const started=now(), meters=sample?[globalStats,sample]:[globalStats];
  ++active;
  for(const m of meters){
    m.requests++;
    m.peak=Math.max(m.peak,size);
    if(size>160*1024) m.over++;
  }
  try{
    const response=await new Promise((ok,fail)=>{
      const req=httpRequest({
        hostname:'127.0.0.1',port,agent,path:endpoint.pathname+endpoint.search,
        method:init.method??'GET',signal:init.signal,
        headers:{...init.headers,Origin:origin,...(body?{'Content-Length':size}:{})},
      },res=>{
        const parts=[];
        res.on('data',part=>parts.push(part));
        res.once('end',()=>ok({status:res.statusCode,headers:res.headers,payload:Buffer.concat(parts)}));
        res.once('error',fail);
      });
      req.once('error',fail);
      req.end(body);
    });
    const elapsed=now()-started;
    for(const m of meters){
      m.bytes+=size+response.payload.length;
      m.trips.push(elapsed);
      if(response.status!==200)m.errors++;
      m.statuses[response.status]=(m.statuses[response.status]||0)+1;
    }
    return new Response(response.payload,{status:response.status,headers:response.headers});
  }catch(e){
    for(const m of meters){
      m.errors++;
      const code=e.code||e.name||'exception';
      m.statuses[code]=(m.statuses[code]||0)+1;
    }
    throw e;
  }finally{--active;}
};
function driver(slot,voicePeer) {
  return {slot,name:'БеркутНаБалты'+slot%10,voicePeer,
    cfg:cleanConfig({model:slot%3,paint:slot,reg:1234567,engine:2,wing:3,rack:2}),
    dents:123456789,voiceWire:true,fastPose:true,talk:false};
}
function pairDrive(link,guest,receiveHost,receiveGuest) {
  // Synthetic RTCDataChannel interface. No RTCPeerConnection, ICE server or
  // public peer identities. DriveLink still encodes/decodes/probes messages.
  const {port1,port2} = new MessageChannel();
  const pc=port=>({createDataChannel(){
    const dc={readyState:'open',bufferedAmount:0,send:s=>port.postMessage(s),close:()=>port.close()};
    port.on('message',data=>dc.onmessage?.({data}));
    return dc;
  }});
  link.drive=new DriveLink({host:true,connection:pc(port1),receive:receiveHost});
  guest.link.drive=new DriveLink({host:false,connection:pc(port2),receive:receiveGuest});
}
const send=(link,msg)=>{
  if(link.drive?.send(msg))return;
  link.send(msg);
};
function setupRoom(idx,n,arena,direct,metrics) {
  const code='LTEST'+'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[idx];
  const roster=[], players=[],links=new Map(), slots=new Map(), relay=new MeetRelay();
  const lost=reason=>metrics.lost.push(reason);
  const sight=Array.from({length:n},()=>new Map());
  function observe(target,source,stamp,state){
    if(source===target||source<0||source>=n||!validState(state))throw Error('Invalid pose');
    const t=now();
    const seen=sight[target], last=seen.get(source);
    if(last&&state[0]<=last.seq)return false;
    seen.set(source,{time:t,seq:state[0]});
    if(sample){
      sample.ages.push(t-stamp);
      if(last)sample.gaps.push(t-last.time);
    }
    return true;
  }
  function guestData(slot,m){
    const who=players[slot];
    if(m.op==='seat'){
      assert.equal(m.slot,slot);
      assert.ok(validRoster(m.roster,arena?PLAZA_SIZE:ROOM_SIZE));
      who.seated=true;
    }
    if(m.op==='list')who.list=m.roster.length;
    if(m.op==='motion')observe(slot,m.slot,m.tick,m.state);
    if(m.op==='fleet')for(const [id,state,tick] of m.rows)observe(slot,id,tick,state);
    if(m.op==='talk'&&m.text==='готов')who.ack=true;
  }
  function hostData(slot,m){
    if(m.op==='hi'){
      const player=driver(slot,players[slot].id);
      roster.push(player);
      roster.sort((a,b)=>a.slot-b.slot);
      links.get(slot).send({op:'seat',plazaTime:arena?30:undefined,public:true,bodyEvents:true,
        meet:arena,slot,bay:arena?slot:undefined,track:arena?4:1,rules:{lapLimit:0,daylight:1},roster,race:1});
      for(const conn of links.values())conn.send({op:'list',roster});
    }
    if(m.op==='motion'&&observe(0,slot,m.tick,m.state)){
      if(arena)relay.put(slot,m.state,now(),m.tick);
      else for(const [id,conn] of links)if(id!==slot)send(conn,{...m,slot});
    }
  }
  const host=new RadioRoom({url,code,host:true,arena,lost,listing:()=>roster.length===n?undefined:
    {host:'Тест',seats:n-roster.length,track:arena?4:1,light:1,laps:0,direct:false},
    accept:link=>{
      const slot=slots.get(link.peer);
      assert.ok(slot);
      links.set(slot,link);
      link.on('data',m=>hostData(slot,m));
    }});
  host.admitted=frames=>{
    if(links.size<2)return;
    return Object.fromEntries([...links].filter(([,l])=>frames[l.peer]).map(([slot,l])=>[l.peer,slot]));
  };
  players.push(host);
  for(let i=1;i<n;i++){
    const g=new RadioRoom({url,code,host:false,arena,lost});
    g.needsPositions=()=>n>2&&!g.link?.drive?.active;
    g.nearby=rows=>{
      for(const [id,slot,,stamp,state] of rows){
        assert.equal(slots.get(id),slot);
        observe(i,slot,stamp,state);
      }
    };
    players.push(g);
  }
  let seq=0;
  return {
    code,n,players,links,sight,
    async open(){
      assert.equal(await host.begin(null),'');
      roster.push(driver(0,host.id));
      assert.equal((await host.post('host',{})).status,200);
    },
    async join(){
      await Promise.all(players.slice(1).map(async (g,j)=>{
        const slot=j+1;
        assert.equal(await g.begin({op:'hi',...driver(-1,''),name:'Тест'+slot,bodyEvents:true}),'');
        slots.set(g.id,slot);
        g.link.on('data',m=>guestData(slot,m));
      }));
      for(const p of players)p.start();
    },
    ready:()=>players.slice(1).every(g=>g.seated&&g.list===n),
    connect(){
      if(!direct)return;
      for(const [slot,link] of links)pairDrive(link,players[slot],m=>hostData(slot,m),m=>guestData(slot,m));
    },
    linked:()=>!direct||[...links.values(),...players.slice(1).map(g=>g.link)].every(l=>l.drive.active),
    move(){
      const tick=Math.floor(now());
      seq++;
      for(let i=0;i<n;i++){
        const a=tick/2000+i*Math.PI*2/n;
        const state=[seq,Math.round(2300*Math.cos(a)),Math.round(2300*Math.sin(a)),
          Math.round(Math.atan2(-Math.sin(a),Math.cos(a))*1000),
          Math.round(-1150*Math.sin(a)),Math.round(1150*Math.cos(a)),500,253,650,13,22,1215,
          24,0,0,2,seq*15,0,0,4725,81];
        const message={op:'motion',slot:i,state,tick,race:1};
        if(i)send(players[i].link,message);
        else if(arena)relay.put(0,state,tick,tick);
        else for(const l of links.values())send(l,message);
      }
      if(arena)for(const [slot,l] of links){
        const rows=relay.frame(slot,tick);
        if(rows.length)send(l,{op:'fleet',rows});
      }
    },
    update(){
      for(const l of links.values()){
        l.send({op:'list',roster});
        l.send({op:'talk',text:'готов',slot:0});
      }
    },
    close(){
      for(const l of links.values())l.drive?.close();
      for(const g of players.slice(1)){ g.link?.drive?.close(); g.close(); }
      host.close();
    },
  };
}

async function checkSeats() {
  // No positions or messages may leak to unseated guests or after a slot
  // changes hands. Trust the server-side slot mapping, not a sender's slot.
  globalStats=fresh();
  const peer=(host=false)=>new RadioRoom({url,code:'SEAT22',host,arena:true});
  const host=peer(true), a=peer(), b=peer(), c=peer();
  const empty=[0,1,[],[]];
  const state=[1,240,855,80,900,20,500,0,500,0,0,0,0,0,0,1,0,0,0,5900,33];
  const pose=[0,1,[{op:'talk',text:'not a pose'}],[[15,1,500,state]]];
  const read=async client=>{
    client.needsPositions=()=>true;
    const response=await client.post('guest',empty);
    assert.equal(response.status,200);
    return response.data.nearby??[];
  };
  try{
    assert.equal(await host.begin(null),'');
    for(const g of [a,b,c])assert.equal(await g.begin({op:'hi'}),'');
    const frames={[a.id]:empty,[b.id]:empty,[c.id]:empty};
    assert.equal((await host.post('host',frames)).status,200);
    assert.equal((await b.post('guest',pose)).status,200);
    assert.deepEqual(await read(a),[]);
    host.admitted=()=>({[a.id]:1,[b.id]:2});
    assert.equal((await host.post('host',frames)).status,200);
    assert.deepEqual(await read(a),[[b.id,2,1,500,state]]);
    assert.deepEqual(await read(c),[]);
    host.admitted=()=>({[a.id]:1,[c.id]:2});
    assert.equal((await host.post('host',frames)).status,200);
    assert.deepEqual(await read(a),[]);
    assert.deepEqual(await read(b),[]);
    assert.equal((await c.post('guest',pose)).status,200);
    assert.deepEqual(await read(a),[[c.id,2,1,500,state]]);
    c.close();
    assert.ok(await deadline(()=>!active));
    assert.deepEqual(await read(a),[]);
  }finally{
    for(const client of [a,b,c,host])client.close();
    assert.ok(await deadline(()=>!active));
  }
  assert.equal(globalStats.errors,0);
  console.log(JSON.stringify({seatIsolation:true}));
}
async function measure(n,arena,direct) {
  globalStats=fresh();
  const metrics={lost:[]};
  const rooms=[];
  const max=arena?PLAZA_SIZE:ROOM_SIZE;
  for(let i=0;i<n;i+=max)rooms.push(setupRoom(rooms.length,Math.min(max,n-i),arena,direct,metrics));
  const setup=now();
  let interval;
  const healthy=()=>!metrics.lost.length;
  const wait=async(test)=>assert.ok(await deadline(()=>test()||!healthy())&&healthy(),
    JSON.stringify({lost:metrics.lost,http:globalStats.statuses,biggest:globalStats.peak,
      seated:rooms.flatMap(r=>r.players).filter(p=>p.seated).length,complete:rooms.filter(r=>r.ready()).length}));
  try{
    await Promise.all(rooms.map(r=>r.open()));
    const found=new Set();
    let after='';
    for(let page=0;page<=rooms.length;page++){
      const res=await fetch(url+'?kind=all&after='+after);
      assert.equal(res.status,200);
      const data=await res.json();
      for(const row of data.rooms)found.add(row.code);
      if(!data.more)break;
      assert.ok(data.rooms.length);
      after=data.rooms.at(-1).code;
    }
    assert.deepEqual(found,new Set(rooms.map(r=>r.code)));
    await Promise.all(rooms.map(r=>r.join()));
    await wait(()=>rooms.every(r=>r.ready()));
    const setupMs=round(now()-setup);
    for(const r of rooms)r.connect();
    await wait(()=>rooms.every(r=>r.linked()));
    interval=setInterval(()=>{ for(const r of rooms)r.move(); },33);
    await wait(()=>rooms.every(r=>r.sight.every(map=>map.size===r.n-1)));
    await sleep(350);
    const db0=await db();
    assert.equal(db0.guests+db0.rooms,n);
    const first=now();
    const m=sample={...fresh(),ages:[],gaps:[]};
    await sleep(seconds*500);
    for(const r of rooms)r.update();
    await sleep(seconds*500);
    sample=null;
    const end=now(), duration=(end-first)/1000;
    const db1=await db();
    const allPairs=rooms.reduce((sum,r)=>sum+r.n*(r.n-1),0);
    const stale=rooms.flatMap(r=>r.sight.flatMap(view=>Array.from(view.values()))).filter(x=>end-x.time>900).length;
    const missed=rooms.flatMap(r=>r.players.slice(1)).filter(g=>!g.ack).length;
    const out={
      n,mode:arena?'meet':'race',transport:direct?'direct':'relay',groups:rooms.length,
      setupMs,seconds:round(duration),requests:m.requests,httpPerSecond:round(m.requests/duration),
      rttP50:percentile(m.trips,.5),rttP95:percentile(m.trips,.95),rttP99:percentile(m.trips,.99),
      freshP95:percentile(m.ages,.95),gapP95:percentile(m.gaps,.95),maxGap:percentile(m.gaps,1),
      hzPerPair:round(m.ages.length/allPairs/duration),allPairs,stale,missed,
      mbit:round(8*m.bytes/duration/1e6),peakPost:globalStats.peak,
      sqlPerSecond:round((db1.queries-db0.queries)/duration),writesPerSecond:round((db1.writes-db0.writes)/duration),
      dbRooms:db1.rooms,dbGuests:db1.guests,httpErrors:globalStats.errors,
      statusCounts:globalStats.statuses,lost:metrics.lost.length,
    };
    console.log(JSON.stringify(out));
    assert.equal(globalStats.over+globalStats.errors+metrics.lost.length+missed+stale+disallowed,0);
    assert.equal(db1.guests+db1.rooms,n);
  }finally{
    clearInterval(interval);
    sample=null;
    for(const r of rooms)r.close();
    assert.ok(await deadline(()=>active===0));
  }
  const empty=await db();
  assert.equal(empty.rooms+empty.guests,0);
  assert.equal(disallowed,0);
}
try{
  console.log(JSON.stringify({version:process.version,source,backend:'127.0.0.1, SQLite memory',seconds}));
  await checkSeats();
  for(const transport of transports)for(const mode of modes)for(const n of counts){
    try{await measure(n,mode==='meet',transport==='direct');}
    catch(e){
      console.error(JSON.stringify({n,mode,transport,error:e.message.slice(0,320),line:e.stack?.match(/load35\.mjs:\d+:\d+/)?.[0]}));
      process.exitCode=1;
    }
  }
  console.log(JSON.stringify({disallowed,active}));
}finally{
  agent.destroy();
  await worker.terminate();
}
