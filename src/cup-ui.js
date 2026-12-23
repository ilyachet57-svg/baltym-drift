import { ceremony } from './cup-board.js';
import { icon } from './icons.js';
import { panel, action } from './menu.js';
import { CUP_TRACKS } from './cup-course.js';
import { CUP_PILOTS } from './cup-drivers.js';
import { CUT, FILL, OMT, ROUNDS, qualifyingMark } from './cup-series.js';
import { mark, heatName, instruction, turnName, scheme } from './cup-guide.js';

const level = (i) => ['новичок', 'профи', 'мастер'][i];
const pilot = (i) => (i === -1 ? 'Ты' : CUP_PILOTS[i].name);
const label = (i) => '№' + CUP_PILOTS[i].number + ' ' + pilot(i);
const small = (id, text, ic = '') =>
  '<button class="cupMinor" data-action="' + id + '">' + (ic ? icon(ic) : '') + text + '</button>';
const pick = (id, i, chosen, html, attr = '') =>
  '<button data-action="' +
  id +
  '" data-value="' +
  i +
  '" aria-pressed="' +
  (i === chosen) +
  '" ' +
  attr +
  '>' +
  html +
  '</button>';
const parts = ['Траектория', 'Угол', 'Стиль'];
const chase = ['Близость', 'Синхронность', 'Линия', 'Угол'];
const role = (cup) => (cup.lead ? 'Лидер' : 'Погоня');
const guide = (id, text, ic) => action(id, text, ic, 'secondary');
const back = () => small('cup-brief', 'К конфигу', 'prev');

function zones(p, selected, filled) {
  return (
    '<div class="cupMarks">' +
    p.zones
      .map((z) => {
        const i = z.index;
        const attr = 'style="--tone:' + z.color + '" aria-label="' + z.label + ' · ' + instruction(z) + '"';
        return filled
          ? '<span ' +
              attr +
              '>' +
              z.label +
              '<b>' +
              (filled[i] === null ? '—' : filled[i] + '%') +
              '</b></span>'
          : pick('cup-mark', i, selected, z.label, attr);
      })
      .join('') +
    '</div>'
  );
}

export function briefing(t, selected, record, target) {
  const p = t.cup,
    z = p.zones[selected];
  const switches = p.switches.length;
  const tabs =
    '<div class="cupTracks">' +
    CUP_TRACKS.map((a, i) =>
      pick('cup-track', i, t.id, '<small>0' + (i + 1) + '</small>' + a.cup.label)
    ).join('') +
    '</div>';
  const chart =
    '<div class="cupChart"><div class="cupLegend"><b>' +
    t.name +
    '</b><span>' +
    p.length +
    ' м · ' +
    p.angle +
    '°</span></div>' +
    scheme(t, selected) +
    '<div class="cupLegend"><span>Постановка ' +
    turnName(p.first) +
    '</span><span>' +
    (switches ? switches + (switches === 1 ? ' перекладка' : ' перекладки') : 'Одна дуга') +
    '</span></div></div>';
  const recordLine =
    '<span>Рекорд <b>' +
    (record.best ? mark(record.best) : '—') +
    '</b></span>' +
    small('cup-stats', 'Зачёт', 'trophy') +
    small('cup-awards', 'Награды', 'star') +
    small('daily', 'Задания', 'flag') +
    '<span class="cupPlacing">' +
    (record.wins
      ? 'Побед · ' + record.wins
      : record.place
        ? 'Лучшее место · ' + record.place
        : 'ТОП-4 · боты') +
    '</span>';
  const call = target
    ? '<div class="cupChallenge">' +
      icon('flag') +
      '<span>Вызов друга · ' +
      target.map(mark).join(' / ') +
      '</span></div>'
    : '';
  return panel(
    'Кубок Балтыма',
    tabs +
      '<div class="cupSplit"><div class="cupRoute">' +
      chart +
      zones(p, selected) +
      '<div class="cupHint" aria-live="polite" style="--tone:' +
      z.color +
      '"><b>' +
      z.label +
      '</b><span>' +
      instruction(z) +
      '</span></div></div>' +
      '<div class="cupIntro">' +
      call +
      '<div class="cupHeading"><strong>Квалификация</strong>' +
      small('cup-rules', 'Судейка', 'help') +
      '</div>' +
      '<div class="cupScales">' +
      parts.map((n, i) => '<span><b>' + [40, 40, 20][i] + '</b>' + n + '</span>').join('') +
      '</div>' +
      '<p>В зачёт идёт лучшая из двух попыток. Набери от ' +
      CUT +
      ' баллов и возьми хотя бы ' +
      FILL +
      '% одной зоны в том же проезде.</p>' +
      '<div class="cupRecord">' +
      recordLine +
      '</div>' +
      '<div class="cupGo">' +
      '<div class="actions cupFormats">' +
      action('cup-qual', 'На квалу', 'flag') +
      guide('qual-open', 'Квала · турнир', 'users') +
      '</div>' +
      '<div class="actions">' +
      guide('cup-demo', 'Показ', 'play') +
      guide('cup-train', 'Тренировка', 'steer') +
      '</div></div></div></div>',
    'cupSheet cupBrief'
  );
}

export function regulations() {
  return panel(
    'Судейское задание',
    '<div class="cupRuleText"><h3>Квала · две попытки</h3>' +
      '<p>В зачёт идёт проезд от ' +
      CUT +
      ' баллов с заполнением хотя бы одной зоны от ' +
      FILL +
      '%. Незачётная попытка не даёт рекорда и приносит ноль при посеве и в дуэли.</p>' +
      '<p>Разгоняйся от старта. На разметке «3–2–1» ставь машину в занос у последнего конуса. Белый пунктир ведёт центр машины. Синие стрелки показывают, где перекладывать.</p>' +
      '<h3>40 · траектория</h3>' +
      '<p><b class="oz">OZ · внешка.</b> Веди задний бампер по штриховке от входа до выхода. Длинные зоны весят в полтора раза больше точечных.</p>' +
      '<p><b class="ic">IC · внутренний клип.</b> Подведи передний угол бампера как можно ближе к конусу. Перерезал клип — потерял баллы.</p>' +
      '<p><b class="tg">TG · Touch & Go.</b> Достаточно один раз точно коснуться кормой жёлтой зоны.</p>' +
      '<h3>40 · угол &nbsp; / &nbsp; 20 · стиль</h3>' +
      '<p>Вези заданный угол по всей дуге. Держи темп и перекладывайся одним движением. Наказуемы поздняя постановка, суета рулём, долгое висение на ручнике и удары в бруствер.</p>' +
      '<p><b>Зеро</b> за разворот, вылет, остановку, пропуск постановки, затяжной распрям или оппозит. Перекладка в синей зоне не считается распрямом.</p>' +
      '<h3>ТОП-4 · парные баттлы</h3>' +
      '<p>Лучшая попытка определяет посев, при равенстве решает вторая. Первый едет с четвёртым, второй с третьим. Победители едут за кубок, остальные спорят за бронзу.</p>' +
      '<p>Два проезда со сменой ролей. Лидер едет по заданию квалы. В погоне поджимай в дверь и зеркаль лидера. Близость даёт 40 баллов, синхронность 30, линия 20 и угол 10.</p>' +
      '<p>Притирка допустима. За обгон, потерю лидера или сильный удар по нему — зеро. Блокировка соперника резким торможением тоже обнуляет проезд. Одиночное зеро даёт сопернику 100 баллов.</p>' +
      '<p>Складываем два проезда. Разница до ' +
      OMT +
      ' баллов включительно — ОМТ, ещё одна пара. При полной ничьей после ОМТ решает посев.</p>' +
      '<h3>С друзьями · онлайн-турнир</h3>' +
      '<p>После второй попытки ведущий может запустить сетку. При четырёх участниках первый едет с четвёртым, второй с третьим. При трёх победитель квалы выходит прямо в финал. В каждом раунде судьи сравнивают новые проезды по зонам.</p>' +
      '<p>Пригласи до трёх друзей. Два старта на одном конфиге, у каждого свободный лёд и 90 секунд на попытку. Лучший проезд определяет место, при равенстве решает второй. Два одинаковых результата делят место. Нажми на баллы в таблице, чтобы посмотреть зоны.</p>' +
      '<p>Это правила Кубка Балтыма. Соперники в сетке — боты. Другу можно отправить свою квалу и сравнить два проезда по ссылке. В личном зачёте сохраняется твой лучший проезд. Чтобы попасть в общую таблицу, выбери «Мой ник» в профиле.</p></div>' +
      guide('cup-back', 'К конфигу', 'prev'),
    'cupSheet cupRules',
    'cup-back'
  );
}

const fixes = {
  'Нет постановки': 'Начни постановку чуть раньше. У последнего конуса машина уже должна идти боком.',
  Разворот: 'Чуть раньше лови угол контррулением. Не перекручивай за 79°.',
  Распрям: 'Поддерживай скольжение газом. Перекладывайся у синих стрелок.',
  'Распрям в погоне': 'Повторяй угол лидера и не распрямляйся на дуге.',
  Оппозит: 'Машина долго шла не в ту сторону. Меняй угол на синих стрелках.',
  'Вылет в бруствер': 'Сбрось скорость до постановки и оставь запас для кормы.',
  'Обгон лидера': 'Держись у задней двери и не выезжай перед лидером.',
  'Удар по лидеру': 'Сокращай зазор плавнее. Оставь место для перекладки.',
  'Отстал от лидера': 'Разгоняйся вместе с лидером и не отпускай его после постановки.',
  'Блокировка преследователя': 'Веди ровно. Не оттормаживайся резко перед преследователем.',
  Остановка: 'Поддерживай темп до финиша.',
  'Сход с конфига': 'Едь по разметке в сторону финишной арки.',
  Сход: 'Попытка снята.',
};
function feedback(r, run) {
  if (r.zero) return fixes[r.zero] || r.zero;
  if (['live', 'qual', 'train'].includes(run.cup.type) && !qualifyingMark(r))
    return r.score < CUT
      ? 'Вне зачёта. Набери хотя бы ' + CUT + ' балла и заполни одну зону от ' + FILL + '%.'
      : 'Вне зачёта. Заполни хотя бы одну зону на ' + FILL + '%.';
  if (!run.lead) return 'У двери ' + mark(r.close) + ' с · лучшая связка ' + mark(r.best) + ' с';
  if (r.late) return 'Поздняя постановка. Задай угол уже у последнего конуса.';
  if (r.hits) return 'Касания бруствера · ' + r.hits + '. Оставь корме чуть больше места.';
  const i = r.fills.indexOf(Math.min(...r.fills));
  const z = run.plan.zones[i];
  if (r.fills[i] < 85) return z.label + ' · ' + instruction(z);
  return r.parts[1] < 36
    ? 'Клипы собраны. Удерживай ' + run.plan.angle + '° дольше на всей дуге.'
    : 'Чистая линия. Держи темп до самой отсечки.';
}
export function breakdown(run, r, pb) {
  const values = run.lead ? [40, 40, 20] : [40, 30, 20, 10];
  const rows = (run.lead ? parts : chase)
    .map(
      (text, i) =>
        '<div><span>' +
        text +
        '</span><i><em style="width:' +
        Math.min(100, (r.parts[i] * 100) / values[i]) +
        '%"></em></i><b>' +
        mark(r.parts[i]) +
        ' <small>/ ' +
        values[i] +
        '</small></b></div>'
    )
    .join('');
  return (
    '<div class="cupRead"><div class="cupScore">' +
    (r.zero
      ? '<strong class="bad">ЗЕРО</strong><b>' + r.zero + '</b>'
      : '<strong>' + mark(r.score) + '</strong><span>/ 100</span>') +
    (pb ? '<b class="pb">Рекорд</b>' : '') +
    '</div>' +
    (r.zero
      ? '<div class="cupBurn">До ошибки · ' + Math.floor(r.progress * 100) + '% конфига</div>'
      : '<div class="cupRows">' + rows + '</div>') +
    (run.lead
      ? zones(
          run.plan,
          -1,
          r.fills.map((n, i) => (r.zero && run.lineJudge.progress < run.plan.zones[i].start - 3 ? null : n))
        )
      : '') +
    '<p class="cupAdvice">' +
    feedback(r, run) +
    '</p></div>'
  );
}
function seeding(series) {
  return (
    '<div class="cupBoard"><div class="cupGridLine"><span>Посев</span><span>Q1</span><span>Q2</span><b>Лучшая</b></div>' +
    series.ranking
      .map(
        ({ driver, scores }, i) =>
          '<div class="cupGridLine ' +
          (driver === -1 ? 'mine' : '') +
          '"><span>' +
          (i + 1) +
          ' · ' +
          pilot(driver) +
          '</span><span>' +
          mark(scores[0]) +
          '</span><span>' +
          mark(scores[1]) +
          '</span><b>' +
          mark(Math.max(...scores)) +
          '</b></div>'
      )
      .join('') +
    '</div>'
  );
}
function qualSummary(series) {
  const { attempts, ranking, target, next } = series;
  const first = attempts.length === 1;
  let html = '';
  if (first)
    html =
      '<h3>Осталась попытка</h3><p>Первый проезд · ' +
      mark(qualifyingMark(attempts[0])) +
      ' в зачёте. Оставим лучший результат.</p>';
  else if (ranking.length)
    html =
      seeding(series) +
      '<p class="cupNext">Полуфинал · ' +
      label(next.rival) +
      ' · бот · ' +
      level(next.rival) +
      '</p>';
  else
    html =
      '<h3>Не прошёл отбор</h3><p>Квала · ' +
      attempts.map((v) => mark(v.score)).join(' / ') +
      '. Нужен проезд от ' +
      CUT +
      ' баллов с заполнением хотя бы одной зоны от ' +
      FILL +
      '%.</p>';
  if (target)
    html +=
      '<p class="duel">' +
      (first
        ? 'Вызов друга'
        : series.duel === 1
          ? 'Ты выиграл дуэль'
          : series.duel === -1
            ? 'Друг выиграл дуэль'
            : 'Ничья в дуэли') +
      ' · ' +
      (first ? '' : mark(series.best) + ' против ') +
      (first ? target.map(mark).join(' / ') : mark(Math.max(...target))) +
      '</p>';
  return html;
}
function battleSummary(series, result) {
  const { match, other, self } = result;
  const { rival, points, verdict, heats } = match;
  const done = !!verdict;
  const outcome =
    verdict === 'omt'
      ? 'ОМТ · перезаезд'
      : !done
        ? 'Меняемся ролями'
        : verdict === 'win'
          ? 'Баттл выигран'
          : 'Баттл проигран';
  const place = ['', 'Кубок твой', 'Серебро', 'Бронза', '4-е место'][series.place];
  let html =
    '<h3>' +
    (place || outcome) +
    '</h3><div class="cupVersus"><span>Ты</span><b>' +
    mark(points[0]) +
    ' <i> / </i> ' +
    mark(points[1]) +
    '</b><span>' +
    pilot(rival) +
    '</span></div>';
  html += heats
    .map(
      (h, i) =>
        '<div class="cupPairRow"><span>' +
        (i + 1) +
        ' · ' +
        role(h.cup) +
        '</span><b>' +
        h.points.map(mark).join(' / ') +
        '</b></div>'
    )
    .join('');
  if (other.zero) html += '<p>' + pilot(rival) + ' получил зеро · ' + other.zero + '</p>';
  if (self.zero && !other.zero) html += '<p>Зеро отдаёт этот проезд сопернику.</p>';
  if (done && series.next && verdict !== 'omt')
    html +=
      '<p class="cupNext">' +
      ROUNDS[series.next.round] +
      ' · ' +
      label(series.next.rival) +
      ' · бот · ' +
      level(series.next.rival) +
      '</p>';
  if (done && match.repeat && points[0] === points[1]) html += '<p>При ничьей после ОМТ решил посев.</p>';
  return html;
}
export function cupResult(run, series) {
  const { cup } = run;
  const practice = run.demo || cup.type === 'train';
  const res = practice ? run.result() : series.result;
  const next = practice ? null : series.next;
  const title = run.demo
    ? cup.buttons
      ? 'Показ · кнопки'
      : 'Показ · линия'
    : cup.type === 'battle'
      ? (cup.repeat ? 'ОМТ' : ROUNDS[cup.round]) + ' · ' + role(cup)
      : heatName(cup);
  const own = breakdown(run, res.self, res.pb);
  let right = '',
    go = '';
  if (practice) {
    right =
      '<h3>' +
      run.track.name +
      '</h3><p>' +
      (run.demo
        ? cup.buttons
          ? 'Проезд на двух пальцах. Слева руль, справа газ или тормоз. Обе педали вместе не нужны.'
          : 'Показ на стоковой ВАЗ-2105. В тренировке ты поедешь на своей машине.'
        : 'Тренировка не тратит попытки. В квале зачтут лучший из двух проездов.') +
      '</p>';
    go =
      action(run.demo ? 'cup-train' : 'cup-qual', run.demo ? 'За руль' : 'На квалу', 'flag') +
      guide(
        run.demo ? 'cup-qual' : 'cup-train',
        run.demo ? 'На квалу' : 'Ещё тренировка',
        run.demo ? 'trophy' : 'reset'
      );
  } else {
    right = cup.type === 'qual' ? qualSummary(series) : battleSummary(series, res);
    const call =
      next?.type === 'qual'
        ? 'Вторая попытка'
        : next
          ? (next.heat === 2 ? 'Заезд 2' : 'Заезд 1') + ' · ' + role(next)
          : 'Новая квала';
    go = action(next ? 'cup-next' : 'cup-qual', call, next ? 'go' : 'reset');
    if (series.attempts.length === 2)
      go +=
        '<div class="cupLinks">' +
        small('cup-link', 'Вызов другу', 'copy') +
        (series.ranking.length ? small('cup-grid', 'Сетка', 'trophy') : '') +
        '</div>';
  }
  return panel(
    title,
    '<div class="cupSplit">' +
      own +
      '<div class="cupSummary">' +
      right +
      '<div class="cupGo">' +
      go +
      '</div></div></div>' +
      '<div class="cupFoot">' +
      back() +
      (cup.type==='qual'||cup.type==='battle' ? small('daily','Задания','flag') : '') +
      (run.demo
        ? small(cup.buttons ? 'cup-demo' : 'cup-buttons', cup.buttons ? 'Линия' : 'На кнопках', 'play')
        : '') +
      (run.hasReplay ? small('replay', 'Повтор', 'play') : '') +
      (run.hasClip ? small('clips', 'Видео', 'film') : '') +
      small('home', 'Меню', 'home') +
      '</div>',
    'cupSheet cupResult',
    '',
    ceremony(res.earned)
  );
}
export function tournament(series) {
  const other = series.parallel;
  const row = (a, b, score, caption) =>
    '<div class="cupHeat"><small>' +
    caption +
    '</small><span>' +
    pilot(a) +
    '</span><b>' +
    score +
    '</b><span>' +
    pilot(b) +
    '</span></div>';
  const rows = series.matches.map((m) =>
    row(
      -1,
      m.rival,
      m.heats.length ? m.points.map(mark).join(' / ') : 'VS',
      ROUNDS[m.round] + (m.repeat ? ' · ОМТ' : '')
    )
  );
  rows.splice(
    1,
    0,
    row(
      other.first,
      other.second,
      other.total.map(mark).join(' / '),
      'Второй полуфинал · боты' + (other.repeat ? ' · ОМТ' : '')
    )
  );
  return panel(
    'Сетка ТОП-4',
    '<div class="cupSplit"><div>' +
      seeding(series) +
      '<p class="cupGridNote">Лис — новичок, Ротор — профи, Беркут — мастер. Боты проходят второй полуфинал по тем же правилам.</p></div><div class="cupBracketHeats">' +
      rows.join('') +
      '</div></div>' +
      guide('cup-result', 'Назад', 'prev'),
    'cupSheet cupBracket',
    'cup-result'
  );
}
export function shareFallback() {
  return panel(
    'Вызов другу',
    '<p>Скопируй ссылку. Друг получит этот конфиг и твои две оценки за квалу.</p><input type="text" readonly id="cupShare" aria-label="Ссылка на квалу">' +
      guide('cup-result', 'Назад', 'prev'),
    'cupSheet cupRules',
    'cup-result'
  );
}
