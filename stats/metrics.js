// The dashboard reads the same public summaries as the standings. Only
// aggregated numbers are kept here, never room hosts or invitation codes.
const isCount = (n) => Number.isSafeInteger(n) && n >= 0;
const fields = ['profiles', 'registered', 'joinedToday', 'riders', 'active', 'today', 'week'];
const validDay = (d) => {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !isCount(d.riders) || !isCount(d.runs)) return false;
  const time = Date.parse(d.date + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === d.date;
};
export function summary(data) {
  if (
    !data ||
    !isCount(data.at) ||
    !Number.isFinite(new Date(data.at).getTime()) ||
    !fields.every((k) => isCount(data[k])) ||
    !Array.isArray(data.days) ||
    data.days.length !== 7 ||
    !data.days.every(
      (d, i) => validDay(d) && (!i || Date.parse(d.date) - Date.parse(data.days[i - 1].date) === 86400000)
    ) ||
    !Array.isArray(data.countries)
  )
    throw Error('Invalid activity summary');
  return {
    at: data.at,
    ...Object.fromEntries(fields.map((k) => [k, data[k]])),
    days: data.days.map(({ date, riders, runs }) => ({ date, riders, runs })),
    countries: data.countries
      .filter((x) => x && /^[A-Z]{2}$/.test(x.country) && isCount(x.riders) && x.riders >= 3)
      .map(({ country, riders }) => ({ country, riders }))
      .sort((a, b) => b.riders - a.riders),
  };
}
export async function catalogue(read) {
  let after = '',
    races = 0,
    meets = 0,
    occupied = 0;
  const seen = new Set();
  // Bound requests even if the directory changes while paging.
  for (let page = 0; page < 10; page++) {
    const response = await read(after);
    if (!Array.isArray(response?.rooms) || typeof response.more !== 'boolean') throw Error('Missing rooms');
    for (const entry of response.rooms) {
      if (
        !entry ||
        !/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(entry.code) ||
        !isCount(entry.track) ||
        entry.track > 4 ||
        !isCount(entry.seats) ||
        entry.seats < 1 ||
        entry.seats >= (entry.track === 4 ? 20 : 4)
      )
        throw Error('Unexpected public room');
      if (seen.has(entry.code)) continue;
      seen.add(entry.code);
      if (entry.track === 4) meets++;
      else races++;
      occupied += entry.seats;
    }
    const result = { total: races + meets, meets, races, occupied, more: response.more };
    if (!response.more || page === 9) return result;
    const next = response.rooms[response.rooms.length - 1]?.code;
    if (!next || next <= after) throw Error('Missing room cursor');
    after = next;
  }
}
export function plural(n, one, two, many) {
  if (n % 100 >= 11 && n % 100 <= 14) return many;
  const x = n % 10;
  return x === 1 ? one : x >= 2 && x <= 4 ? two : many;
}
export function weekFile(days) {
  return (
    '\uFEFFДата (Екатеринбург);Игроки;Заезды\r\n' +
    days.map((d) => [d.date, d.riders, d.runs].join(';')).join('\r\n') +
    '\r\n'
  );
}
