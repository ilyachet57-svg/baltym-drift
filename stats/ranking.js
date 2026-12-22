// The screen is read-only. Never look up a local driver ID, nick or saved
// game. Query only the same public leaderboard visible to all drivers.
export const modes = ['all', 'cup', 'live'];
export const pageSize = 30;
const count = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;

export function filters(search) {
  const values = new URLSearchParams(search);
  const t = values.get('track'),
    mode = values.get('mode'),
    skip = values.get('skip') || '0';
  return {
    track: /^[0-3]$/.test(t || '') ? Number(t) : 0,
    mode: modes.includes(mode) ? mode : 'all',
    skip:
      /^\d{1,7}$/.test(skip) && Number(skip) <= 1000000 && Number(skip) % pageSize === 0 ? Number(skip) : 0,
  };
}
export function query({ track, mode, skip }) {
  return new URLSearchParams({ track, mode, skip }).toString();
}
export const mark = (v) => (v === null ? '—' : v === 0 ? '0' : (v / 10).toFixed(1).replace('.', ','));
export function report(data, params, kit) {
  const fail = () => {
    throw Error('Нет подтверждённых данных Кубка');
  };
  const t = data?.totals;
  if (
    data?.cup !== 1 ||
    data.size !== pageSize ||
    query(data) !== query(params) ||
    !t ||
    !count(t.pilots) ||
    !count(t.series) ||
    !count(t.attempts) ||
    t.series < t.pilots ||
    t.attempts < t.series ||
    t.attempts > 2 * t.series ||
    !Array.isArray(data.rows) ||
    data.rows.length !== Math.min(pageSize, Math.max(0, t.pilots - params.skip))
  )
    fail();
  const ids = new Set();
  const rows = data.rows.map((r, i) => {
    const seq = i + params.skip + 1;
    if (
      !r ||
      r.n !== seq ||
      !count(r.place, seq) ||
      !r.place ||
      typeof r.tag !== 'string' ||
      !/^[0-9a-f]{12}$/.test(r.tag) ||
      ids.has(r.tag) ||
      !['cup', 'live'].includes(r.mode) ||
      (params.mode !== 'all' && r.mode !== params.mode) ||
      !count(r.q1, 1000) ||
      !(r.q2 === null || count(r.q2, 1000)) ||
      !r.best ||
      r.best !== Math.max(r.q1, r.q2 || 0) ||
      !count(r.series) ||
      !r.series ||
      !count(r.podiums, r.series) ||
      !count(r.wins, r.podiums) ||
      !count(r.model, kit.cars.length - 1)
    )
      fail();
    ids.add(r.tag);
    const nick =
      typeof r.nick === 'string'
        ? r.nick
            .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '')
            .trim()
            .slice(0, 40)
        : '';
    const avatar = nick && count(r.avatar, kit.avatars.length - 1) ? kit.avatars[r.avatar] : null;
    const honors = kit.awards.filter((a) => count(r[a.key]) && r[a.key] >= a.goal);
    return {
      nick: nick || 'Пилот',
      avatar,
      honors,
      place: r.place,
      best: r.best,
      q1: r.q1,
      q2: r.q2,
      car: kit.cars[r.model],
      mode: r.mode === 'live' ? 'Квала с друзьями' : 'ТОП-4',
      wins: r.wins,
      podiums: r.podiums,
      series: r.series,
      tag: r.tag,
    };
  });
  return { rows, totals: { pilots: t.pilots, series: t.series, attempts: t.attempts } };
}
