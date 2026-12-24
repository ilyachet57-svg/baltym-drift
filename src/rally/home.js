// An enhancement of menu.home. The game still owns all session, account and race data.
import { icon, iconButton } from '../icons.js';
import logo from './baltym-drift.svg?raw';
import { baltymLight } from './light.js';
import './light.css';
import './materials.css';
import './home.css';
import './panels.css';

const files = import.meta.glob('./icons/*.svg', { eager:true, query:'?raw', import:'default' });
const art = name => files['./icons/' + name + '.svg'].replace('role="img"', 'aria-hidden="true"')
  .replace('<title>', '<desc>').replace('</title>', '</desc>');
const visual = name => '<span aria-hidden="true" class="artbox">'+art(name)+'<i class="flake"></i></span>';
const sweep = '<i class="sweep"></i>';
const actions = [
 ['garage','Гараж'], ['online','Онлайн'], ['modes','Заезды'], ['school','Школа'], ['daily','Задания']
];
const moreLabels = {
 stats:'Статистика', music:'Музыка', audio:'Звук', settings:'Настройки', fullscreen:'На весь экран',
 how:'Как играть', shop:'Магазин', clips:'Записи', mileage:'Марафон', 'push-news':'Уведомления'
};
const lights = baltymLight(document.body);
let lastCar;
const extras = new WeakMap();
const mini = () => document.documentElement.classList.contains('miniGame');
// Read the last successful daily response already drawn by the game. Never poll from the menu.
let dailyStatus;
function remainingTasks(p){
 if(!dailyStatus||dailyStatus.pilot!==p.name||dailyStatus.expires<=Date.now())return 0;
 return dailyStatus.remaining;
}
const mark = '<h1 class="bd-title"><button type="button" class="logo bd-mark" aria-label="Балтым Дрифт. Повторить блик">'+
  logo+'<i class="bd-film"></i><i class="bd-twinkle"></i><i class="bd-twinkle bd-amber"></i></button></h1>';
const snow = Array.from({length:26},(_,i)=>{
 const size = i%7===0?2.8:i%3===0?1.8:1;
 return '<i style="left:'+((i*73+19)%115)+'%;top:'+((i*23+17)%125-26)+'%;width:'+size+
  'px;height:'+size+'px;animation-duration:'+(3.8+(i%13)*.41)+'s;animation-delay:-'+((i*8.39)%13).toFixed(2)+'s"></i>';
}).join('');
const control = (key,cls,body,label='') => '<button type="button" data-action="'+key+'" class="'+cls+'"'+
  (label?' aria-label="'+label+'"':'')+'>'+body+'</button>';
const leading = name => '<span class="dest">'+name+'</span>';
function raceBar(old) {
 return actions.map(([k,label],i)=>{
  const extra = (k==='school'?' schoolEntry':k==='daily'?' homeDaily':'')+
    (k==='online'&&old('online')?.classList.contains('hasMail')?' hasMail':'');
  const body='<i class="floor" aria-hidden="true">'+sweep+'</i>'+visual(k)+leading(label);
  return control(k==='modes'?'rally-races':k,'race-btn c-'+k+extra,body,old(k)?.getAttribute('aria-label')||label)
    .replace('<button ', '<button style="--ix:'+i+'" ');
 }).join('');
}
function ticket() {
 return control('cup','ticket cupEntry','<i class="gold" aria-hidden="true">'+sweep+'</i>'+visual('cup')+
   '<span class="t-title"><strong>Кубок <span>Балтыма</span></strong><small>Квалификация</small></span>',
   'Кубок Балтыма · квалификация и парные заезды');
}
function routeButton(route) {
 const map = route.querySelector('svg.map'), path = map.querySelector('polygon,polyline').cloneNode();
 path.setAttribute('pathLength','100');
 path.classList.add('bd-runner');
 map.insertBefore(path, map.querySelector('circle'));
 const tag=route.querySelector('span');
 tag.classList.add('tag');
 return control('tracks','selectRoute book','<span class="mini-track">'+map.outerHTML+'</span>'+tag.outerHTML+icon('next'),'Выбрать трассу и режим');
}
function carBar(home,p) {
 const car = home.querySelector('.modelName');
 const tag=car.querySelector('strong').textContent;
 const spec=car.querySelector('span').textContent.replace(/\s*RWD\s*$/,'').trim().replace(/л\s+(\d)/,'л · $1').replace('.',',');
 const num=String(p.garage[p.model].number).padStart(2,'0');
 const blink=lastCar!==undefined && lastCar!==p.model?' bd-plate':'';
 lastCar=p.model;
 const name='<span class="num'+blink+'">'+num+'</span><span class="tag">'+tag+'<small>'+spec+'</small></span>';
 return '<div class="choose homeCar">'+control('prev-car','round',icon('prev'),'Предыдущая машина')+
  control('garage','identify modelName',name,'Гараж, '+tag+', номер '+num)+control('next-car','round',icon('next'),'Следующая машина')+'</div>';
}
function tools(home) {
 const result=[];
 for(const node of home.querySelectorAll('button[data-action]')){
  const id=node.dataset.action;
  if(!Object.prototype.hasOwnProperty.call(moreLabels,id) || (id==='fullscreen' && mini()))continue;
  const label=id==='audio'||id==='fullscreen'?node.getAttribute('aria-label'):moreLabels[id];
  const glyph=id==='mileage'?icon('trophy'):node.querySelector('svg')?.outerHTML||'';
  result.push(control(id,'bd-option',glyph+'<span>'+label+'</span>'));
 }
 return result;
}
export function rallyHome(ui,p,rank) {
 const home=ui.querySelector('.home');
 if(!home||home.classList.contains('bd-game'))return;
 const old=id=>home.querySelector('[data-action="'+id+'"]');
 const profile=old('profile'), cash=home.querySelector('.money');
 const narrow=p.credits>=100000;
 const info=tools(home);
 if(rank){
  info.unshift(control('career','bd-option',icon('player')+'<span>Карьера</span>'));
  info.push(control('tour','bd-option',icon('steer')+'<span>Подсказки</span>'));
 }
 extras.set(home,info);
 const pilotArt=p.avatar && profile.querySelector('.pilotArt')?.outerHTML||art('pilot');
 const pilot='<i>'+pilotArt+'</i><span class="pilot-text"><b></b>'+(rank?'<small>Уровень '+rank(p.career?.xp||0).level+'</small>':'')+'</span>';
 const title=profile.querySelector('span').textContent;
 const mode=old('meet')?.getAttribute('aria-label')||'Встреча на льду';
 const top='<header class="mainTop bar"><span class="bd-player-placeholder"></span>'+ticket()+
  control('meet','ice-meet meetEntry',art('meet')+'<span>Встреча</span>',mode)+
  '<span class="coin money'+(narrow?' is-large':'')+'" title="Очки за дрифт">'+cash.innerHTML+'</span>'+
  (mini()?control('fullscreen','bd-full',icon('fullscreen'),'Переключить полноэкранный режим'):'')+
  control('rally-tools','menu-icon round','<i></i><i></i><i></i>','Ещё')+'</header>';
 const menu='<div class="brand-area">'+mark+'<div class="edition">Зимняя серия &nbsp;/&nbsp; Урал</div></div>'+
  '<div class="bottom homeButtons"><div class="tray">'+routeButton(old('tracks'))+
  control('start','hot bd-press','<span>На старт</span>'+icon('go'))+
  '</div><nav class="racebar" aria-label="Разделы">'+raceBar(old)+'</nav>'+carBar(home,p)+'</div>';
 const km=old('mileage');
 home.innerHTML='<div class="snowfall" aria-hidden="true">'+snow+'</div>'+top+menu;
 home.classList.add('bd-game');
 const left=remainingTasks(p);
 if(left){
  const entry=home.querySelector('.homeDaily');
  entry.insertAdjacentHTML('beforeend','<b class="n-tasks">'+left+'</b>');
  entry.setAttribute('aria-label','Задания дня, осталось '+left);
 }
 profile.innerHTML=pilot;
 profile.classList.add('pilot');
 profile.querySelector('b').textContent=title;
 home.querySelector('.bd-player-placeholder').replaceWith(profile);
 if(km){km.hidden=true; home.append(km)}
 home.querySelector('.bd-mark').onclick=e=>{
  if(!lights.active()) return;
  const btn=e.currentTarget;
  btn.style.setProperty('--bd-lag','0s');
  btn.querySelectorAll('i').forEach(el=>el.replaceWith(el.cloneNode(true)));
 };
}
function panel(name,caption,items){
 return '<div class="shade" data-backdrop="close"><section class="window bd-tools '+name+
  '" role="dialog" aria-modal="true" aria-label="'+caption+'"><header><h2>'+caption+'</h2>'+
  iconButton('close','close','Закрыть')+'</header><div class="bd-grid">'+items+'</div></section></div>';
}
export function rallyAction(id,popup,ui,open,p) {
 if(popup==='daily'){
  const cards=[...document.querySelectorAll('#overlay .dailyPanel .dayCard')];
  if(cards.length){
   const day=86400000,offset=5*3600000;
   dailyStatus={pilot:p.name,remaining:cards.filter(el=>!el.classList.contains('complete')).length,
    expires:(Math.floor((Date.now()+offset)/day)+1)*day-offset};
  }
 }
 if(id==='daily'||id==='profile'||id==='start'||id==='cup')dailyStatus=null;
 if(id==='rally-tools'){
  const home=ui.querySelector('.home');
  const entries=[...(extras.get(home)||[])];
  const km=home.querySelector('.kmBadge');
  if(km){
   const item=entries.findIndex(x=>x.includes('data-action="mileage"'));
   if(item>=0) entries[item]=control('mileage','bd-option bd-marathon',icon('trophy')+'<span>Марафон<small>'+km.querySelector('span').textContent+'</small></span>');
  }
  open(id,panel('bd-more','Ещё',entries.join('')));
  return true;
 }
 if(id==='rally-races'){
  const pair=p.mode==='pair';
  const select=(value,key,label)=>'<button type="button" data-action="mode" data-value="'+value+'" aria-pressed="'+(pair===!!value)+
    '" class="bd-option">'+icon(key)+label+(pair===!!value?icon('tick'):'')+'</button>';
  const items=select(0,'player','Соло')+select(1,'users','В паре')+
   control('meet','bd-option',icon('chat')+'Встреча на льду')+control('cup','bd-option',icon('trophy')+'Кубок Балтыма')+
   control('school','bd-option',icon('steer')+'Школа дрифта')+control('tracks','bd-option',icon('flag')+'Трассы');
  open(id,panel('bd-events','Заезды',items));
  return true;
 }
 if((popup==='rally-tools'||popup==='rally-races')&&id!=='close'&&id!=='escape')open('','');
 return false;
}

