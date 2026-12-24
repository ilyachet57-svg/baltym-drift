import {icon,credits} from '../icons.js';
import {current} from '../profile.js';
import {PARTS, vehicleSpec} from '../specs.js';
import './garage.css';
import './garage-details.css';
import './garage-sizes.css';
import {dent, PANELS} from '../damage.js';
const symbols=import.meta.glob('./bench/*.svg',{eager:true,query:'?raw',import:'default'});
const drawing=name=>symbols['./bench/'+name+'.svg'].replace('role="img"','aria-hidden="true"');
const glint='<i class="gb-glint" aria-hidden="true"></i>';
const shine='<i class="gb-shine" aria-hidden="true"></i>';
const tabs=[['performance','Техника'],['paint','Стиль'],['repair','Ремонт'],['cabin','Салон']];
const lines='<i class="gb-bars" aria-hidden="true"></i>';
const key=(name,label,content,cl='',attr='')=>'<button type="button" class="'+cl+'" data-action="'+name+'" aria-label="'+label+'" '+attr+'>'+content+'</button>';
const change=(label,way)=>key(way?'next-car':'prev-car',label,icon(way?'next':'prev'),'gb-arrow');
function vehicle(c,cfg){
 return '<div class="gb-current">'+change('Предыдущая машина',false)+
 '<div class="gb-badge"><em>'+String(cfg.number).padStart(2,'0')+'</em></div>'+
 '<div class="gb-vehicle"><div>ВАЗ-'+c.id+'</div><small>'+c.motor.replace('.',',')+' л <i></i> '+c.hp+' л.с. <i></i> '+c.mass.toLocaleString('ru-RU')+' кг <i></i> RWD</small></div>'+
 change('Следующая машина',true)+'</div>';
}
// Measure only when layout changes. The 2D and 3D cameras share these safe bounds.
export function garageArea(ui) {
 const picker=ui.querySelector('.gb-current'), top=ui.querySelector('.gb-top');
 if(!picker||!top||!innerWidth||!innerHeight)return null;
 const {left,width,top:bottom}=picker.getBoundingClientRect();
 const roof=top.getBoundingClientRect().bottom;
 const tall=innerWidth<=innerHeight;
 return {tall, x:(left+width/2)/innerWidth+(tall ? .016 : .021),
  y:(roof+bottom)/(2*innerHeight),height: Math.max(.12,(bottom-roof)/innerHeight)};
}
export function garageLook(ui,p){
 const root=ui.querySelector('.garage');if(!root)return;
 const at=s=>root.querySelector(s),cfg=current(p),c=vehicleSpec({...cfg,tune:p.tuning[p.model]});
 const panel=at('.garageParts'),seat=at('.insideStage'),tab=Number(panel.dataset.tab);
 const damaged=!!at('.dentDot');
 const bottom=[0,1,3,2].map((id,i)=>{
  const [name,label]=tabs[id],on=id===tab;
  return key('category',label,'<i class="gb-base">'+shine+'</i><span class="gb-icon">'+drawing(name)+(on?glint:'')+'</span><span class="gb-word">'+label+'</span>'+(damaged&&id===2?'<i class="dentDot"></i>':''),
  'gb-tab gb-t'+id+(on?' selected':''),'data-value="'+id+'" aria-pressed="'+on+'" style="--ii:'+i+'"');
 }).join('');
 const launch=tab===3?'Сесть за руль':'На старт';
 root.className='garage gb gb-'+tab;
 const label=tabs[tab][1];
 const mini=key('inspect','Осмотр машины',icon('orbit')+'<span>Осмотр</span>','gb-orbit');
 root.innerHTML='<header class="gb-top">'+key('home','Вернуться в меню',icon('back'),'gb-home')+
 '<h1>Гараж'+lines+glint+'</h1>'+mini+'</header>'+
 '<section class="gb-desk"><div class="gb-head"><div class="gb-name">'+(tab===1?drawing('body'):icon(['tune','shop','fix','steer'][tab]))+'<b>'+label+'</b></div>'+credits(p.credits)+'</div></section>'+
 vehicle(c,cfg)+'<nav class="gb-bottom" aria-label="Разделы гаража">'+bottom+
 key(tab===3?'cab-start':'start',launch,shine+'<span>'+launch+'</span>'+icon('go')+glint,'gb-go bd-press')+'</nav>';
 if(seat)root.prepend(seat);
 at('.gb-desk').append(panel);
 if(tab===0){
  const tools=at('.benchTools'), stack=at('.benchHardware');
  const tune=at('[data-action="setup"]');
  tune.insertAdjacentHTML('beforeend',icon('next'));
  const brake=at('[data-action="handbrake"]'),winter=at('[data-action="winter"]');
  brake.querySelector('small').textContent=p.settings.handStrength?p.settings.handStrength+'%':'Выкл.';
  const rows=[...stack.querySelectorAll('.freePart')];
  for(const i of [2,0,1,3]){
   const item=rows[i], part=PARTS[i];
   const level=cfg[part.key],desc=item.querySelector('.desc');
   const value=part.key==='engine'?c.hp+' л.с.':part.key==='rack'?c.lock+'°':desc.lastElementChild.textContent;
   item.className='gb-row gb-'+part.key;
   item.firstElementChild.outerHTML='<span class="gb-glyph">'+icon(part.icon)+'</span>';
   desc.innerHTML='<b>'+part.title+'</b><span>'+value+'</span>';
   desc.insertAdjacentHTML('afterend','<div class="gb-steps" aria-label="Уровень '+(level+1)+' из 4">'+
    [0,1,2,3].map(n=>'<i class="'+(n<=level?'on':'')+'"></i>').join('')+'</div>');
   stack.append(item);
  }
  panel.replaceChildren(stack,tools);
  tools.replaceChildren(tune,winter,brake);
 } else if(tab===2){
  const bits=p.dents[p.model];
  const zones=PANELS.map((_,i)=>!dent(bits,i));
  at('.gb-name').firstElementChild.outerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M22 8a6 6 0 0 1-8 6L6 22 2 18l8-8a6 6 0 0 1 7-8l-4 4 5 5 4-4z"/></svg>';
  at('.bodySheet').insertAdjacentHTML('afterend','<div class="gb-health">Целые детали<span>'+zones.filter(Boolean).length+' / '+zones.length+'</span></div><div class="gb-state">'+zones.map(ok=>'<i class="'+(ok?'':'damaged')+'"></i>').join('')+'</div>');
 } else if(tab===1){
  const paint=at('.paintLabel span');
  if(paint)paint.insertAdjacentHTML('beforebegin','<i class="gb-chip" style="--picked:'+at('.swatches [aria-pressed=true]').style.getPropertyValue('--paint')+'"></i>');
 }
 if(p.credits>=100000)at('.money').classList.add('gb-many');
}
