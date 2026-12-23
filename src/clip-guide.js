// Existing outside clipping-zone rule on ordinary circuits, in metres.
// The pilot earns the mark only when Run records it in the current lap.
export const ZONE_HALF = 6;
export const ZONE_DEPTH = 2.3;

export function clipCall(run) {
  const { track, near, clips } = run;
  if (!run.started || run.distance < 0 || !near || !clips || run.wrong || track.cup || track.school || track.arena) return;
  const list = track.clips ?? [];
  for (let i = 0; i < list.length; i++) {
    const zone = list[i];
    const distance = zone.s - near.s;
    if (distance > 35 || distance < -25) continue;
    const hit = clips.has(zone);
    const passed = distance <= -ZONE_HALF;
    return {
      label: 'OZ ' + (i + 1) + ' ' + (hit ? '✓' : passed ? '×' : zone.side > 0 ? '→' : '←'),
      ink: hit ? '#78ffcf' : passed ? '#ffae8b' : '#ffda78',
    };
  }
}

// Hatching and entry/exit marks use the same surface batch as the other
// course markings. The stripes sit just above the road, clear of the mesh.
export function markOuter(t, lit) {
  if (t.cup || t.school || t.arena) return;
  for (const zone of t.clips) {
    const point = (s, depth) => {
      const p = t.at(zone.s + s, zone.side * (t.half - depth));
      return [p.x, .022, p.z];
    };
    const bar = (a,b,depthA,depthB,ink,lean=0) =>
      lit.quad(point(a,depthA),point(b,depthA),point(b+lean,depthB),point(a+lean,depthB),ink);
    for (let i = -ZONE_HALF; i < ZONE_HALF; i += 2) {
      bar(i,i+2,ZONE_DEPTH-.15,ZONE_DEPTH,0xffb122);
      bar(i+.28,i+.52,.16,ZONE_DEPTH-.21,0xff9f22,.92);
    }
    for (const edge of [-ZONE_HALF,ZONE_HALF]) {
      bar(edge-.11,edge+.11,.12,ZONE_DEPTH+.15,0xffedab);
    }
  }
}
