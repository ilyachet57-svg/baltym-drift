// Regenerate after changing tyres, collision logic, the stages or judges.
// Run the second pair of the bracket offline, not on the phone at finish.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CupRun } from '../src/cup-run.js';
import { CUP_TRACKS } from '../src/cup-course.js';
import { CUP_PILOTS, STOCK } from '../src/cup-drivers.js';

export function recordedPass(track, controls, rival = null) {
  const descriptor = rival === null ? { type: 'qual' } : { type: 'battle', rival, lead: true };
  const run = new CupRun(track, STOCK, descriptor);
  for (let n = 0; n < 120 * 91 && !run.done; n++) run.step(controls(run.distance - run.plan.spawn));
  if (!run.done) throw Error('Pilot never started');
  return run;
}
export function otherGrid() {
  const marks = [],
    heats = [];
  for (const track of CUP_TRACKS) {
    const id = track.id;
    marks[id] = [];
    heats[id] = [];
    for (const [driver, pilot] of CUP_PILOTS.entries()) {
      marks[id][driver] = pilot.runs[id].map((controls) => recordedPass(track, controls).total);
      heats[id][driver] = CUP_PILOTS.map((_, rival) =>
        rival === driver
          ? null
          : pilot.runs[id].map((controls) => recordedPass(track, controls, rival).result().points)
      );
    }
  }
  return { marks, heats };
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { marks, heats } = otherGrid();
  const encode = (name, table) =>
    '// prettier-ignore\nexport const ' +
    name +
    ' = [\n' +
    table.map((row) => '  ' + JSON.stringify(row) + ',').join('\n') +
    '\n];\n';
  const data =
    '// Recorded using the same CupRun as live heats. Run node scripts/cup-grid.mjs --write to refresh.\n' +
    encode('QUALIFYING', marks) +
    '\n// [track][leader][chaser][run] -> points in role order\n' +
    encode('OTHER_HEATS', heats);
  if (process.argv.includes('--write')) writeFileSync(new URL('../src/cup-grid.js', import.meta.url), data);
  else console.log(data);
}
