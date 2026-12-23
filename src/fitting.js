import { STYLES, CARS } from './specs.js';
import { current, buyStyle, stylePrice, saveProfile } from './profile.js';
import { walletPanel } from './parts-wallet.js';
import { costLabel, spikes, spikePrices } from './spikes.js';
import { icon } from './icons.js';
import { plateText, regionText, encodePlate } from './plates.js';

const order = ['wheels','wing','kit','shell','plate','steering','knob','gloves','vinyl','lights',
  'tow','strip','leverSkin','shiftSkin'];
const catalog = order.map(k => STYLES.find(it => it.key === k));
const angles = [-1.22, -2.47, -0.75, -1.08, -Math.PI, 0, 0, 0, -1.57, -0.35, -0.46, -0.35, 0, 0];
const names = ['Диски','Спойлеры','Обвесы','Кузов','Номера','Рули','Ручки КПП','Перчатки','Ливреи','Свет',
  'Петли','На лобовое','Ручник','Кулиса'];
const cameras = {tow:'frontHook',strip:'windscreen',leverSkin:'levers',shiftSkin:'levers'};
const fitNotes = {
  kit: ['Штатные бамперы', 'Два бампера и пороги', 'Бамперы, пороги и диффузор', 'Бамперы, защита и свет'],
  shell: ['Заводские арки', 'Фендеры · по 20 мм на сторону',
    'Арки в цвет · по 20 мм на сторону', 'Широкие арки · по 48 мм на сторону'],
};
function displayName(cfg,key,i,title) {
  if (cfg.model === 2 && key === 'wing') return ['Козырёк','Без спойлера','Крыло','Длинный козырёк','Двухъярусный'][i];
  return title;
}
const palette = {
  wheels: ['#f5f5ec','#555f6d','#dc914a','#d7dde4','#9fa7ad','#ed507f','#a2e9ff'],
  wing: ['#ff6439','#8392a1','#c4d2de','#ff6439','#f4ac52'],
  kit: ['#a7bacb','#fa582a','#fd7548','#ffd374'],
  shell: ['#a7bacb','#78869c','#ff592d','#fd7548'],
  steering: ['#8998a7','#cb8039','#f94137','#e8faff'],
  knob: ['#8798ab','#ffb33a','#dce9f8','#cf3028'],
  gloves: ['#8895af','#ff4431','#d9faff','#b5fa44','#ff7bb3'],
  plate: ['#c5d5e0','#f4f4ee','#c9edff','#ffd564'],
  vinyl: ['#ff6530','#87d5ff','#b1becd','#31ecd2'],
  lights: ['#ffc979','#92dfff','#fff091'],
  tow: ['#8798ab','#ff4936','#ffdb06'],
  strip: ['#8798ab','#66b0ff','#ff693b','#ffdb06'],
  leverSkin: ['#8798ab','#56caff','#ffd37b'],
  shiftSkin: ['#8798ab','#56caff','#ffd37b'],
};
function sample(key,i) {
  const spokes = n => Array.from({length:n}, (_,j) =>
    '<path transform="rotate('+j*360/n+' 24 24)" d="M22 22L21 8H27L26 22Z" fill="currentColor" stroke="none"/>').join('');
  let shape;
  switch (key) {
    case 'tow':
      shape = '<path d="M17 14V5H31V14Z" stroke="#a8bdce"/><circle cx="24" cy="9.5" r="1.5" fill="#a8bdce"/>' +
        (i ? '<path d="M19 18C19 27 10 28 14 36C18 44 31 44 35 36C39 28 29 27 29 18Z" stroke-width="5"/><path d="M18 18H30M18 22H30" stroke="#162435"/>' :
          '<path d="M13 21L35 41M35 21L13 41"/>');
      break;
    case 'strip':
      shape = '<path d="M10 10H38L45 37H3Z" stroke="#a8bdce"/><path d="M10 10H38L40 17H8Z" fill="currentColor"/>' +
        (i ? '<path d="M14 13H16M32 13H34M21 13H27" stroke="#112141"/>' : '');
      break;
    case 'leverSkin':
      shape = '<path d="M7 39H42V44H7Z" stroke="#98abbc"/><path d="M13 38L20 16H26L20 38Z"/><path d="M22 18L26 5" stroke-width="10"/><path d="M18 14L27 17M21 7L30 10" stroke="'+(i===2?'#831d3d':'#182838')+'"/><circle cx="17" cy="34" r="2"/>';
      break;
    case 'shiftSkin':
      shape = '<path d="M5 31L14 23H34L43 31V39H5ZM5 31H43" fill="currentColor" fill-opacity=".26"/><path d="M16 26L21 18H27L32 26ZM24 18V10M10 35H13M35 35H38" stroke-width="3"/><circle cx="24" cy="8" r="5" stroke="#98abbc"/>';
      break;
    case 'wheels':
      shape = '<circle cx="24" cy="24" r="20" stroke="#647285" stroke-width="4"/><circle cx="24" cy="24" r="17"/>' +
        (i === 4 ? '<circle cx="24" cy="24" r="11" stroke-dasharray="4.3 4.34" stroke-width="7"/>' : spokes([10,6,8,18,8,5,12][i])) +
        '<circle cx="24" cy="24" r="5" fill="#162435"/>';
      break;
    case 'steering':
      shape = '<circle cx="24" cy="24" r="18" stroke-width="5"/><g transform="rotate('+(i===3?45:90)+' 24 24)">'+spokes([3,2,3,4][i])+'</g><circle cx="24" cy="24" r="5"/><path d="M24 3V9" stroke="#ffb932"/>';
      break;
    case 'gloves':
      shape = '<path fill="currentColor" fill-opacity=".26" d="M15 42L12 33 4 22Q4 18 9 19L15 25 12 10Q12 6 16 7L20 20 19 6Q21 2 24 6L26 19 27 7Q29 4 32 8L32 20 35 12Q39 9 40 14L38 31 34 42Z"/><path d="M15 35H35M20 30L23 24M26 30L29 24" stroke-width="3"/>';
      break;
    case 'knob':
      shape = '<path d="M21 21H27V36L37 42H11L21 36Z"/><rect x="14" y="5" width="20" height="22" rx="'+[9,11,5,2][i]+'" fill="currentColor"/><path d="M19 11V20M24 11V20M29 11V20M19 15H29" stroke="#101c2a"/>';
      break;
    case 'plate':
      shape = '<rect x="2" y="13" width="44" height="22" rx="3" fill="'+(i<2?'currentColor':'#111a24')+'"/><text x="24" y="29" text-anchor="middle" fill="'+(i<2?'#151d25':'currentColor')+'" stroke="none" font-family="Arial" font-weight="900" font-size="14">'+['066','196','777','001'][i]+'</text>';
      break;
    case 'lights':
      shape = '<path d="M25 12Q2 12 4 26Q8 38 25 35Z" fill="currentColor" fill-opacity=".4"/><path d="M31 16L44 12M31 24H46M31 32L44 36" stroke-width="3"/>';
      break;
    case 'vinyl':
      shape = '<path d="M5 32L21 9H43L27 32Z" fill="currentColor" fill-opacity=".22"/><path d="M5 39L23 12M15 39L33 12M25 39L43 12" stroke-width="'+(i===2?1:5)+'"/>';
      break;
    case 'wing':
      shape = '<path d="M4 23L14 29H42V38H13"/>' + (i===1?'':i===0||i===3?'<path d="M30 28L42 '+(i===0?23:16)+'V28Z" fill="currentColor"/>':'<path d="M27 29V17H14V14H44V17H35V29"/>'+(i===4?'<path d="M11 7H44V14"/>':''));
      break;
    case 'kit':
      shape = [
        '<rect x="3" y="18" width="42" height="12" rx="4"/><path d="M4 24H44M9 19V29M39 19V29"/>',
        '<path d="M3 19Q3 16 7 16H41Q45 16 45 19V33H3ZM3 22H45M7 28H11M17 28H31M37 28H41"/>',
        '<path d="M4 17L9 14H39L44 17V33H4ZM13 20H35L32 29H16ZM7 23V27M41 23V27M2 36H46"/>',
        '<path d="M3 24H45V31H3ZM10 31L14 37H34L38 31M18 34H30"/>'+[9,19,29,39].map(x=>'<circle cx="'+x+'" cy="18" r="4"/>').join(''),
      ][i];
      break;
    default:
      shape = '<path d="M3 32V23L11 21 18 13H33L40 22 45 24V32H40M28 32H20M8 32H3M12 21H39"/><circle cx="14" cy="32" r="5"/><circle cx="34" cy="32" r="5"/>'+(i===0?'':key==='shell'?'<path d="M6 31A8 8 0 0 1 22 31M26 31A8 8 0 0 1 42 31" stroke-width="3"/>':'<path d="M2 36H7M21 36H27M41 36H46" stroke-width="4"/>');
  }
  return '<svg class="partSample" viewBox="0 0 48 48" style="color:'+palette[key][i]+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shape+'</svg>';
}

// The fitting is a detached copy. Only a successful explicit purchase mutates the saved car.
export function installPart(p, key, value, reg, area, store) {
  if (key === 'plate' && value && (!Number.isInteger(reg) || reg < 1 || reg > 999*1728 ||
    !Number.isInteger(area) || area < 1 || area > 999)) return false;
  const cfg = { ...current(p) };
  const draft = { ...p, garage: [...p.garage], owned: [...p.owned] };
  draft.garage[p.model] = cfg;
  if (!buyStyle(draft,key,value)) return false;
  if (key === 'plate' && value) Object.assign(cfg,{reg,area});
  if (!saveProfile(draft, store)) return false;
  Object.assign(current(p),cfg);
  p.owned = draft.owned;
  p.credits = draft.credits;
  return true;
}

export class FittingRoom {
  constructor(p, root, world, back, sync, toast, cloud, login, isOpen) {
    Object.assign(this,{p,root,world,back,sync,toast,cloud,login,isOpen});
    this.select(0);
  }
  select(tab) {
    this.page='';
    this.receipt=null;
    this.tab = tab;
    this.item = catalog[tab];
    this.choose(current(this.p)[this.item.key]);
    this.view(angles[tab]);
    this.world.storeView = cameras[this.item.key] || this.item.key;
  }
  view(angle) {
    this.world.orbitTarget = angle;
    // Choose the shortest arc even after several full turns during inspection.
    const delta = this.world.angle - angle;
    if (Number.isFinite(delta)) this.world.angle = angle + Math.atan2(Math.sin(delta),Math.cos(delta));
    this.world.dragged = false;
  }
  choose(i) {
    const cfg = current(this.p);
    this.draft = {...cfg, [this.item.key]: i};
    if (this.item.key==='plate' && i && !this.draft.reg)
      this.draft.reg = encodePlate(plateText(cfg));
  }
  preview(key,value,draw=true) {
    const tab=catalog.findIndex(part=>part.key===key);
    if(tab<0)return;
    this.select(tab);
    this.choose(value);
    if(draw)this.draw();
  }
  install(bought=false) {
    const {key}=this.item;
    if (!installPart(this.p,key,this.draft[key],this.draft.reg,this.draft.area))
      return this.toast(bought?'Покупка в коллекции. Повтори установку':'Не удалось сохранить на устройстве');
    this.sync();
    this.toast(bought?'Куплено для всех машин · Установлено':'Установлено');
  }
  async payment(id,value) {
    if(this.busy)return;
    const {cloud,draft,item:{key}}=this;
    const sku=key+':'+draft[key];
    const price=stylePrice(this.p,key,draft[key]);
    const buying=id==='fit-confirm', order=id==='fit-order';
    if(buying && (this.page!=='confirm'||value!==sku||!price))return;
    if(order && (this.page!=='packs'||![100,200,300].includes(+value)))return;
    if(!cloud.active()) {
      this.page='login';
      return this.draw();
    }
    const before=cloud.account.wallet?.balance||0;
    this.busy=true;
    this.draw();
    try {
      const w=await cloud.shop(buying?'buyPart':order?'topup':'wallet',
        buying?{item:sku,amount:price}:order?{amount:+value}:{});
      if(!this.isOpen())return;
      this.waiting=false;
      if(buying && w.grants.includes(sku)){
        this.page='';
        this.install(true);
      } else if (order) {
        this.receipt=w.pending.find(o=>o.amount===Number(value));
        this.page=this.receipt?'receipt':'packs';
      } else if (id==='fit-refresh' && this.receipt && w.pending.some(o=>o.id===this.receipt.id)) {
        this.waiting=true;
        this.page='receipt';
      } else {
        this.receipt=null;
        const cost=stylePrice(this.p,key,draft[key]);
        this.page=id==='fit-wallet'?'packs':cost>w.balance?'packs':cost?'confirm':'';
        if(w.balance>before) this.toast('Зачислено '+(w.balance-before)+' Шипов');
        else if(id==='fit-refresh') this.toast('На счёте '+w.balance+' Шипов');
        else if(price&&!cost) this.toast('Деталь уже в коллекции');
      }
    } catch(e) {
      this.page='error';
      this.reason=e.status===401?'Сессия истекла. Войди снова через профиль.':
        e.status===409?'Профиль ещё сохраняется. Повтори через несколько секунд.':
        e.status===429?'Слишком много запросов. Попробуй через несколько минут.':
        'Нет ответа от магазина. Проверь баланс и коллекцию перед повторной покупкой.';
      if(e.status===401) await cloud.leave().catch(()=>{});
    } finally {
      this.busy=false;
      if(this.isOpen()) this.draw();
    }
  }
  action(id, value) {
    if(id==='fit-close') {
      this.receipt=null;
      this.page='';
      return this.draw();
    }
    if(id==='fit-login') {
      this.page='';
      this.draw();
      return this.login();
    }
    if (['fit-wallet','fit-order','fit-refresh','fit-confirm'].includes(id)) return this.payment(id,value);
    if(this.page)return;
    if (id === 'fit-tab' && catalog[value]) this.select(+value);
    else if (id === 'fit-view' && ['kit','tow'].includes(this.item.key)) {
      const rear = value === 'back';
      if (this.item.key === 'tow') {
        this.world.storeView = rear ? 'rearHook' : 'frontHook';
        this.view(rear ? -2.68 : -0.46);
      } else this.view(rear ? -2.46 : -0.68);
    }
    else if (id === 'fit-try') {
      const i = Number(value);
      if (!Number.isInteger(i) || !this.item.levels[i]) return;
      const {reg,area} = this.draft;
      this.choose(i);
      if (this.item.key === 'plate' && reg) Object.assign(this.draft,{reg,area});
    } else if (id === 'fit-apply') {
      const { key } = this.item;
      const i = this.draft[key];
      if (value !== key + ':' + i) return;
      if (key === 'plate' && i && !this.readPlate()) return;
      const price = stylePrice(this.p,key,i);
      if (price) return this.payment('fit-apply');
      this.install();
    } else if (id === 'fit-reset') this.select(this.tab);
    else if (id === 'fit-look') {
      if (!this.readPlate()) return;
    } else return;
    this.draw();
  }
  readPlate() {
    const code = this.root.querySelector('#fitLetters'), zone = this.root.querySelector('#fitRegion');
    const reg = encodePlate(code.value), area = +zone.value;
    if (!reg || !/^\d{2,3}$/.test(zone.value) || !area) {
      this.toast('Пример номера — А123ВС 196. Цифры от 001 до 999');
      (!reg ? code : zone).focus();
      return false;
    }
    Object.assign(this.draft,{reg,area});
    return true;
  }
  draw() {
    if(this.draft.model!==this.p.model)this.select(this.tab);
    const {p,world,root,item,tab,draft} = this;
    const balance=this.cloud.active()?this.cloud.account.wallet?.balance||0:0;
    const cfg = current(p), key = item.key, i = draft[key];
    const price = stylePrice(p,key,i), short = price - balance;
    const plate = key === 'plate' && i !== 0;
    const active = cfg[key] === i && (!plate || cfg.reg === draft.reg && cfg.area === draft.area);
    const trim = cameras[key]==='levers';
    const cabin = trim || ['steering','gloves','knob'].includes(key);
    const note = trim ? 'Отделка · Механизм за очки в «Зимнем корче»' :
      key==='tow' ? 'Передняя и задняя' : fitNotes[key]?.[i];
    const prior = root.querySelector('.fitList'), scroll = prior?.dataset.slot === key ? prior.scrollTop : 0;
    const cells = item.levels.map((title,j) => {
      const cost = stylePrice(p,key,j), fitted = cfg[key]===j;
      return `<button data-action="fit-try" data-value="${j}" aria-pressed="${i===j}">
        ${sample(key,j)}<span>${displayName(draft,key,j,title)}<small>${fitted ? 'Установлено' : cost ? costLabel(cost) : spikePrices[key][j] ? 'В коллекции' : 'Бесплатно'}</small></span></button>`;
    }).join('');
    root.innerHTML = `<section class="fitting">
      <div class="fitStage">
        <div class="fitBar"><button data-action="fit-back">${icon('back')}${this.back==='home'?'Меню':'Гараж'}</button>
        <div class="fitCar"><button data-action="prev-car" aria-label="Предыдущая">${icon('prev')}</button>ВАЗ-${CARS[p.model].id}<button data-action="next-car" aria-label="Следующая">${icon('next')}</button></div></div>
        <div class="fitCaption"><small>${active ? 'На машине' : 'Примерка'}</small><strong>${displayName(draft,key,i,item.levels[i])}</strong>
        ${note ? '<span class="fitDetail">'+note+'</span>' : world.lite ? '<span>Вид сверху · Все детали видны в 3D</span>' : cabin ? '<span>Вид из салона</span>' : '<span>Поверни машину пальцем</span>'}</div>
        ${['kit','tow'].includes(key) && !world.lite ? '<div class="fitViews"><button data-action="fit-view" data-value="front">Спереди</button><button data-action="fit-view" data-value="back">Сзади</button></div>' : ''}
      </div>
      <section class="fitPanel">
        <header><h2>Магазин</h2><button class="fitWallet" data-action="fit-wallet" aria-label="Пополнить Шипы">Шипы ${spikes(balance)}<b>＋</b></button></header>
        <nav aria-label="Категории деталей">${names.map((name,j)=>`<button data-action="fit-tab" aria-pressed="${tab===j}" data-value="${j}">${name}</button>`).join('')}</nav>
        <div class="fitList" data-slot="${key}">
        ${plate ? `<div class="fitPlate"><input id="fitLetters" aria-label="Буквы и цифры номера" maxlength="6" value="${plateText(draft)}" autocomplete="off" spellcheck="false"><input id="fitRegion" aria-label="Регион" inputmode="numeric" maxlength="3" value="${regionText(draft)}"><button data-action="fit-look">Примерить</button></div>` : ''}
        <div class="fitCells">${cells}</div></div>
        <div class="fitOrder"><button data-action="fit-reset" ${active?'disabled':''} aria-label="Отменить примерку">${icon('back')}</button>
        <button data-action="fit-apply" data-value="${key}:${i}" ${active?'disabled':''}>${active ? 'Установлено' : short>0 ? 'Не хватает '+short+' Шипов' : price ? 'Купить за '+price+' Шипов' : 'Установить'}</button></div>
        <footer><button class="earnSpikes" data-action="daily">Заработать Шипы</button><button class="goWinter" data-action="winter">Зимний корч</button><button data-action="shop">Жига по фото ${icon('next')}</button></footer>
      ${this.page||this.busy?walletPanel(this,price):""}</section></section>`;
    const list = root.querySelector('.fitList');
    if(this.page||this.busy){
      for(const node of root.querySelectorAll('.fitStage,.fitPanel > :not(.spikeSheet)')) node.inert=true;
      root.querySelector('.spikeSheet button')?.focus({preventScroll:true});
    }
    list.scrollTop = scroll;
    const selected = list.querySelector('[aria-pressed=true]');
    if (!plate && selected) {
      const row = selected.getBoundingClientRect(), box = list.getBoundingClientRect();
      list.scrollTop += Math.min(0,row.top-box.top) + Math.max(0,row.bottom-box.bottom);
    }
    if (plate) for (const input of root.querySelectorAll('.fitPlate input')) {
      input.oninput = () => {
        root.querySelector('[data-action="fit-reset"]').disabled = false;
        const button = root.querySelector('[data-action="fit-apply"]');
        if (short<=0 && active) { button.disabled = false; button.textContent = 'Сохранить номер'; }
      };
      input.onkeydown = e => { if (e.key === 'Enter') {e.preventDefault();this.action('fit-look');} };
    }
    world.storeStage = root.querySelector('.fitStage');
    world.setCar(draft);
  }
}
