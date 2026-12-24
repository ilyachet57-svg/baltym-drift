import { ROOM_SIZE, SPECTATOR_LIMIT } from './netcode.js';
import { battleTask, DEFAULT_TASK } from './battle.js';
import { nickname } from './profile.js';
import { cleanConfig } from './specs.js';

const bounded = (n, min, max) => Number.isInteger(n) && n >= min && n <= max ? n : max;
export function roomOptions(data = {}, privateRoom = false) {
  const pairBattle = privateRoom && ['task', 'score'].includes(data.pairBattle) ? data.pairBattle : '';
  return {
    pairBattle,
    taskId: pairBattle === 'task' ? (battleTask(data.taskId)?.id || DEFAULT_TASK) : '',
    driverLimit: pairBattle ? 2 : bounded(data.driverLimit, 2, ROOM_SIZE),
    spectatorLimit: bounded(data.spectatorLimit, 1, SPECTATOR_LIMIT),
    allowSpectators: data.allowSpectators === true,
  };
}

export const isViewerSlot = (slot) =>
  Number.isInteger(slot) && slot >= ROOM_SIZE && slot < ROOM_SIZE + SPECTATOR_LIMIT;
const order = (a, b) => a.slot - b.slot;
export const viewerInfo = ({ slot, name, roomMemberId }) => ({ slot, name: nickname(name), roomMemberId });

// In a private battle the owner keeps transport slot 0 even while watching.
// Slots 1/2 are the two possible remote drivers. Seat numbers can be reused,
// but pilot identity and wins stay with the member for the life of this room.
export function validBattleSeats(msg, pilots, id, peer, rotation = 0) {
  if (!Array.isArray(msg.viewers) || msg.public || !Number.isSafeInteger(msg.rotation) ||
      msg.rotation < rotation || msg.driverLimit !== 2 || pilots.length > 2 ||
      msg.viewers.length > (msg.allowSpectators ? bounded(msg.spectatorLimit, 1, SPECTATOR_LIMIT) : 0) ||
      msg.viewers.length !== (msg.spectators || 0)) return;
  const members = new Set(), slots = new Set();
  let me;
  for (const [list, watching] of [[pilots, false], [msg.viewers, true]]) {
    for (const member of list) {
      if (!member || !Number.isSafeInteger(member.roomMemberId) || member.roomMemberId < 1 ||
          members.has(member.roomMemberId) || slots.has(member.slot) ||
          (watching ? member.slot !== 0 && !isViewerSlot(member.slot) : member.slot > 2)) return;
      members.add(member.roomMemberId);
      slots.add(member.slot);
      if (member.roomMemberId === id && (watching || member.voicePeer === peer))
        me = { slot: member.slot, spectator: watching };
    }
  }
  if (!me?.slot || !slots.has(0)) return;
  return { ...me, viewers: msg.viewers.map(viewerInfo), rotation: msg.rotation };
}

export function swapSeats(net, pilotSlot, viewerSlot, pilotId, viewerId) {
  if (!net.ready || !net.isHost || net.live || !net.pairBattle || !net.allowSpectators) return false;
  const pilot = net.roster.find(p => p.slot === pilotSlot);
  const viewer = net.viewers.find(v => v.slot === viewerSlot);
  if (!viewer || (!pilot && (pilotSlot !== -1 || net.roster.length >= 2)) ||
      (pilotId != null && pilotId !== pilot?.roomMemberId) ||
      (viewerId != null && viewerId !== viewer.roomMemberId)) return false;
  const out = net.connections.get(pilotSlot), incoming = net.connections.get(viewerSlot);
  const available = link => link?.open && !link.expireSeat && !link.departed && !!link.moveSlot;
  if ((pilot && pilotSlot !== 0 && !available(out)) || (viewerSlot !== 0 && !available(incoming))) return false;
  const drivers = net.roster.filter(p => p !== pilot);
  const viewers = net.viewers.filter(v => v !== viewer);
  const newDriver = viewerSlot === 0 ? 0 : (drivers.some(p => p.slot === 1) ? 2 : 1);
  let newViewer = 0;
  if (out) {
    newViewer = ROOM_SIZE;
    while (viewers.some(v => v.slot === newViewer)) newViewer++;
    if (!isViewerSlot(newViewer)) return false;
  }
  if (out) net.connections.delete(pilotSlot);
  if (incoming) net.connections.delete(viewerSlot);
  if (pilot) viewers.push({ ...viewerInfo(pilot), slot: newViewer });
  if (out) {
    out.moveSlot(newViewer, true);
    net.connections.set(newViewer, out);
  }
  if (incoming) {
    incoming.moveSlot(newDriver, false);
    net.connections.set(newDriver, incoming);
  }
  net.rotation++;
  if (viewerSlot === 0 || pilotSlot === 0) net.switchRole(pilotSlot === 0, 0);
  drivers.push(incoming ? {
    ...viewerInfo(viewer), slot: newDriver, voicePeer: incoming.peer,
    cfg: cleanConfig(), dents: 0, talk: false,
  } : net.assign(0));
  net.roster = drivers.sort(order);
  net.viewers = viewers.sort(order);
  net.spectators = net.viewers.length;
  // Finish markers belong to the previous grid. The separate battle
  // summary keeps the results keyed by member, independent of the seats.
  net.finals.clear();
  net.finished.clear();
  net.drivers.clear();
  net.clearViewers();
  net.broadcastRoster();
  return true;
}
