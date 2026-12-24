import { cleanCode } from './invites.js';
import { QUAL_SIZE } from './qualifying.js';
import { ROOM_SIZE } from './netcode.js';
import { PLAZA_SIZE } from './plaza.js';

// Re-evaluate on click. A seat can fill or Q1 can start with the dialog still open.
export function inviteDestination(net, qual) {
  if (net.manual || net.spectator) return '';
  if (net.ready && cleanCode(net.code) && (net.meet || !net.live) &&
      net.roster?.length < (net.meet ? PLAZA_SIZE : ROOM_SIZE)) {
    return (net.meet ? 'm' : 'r') + net.code;
  }
  const q = qual.room;
  if (q?.online && !qual.driving && q.grid?.attempt === 0 &&
      q.grid.drivers.length < QUAL_SIZE && cleanCode(q.code)) return 'q' + q.code;
  return '';
}
