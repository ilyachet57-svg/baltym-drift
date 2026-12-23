import { invoice } from './hardware.js';
import { clamp } from './math.js';

// Each model owns its setup. These adjustments are local to the driver:
// room packets contain the resulting movement, never private control presets.
export const ADJUSTMENTS = [
  {
    key: 'trail',
    label: 'Возврат руля',
    low: 0,
    high: 100,
    step: 5,
    base: 60,
    unit: '%',
    note: 'В «Сам» определяет, насколько свободно руль следует за передними колёсами.',
  },
  {
    key: 'pedal',
    label: 'Отклик газа',
    low: 0,
    high: 100,
    step: 5,
    base: 50,
    unit: '%',
    note: 'Ниже — точнее малый газ. Выше — быстрее нарастает тяга. Полный газ остаётся полным.',
  },
  {
    key: 'finalDrive',
    label: 'Главная пара',
    low: 350,
    high: 470,
    step: 5,
    base: 410,
    note: 'Больше число — короче передачи и резче разгон.',
  },
  {
    key: 'diff',
    label: 'Блокировка',
    low: 0,
    high: 100,
    step: 5,
    base: 100,
    unit: '%',
    note: 'При 100% задние колёса вращаются вместе. Меньше — мягче выход из заноса.',
  },
  {
    key: 'rearGrip',
    label: 'Зацеп сзади',
    low: -10,
    high: 10,
    step: 1,
    base: 0,
    unit: '%',
    note: 'Больше зацепа — легче удержать хвост. Меньше — проще сорвать заднюю ось.',
  },
  {
    key: 'brakes',
    label: 'Тормоза вперёд',
    low: 50,
    high: 75,
    step: 1,
    base: 60,
    unit: '%',
    note: 'Сдвинь назад для доворачивания на тормозе, вперёд для устойчивости.',
  },
  ...[
    ['camber','Развал',-45,0,5,-15,'°','Передние колёса. Больший минус помогает внешней шине в повороте, на прямой пятно контакта сокращается.'],
    ['caster','Кастер',25,85,5,40,'°','Больше угол — быстрее руль возвращается вслед за передними колёсами.'],
    ['toe','Схождение',-6,6,1,0,'°','Отрицательное значение разводит передние колёса, меняя начальный отклик.'],
    ['pressure','Давление',130,240,5,180,' бар','Больше давление — меньше пятно контакта и быстрее срыв на льду.'],
    ['height','Клиренс',-15,30,5,0,' мм','Выше центр тяжести — заметнее разгрузка осей на торможении.'],
    ['rate','Жёсткость',-15,25,5,0,'%','Больше жёсткость — кузов быстрее успокаивается после перекладки.'],
    ['gear2','Вторая',185,230,5,210,'','Короткая вторая даёт больше тяги в медленной шпильке.'],
    ['gear3','Третья',120,155,1,136,'','Подбери третью так, чтобы мотор оставался в тяге при переходе со второй.'],
    ['gear4','Четвёртая',88,116,2,100,'','Меньше число — длиннее четвёртая и ниже обороты.'],
    ['boost','Мощность',-15,10,5,0,'%','Ограничь тягу для тренировки или добавь мощность для длинной дуги.'],
    ['lockTrim','Выворот',-10,3,1,0,'°','Меняет механический предел поворота передних колёс относительно установленной рейки.'],
  ].map(([key,label,low,high,step,base,unit,note])=>({key,label,low,high,step,base,unit,note})),
];
export function tuneValues(source) {
  const values = {};
  for (const { key, low, high, step, base } of ADJUSTMENTS) {
    const v = source?.[key];
    // The short competition pair is also available between the usual
    // five-hundredth slider steps. Keep its exact ratio across restores.
    if (key === 'finalDrive' && v === 444) {
      values[key] = v;
      continue;
    }
    values[key] = Number.isFinite(v) ? clamp(low + Math.round((v - low) / step) * step, low, high) : base;
  }
  return values;
}
export function tuneLabel(item, value) {
  if(['gear2','gear3','gear4','pressure'].includes(item.key))return (value/100).toFixed(2).replace('.',',')+item.unit;
  if(['camber','caster','toe'].includes(item.key))return (value/10).toFixed(1).replace('.',',')+item.unit;
  if (item.key === 'finalDrive') return (value / 100).toFixed(2).replace('.', ',');
  return (value > 0 && item.low < 0 ? '+' : '') + value + item.unit;
}
export function mechanicalSetup(cfg, tune) {
  const level = (key) => (Number.isInteger(cfg?.[key]) ? clamp(cfg[key], 0, 3) : 0);
  return {
    tires: level('tires'),
    rack: level('rack'),
    engine: level('engine'),
    springs: level('springs'),
    flywheel: Number(cfg?.flywheel === 1),
    shifter: Number(cfg?.shifter === 1),
    hydro: Number(cfg?.hydro === 1),
    tune: tuneValues(tune),
  };
}
// The models differ in mass, axle loads and yaw inertia. Match the useful
// throttle range with real garage parameters. Applying a preset simply copies
// these values. No drive mode reads a preset ID or a target drift angle.
const drivingPresets = [
  {
    name: 'Парный',
    parts: { tires: 2, rack: 2, engine: 1, springs: 1 },
    brakes: 62,
    byCar: [
      { trail: 70, pedal: 50, finalDrive: 355, diff: 95, rearGrip: -5 }, // 2105
      { trail: 65, pedal: 50, finalDrive: 350, diff: 75, rearGrip: -1 }, // 2106
      { trail: 60, pedal: 50, finalDrive: 360, diff: 85, rearGrip: -6 }, // 2104
    ],
  },
  {
    name: 'Угол',
    parts: { tires: 2, rack: 3, engine: 2, springs: 2 },
    brakes: 57,
    byCar: [
      { trail: 65, pedal: 25, finalDrive: 350, diff: 100, rearGrip: -4 }, // 2105
      { trail: 65, pedal: 25, finalDrive: 350, diff: 100, rearGrip: -4 }, // 2106
      { trail: 55, pedal: 35, finalDrive: 350, diff: 85, rearGrip: -4 }, // 2104
    ],
  },
  {
    name: 'Перекладки',
    parts: { tires: 3, rack: 2, engine: 2, springs: 3 },
    brakes: 54,
    byCar: [
      { trail: 60, pedal: 45, finalDrive: 365, diff: 70, rearGrip: 3 }, // 2105
      { trail: 60, pedal: 40, finalDrive: 360, diff: 60, rearGrip: 4 }, // 2106
      { trail: 60, pedal: 40, finalDrive: 365, diff: 70, rearGrip: -3 }, // 2104
    ],
  },
];
const carBuilds = [0, 1, 2, 3].map((model) => [
  { name: 'Завод', ...mechanicalSetup() },
  ...drivingPresets.map(({ name, parts, brakes, byCar }) => ({
    name,
    ...mechanicalSetup(parts, { ...(byCar[model]??byCar[0]), brakes }),
  })),
]);
export const BUILDS = carBuilds[0];
export function buildsFor(model) {
  return carBuilds[model] ?? BUILDS;
}
export function matchesSetup(value, other) {
  return (
    !!other &&
    ['tires', 'engine', 'rack', 'springs', 'flywheel', 'shifter', 'hydro'].every((k) => (value[k] ?? 0) === (other[k] ?? 0)) &&
    ADJUSTMENTS.every(({ key }) => value.tune[key] === other.tune[key])
  );
}
export function applySetup(p, setup) {
  if (!setup) return false;
  const draft = mechanicalSetup(setup, setup.tune);
  if (invoice(p,draft).cost) return false;
  const { tune, ...levels } = draft;
  Object.assign(p.garage[p.model], levels);
  p.tuning[p.model] = tune;
  return true;
}
export function personalSetup(p) {
  return mechanicalSetup(p.garage[p.model], p.tuning[p.model]);
}
export function rememberSetup(p) {
  p.savedSetups[p.model] = personalSetup(p);
}
export function pedalPower(value, tune) {
  if (!value || value === 1 || tune === 50) return value;
  return value ** (2 ** ((50 - tune) / 67));
}
