// Store only the index of a valid combination. No player-supplied strings in decals or room packets.
const letters = 'АВЕКМНОРСТУХ';
const latin = 'ABEKMHOPCTYX';
export function encodePlate(text) {
  const clean = String(text).toUpperCase().replace(/\s/g, '').replace(/[ABEKMHOPCTYX]/g, c => letters[latin.indexOf(c)]);
  if (!/^[АВЕКМНОРСТУХ]\d{3}[АВЕКМНОРСТУХ]{2}$/.test(clean)) return 0;
  const n = Number(clean.slice(1, 4));
  if (!n) return 0;
  return n + 999 * ([clean[0], clean[4], clean[5]].reduce((id, c) => 12 * id + letters.indexOf(c), 0));
}
export function plateText(cfg) {
  if (!cfg.plate || !cfg.reg) return 'Т' + String(cfg.number).padStart(3, '0') + 'ВТ';
  const n = cfg.reg - 1, code = Math.floor(n / 999);
  return letters[Math.floor(code / 144)] + String(n % 999 + 1).padStart(3, '0') +
    letters[Math.floor(code / 12) % 12] + letters[code % 12];
}
export const regionText = cfg => String(cfg.plate && cfg.area || 196).padStart(2, '0');
