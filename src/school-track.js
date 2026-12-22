import { TRACKS, Track, ROUTES } from './tracks.js';

export const GATES = [
  { s: 26, x: 3 },
  { s: 65, x: -3 },
  { s: 104, x: 3 },
];
export const STOP = { from: 55, to: 73, mid: 64 };
export const LESSONS = [
  {
    name: 'Чувство газа',
    short: 'Темп',
    icon: 'timer',
    track: 0,
    spawn: 0,
    finish: 116,
    limit: 19,
    goal: 'Держи 38–48 км/ч в течение 2,5 секунды.',
    tip: 'Разгонись до 42 км/ч. На плавной педали сдвинь палец вниз, с кнопкой газа делай короткие паузы.',
    gold: 'Три звезды за ровные 43 км/ч.',
  },
  {
    name: 'Точка торможения',
    short: 'Тормоз',
    icon: 'hand',
    track: 0,
    spawn: 0,
    finish: 94,
    limit: 19,
    goal: 'Набери 40 км/ч и остановись в бирюзовой рамке.',
    tip: 'По команде отпусти газ и нажми тормоз. На льду колёсам нужно время, чтобы погасить скорость.',
    gold: 'Три звезды за остановку в 2 м от центра или ближе.',
  },
  {
    name: 'Рулёжка',
    short: 'Створы',
    icon: 'steer',
    track: 0,
    spawn: 0,
    finish: 115,
    limit: 24,
    goal: 'Проедь три створа на скорости 24–60 км/ч.',
    tip: 'Держи около 35 км/ч. Целься в центр. Верни руль прямо, пока кузов ещё смещается.',
    gold: 'Три звезды за отклонение до 85 см в каждом створе.',
  },
  {
    name: 'Постановка',
    short: 'Дуга',
    icon: 'tire',
    track: 0,
    spawn: 54,
    finish: 156,
    speed: 12,
    limit: 12,
    goal: 'Держи правый занос под углом 15–45° в течение 1,3 секунды.',
    tip: 'Газ и руль вправо. На 20° прикрой газ. Если угол растёт за 35°, плавно распускай руль.',
    manual:
      'Старт с хода. Газ и вправо на 0,4 секунды. Распусти руль и прикрой газ на 15°. По инерции угол ещё вырастет.',
    gold: 'Три звезды при среднем отклонении от 28° до 4,5° после входа.',
  },
  {
    name: 'Перекладка',
    short: 'Связка',
    icon: 'route',
    track: 1,
    spawn: 629,
    finish: 706,
    speed: 12.5,
    limit: 9,
    goal: 'Поставь на 18° вправо и за 3,3 секунды переложи на 12° влево.',
    tip: 'Старт с хода. Набери угол вправо. На 18° переведи руль влево и поймай второй занос газом.',
    manual:
      'Старт с хода. Газ и вправо на полсекунды. Сразу поверни влево. Кузов ещё докрутится вправо и переложится.',
    gold: 'Три звезды за плавную связку быстрее 1,8 с.',
  },
  {
    name: 'В дверь',
    short: 'В паре',
    icon: 'users',
    track: 0,
    spawn: -17,
    finish: 315,
    limit: 38,
    partner: 1,
    goal: 'Собери 1,5 секунды синхронного дрифта в пределах 4 м.',
    tip: 'Следуй за Искрой. Держи одинаковое направление заноса. Сближайся газом и оставляй место для перекладки.',
    gold: 'Три звезды за средний зазор до 1,25 м без касаний.',
  },
];
export function schoolLink(hash) {
  const found = /^#school(?:=([0-5]))?$/.exec(hash);
  return found ? { index: found[1] === undefined ? undefined : Number(found[1]) } : null;
}
const layouts = [];
let straight;
export function schoolTrack(i) {
  if (layouts[i]) return layouts[i];
  const lesson = LESSONS[i];
  if (!lesson) return null;
  // A measured straight on a separate section of ice. Never insert an
  // extra online course or change the length of an existing lap.
  if (i < 3 && !straight)
    straight = new Track(0, {
      ...ROUTES[0],
      name: 'Учебный лёд',
      width: 29,
      points: [
        [0, 80],
        [0, 30],
        [0, -20],
        [0, -70],
        [0, -108],
        [14, -142],
        [61, -148],
        [104, -120],
        [112, -52],
        [108, 23],
        [102, 103],
        [61, 147],
        [13, 138],
        [0, 117],
      ],
    });
  const base = i < 3 ? straight : TRACKS[lesson.track];
  return (layouts[i] = Object.assign(Object.create(base), { school: { ...lesson, index: i }, clips: [] }));
}
export function schoolStars(data) {
  return LESSONS.map((_, i) => (Number.isInteger(data?.[i]) && data[i] > 0 && data[i] <= 3 ? data[i] : 0));
}
export function saveLesson(profile, run) {
  if (!run.done || !run.success || !run.school) return false;
  const i = run.school.index;
  const changed = profile.school[i] < run.stars;
  profile.school[i] = Math.max(profile.school[i], run.stars);
  return changed;
}
