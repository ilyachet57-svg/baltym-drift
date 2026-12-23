import { panel } from './menu.js';
import { icon } from './icons.js';
import { spikes } from './spikes.js';
import { CUP_TRACKS } from './cup-course.js';
import { scheme } from './cup-guide.js';

const route = i => CUP_TRACKS[i].cup.label;
const fmt = n => Number(n).toLocaleString('ru-RU',{maximumFractionDigits:1});
const stamp = t => new Date(t+5*3600000).toLocaleDateString('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'});
const left = ms => Math.max(0,Math.ceil(ms/60000));
function taskText({kind,goal,track}) {
  switch(kind) {
    case 'score': return ['Вкатись',`Набери ${goal} баллов за один проезд. Подай корму во внешнюю зону.`];
    case 'angle': return ['Дай угла',`Возьми ${goal} из 40 за угол в зачётном проезде.`];
    case 'clean': return ['Вал не трогай',`Заполни каждую зону на ${goal}% за проезд без касаний снежного вала.`];
    case 'double': return ['Дубль без нулей',`Две попытки по ${goal} баллов или выше в одной серии.`];
    case 'route': return ['Местный герой',`«${route(track)}» · набери ${goal} баллов за попытку.`];
    case 'tour': return ['Смени конфиг','Набери от 60 баллов на двух разных конфигах Кубка.'];
  }
}
function taskCard(task,i) {
  const {value=0,goal,claimed,reward,kind}=task;
  const [name,detail]=taskText(task);
  const done=value>=goal;
  const progress=`${fmt(value)} / ${fmt(goal)}${kind==='clean'?'%':''}`;
  return `<article class="dayCard ${done?'complete':''}">
    <div class="dayNumber">${done?icon('tick'):'0'+(i+1)}</div>
    <div class="dayDesc"><h3>${name}</h3><p>${detail}</p>
      <div class="dayMeter"><progress value="${Math.min(value,goal)}" max="${goal}" aria-label="${name}"></progress><small>${progress}</small></div>
    </div>
    <strong>${claimed?'Получено':spikes('+'+reward)}</strong>
  </article>`;
}
const openCup=(i,text)=>`<button class="dayGo" data-action="daily-cup" data-value="${i}">${icon('flag')}${text}</button>`;

export function dailyScreen(data,linked,notice='') {
  const {week,tasks,wallet}=data;
  const ready=tasks.filter(q=>q.value>=q.goal&&!q.claimed).reduce((sum,q)=>sum+q.reward,0);
  const suggested=tasks.find(q=>q.kind==='route'&&!(q.value>=q.goal))?.track ?? week.track;
  const mins=left(data.until-data.now);
  const claimed=tasks.filter(t=>t.claimed).length;
  const label=linked?`На счёте ${spikes(wallet.balance)}`:'Гостевой режим';
  return panel('Задания дня',`
    <div class="dayTop"><span>${label}</span><button class="careerGo" data-action="career">Карьера</button><button data-action="wall">${icon('trophy')} Стена почёта</button></div>
    ${notice?`<div class="dayNotice" role="status">${notice}</div>`:''}
    <div class="dayGrid">
      <section class="dayMissions">
        <div class="dayTitle"><h3>Квала Кубка</h3><small>Смена через ${Math.floor(mins/60)} ч ${mins%60} мин</small></div>
        ${tasks.map(taskCard).join('')}
        <div class="dayActions">
          ${!linked?'<button class="dayClaim" data-action="daily-login">Войти в профиль</button>':
            ready?`<button class="dayClaim" data-action="daily-claim">Забрать ${spikes(ready)}</button>`:''}
          ${openCup(suggested,linked?'В Кубок':'К конфигу')}
        </div>
        <p>${!linked?'Для зачёта войди до старта.':claimed===3?'Все задания закрыты. Завтра новый набор.':'Забери награды до полуночи по Екатеринбургу.'} Учитывается «На квалу» в Кубке с подключением к сети. Тренировки, показ и заезды с друзьями не идут в зачёт.</p>
      </section>
      <section class="dayWeek">
        <div class="dayTitle"><h3>Зачёт недели</h3><b>ТЕСТ</b></div>
        <div class="dayCourse"><div><strong>${route(week.track)}</strong><small>До ${stamp(week.until)} · 00:00</small>
          <span>${linked?'Серий '+week.used+' / 3':'3 серии по 2 попытки'}</span></div>${scheme(CUP_TRACKS[week.track])}</div>
        <div class="dayPrizes">${week.prizes.map((n,i)=>`<div><small>${i+1} место</small>${spikes(n)}<small>${week.top?.[i]!=null?fmt(week.top[i])+' бал.':'—'}</small></div>`).join('')}</div>
        <p class="dayTrial">Пример фонда · 1 000 Шипов. В тесте призы не начисляются.</p>
        ${linked?`<div class="dayStanding">${week.rank?'Твоё место · '+week.rank+' из '+week.total+' · '+fmt(week.score)+' бал.':'В зачёте · '+week.total+' пилотов'}</div>`:''}
        <p>Первые три старта на этом конфиге. Берём лучшую сумму Q1 и Q2 одной серии. При равенстве решает слабейшая попытка, затем более ранний старт. Сход тратит серию.</p>
        ${openCup(week.track,'На конфиг «'+route(week.track)+'»')}
      </section>
    </div>`,'dailyPanel');
}

export class DailyDesk {
  constructor(cloud,open,visible,toast) {
    Object.assign(this,{cloud,open,visible,toast});
    this.generation=0;
  }
  begin(track) {
    this.round=null;
    this.warning='';
    if(!this.cloud.active())return;
    const round=this.round={token:this.cloud.account.token};
    round.pending=this.cloud.accountCall('dailyStart',{track}).then(r=>{round.race=r.race;}).catch(()=>{
      if(round===this.round)this.warning='Старт не зарегистрирован. Проверь сеть перед новой серией.';
    });
  }
  mark(stage,pass,place) {
    const round=this.round;
    if(!round)return;
    const valid=()=>this.cloud.active()&&this.cloud.account.token===round.token;
    round.pending=round.pending.then(async()=>{
      if(!round.race||!valid())return;
      const fields=stage===3?{place}:{pass};
      const submit=()=>this.cloud.accountCall('dailyMark',{race:round.race,stage,...fields});
      try { await submit(); }
      catch(e) { if(!valid()||e.status)throw e; await submit(); }
    }).catch(()=>{
      if(round===this.round)this.warning='Не удалось подтвердить результат серии. Проверь соединение и время смены дня.';
    });
  }
  async show(claim=false) {
    if(claim&&(!this.visible()||this.claiming||!this.day))return;
    const turn=++this.generation;
    const linked=this.cloud.active();
    const active=()=>turn===this.generation&&this.visible();
    if(claim)this.claiming=true;
    const before=this.cloud.account?.wallet?.balance||0;
    this.open('daily',panel('Задания дня',`<p role="status">${claim?'Проверяем награды…':'Загружаем зачёт…'}</p>`,'dailyPanel'));
    clearTimeout(this.timer);
    try {
      if(linked)await this.round?.pending;
      if(!active()&&!claim)return;
      const data=linked?await this.cloud.accountCall(claim?'dailyClaim':'daily',claim?{day:this.day}:{}):
        await this.cloud.request('dailyPreview');
      if(!active())return;
      this.day=data.day;
      const paid=claim?data.wallet.balance-before:0;
      const notice=paid>0?`Зачислено ${paid} Шипов. Баланс обновлён.`:this.warning;
      this.open('daily',dailyScreen(data,linked,notice));
      this.timer=setTimeout(()=>{if(active())this.show();},Math.max(1000,Math.min(60000,data.until-data.now+500)));
    } catch(e) {
      if(!active())return;
      const msg=e.status===409?'Изменился день или ещё сохраняется профиль. Обнови задания.':
        e.status===401?'Сессия истекла. Войди снова в профиле.':'Зачёт временно недоступен. Проверь сеть и обнови задания.';
      this.open('daily',panel('Задания дня',`<p>${msg}</p>
        <button class="dayGo" data-action="daily">Обновить</button>
        <button class="dayGo" data-action="wall">Стена почёта</button>`,'dailyPanel'));
    } finally { if(claim)this.claiming=false; }
  }
}
