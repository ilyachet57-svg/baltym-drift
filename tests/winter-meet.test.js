import test from 'node:test';
import assert from 'node:assert/strict';
import { Batch } from '../src/geometry.js';
import { boardSites, winterMeet } from '../src/winter-meet.js';
import { TRACKS } from '../src/tracks.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { LESSONS, schoolTrack } from '../src/school-track.js';
import { PLAZA } from '../src/plaza.js';

const routes = [...TRACKS, ...CUP_TRACKS, PLAZA];

test('The winter signs and medal stands stay beyond every ploughed edge, even on switchbacks', () => {
  for (const track of routes) {
    const sites = boardSites(track);
    assert.ok(new Set(sites.map(s => s.print)).size >= 4);
    assert.equal(sites.filter(s => s.print === 5).length, track.cup || track.arena ? 1 : 0);
    for (const { x, z, angle, print } of sites) {
      for (let u = -4.9; u < 5; u += 0.35) {
        for (const forward of [0, print === 5 ? 2.4 : 0.2]) {
          const X = x + u * Math.cos(angle) - forward * Math.sin(angle);
          const Z = z + u * Math.sin(angle) + forward * Math.cos(angle);
          const lane = track.nearest(X, Z);
          const gap = track.arena ? lane.offset : Math.hypot(X - lane.x, Z - lane.z);
          assert.ok(gap > track.half + 0.65, track.name + ' clipping ' + print);
        }
      }
    }
  }
  for (const i of LESSONS.keys()) assert.deepEqual(boardSites(schoolTrack(i)), []);
});

test('All prints stay on the rigid rows of the existing flag atlas and share static batches', () => {
  for (const track of routes) {
    const plain = new Batch(), flags = new Batch(), lit = new Batch();
    winterMeet(track, { plain, lit, flags, shade() {} });
    assert.equal(flags.p.length, 12 * boardSites(track).length);
    assert.ok(flags.uv.every((v, i) => v > 0 && v < (i%2 ? 0.75 : 1)));
    assert.ok((plain.p.length + flags.p.length + lit.p.length) / 3 <= 1300);
    for (const mesh of [plain, flags, lit]) assert.ok(mesh.p.every(Number.isFinite));
  }
});
