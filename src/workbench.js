import { details,encodeDetails,palette } from './build-detail.js';
import { current, saveProfile } from './profile.js';
import { personalSetup } from './tuning.js';
import { setupCode,readCode,library } from './tune-code.js';
import { mountBuild } from './winter-build.js';
import { vehicleSpec,CARS } from './specs.js';
import { invoice,points } from './hardware.js';
import { panel } from './menu.js';

const rows=[
  ['noFront','Передний бампер','На месте','Снят'],
  ['noRear','Задний бампер','На месте','Снят'],
  ['lip','Губа','Сток','Прямая','Клыки'],
  ['mirrors','Зеркала','Сток','Ретро','Спорт'],
  ['frontLamps','Фары','На месте','Сняты'],
  ['rearLamps','Фонари','На месте','Сняты'],
  ['arches','Арки','Сток','Узкие','На болтах'],
  ['rims','Диски','Из магазина','Турбина','Крест'],
  ['spoiler','Спойлер','Из магазина','Лип','Два яруса'],
  ['tint','Тонировка','Сток','Дымка','Графит'],
  ['interior','Салон','Сток','Ковши','Каркас'],
  ['neon','Подсветка','Сток','Алый','Огонь','Жёлтый','Зелёный','Лёд','Синий','Розовый']
];
const btn=(id,label,v='',attr='')=>`<button data-action="wb-${id}" data-value="${v}" ${attr}>${label}</button>`;
export function partsGrid(cfg){
  const data=details(cfg);
  return '<button class="goParts" data-action="extra-kit"><span>← Стиль и окраска</span></button><div class="buildGrid">'+rows.map(([key,title,...names])=>{
    const locked=key==='lip'&&data.noFront;
    return `<section class="${key}"><strong>${title}</strong>${locked?'<small>Верни бампер</small>':'<div>'+names.map((n,i)=>
      btn('fit',key==='neon'&&i?'<i style="--bulb:'+palette[i]+'"></i>':n,key+':'+i,
        'aria-label="'+title+' · '+n+'" aria-pressed="'+(i===data[key])+'"')).join('')+'</div>'}</section>`;
  }).join('')+'</div>';
}
export function fitDetail(p,value){
  const [key,id]=String(value).split(':');
  const row=rows.find(([k])=>k===key);
  if(!row||!Number.isInteger(+id)||!row[+id+2])return false;
  const car=current(p),draft={...details(car),[key]:Number(id)};
  if(draft.noFront)draft.lip=0;
  car.detail=encodeDetails(draft);
  return true;
}
export class Configs {
  constructor(p,open,back,toast,changed){ Object.assign(this,{p,open,back,toast,changed}); }
  show(){
    const p=this.p, slots=library(p.library);
    const summary=c=>{
      const spec=vehicleSpec({...current(p),...c});
      return spec.hp+' л.с. · '+spec.lock+'° · '+(c.tune.finalDrive/100).toFixed(2);
    };
    const installed=personalSetup(p);
    const order=this.order;
    const cost=order?invoice(p,order).cost:0;
    this.open('configCards',panel('Мои сетапы',`<div class="configCards">
      <small>ВАЗ-${CARS[p.model].id} · ${points(p.credits)}</small>
      ${order?`<article><b>${summary(order)}</b><small>Код переносит только настройки и технические детали. Недостающие детали откроются за очки.</small>
        <div>${btn('cancel','Отмена')}${btn('apply',cost?'Поставить · '+points(cost):'Поставить','',cost>p.credits?'disabled':'')}</div></article>`:
        slots.map((s,i)=>`<div><span>${i+1} · ${s?summary(readCode(s)):'Пустой слот'}</span>
          ${s?btn('use','Выбрать',i):''}${btn('save',this.replace===i?'Заменить?':s?'Заменить':'Сохранить',i)}</div>`).join('')+
        `<small>Текущий сетап · ${summary(installed)}</small>
        <div><input id="tuneOut" readonly aria-label="Код настройки" value="${setupCode(installed)}">${btn('copy','Копировать')}</div>
        <div><input id="tuneIn" maxlength="64" autocomplete="off" placeholder="Код друга BL1-…" aria-label="Код настроек друга">${btn('read','Разобрать')}</div>`}
      <output role="status">${cost>p.credits?'Не хватает '+points(cost-p.credits):''}</output></div>`,'configWindow','wb-close'));
  }
  handle(action,value){
    const p=this.p,i=Number(value);
    const note=t=>{const el=document.querySelector('.configCards output');if(el)el.textContent=t};
    if(action==='wb-close'||action==='close'||action==='escape'){this.order=null;this.replace=null;this.back();return}
    if(action==='wb-copy'){
      const input=document.getElementById('tuneOut');
      input.select();
      try{navigator.clipboard.writeText(input.value).then(()=>note('Код скопирован'),()=>note('Скопируй выделенный код'))}catch{note('Скопируй выделенный код')}
      return;
    }
    const slots=library(p.library);
    if(action==='wb-save'&&[0,1,2].includes(i)){
      if(slots[i]&&this.replace!==i){this.replace=i;this.show();return}
      slots[i]=setupCode(personalSetup(p));
      if(!saveProfile({...p,library:slots}))return note('Не удалось сохранить');
      p.library=slots;this.changed();
    }
    this.replace=null;
    if(action==='wb-use')this.order=readCode(slots[i]);
    if(action==='wb-read'){
      this.order=readCode(document.getElementById('tuneIn').value);
      if(!this.order)return note('Проверь код. Он должен начинаться с BL1-');
    }
    if(action==='wb-cancel')this.order=null;
    if(action==='wb-apply'&&this.order){
      if(!mountBuild(p,this.order,false))return note('Проверь баланс очков и доступ к памяти');
      this.order=null;this.changed();this.back();this.toast('Сетап установлен');return;
    }
    this.show();
  }
}
