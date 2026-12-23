import { CARS, PARTS } from './specs.js';
import { current, saveProfile } from './profile.js';
import { matchesSetup, mechanicalSetup, personalSetup } from './tuning.js';

// Fixed mechanical recipes. Their names are never sent to the simulation.
// Tuned values from the regular setup page can sit between the quick choices.
const recipes = [
  {
    name: 'Раскатка', note: 'Вторая передача, 75–85% газа. Чуть отпусти, чтобы выйти из заноса.',
    line: 'M6 38C15 9 44 7 59 20S87 43 103 20',
    tires: 1, rack: 1, engine: 0, springs: 1,
    tune: { finalDrive: 410, diff: 55, trail: 65, pedal: 35, rearGrip: 3, brakes: 61 },
  },
  {
    name: 'Дверь в дверь', note: 'Длинная вторая для парных. Подбирай дистанцию небольшими движениями газа.',
    line: 'M4 35Q25 0 49 24T104 15M9 42Q28 10 47 32T107 24',
    tires: 2, rack: 2, engine: 1, springs: 1, shifter: 1, hydro: 1,
    tune: { finalDrive: 390, diff: 55, trail: 65, pedal: 40, rearGrip: -2, brakes: 62 },
  },
  {
    name: 'Тесный конфиг', note: 'Короткая пара и жёсткая блокировка. Больше угол, раньше отсечка.',
    line: 'M4 38L25 14Q41 0 48 19L53 33Q59 50 76 31L93 12Q98 8 105 13',
    tires: 2, rack: 3, engine: 1, springs: 2, flywheel: 1, shifter: 1, hydro: 1,
    tune: { finalDrive: 444, diff: 100, trail: 60, pedal: 45, rearGrip: -3, brakes: 57 },
  },
];
export const winterBuilds = recipes.map(({name,note,line,...parts}) => ({
  name,note,line,...mechanicalSetup(parts,parts.tune),
}));

export const ratioLabel = v => (v/100).toFixed(2).replace('.',',');
export const choice = (value, label) => ({ value, label });
const onOff = (key,title,off,on,note) => ({
  key,title,options:[choice(0,off),choice(1,on)],note,
});

export function benchSections(model) {
  const part = (key,title,note) => {
    const item = PARTS.find(p=>p.key===key);
    return {key,title,note,options:item.levels.map((v,i)=>choice(i,
      key==='engine' ? String(CARS[model].hp+v) : key==='rack' ? v+'°' : v))};
  };
  return [
    {name:'Сборки',rows:[]},
    {name:'Ходовая',rows:[
      part('rack','Рычаги выворота','Больше угол и быстрее руль. Для парных попробуй 55°.'),
      part('tires','Шины','Чем правее, тем больше зацеп на льду.'),
      part('springs','Подвеска','Жёсткая подвеска уменьшает крен при перекладке.'),
      part('engine','Мотор, л.с.','Мощнее мотор — проще сорвать колёса на третьей.'),
    ]},
    {name:'Привод',rows:[
      {key:'finalDrive',title:'Главная пара',options:[390,410,430,444].map(v=>choice(v,ratioLabel(v))),
        note:'Чем больше число, тем короче передача и выше тяга на колёсах.'},
      {key:'diff',title:'Блокировка',options:[choice(0,'Свободный'),choice(55,'Самоблок'),choice(100,'Спул')],
        note:'Самоблок допускает разницу скоростей колёс. Спул жёстко связывает полуоси.'},
      onOff('flywheel','Маховик','Штатный','Облегчённый','Быстрее набор и сброс оборотов. Удар при броске сцепления слабее.'),
    ]},
    {name:'Рычаги',rows:[
      onOff('shifter','Кулиса КПП','Штатная','Короткоходная','На 30% меньше пауза при смене передачи. Ручка КПП остаётся твоей.'),
      onOff('hydro','Ручник','Обычный','Вертикальный','Гидроручник быстрее схватывает и отпускает задние колёса. Усилие прежнее.'),
    ]},
    {name:'Стиль',rows:[
      {key:'strip',title:'Полоса на лобовое',options:['Штатная','Балтым','Дай угла','Зимний корч'].map((v,i)=>choice(i,v))},
      {key:'tow',title:'Буксировочные петли',options:[choice(0,'Штатно'),choice(1,'Красные'),choice(2,'Жёлтые')],
        note:'Петли спереди и сзади. Крепление зависит от бампера.'},
    ]},
  ];
}

export function assembled(p) {
  const {strip,tow} = current(p);
  return {...personalSetup(p),strip,tow};
}
export function sameBuild(a,b) {
  return matchesSetup(a,b) && a.strip===b.strip && a.tow===b.tow;
}

export function stageBuild(prev,recipe) {
  return {...mechanicalSetup(recipe,recipe.tune),strip:prev.strip,tow:prev.tow};
}

// Commit a preview only after the local save succeeds. Do not copy preview
// fields such as paint or purchased cosmetics over a freshly synced garage.
export function mountBuild(p, draft, remember, store) {
  const i=p.model;
  const {tune,...levels}=mechanicalSetup(draft,draft.tune);
  const next={...p,garage:p.garage.slice(),tuning:p.tuning.slice(),savedSetups:p.savedSetups.slice()};
  const strip=Number.isInteger(draft.strip)&&draft.strip>=0&&draft.strip<=3 ? draft.strip : 0;
  const tow=Number.isInteger(draft.tow)&&draft.tow>=0&&draft.tow<=2 ? draft.tow : 0;
  next.garage[i]={...current(p),...levels,strip,tow};
  next.tuning[i]=tune;
  if (remember) next.savedSetups[i]=mechanicalSetup(levels,tune);
  if (!saveProfile(next,store)) return false;
  Object.assign(current(p),next.garage[i]);
  p.tuning[i]=tune;
  if (remember) p.savedSetups[i]=next.savedSetups[i];
  return true;
}
