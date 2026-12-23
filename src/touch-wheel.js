import { clamp } from './math.js';

// Relative drag around the hub. A new finger at 3 or 9 o'clock must
// never apply lock by itself. Use screen Y so clockwise is positive.
export const wheelLock = 135;
const limit = wheelLock * Math.PI / 180;
export function turnWheel(touch, x, y) {
  const {left,top,width,height} = touch.area;
  const dx = x - left - width * .5;
  const dy = y - top - height * .5;
  const wheel = touch.wheel;
  if (dx * dx + dy * dy < (Math.min(width,height) * .115) ** 2) {
    // Crossing the hub has no meaningful angle. Pick up on the far
    // side without jumping by half a turn.
    wheel.previous = null;
    return wheel.value;
  }
  const angle = Math.atan2(dy,dx);
  if (wheel.previous != null) {
    const change = angle - wheel.previous;
    const delta = Math.atan2(Math.sin(change),Math.cos(change));
    if (Math.abs(delta) <= Math.PI * .72) {
      wheel.value = clamp(wheel.value + delta / limit, -1, 1);
      if (Math.abs(wheel.value) < .000001) wheel.value = 0;
    }
  }
  wheel.previous = angle;
  return wheel.value;
}

export const rim = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="60" cy="60" r="52" stroke="#bfd8ef" stroke-opacity=".62" stroke-width="15" fill="#061321" fill-opacity=".29"/>
  <circle cx="60" cy="60" r="52" stroke="#132536" stroke-width="12.5" fill="none"/>
  <path d="M8 49Q30 49 46 54H74Q90 49 112 49L111 64L81 66Q69 69 67 86L66 112H54L53 86Q51 69 39 66L9 64Z"
    stroke="#7696ad" stroke-width="1.5" fill="#182c40"/>
  <path d="M23 56L39 59M97 56L81 59M60 81V97" fill="none" stroke="#081525" stroke-width="5" stroke-linecap="round"/>
  <circle cx="60" cy="60" r="14" fill="#0c1a28" stroke="#7899b8" stroke-width="1.5"/>
  <path d="M53 65L57 55H61L57 65ZM60 65L64 55H68L64 65Z" fill="#ff6634"/>
  <path d="M54 9H66" stroke="#ff5c22" stroke-width="13"/>
  <path d="M19 30A51 51 0 0 0 19 90M101 90A51 51 0 0 0 101 30" fill="none" stroke="#a9cce0" stroke-dasharray="1 3" stroke-width="3"/>
</svg>`;
