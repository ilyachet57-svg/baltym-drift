const day=86400000;
export const iceDay=(now=Date.now())=>Math.floor((now+5*3600000)/day);
export const weekOf=d=>Math.floor((d+3)/7);
const keys='xp starts laps drift pair close swaps podiums wins assists day streak daily week weekly metres crew medals'.split(' ');
export function career(data){
  return Object.fromEntries(keys.map(k=>[k, Number.isSafeInteger(data?.[k])&&data[k]>=0?Math.min(data[k],1e12):0]));
}
export function rank(xp){
  let level=1,base=0;
  while(level<99&&xp>=base+120+level*40){base+=120+level*40;level++}
  return {level,base,next:120+level*40,progress:xp-base,title:
    ['Дебютант','Ледовый пилот','Постановщик','Охотник за дверью','Мастер Балтыма','Легенда озера'][Math.min(5,Math.floor((level-1)/3))]};
}
export const medals=[
  ['Вкатился','Закончи три круга','laps',3],['Боком по льду','Держи дрифт суммарно 3 минуты','drift',180],
  ['В базе','Продержись рядом 5 секунд','close',50],['В одной связке','Закрой задание с другом','crew',1],
  ['Сетки не боюсь','Попади на подиум сетевого турнира','podiums',1],['Король сетки','Выиграй сетевой турнир','wins',1],
  ['Зимник','Проедь 100 км','metres',100000],['На отсечке','Выполни 100 перекладок','swaps',100],
];
export function quests(c,now=Date.now()){
  const today=iceDay(now), w=weekOf(today);
  return [
    ['Сегодня · накат',today===c.day?c.daily:0,45+15*(today%3),'с в заносе',70],
    ['Неделя · паровоз',w===c.week?c.weekly:0,90,'с в паре',200],
    ['С другом · в базе',w===c.week?c.assists:0,20,'с в паре по приглашению',180],
  ];
}
function award(c,base,before,now){
  let bonus=0;
  const after=quests(c,now);
  after.forEach(([,value,target,,reward],i)=>{
    if(value>=target&&before[i][1]<target){bonus+=reward;if(i===2)c.crew++}
  });
  medals.forEach(([, ,key,count],i)=>{
    if(c[key]>=count&&!(c.medals&(1<<i))){c.medals|=1<<i;bonus+=80}
  });
  c.xp+=base+bonus;
  return {gain:base+bonus,bonus,level:rank(c.xp).level};
}
export function promotion(c,detail){
  if(!detail||![2,3,4].includes(detail.players)||![1,2,3].includes(detail.place))return;
  c.podiums++;
  if(detail.place===1)c.wins++;
  return award(c,[0,220,130,80][detail.place],quests(c),Date.now());
}
export function careerRun(c,r,crew=false,now=Date.now()){
  if(!c||!r||r.careerDone||!r.done||r.practice66||r.mode==='practice'||r.cup?.type==='demo')return;
  r.careerDone=true;
  const metres=Math.floor(r.metres||0);
  if(metres<100||r.time<10)return;
  const today=iceDay(now),week=weekOf(today);
  const before=quests(c,now);
  if(c.day!==today){c.streak=c.day===today-1?c.streak+1:1;c.day=today;c.daily=0}
  if(c.week!==week){c.week=week;c.weekly=0;c.assists=0}
  const drift=Math.min(Math.floor(r.time),Math.floor(r.driftTime||0));
  const pair=Math.min(drift,Math.floor(r.pairTime||0));
  const swaps=r.transitions||0;
  c.metres+=metres;c.starts++;c.drift+=drift;c.pair+=pair;c.swaps+=swaps;
  c.close=Math.max(c.close,Math.floor((r.closeBest||0)*10));
  c.laps+=r.completed||0;
  c.daily+=drift;c.weekly+=pair;
  if(r.mode==='online'&&crew)c.assists+=Math.min(pair,Math.floor(r.crewTime||0));
  const xp=Math.min(450,Math.floor(metres/200)+drift+pair+swaps*2+(r.completed||0)*20);
  return r.advancement=award(c,xp,before,now);
}
