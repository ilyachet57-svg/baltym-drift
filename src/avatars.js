// Artwork is local to the game. A public profile or room sends just a tile
// number. No user-provided URL, SVG or name is interpolated into a drawing.
const ink = '#0b1c31',
  snow = '#fff8e6',
  ice = '#a5edff',
  gold = '#ffcb4b';
const shape = (d, fill = ink) => `<path fill="${fill}" d="${d}"/>`;
const dot = (x, y, r, fill = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const radial = (n, d, fill, step = 360 / n, start = 0) =>
  Array.from(
    { length: n },
    (_, i) => `<g transform="rotate(${start + step * i} 32 32)">${shape(d, fill)}</g>`
  ).join('');
const reflect = (side) => side + '<g transform="translate(64) scale(-1 1)">' + side + '</g>';
const streak = shape('M0 50 64 21v6L0 56zm0 10 64-29v2L0 62z', '#ffffff36');
const shine = shape('M15 27 20 24 24 24 16 32zM22 30l7-7h4l-7 7z', snow);
const headlamps = reflect(
  dot(15, 38, 5, gold) + dot(15, 38, 3, snow) + dot(24, 38, 4, ice) + dot(24, 38, 2, snow)
);
const snowline =
  shape('M0 48 11 43 37 47 64 36V64H0z', ice) + shape('M0 47 16 45 42 48 64 43 36 53 0 56z', snow);
const pine = (x, y, h) =>
  `<g transform="translate(${x} ${y}) scale(${h / 20})">${shape('M0 0-5 10h2l-5 9h6v4h4v-4h6l-5-9h2z')}</g>`;
const checker = shape(
  'M9 20h8v8H9zM25 20h8v8h-8zM41 20h8v8h-8zM17 28h8v8h-8zM33 28h8v8h-8zM49 28h8v8h-8zM9 36h8v8H9zM25 36h8v8h-8zM41 36h8v8h-8z'
);
const ears = reflect(shape('M9 9 27 21 12 33Z', ink) + shape('M13 15 23 23 15 26Z', '#ffba7d'));
const stars = shape(
  'M46 7l1.5 4.5L52 13l-4.5 1L46 19l-1-5-5-1 5-1.5zM10 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1z',
  snow
);

const tiles = [
  [
    'Штурман',
    '#e34a28',
    streak +
      shape('M12 30C12 0 52 0 52 30V45L43 54H21L12 45z', ink) +
      shape('M15 28Q18 7 32 10Q47 9 49 28L46 44 39 51H25L17 44Z', snow) +
      shape('M26 10H38L36 24H28zM16 36H48L44 43H20Z', '#ff582c') +
      shape('M13 24Q32 17 51 24L48 37 32 41 16 37Z') +
      shape('M17 26Q32 21 47 26L45 33 32 36 19 33Z', '#3685b5') +
      shine +
      shape('M26 45h12l-2 3h-8Z'),
  ],
  [
    'Четыре фары',
    '#3193c7',
    streak +
      dot(45, 18, 12, gold) +
      shape('M9 34 15 17 20 14H44L49 17 55 34V51H9Z') +
      shape('M19 18H45L49 29H15Z', ice) +
      shape('M22 18H29L18 29H15ZM33 18H36L26 29H23Z', snow) +
      shape('M6 32 13 29H51L58 32V47H6Z', '#ec4b22') +
      shape('M8 32H56V44H8Z') +
      headlamps +
      shape('M6 45H58V48H6ZM25 44H39V50H25Z', snow),
  ],
  [
    'Ралли',
    '#d33450',
    dot(32, 32, 25) +
      dot(32, 32, 21, '#45627f') +
      dot(32, 32, 19) +
      radial(6, 'M28 34 28 11H36L34 34Z', snow) +
      dot(32, 32, 10) +
      radial(5, 'M31 24h2v3h-2Z', ice) +
      dot(32, 32, 4, gold),
  ],
  [
    'Отсечка',
    '#1aabb0',
    dot(32, 32, 26) +
      radial(11, 'M30 10H34V18H30Z', ice, 24, -120) +
      radial(3, 'M30 10H34V18H30Z', '#ff542b', 24, 72) +
      shape('M26 33 51 20 35 36 25 40Z', '#ff5e39') +
      dot(32, 32, 5, snow) +
      shape('M23 45H41V49H23Z', ice),
  ],
  [
    'Лис',
    '#204453',
    stars +
      ears +
      shape('M7 29 22 17H42L57 29 51 42 32 56 13 42Z', '#fa6e20') +
      reflect(shape('M7 30 25 35 32 50V56L13 43Z', snow) + shape('M14 25 26 30 25 34 18 32Z')) +
      shape('M26 44H38L36 49 32 51 28 49Z'),
  ],
  [
    'Рысь',
    '#7954b8',
    ears +
      shape('M12 21 24 16H40L52 21 58 38 51 38 51 46 32 54 13 46 13 38 6 38Z', gold) +
      reflect(
        shape('M12 26 30 31 25 38 18 36Z') +
          dot(22, 33, 2, snow) +
          shape('M17 43 27 38H32V52L25 51Z', snow) +
          shape('M23 16 28 17 29 25Z')
      ) +
      shape('M27 39H37L32 44Z'),
  ],
  [
    'Полярный',
    '#247dec',
    stars +
      reflect(dot(17, 21, 8, snow) + dot(17, 21, 5, '#79bada')) +
      shape('M12 32Q12 15 32 15T52 32L54 44 44 53H20L10 44Z', snow) +
      reflect(dot(22, 32, 3)) +
      dot(32, 43, 10, '#b4d7f0') +
      shape('M25 40Q32 37 39 40L38 44 32 48 26 44Z'),
  ],
  [
    'Сова',
    '#145b61',
    stars +
      shape('M9 14 32 21 55 14 52 40 42 49 32 55 22 49 12 40Z', '#afd7e2') +
      reflect(
        dot(22, 31, 11, snow) +
          dot(22, 31, 8) +
          dot(22, 31, 4, gold) +
          dot(24, 29, 1.8, snow) +
          shape('M10 18 29 25 27 29 16 25Z')
      ) +
      shape('M27 40 32 35 37 40 32 48Z', '#f5801b'),
  ],
  [
    'Северное сияние',
    '#202755',
    shape('M0 10 23 19 48 5 64 0V15L44 19 23 37 0 20Z', '#24b694') +
      shape('M0 14 24 21 52 3 64 3 47 10 23 29Z', '#77ffd9') +
      stars +
      shape('M0 44 26 25 42 37 52 29 64 39V54H0Z') +
      shape('M13 35 26 25 37 33 26 30 23 37 21 33Z', ice) +
      snowline +
      pine(12, 29, 18) +
      pine(53, 21, 23),
  ],
  [
    'Закат на озере',
    '#865085',
    dot(33, 28, 21, '#ff8154') +
      dot(33, 32, 13, '#ffdf78') +
      shape('M0 39 28 43 64 38V64H0z', '#4dacc7') +
      shape('M16 43H47L32 46 43 49 14 51 29 47Z', '#ffebbd') +
      pine(12, 17, 26) +
      pine(50, 13, 28) +
      pine(60, 27, 17) +
      pine(22, 32, 12),
  ],
  [
    'Иней',
    '#205697',
    dot(32, 32, 26, '#2c7fc1') +
      radial(6, 'M30 7H34V17L41 12V17L34 23V32H30V23L23 17V12L30 17Z', snow) +
      dot(32, 32, 8, ice) +
      dot(32, 32, 4),
  ],
  [
    'Финиш',
    '#f69f1e',
    streak +
      '<g transform="rotate(-13 32 32)">' +
      shape('M7 12H57V45H12V53H7Z') +
      shape('M9 16H57V44H9Z', snow) +
      checker +
      '</g>',
  ],
  [
    'Наддув',
    '#4c4fc4',
    streak +
      shape('M26 11H54V23H39L27 27Z', snow) +
      dot(29, 33, 21, snow) +
      dot(29, 33, 17) +
      '<g transform="translate(-3 1)">' +
      radial(8, 'M32 32Q28 21 21 23Q29 15 34 20L35 32Z', ice) +
      dot(32, 32, 6, '#ff632b') +
      '</g>' +
      shape('M51 9H56V25H51Z'),
  ],
  [
    'Ключ на 17',
    '#146456',
    streak +
      shape('M12 41 31 23Q31 7 48 10L40 19 45 24 54 16Q57 33 41 33L23 52Q10 55 12 41Z', snow) +
      dot(20, 45, 4) +
      shape('M45 47 47 40 50 47 57 49 50 51 47 58 45 51 38 49Z', gold),
  ],
  [
    'Молния',
    '#552d75',
    streak +
      shape('M29 9H51L38 26H52L16 57 25 35H13Z') +
      shape('M31 6H49L34 25H47L19 51 29 31H18Z', gold) +
      shape('M32 8H40L23 26Z', snow),
  ],
  [
    'За рулём',
    '#bb395e',
    dot(32, 32, 26) +
      dot(32, 32, 21, '#6794c5') +
      dot(32, 32, 18, '#224e70') +
      shape('M10 25 32 28 55 25 52 33 39 35 35 54H29L25 35 12 33Z', snow) +
      dot(32, 32, 10) +
      dot(32, 32, 5, gold) +
      shape('M29 6H35V13H29Z', '#ff7a36'),
  ],
];
export const avatarLabels = tiles.map((t) => t[0]);
export const avatarId = (n) => (Number.isInteger(n) && n >= 0 && n < tiles.length ? n : 0);
export function avatar(n) {
  const [, color, art] = tiles[avatarId(n)];
  return `<svg class="pilotArt" aria-hidden="true" focusable="false" viewBox="0 0 64 64"><rect width="64" height="64" fill="${color}"/>${art}</svg>`;
}
export function avatarField(n) {
  const id = avatarId(n);
  return `<input id="pilotAvatar" type="hidden" value="${id}">
    <button id="avatarOpen" class="avatarOpen" type="button" data-action="avatars" aria-label="Выбрать аватар · ${avatarLabels[id]}" aria-expanded="false" aria-controls="avatarGrid">${avatar(id)}<i>+</i></button>`;
}
export function chooseAvatar(action, n) {
  const toggle = document.getElementById('avatarOpen');
  if (!toggle) return;
  const form = toggle.form;
  const grid = document.getElementById('avatarGrid');
  const field = document.getElementById('pilotAvatar');
  const open = action === 'avatars' && grid.hidden;
  if (action === 'avatar') {
    const id = avatarId(n);
    field.value = id;
    toggle.querySelector('svg').outerHTML = avatar(id);
    toggle.setAttribute('aria-label', 'Выбрать аватар · ' + avatarLabels[id]);
  }
  if (open) {
    grid.innerHTML = tiles
      .map(
        ([name], i) =>
          `<button type="button" data-action="avatar" data-value="${i}" aria-label="${name}" title="${name}" aria-pressed="${i === Number(field.value)}">${avatar(i)}</button>`
      )
      .join('');
  }
  toggle.setAttribute('aria-expanded', String(open));
  form.classList.toggle('choosingAvatar', open);
  grid.hidden = !open;
  if (!open) toggle.focus({ preventScroll: true });
}
