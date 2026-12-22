import { catalogue, plural, summary, weekFile } from './metrics.js';

const api = 'https://baltym-drift-results.ilyachet57.chatgpt.site/api/';
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('ru-RU');
const labelPlayers = (n) => plural(n, 'игрок', 'игрока', 'игроков');
const node = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
const shortTime = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Yekaterinburg',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
const fullDate = new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const names =
  typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['ru'], { type: 'region' }) : null;
let current = null,
  field = 'riders',
  selected = null,
  pending = false,
  timer,
  nextSummaryExpiry = 0,
  nextRoomExpiry = 0;
const tabs = document.querySelectorAll('[data-field]');
function drawDay() {
  const item = current.days.find((d) => d.date === selected) || current.days[6];
  const date = fullDate.format(new Date(item.date + 'T00:00:00Z'));
  const caption =
    fmt(item.riders) +
    ' ' +
    labelPlayers(item.riders) +
    ' · ' +
    fmt(item.runs) +
    ' ' +
    plural(item.runs, 'заезд', 'заезда', 'заездов');
  $('selected').replaceChildren(node('strong', date), node('span', caption));
  for (const button of $('barsChart').children)
    button.setAttribute('aria-pressed', String(button.dataset.day === item.date));
}
function chart() {
  for (const t of tabs) t.setAttribute('aria-pressed', String(t.dataset.field === field));
  if (!current) return;
  const days = current.days,
    top = Math.max(1, ...days.map((d) => d[field]));
  const focus = document.activeElement?.dataset.day;
  const bars = days.map((d) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.day = d.date;
    const name = fullDate.format(new Date(d.date + 'T00:00:00Z'));
    const text = field === 'riders' ? 'Игроки' : 'Заезды';
    button.setAttribute('aria-label', name + ', ' + text.toLowerCase() + ' ' + d[field]);
    const bar = document.createElement('i');
    bar.style.setProperty('--level', d[field] / top);
    bar.classList.toggle('empty', d[field] === 0);
    const n = d[field];
    const short =
      n >= 1e6 ? fmt(Math.floor(n / 1e6)) + 'М' : n >= 10000 ? fmt(Math.floor(n / 1000)) + 'к' : fmt(n);
    bar.append(node('b', short));
    const time = node('time', d.date.slice(8) + '.' + d.date.slice(5, 7));
    time.dateTime = d.date;
    button.append(bar, time);
    button.onclick = () => {
      selected = d.date === days[6].date ? null : d.date;
      drawDay();
    };
    return button;
  });
  $('barsChart').replaceChildren(...bars);
  drawDay();
  if (focus) bars.find((b) => b.dataset.day === focus)?.focus({ preventScroll: true });
}
for (const t of tabs)
  t.onclick = () => {
    field = t.dataset.field;
    chart();
  };

function render(data) {
  current = data;
  nextSummaryExpiry = Date.now() + 90000;
  $('active').dataset.wide = String(data.active >= 100);
  if (!data.days.some((d) => d.date === selected)) selected = null;
  $('status').textContent = 'Обновлено в ' + shortTime.format(data.at) + ' · ЕКБ';
  $('dot').className = 'live';
  $('warning').hidden = true;
  $('unit').textContent = labelPlayers(data.active);
  for (const id of ['active', 'today', 'week', 'riders', 'profiles', 'registered', 'joinedToday'])
    $(id).textContent = fmt(data[id]);
  chart();
  $('export').disabled = false;
  const rows = data.countries.map((d) => {
    const row = document.createElement('li');
    row.append(node('span', names?.of(d.country) || d.country), node('b', fmt(d.riders)));
    row.style.setProperty('--value', (100 * d.riders) / data.countries[0].riders + '%');
    return row;
  });
  if (!rows.length) rows.push(node('li', 'Пока нет стран с тремя игроками'));
  $('countries').replaceChildren(...rows);
}
function renderRooms(data) {
  nextRoomExpiry = data ? Date.now() + 90000 : 0;
  const suffix = data?.more ? '+' : '';
  for (const id of ['rooms', 'races', 'meets'])
    $(id).textContent = data ? fmt(data[id === 'rooms' ? 'total' : id]) + suffix : '—';
  $('occupied').textContent = data?.occupied
    ? fmt(data.occupied) + suffix + ' ' + plural(data.occupied, 'участник', 'участника', 'участников')
    : '';
  $('publicNote').textContent = !data
    ? 'Нет свежих данных о комнатах.'
    : data.more
      ? 'Показаны первые доступные комнаты.'
      : 'Только комнаты со свободными местами.';
}
function stale() {
  nextSummaryExpiry = 0;
  $('dot').className = '';
  $('active').textContent = '—';
  $('unit').textContent = '';
  $('warning').hidden = false;
  $('status').textContent = current ? 'Сводка на ' + shortTime.format(current.at) + ' · ЕКБ' : 'Нет связи';
}
async function request(path, signal) {
  const response = await fetch(api + path, { signal, credentials: 'omit', cache: 'no-store' });
  if (!response.ok) throw Error('Status ' + response.status);
  return response.json();
}
async function refresh() {
  if (pending || document.hidden) return;
  // Safari can suspend the page in the background. Expire each source before showing it again.
  if (nextSummaryExpiry && Date.now() >= nextSummaryExpiry) stale();
  if (nextRoomExpiry && Date.now() >= nextRoomExpiry) renderRooms(null);
  pending = true;
  clearTimeout(timer);
  $('refresh').disabled = true;
  $('refresh').setAttribute('aria-busy', 'true');
  const ctrl = new AbortController();
  const limit = setTimeout(() => ctrl.abort(), 12500);
  try {
    await Promise.all([
      request('v1?view=players', ctrl.signal).then(summary).then(render).catch(stale),
      catalogue((after) => request('radio?kind=all' + (after ? '&after=' + after : ''), ctrl.signal))
        .then(renderRooms)
        .catch(() => renderRooms(null)),
    ]);
  } finally {
    clearTimeout(limit);
    pending = false;
    $('refresh').disabled = false;
    $('refresh').setAttribute('aria-busy', 'false');
    if (!document.hidden) timer = setTimeout(refresh, 60000);
  }
}
$('refresh').onclick = refresh;
$('export').onclick = () => {
  if (!current) return;
  const url = URL.createObjectURL(new Blob([weekFile(current.days)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'baltym-' + current.days[0].date + '_' + current.days[6].date + '.csv';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else refresh();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refresh();
});
window.addEventListener('online', refresh);
refresh();
