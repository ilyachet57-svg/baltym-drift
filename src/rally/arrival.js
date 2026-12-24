// Vite copies only the IIFE's JS into index.html. Keep the visual layer
// self-contained even when the game stylesheet or the 3D bundle fails.
import logo from './baltym-drift.svg?raw';
import css from './arrival.css?inline';

// First Ice, 590 m. Every third vertex of the 150 × 116 route preview.
// This is an emblem during boot, before the player's chosen route is known.
const course = '33.4,57.9 33,50.8 33,43.7 34.1,36.7 36,29.8 38.9,23.3 43.5,18 49.3,13.8 55.8,10.9 62.7,9.3 69.8,9 76.9,9.6 83.9,10.7 90.8,12.5 97.5,15 103.5,18.7 108.7,23.6 113,29.2 115.9,35.7 117,42.7 116.9,49.9 115.6,56.9 113.1,63.5 110,69.9 106.9,76.3 103.6,82.6 100,88.8 95.5,94.3 90.2,99.1 84.4,103.1 77.9,106 70.9,107 63.8,106.3 56.9,104.5 50.5,101.6 44.7,97.4 39.8,92.3 36.4,86 34.4,79.2 33.4,72.2 33.3,65.1';

function decorateArrival() {
  const shell = document.getElementById('loading');
  const brand = shell?.querySelector('.arrival-brand');
  const tools = shell?.querySelector('#arrival-tools');
  if (!brand || !tools || shell.classList.contains('rallyArrival')) return;

  const mark = document.createElement('template');
  mark.innerHTML = logo.trim();
  const svg = mark.content.querySelector('svg');
  if (!svg) return;

  const art = document.createElement('template');
  art.innerHTML = `
    <svg class="rallyCourse" aria-hidden="true" focusable="false" viewBox="0 0 150 116"
         fill="none" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="${course}" stroke="#96c9ea" stroke-opacity=".25" stroke-width="3"/>
      <polygon points="${course}" class="rallyTrace" pathLength="100" stroke="#79e5f5" stroke-width="2"/>
      <circle cx="33.4" cy="57.9" r="4" fill="#ff602b" stroke="#fff" stroke-width="1.2"/>
      <polygon points="${course}" class="rallyBeacon" pathLength="100" stroke="#ff602b"
               stroke-width="4" stroke-dasharray=".1 99.9" visibility="hidden"/>
    </svg>
    <p class="rallyCaption" aria-hidden="true">Первый лёд · 590 м</p>`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  if (!style.sheet) return;
  // Keep the invitation, live status and every recovery control in place.
  tools.after(art.content);
  brand.textContent = '';
  brand.appendChild(svg);
  shell.classList.add('rallyArrival');
}

try {
  decorateArrival();
} catch {
  // Branding must never interrupt the original invitation and recovery script.
}
