import { clamp } from './math.js';
import { tuneValues } from './tuning.js';

import { AXLES, BASE, dimensions } from './dimensions.js';

export const CARS = [
  {
    id: '2105',
    name: 'Пятёрка',
    motor: '1.6',
    hp: 116,
    mass: 1010,
    front: 0.535,
    inertia: 1230,
    note: 'Лёгкая и отзывчивая',
    color: 0,
    number: 66,
  },
  {
    id: '2106',
    name: 'Шестёрка',
    motor: '1.7',
    hp: 128,
    mass: 1060,
    front: 0.55,
    inertia: 1340,
    note: 'Тяга на выходе из дуги',
    color: 2,
    number: 96,
  },
  {
    id: '2104',
    name: 'Четвёрка',
    motor: '1.8',
    hp: 135,
    mass: 1130,
    front: 0.506,
    inertia: 1530,
    note: 'Держит длинный занос',
    color: 5,
    number: 74,
  },
  {
    id: '2101', name:'Копейка', motor:'1.5', hp:105,
    mass:965, front:0.54, inertia:1160, note:'Лёгкая постановка, быстрые перекладки',
    color:4, number:1,
  },
];
export const PAINT = [
  ['Пламя', 0xf03217],
  ['Фарфор', 0xece6ce],
  ['Лазурь', 0x0a7bcc],
  ['Мята', 0x10bbb1],
  ['Лимон', 0xffbe12],
  ['Хвоя', 0x126056],
  ['Баклажан', 0x7c39bd],
  ['Графит', 0x252831],
  ['Вишня', 0x801e36],
  ['Мандарин', 0xff740e],
  ['Мёд', 0xd79636],
  ['Песок', 0xd2b18c],
  ['Ландыш', 0x9bd841],
  ['Тайга', 0x24784a],
  ['Аквамарин', 0x47e2ce],
  ['Иней', 0x95d6ef],
  ['Раскат', 0x2d4be4],
  ['Ночная синь', 0x142758],
  ['Сирень', 0xb28be7],
  ['Фуксия', 0xd81c82],
  ['Коралл', 0xff7c82],
  ['Первый снег', 0xf6faff],
  ['Сталь', 0x8394ae],
  ['Уголь', 0x101017],
];
export const PARTS = [
  {
    key: 'tires',
    title: 'Резина',
    desc: 'Зацеп на льду',
    levels: ['Зимний шип', 'Ралли шип', 'Двойной шип', 'Лёд Спорт'],
    icon: 'tire',
  },
  {
    key: 'rack',
    title: 'Выворот',
    desc: 'Больше угол и быстрее руль',
    levels: [43, 49, 55, 61],
    unit: '°',
    icon: 'steer',
  },
  {
    key: 'engine',
    title: 'Мотор',
    desc: 'Мощность и отклик на газ',
    levels: [0, 19, 43, 74],
    unit: ' л.с.',
    icon: 'engine',
  },
  {
    key: 'springs',
    title: 'Подвеска',
    desc: 'Меньше крен на перекладках',
    levels: ['Спорт', 'Газомасло', 'Койловеры', 'Кольцо'],
    icon: 'spring',
  },
];
export const STYLES = [
  {
    key: 'vinyl',
    title: 'Ливрея',
    levels: ['Урал 66', 'Полоса', 'Чистый кузов', 'Северное сияние'],
    costs: [0, 0, 0, 500],
  },
  {
    key: 'wheels',
    title: 'Диски',
    levels: ['Белый ралли', 'Графит', 'Бронза', 'Турбина', 'Штампы R13', 'Сакура • 5', 'Арктика • 12'],
    costs: [0, 0, 300, 600, 0, 850, 1100],
  },
  { key: 'wing', title: 'Спойлер', levels: ['Лип', 'Без спойлера', 'Крыло', 'Утиный хвост', 'Двухъярусный'], costs: [0, 0, 450, 700, 1250] },
  { key: 'lights', title: 'Свет', levels: ['Тёплый', 'Ксенон', 'Ралли'], costs: [0, 0, 400] },
  { key: 'kit', title: 'Обвесы', levels: ['Заводской', 'Стрит', 'Тайм-аттак', 'Снежное ралли'], costs: [0, 650, 1550, 1150] },
  { key: 'shell', title: 'Кузов', levels: ['Заводской', 'Чёрные арки', 'В цвет кузова', 'Широкий кузов'], costs: [0, 550, 850, 1450] },
  { key: 'steering', title: 'Рули', levels: ['Базовый', 'Ретро • орех', 'Спорт • алый', 'Айс • белый'], costs: [0, 500, 700, 900] },
  { key: 'knob', title: 'Ручки КПП', levels: ['Заводская', 'Янтарь', 'Алюминий', 'Самурай'], costs: [0, 200, 320, 480] },
  { key: 'gloves', title: 'Перчатки', levels: ['Графит', 'Огонь', 'Лёд', 'Лайм', 'Сакура'], costs: [0, 250, 300, 350, 400] },
  { key: 'plate', title: 'Номера', levels: ['По стартовому №', 'Свой номер', 'Чёрная серия', 'Золото'], costs: [0, 300, 550, 900] },
  { key: 'tow', title: 'Петли', levels: ['Штатные', 'Красные', 'Жёлтые'], costs: [0, 100, 100] },
  { key: 'strip', title: 'Полоса', levels: ['Штатная', 'Балтым', 'Дай угла', 'Зимний корч'], costs: [0, 100, 100, 100] },
  { key: 'leverSkin', title: 'Ручник', levels: ['Штатный', 'Лёд · синий', 'Золото · бордо'], costs: [0, 100, 200] },
  { key: 'shiftSkin', title: 'Кулиса', levels: ['Штатная', 'Лёд · синяя', 'Золото · бордо'], costs: [0, 100, 200] },
];
export const DEFAULT_CONFIG = {
  tires: 0,
  rack: 0,
  engine: 0,
  springs: 0,
  flywheel: 0,
  shifter: 0,
  hydro: 0,
  strip: 0,
  tow: 0,
  leverSkin: 0,
  shiftSkin: 0,
  vinyl: 0,
  wheels: 0,
  wing: 0,
  lights: 0,
  kit: 0,
  shell: 0,
  steering: 0,
  knob: 0,
  gloves: 0,
  plate: 0,
  reg: 0,
  area: 196,
  paint: 0,
  model: 0,
  number: 66,
};
export function cleanConfig(raw = {}) {
  const cfg = { ...DEFAULT_CONFIG };
  if(Number.isInteger(raw?.detail)&&raw.detail>=0&&raw.detail<=2097151)cfg.detail=raw.detail;
  const index = (n, max) => (Number.isInteger(n) ? clamp(n, 0, max) : 0);
  cfg.model = index(raw?.model, CARS.length - 1);
  cfg.number = clamp(index(raw?.number ?? 66, 99), 1, 99);
  cfg.reg = index(raw?.reg, 12 ** 3 * 999);
  cfg.area = index(raw?.area, 999) || 196;
  cfg.paint = index(raw?.paint, PAINT.length - 1);
  for (const key of ['flywheel','shifter','hydro']) cfg[key] = index(raw?.[key], 1);
  for (const p of [...PARTS, ...STYLES]) cfg[p.key] = index(raw?.[p.key], p.levels.length - 1);
  return cfg;
}
export function vehicleSpec(config) {
  const cfg = cleanConfig(config),
    car = CARS[cfg.model],
    shell = dimensions(cfg.model),
    tune = tuneValues(config?.tune);
  return {
    ...car,
    flywheel: cfg.flywheel,
    shifter: cfg.shifter,
    hydro: cfg.hydro,
    tune,
    bodyOffset: shell.center - AXLES[0] - BASE * (1 - car.front),
    bodyLength: shell.length,
    hp: Math.round((car.hp + PARTS[2].levels[cfg.engine])*(1+tune.boost/100)),
    mu: (0.674 + 0.049 * cfg.tires)*(1-(tune.pressure-180)*0.00055),
    lock: PARTS[1].levels[cfg.rack]+tune.lockTrim,
    rackRate: 265 + 30 * cfg.rack + (tune.caster-40)*0.38,
    stiffness: (1 + 0.18 * cfg.springs)*(1+tune.rate/100),
    height: 0.487 - 0.032 * cfg.springs + tune.height*0.001,
    trim: cfg.springs,
  };
}
