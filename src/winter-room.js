import { invoice, partCost, points, techValue } from './hardware.js';
import { CARS, vehicleSpec } from './specs.js';
import { current } from './profile.js';
import { matchesSetup } from './tuning.js';
import { gearSpeed } from './physics.js';
import { icon } from './icons.js';
import { assembled, benchSections, mountBuild, ratioLabel, sameBuild, stageBuild, winterBuilds } from './winter-build.js';

const views = {
  outside: [-0.86,'winter'],
  running: [-1.17,'winter'],
  tail: [-2.30,'winter'],
  levers: [0,'levers'],
};
const firstViews = ['outside','running','tail','levers'];
const valueOf = (draft,key) => draft.tune[key] ?? draft[key];

function cards(p,draft) {
  return winterBuilds.map((recipe,i)=>{
    const active = matchesSetup(draft,recipe);
    const cost=invoice(p,recipe).cost;
    return `<button type="button" class="winterRecipe" data-action="fit-recipe" data-value="${i}" aria-pressed="${active}">
      <svg viewBox="0 0 110 52" fill="none" aria-hidden="true">
        <path d="${recipe.line}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        <circle cx="6" cy="38" r="4" fill="currentColor"/><circle cx="103" cy="16" r="4" fill="white"/>
      </svg><span><b>${recipe.name}</b><i class="techPrice">${cost?points(cost):'В гараже'}</i>
      <small>${ratioLabel(recipe.tune.finalDrive)} · ${recipe.tune.diff===100?'Спул':'Самоблок'} · ${vehicleSpec(recipe).lock}°</small>
      <em>${recipe.note}</em></span>${icon(active?'tick':'next')}
    </button>`;
  }).join('');
}

function options(p,draft,rows) {
  return rows.map(({key,title,note,options})=>{
    const value = valueOf(draft,key);
    const custom = !options.some(o=>o.value===value);
    const label = key==='finalDrive' ? ratioLabel(value) : value+'%';
    return `<section class="winterPart" data-winter="${key}">
      <h3>${title}${custom ? '<span>Свой вариант · '+label+'</span>' : key==='diff' ? '<span>'+label+'</span>' : ''}</h3>
      <div role="group" aria-label="${title}">${options.map(o=>`<button data-action="fit-pick" data-value="${key}:${o.value}"
        aria-pressed="${value===o.value}">${o.label}${partCost(p,key,o.value)?'<small>'+points(partCost(p,key,o.value))+'</small>':''}</button>`).join('')}</div>
      ${note ? '<p>'+note+'</p>' : ''}
    </section>`;
  }).join('');
}

function gearbox(finalDrive) {
  const rpm = 6000;
  return `<div class="winterSpeed"><span>При 6 000 об/мин<small>Без пробуксовки</small></span>${[2,3].map(gear=>
    `<div><b>${gear}</b> ${Math.round(gearSpeed(gear,rpm,finalDrive))} <small>км/ч</small></div>`
  ).join('')}</div>`;
}

function receipt(p,draft,sections) {
  const {add}=invoice(p,draft);
  const parts=sections.flatMap(s=>s.rows);
  return `<section class="techReceipt"><h3>Новые детали и регулировки</h3>
    ${add.map(id=>{
      const key=id.split(':')[0], part=parts.find(row=>row.key===key);
      const title=part?.title || (key==='brakes'?'Баланс тормозов':'Зацеп сзади');
      const value=valueOf(draft,key);
      const label=part?.options.find(o=>o.value===value)?.label ?? (key==='finalDrive'?ratioLabel(value):value+'%');
      return `<div><span>${title} · ${label}</span><b>${points(techValue([id]))}</b></div>`;
    }).join('')}
    <p>Покупка для всех машин. У регулировок открывается весь диапазон. Снятые детали остаются в гараже.</p></section>`;
}

// This screen uses the garage camera and its existing pointer controls.
// Each car gets a temporary working copy. Leaving cancels unsaved changes.
export class WinterRoom {
  constructor(p, root, world, sync, toast) {
    Object.assign(this,{p,root,world,sync,toast});
    this.back='garage';
    this.winter=true;
    this.drafts=new Map();
    this.select(0);
  }
  select(tab) {
    this.bill=false;
    const {p}=this;
    this.model=p.model;
    this.sections=benchSections(p.model);
    this.tab=tab;
    this.focused=this.sections[tab].rows[0]?.key;
    if (!this.drafts.has(p.model)) this.drafts.set(p.model,assembled(p));
    this.draft=this.drafts.get(p.model);
    this.view(firstViews[tab]);
  }
  view(id) {
    const [angle,key]=views[id], world=this.world;
    this.angleId=id;
    world.storeView=key;
    world.orbitTarget=angle;
    const d=world.angle-angle;
    if(Number.isFinite(d)) world.angle=angle+Math.atan2(Math.sin(d),Math.cos(d));
    world.dragged=false;
  }
  action(id,value) {
    const {draft,p,tab}=this;
    this.bill=id==='fit-bill' && !this.bill;
    if(id==='fit-section' && this.sections[value]) this.select(+value);
    else if(id==='fit-bill') return this.draw();
    else if(id==='fit-camera' && Object.hasOwn(views,value)) this.view(value);
    else if(id==='fit-recipe' && tab===0) {
      const recipe=value==='mine' ? p.savedSetups[p.model] : winterBuilds[value];
      if (!recipe) return;
      Object.assign(draft,stageBuild(draft,recipe));
    } else if(id==='fit-pick') {
      const [key,raw]=String(value).split(':');
      const part=this.sections[tab].rows.find(r=>r.key===key);
      if (!part?.options.some(o=>o.value===+raw)) return;
      const dest=Object.hasOwn(draft.tune,key) ? draft.tune : draft;
      dest[key]=+raw;
      this.focused=key;
    } else if(id==='fit-revert') Object.assign(draft,assembled(p));
    else if(id==='fit-mount' || id==='fit-favourite') {
      const save=id==='fit-favourite';
      const {cost}=invoice(p,draft);
      if (!save && +value!==cost) return this.draw();
      if (save && !sameBuild(draft,assembled(p))) return;
      if (cost>p.credits) return this.toast('Не хватает '+points(cost-p.credits));
      if(!mountBuild(p,draft,save)) return this.toast('Браузер не разрешил сохранить сборку');
      this.sync();
      this.toast(cost?'Установлено · −'+points(cost):save?'Механика сохранена в «Мой»':'Сборка установлена на ВАЗ-'+CARS[p.model].id);
    } else return;
    this.draw();
  }
  draw() {
    const {p,world,root}=this;
    if (p.model!==this.model) this.select(this.tab);
    const {tab,draft,sections}=this;
    const car=current(p), spec=vehicleSpec({...car,...draft});
    const old=root.querySelector('.winterList');
    const scroll=old?.dataset.pane===p.model+'-'+tab ? old.scrollTop : 0;
    const active=sameBuild(draft,assembled(p));
    const tip=(tab===1 || tab===2) && sections[tab].rows.find(r=>r.key===this.focused)?.note;
    const saved=p.savedSetups[p.model], same=matchesSetup(draft,saved);
    const description=tab===0 && winterBuilds.find(b=>matchesSetup(draft,b))?.name;
    const {cost}=invoice(p,draft);
    const short=cost-p.credits;
    const bill=this.bill && cost>0;
    const caption = active?'Установлено':short>0?'Не хватает '+points(short):
      cost?'Купить за '+points(cost):'Установить сборку';
    root.innerHTML=`<section class="fitting winterRoom">
      <div class="fitStage">
        <div class="fitBar">
          <button data-action="fit-back" aria-label="В гараж">${icon('back')}Гараж</button>
          <div class="fitCar"><button data-action="prev-car" aria-label="Предыдущая">${icon('prev')}</button>ВАЗ-${CARS[p.model].id}<button data-action="next-car" aria-label="Следующая">${icon('next')}</button></div>
        </div>
        <div class="winterCaption">
          <small>${active?'На машине':'Примерка'}${description?' · '+description:''}</small>
          <strong>${spec.hp} <i>л.с.</i> <b>·</b> ${spec.lock}° <b>·</b> ${ratioLabel(draft.tune.finalDrive)} <i>ГП</i></strong>
          ${tip ? '<p class="winterTip">'+tip+'</p>' : ''}
        </div>
      </div>
      <section class="fitPanel winterPanel">
        <header><h2>Зимний корч</h2><span>${icon('coin')} ${points(p.credits)}</span></header>
        <nav aria-label="Узлы автомобиля">${sections.map(({name},i)=>
          `<button data-action="fit-section" data-value="${i}" aria-pressed="${tab===i}">${name}</button>`).join('')}</nav>
        <div class="fitList winterList" data-pane="${p.model}-${bill?'bill':tab}" data-section="${tab}">
          ${bill ? receipt(p,draft,sections) : `
          ${tab===2 ? gearbox(draft.tune.finalDrive) : ''}
          ${tab===0 ? cards(p,draft) : options(p,draft,sections[tab].rows)}
          ${tab===0 && saved ? `<button class="winterMine" data-action="fit-recipe" data-value="mine" aria-pressed="${same}">${icon('star')} Мой конфиг · ${ratioLabel(saved.tune.finalDrive)}${icon('next')}</button>` : ''}
          ${tab===3 ? `<div class="trimLinks"><span>Внешний вид за Шипы</span>
            <button data-action="fit-skin" data-value="leverSkin">Ручник ${icon('next')}</button>
            <button data-action="fit-skin" data-value="shiftSkin">Кулиса ${icon('next')}</button></div>` : ''}
          ${tab===3 && world.lite ? '<p>Осмотр салона доступен в 3D.</p>' : ''}
          `}
        </div>
        <div class="fitOrder">
          <button data-action="fit-revert" ${active?'disabled':''} aria-label="Отменить примерку">${icon('reset')}</button>
          <button data-action="fit-mount" data-value="${cost}" ${active||short>0?'disabled':''} class="${short>0?'techShort':''}">${caption}</button>
        </div>
        <footer><span>${cost?'Сборка · '+points(cost):'Детали для всех ВАЗ'}</span>
          ${cost ? `<button data-action="fit-bill" aria-expanded="${bill}">${bill?'К деталям':'За что плачу?'} ${icon(bill?'prev':'next')}</button>` :
            `<button data-action="fit-favourite" ${same||!active?'disabled':''}>${icon('star')}${same?'Сохранено в «Мой»':'Запомнить настройки'}</button>`}
        </footer>
      </section>
    </section>`;
    root.querySelector('.winterList').scrollTop=bill?0:scroll;
    world.storeStage=root.querySelector('.fitStage');
    const {tune,...config}=draft;
    world.setCar({...car,...config});
  }
}
