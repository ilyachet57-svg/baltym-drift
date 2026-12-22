import { kit } from './cup-info.js';
import { filters, mark, pageSize, query, report } from './ranking.js';

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const endpoint =
  (local ? 'http://127.0.0.1:8796' : 'https://baltym-drift-results.ilyachet57.chatgpt.site') +
  '/api/v1?view=cup&';
const $ = (id) => document.getElementById(id);
const clock = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Asia/Yekaterinburg',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
const number = (n) => n.toLocaleString('ru-RU');
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}
// Only diagrams and sprites compiled into this build use markup.
// Every player-supplied value, including names, is always plain text.
function artwork(svg, cls) {
  const el = node('span', null, cls);
  el.innerHTML = svg;
  return el;
}
const medals = kit.awards.map((a) => {
  const row = node('div');
  const caption = node('div');
  caption.append(node('b', a.name), node('p', a.detail));
  row.append(artwork(a.art, 'badge'), caption);
  return row;
});
$('awards').append(...medals);
let params = filters(location.search),
  stamp = '',
  lastQuery = '',
  flight,
  timer;
const routes = kit.tracks.map((t, i) => {
  const b = node('button');
  b.type = 'button';
  b.dataset.track = i;
  const label = node('span');
  label.append(node('b', t.label), node('small', t.name));
  b.append(artwork(t.map, 'diagram'), label);
  b.onclick = () => choose({ track: i });
  return b;
});
$('courseList').append(...routes);
const modes = Array.from(document.querySelectorAll('[data-mode]'));
for (const b of modes) b.onclick = () => choose({ mode: b.dataset.mode });
const legend = document.querySelector('.legend');
const cardOwners = new WeakMap();
function pilot(row) {
  const card = node('details', null, 'pilot');
  cardOwners.set(card, row.tag);
  const top = node('summary', null, 'line');
  const place = node('span', row.place, 'place');
  if (row.place <= 3) place.classList.add('rank' + row.place);
  const name = node('span', null, 'nickname'),
    profile = node('span');
  const honor = row.honors.at(-1);
  profile.append(node('b', row.nick), node('small', honor?.name || row.mode));
  const art = row.avatar ? artwork(row.avatar, 'portrait') : node('span', '', 'portrait alias');
  name.append(art, profile);
  top.append(
    place,
    name,
    node('span', number(row.series), 'race'),
    node('span', mark(row.q1)),
    node('span', mark(row.q2)),
    node('strong', mark(row.best)),
    node('i', null, 'chevron')
  );
  const more = node('div', null, 'record');
  const record = node('div', null, 'recordLine');
  record.append(
    node('b', row.nick + ' · ' + row.car + ' · ' + row.mode),
    node(
      'span',
      'Серий ' +
        number(row.series) +
        (params.mode === 'live' ? '' : ' · Подиумов ' + number(row.podiums) + ' · Побед ' + number(row.wins))
    )
  );
  const heading = node('h3', 'На всех конфигах · ' + row.honors.length + ' / ' + kit.awards.length);
  const badges = node('div', null, 'earned');
  for (const item of row.honors) {
    const a = node('span');
    a.append(artwork(item.art, 'badge'), node('b', item.name));
    a.title = item.detail;
    badges.append(a);
  }
  more.append(record, heading, badges);
  card.append(top, more);
  return card;
}
function clearRows() {
  $('rankings').replaceChildren();
  for (const k of ['series', 'pilots', 'attempts']) $(k).textContent = '—';
  legend.hidden = $('hint').hidden = $('empty').hidden = $('paging').hidden = true;
  $('waiting').hidden = false;
  $('status').textContent = 'Запрашиваем данные…';
  $('problem').hidden = true;
  lastQuery = '';
  stamp = '';
}
function selectors() {
  const t = kit.tracks[params.track];
  for (const [i, b] of routes.entries()) b.setAttribute('aria-pressed', String(i === params.track));
  for (const b of modes) b.setAttribute('aria-pressed', String(b.dataset.mode === params.mode));
  $('routeTitle').textContent = t.label + ' · ' + t.metres + ' м · ' + t.angle + '°';
  $('openCup').textContent = params.mode === 'live' ? 'Квала с друзьями ↗' : 'На квалу ↗';
  $('openCup').href = '../#' + (params.mode === 'live' ? 'qual' : 'cup') + '=' + params.track;
}
function render(data) {
  const { rows, totals } = data;
  const old = [...$('rankings').children];
  const open = new Set(old.filter((el) => el.open).map((el) => cardOwners.get(el)));
  const focus = cardOwners.get(document.activeElement?.closest('.pilot'));
  let nextFocus;
  const cards = rows.map((row) => {
    const card = pilot(row);
    card.open = open.has(row.tag);
    if (row.tag === focus) nextFocus = card;
    return card;
  });
  $('rankings').replaceChildren(...cards);
  if (nextFocus) nextFocus.firstElementChild.focus({ preventScroll: true });
  for (const k of ['series', 'pilots', 'attempts']) {
    $(k).textContent = number(totals[k]);
    $(k).classList.toggle('long', totals[k] >= 10000);
  }
  $('waiting').hidden = $('problem').hidden = true;
  legend.hidden = $('hint').hidden = !rows.length;
  $('empty').hidden = !!rows.length;
  $('paging').hidden = totals.pilots <= pageSize;
  $('range').textContent =
    number(params.skip + 1) + '–' + number(params.skip + rows.length) + ' из ' + number(totals.pilots);
  $('back').disabled = params.skip === 0;
  $('next').disabled = params.skip + rows.length >= totals.pilots;
  stamp = clock.format(Date.now());
  $('status').textContent = 'Обновлено в ' + stamp + ' · ЕКБ';
  lastQuery = query(params);
}
async function load(toTable = false) {
  clearTimeout(timer);
  flight?.abort();
  selectors();
  const key = query(params);
  if (key !== lastQuery) clearRows();
  const ctrl = (flight = new AbortController());
  const limit = setTimeout(() => ctrl.abort(), 12500);
  $('pilotList').setAttribute('aria-busy', 'true');
  $('refresh').disabled = true;
  $('refresh').setAttribute('aria-busy', 'true');
  try {
    const r = await fetch(endpoint + key, { credentials: 'omit', cache: 'no-store', signal: ctrl.signal });
    if (!r.ok) throw Error('Network');
    const raw = await r.json();
    if (flight !== ctrl) return;
    const data = report(raw, params, kit);
    if (!data.rows.length && params.skip) {
      params.skip = 0;
      history.replaceState(null, '', '?' + query(params));
      return load(toTable);
    }
    render(data);
    if (toTable) $('heading').scrollIntoView({ block: 'start' });
  } catch {
    if (flight !== ctrl) return;
    $('waiting').hidden = true;
    $('problem').hidden = false;
    $('status').textContent = stamp ? 'Снимок на ' + stamp + ' · ЕКБ' : 'Нет связи';
  } finally {
    clearTimeout(limit);
    if (flight === ctrl) {
      flight = null;
      $('pilotList').setAttribute('aria-busy', 'false');
      $('refresh').removeAttribute('disabled');
      $('refresh').setAttribute('aria-busy', 'false');
      if (!document.hidden) timer = setTimeout(() => load(), 90000);
    }
  }
}
function choose(next) {
  const selection = { ...params, skip: 0, ...next };
  if (query(selection) === query(params)) return;
  params = selection;
  history.pushState(null, '', '?' + query(params));
  load('skip' in next);
}
$('refresh').onclick = $('retry').onclick = () => load();
$('next').onclick = () => choose({ skip: params.skip + pageSize });
$('back').onclick = () => choose({ skip: Math.max(0, params.skip - pageSize) });
window.addEventListener('popstate', () => {
  params = filters(location.search);
  load();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else if (!flight) load();
});
window.addEventListener('online', () => {
  if (!flight && !document.hidden) load();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted && !flight) load();
});
load();
