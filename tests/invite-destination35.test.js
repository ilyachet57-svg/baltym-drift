import test from 'node:test';
import assert from 'node:assert/strict';
import { inviteDestination } from '../src/invite-destination.js';
import { newGrid, admit, QUAL_SIZE } from '../src/qualifying.js';
import { PLAZA_SIZE } from '../src/plaza.js';
import { ROOM_SIZE } from '../src/netcode.js';

test('offer a room only while another driver can join it', () => {
  const net = {ready:true, code:'ABCDEF', roster:[{}]};
  assert.equal(inviteDestination(net,{}),'rABCDEF');
  net.live=true;
  assert.equal(inviteDestination(net,{}),'');
  net.live=false;
  net.roster.length=ROOM_SIZE;
  assert.equal(inviteDestination(net,{}),'');
  net.meet=net.live=true;
  assert.equal(inviteDestination(net,{}),'mABCDEF');
  net.roster.length=PLAZA_SIZE;
  assert.equal(inviteDestination(net,{}),'');
});
test('qualifying is invite-only before Q1, subject to available seats', () => {
  const grid=newGrid(0,0,'Один',0);
  const room={grid,code:'RACER3'};
  const offered=()=>inviteDestination({},{room});
  assert.equal(offered(),'');
  room.online=true;
  assert.equal(offered(),'qRACER3');
  grid.attempt=1;
  assert.equal(offered(),'');
  grid.attempt=0;
  for(let i=1;i<QUAL_SIZE;i++)assert.equal(admit(grid,'Гость '+i,0),i);
  assert.equal(offered(),'');
});
