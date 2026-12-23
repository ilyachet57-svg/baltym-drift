import test from 'node:test';
import assert from 'node:assert/strict';
import { honorWall } from '../src/honor-wall.js';
import { CupRecords } from '../src/cup-series.js';
import { CupJournal, HONORS } from '../src/cup-honors.js';
import { CUP_TRACKS } from '../src/cup-course.js';

function setup() {
  const values = new Map();
  const storage = { getItem: k => values.get(k), setItem: (k,v) => values.set(k,v) };
  const records = new CupRecords(storage);
  return { records, journal: new CupJournal(storage), storage };
}
const pilot = { name:'Лось_96', avatar:7 };
const render = stats => honorWall(pilot, stats, true);
const shelf = (html, i) => html.match(/<article class="hwShelf[^]*?<\/article>/g)[i];

test('a guest sees conditions and four empty shelves without inventing results', () => {
  const profile = { name: '<img src=x>', avatar: '<script>' };
  const stats = setup();
  const html = honorWall(profile, stats, false);
  assert.match(html, /На этом устройстве/);
  assert.match(html, /32 балла/);
  assert.match(html, /25%/);
  assert.match(html, /data-action="daily"/);
  assert.match(html, /data-action="close"/);
  assert.equal((html.match(/<details class="hwBadge/g) || []).length, HONORS.length);
  assert.equal((html.match(/class="hwTrophy"/g) || []).length, CUP_TRACKS.length);
  assert.equal(new Set([...html.matchAll(/<polyline points="([^"]+)"/g)].map(m=>m[1])).size, CUP_TRACKS.length);
  for (const track of CUP_TRACKS) assert.ok(html.includes(track.cup.label));
  assert.doesNotMatch(html, /hwGold|<script|<img|NaN|undefined|<small>Получено/);
  assert.equal(stats.journal.career.victories, 0);
});

test('a live qualification updates the personal mark but even a second place is not a cup', () => {
  const stats = setup();
  stats.records.save(1, 69, 2);
  stats.journal.record({ race:'q', track:1, mode:'live', passes:[[300,350,150,0,60,55,50,45,75,60]] });
  const html = render(stats);
  assert.match(html, /Лось_96/);
  assert.match(html, /Облачный профиль/);
  assert.match(shelf(html,1), /2-е место/);
  assert.match(shelf(html,1), /80,0/);
  assert.doesNotMatch(html, /hwGold/);
  assert.match(html, /На одной волне<small>Получено/);
});

test('overlapping legacy and current wins count once on each shelf and survive a reload', () => {
  const stats = setup();
  for (const [i,track] of [0,2,2].entries()) {
    stats.records.save(track, 78.9, 1);
    stats.journal.record({ race:'f'+i, track, mode:'cup', passes:[[300,350,139,0,70,75,80,85]], place:1 });
  }
  const html = render(stats);
  assert.equal((html.match(/hwGold/g) || []).length,2);
  assert.match(html, /Побед <b>3<\/b>/);
  assert.match(html, /Подиумов <b>3<\/b>/);
  assert.match(shelf(html,0), /Побед 1/);
  assert.match(shelf(html,2), /Побед 2/);
  assert.match(html, /Хет-трик<small>Получено/);
  const records = new CupRecords(stats.storage);
  const journal = new CupJournal(stats.storage, records.rows);
  assert.equal(render({ records, journal }), html);
  assert.equal(render({ records, journal:new CupJournal(null,records.rows) }).match(/hwGold/g).length,2);
});
