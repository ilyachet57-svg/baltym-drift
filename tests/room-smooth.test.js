import test from 'node:test';
import assert from 'node:assert/strict';
import { RemoteDriver, advancePose } from '../src/netcode.js';
import { RadioLink, RadioRoom } from '../src/radio.js';
import { motionStatus } from '../src/connection-status.js';
import { newProfile } from '../src/profile.js';

function straight(seq) {
  const a = Array(21).fill(0);
  a[0] = seq;
  a[1] = seq * 25;
  a[4] = 1500;
  a[15] = 3;
  return a;
}
for (const viaServer of [false, true]) {
  test((viaServer ? 'HTTPS' : 'RTC') + ' short loss coasts without contacts or a snap at 54 km/h', () => {
    const d = new RemoteDriver({ slot: 2 });
    d.viaServer = viaServer;
    let last, largest = 0, stale = 0;
    for (let frame = 0; frame < 165; ++frame) {
      const t = frame * 1000 / 60;
      if (frame % 2 === 0 && (t <= 1000 || t > 1620)) d.receive(straight(frame),t,t);
      const car = d.sample(t, true);
      assert.ok(car);
      if (last !== undefined) largest = Math.max(largest, Math.abs(car.x - last - 0.25));
      if (car.stale) {
        assert.ok(car.holdVisible);
        stale++;
      }
      last = car.x;
      advancePose(car, 1/120);
      advancePose(car, 1/120);
    }
    assert.ok(stale >= 7);
    assert.ok(largest < .001);
    assert.equal(d.sample(5500, true), null);
  });
}
test('20-car venue: long UTF-8 rosters drain fairly under the whole request cap', () => {
  const server = new RadioRoom({host: true, code: 'ABCDEF', arena: true});
  const cfg = newProfile().garage[0];
  const roster = Array.from({length:20},(_,i)=>({
    slot:i, cfg, name:'Я'.repeat(14), voicePeer:'via-'+String(i).padStart(24,'0'), talk:false,
    fastPose:true,voiceWire:true,example:'x'.repeat(120)
  }));
  for (const {voicePeer,slot} of roster.slice(1)) {
    const link = new RadioLink(server, voicePeer);
    server.links.set(voicePeer,link);
    link.send({op:'seat',slot,roster});
    for(let i=0;i<20;i++)link.send({op:'list',roster:roster.slice(0,i+1)});
    assert.equal(link.pending.length,2);
    for(let j=0;j<20;j++) if(j!==slot)link.position(j,1,1,straight(j));
  }
  let deferred = 0;
  for(let turn=0;turn<8;turn++) {
    const frames = server.hostFrames(performance.now());
    assert.equal(Object.keys(frames).length,19);
    assert.ok(Buffer.byteLength(JSON.stringify(frames)) < 158 * 1024);
    for(const [id,[,first,commands,poses]] of Object.entries(frames)) {
      const link = server.links.get(id);
      if(!commands.length && link.pending.length) {
        assert.deepEqual(poses,[]);
        deferred++;
      }
      if(commands.length) link.take([first+commands.length-1,1,[],[]]);
    }
  }
  assert.ok(deferred > 0);
  for(const link of server.links.values()) assert.equal(link.pending.length,0);
  server.close();
});
test('A measured ping never uses one-way age or a closed link', () => {
  const g={ isHost:false, drivers:new Map(), hostConn:{open:true, radio:true}, radio:{last:250,roundTrip:116}};
  assert.equal(motionStatus(g,300).pingText,'Пинг сервера 116 мс');
  g.hostConn.drive={active:true,lastPong:299,meanRtt:18.7};
  assert.equal(motionStatus(g,300).pingText,'Пинг 19 мс');
  assert.equal(motionStatus(g,10000).pingText,'');
  g.hostConn.open=false;
  assert.equal(motionStatus(g,300),null);
});
