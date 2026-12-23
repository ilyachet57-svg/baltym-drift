import {career,careerRun,rank,medals,quests,promotion} from './career.js';
import {panel} from './menu.js';
import {nickname} from './profile.js';
const number=n=>Math.floor(n).toLocaleString('ru-RU');
const button=(id,label)=>`<button data-action="${id}">${label}</button>`;
const progress=(v,max)=>`<progress value="${Math.min(v,max)}" max="${max}"></progress>`;
export class Roadbook {
  constructor({cloud,open,p,save,toast,net,group}){
    Object.assign(this,{cloud,open,p,save,toast,net,group});
    this.membership='';
    window.addEventListener('baltym:bracket',({detail})=>{
      if(!detail?.id||detail.id===this.last)return;
      const prize=promotion(p.career,detail);
      if(!prize)return;
      this.last=detail.id;save();toast('Сетка · +'+prize.gain+' XP');
    });
  }
  async remote(op,fields={}){
    const cloud=this.cloud;
    if(!cloud.active()||cloud.joining)throw Error();
    const {id,token}=cloud.account;
    const r=await cloud.request('season',{token,op,...fields});
    if(!cloud.active()||cloud.account.id!==id)throw Error();
    return r;
  }
  start(r){
    if(r.mode==='practice'||r.cup||r.practice66||r.track.localPair||!this.cloud.active())return;
    if(this.notEnrolled===this.cloud.account.id)return;
    const owner=this.cloud.account.id;
    r.seasonPass=this.remote('start').then(({ticket})=>{
      if(!ticket)this.notEnrolled=owner;
      return ticket?{owner,ticket}:null;
    }).catch(()=>null);
  }
  onIce(r,dt){
    if(r.partner?.name&&this.group.withFriend(this.net.code,r.partner.name))
      r.crewTime=(r.crewTime||0)+dt;
  }
  finish(r){
    const result=careerRun(this.p.career,r,!!r.crewTime);
    if(!result)return;
    if(r.seasonPass&&r.driftTime>=1){
      const drift=Math.min(90,Math.floor(r.driftTime));
      r.seasonPass.then(pass=>{
        if(pass&&this.cloud.active()&&pass.owner===this.cloud.account.id)
          return this.remote('finish',{pass:pass.ticket,drift,pair:Math.min(drift,Math.floor(r.pairTime||0))});
      }).catch(()=>this.toast('Сезон · сервер не принял заезд. Опыт сохранён.'));
    }
    this.save();
    if(result.gain)this.toast('Ур. '+result.level+' · +'+result.gain+' XP'+(result.bonus?' · испытание закрыто':''));
  }
  screen(){
    const c=this.p.career||career(),r=rank(c.xp);
    this.open('career',panel('Карьера',`<div class="roadbook">
      <section class="driverRank"><small>УРОВЕНЬ ${r.level} · ${number(c.xp)} XP</small><strong>${r.title}</strong>
      ${progress(r.progress,r.next)}<small>${r.level===99?'Максимальный уровень':number(r.next-r.progress)+' XP до следующего уровня'} · Дней подряд ${c.streak}</small></section>
      <div class="bookActions">${button('season','Чемпионат')}${button('daily','Задания дня')}${button('friends','Друзья')}</div>
      <h3>Испытания</h3>${quests(c).map(([label,n,max,unit,xp])=>`<section class="questRow"><b>${label}</b><em>${n>=max?'✓ ':''}+${xp} XP</em>
      <small>${Math.min(n,max)} / ${max} ${unit}</small>${progress(n,max)}</section>`).join('')}
      <p>Позови друга из комнаты. Чтобы засчитать совместное скольжение, выберите друг друга в «Друзьях», примите приглашение и дрифтуйте в одну сторону. Результат сохраняется на финише после 100 м и 10 секунд езды.</p>
      <div class="bookStats"><span><strong>${number(c.starts)}</strong>заездов</span><span><strong>${number(c.pair)} с</strong>в паре</span><span><strong>${(c.close/10).toFixed(1)} с</strong>рекорд рядом</span><span><strong>${c.wins}</strong>побед в сетке</span></div>
      <h3>Знаки пилота · +80 XP за каждый</h3>
      <div class="badges35">${medals.map(([title,note],i)=>`<section class="${c.medals&(1<<i)?'earned':''}"><b>${c.medals&(1<<i)?'★ ':'☆ '}${title}</b><small>${note}</small></section>`).join('')}</div>
      <div class="bookActions">${button('wall','Стена почёта')}${button('stats','Рейтинг')}${button('tour','Подсказки')}</div>
      </div>`,'roadWindow'));
  }
  async season(op='board'){
    this.open('season',panel('Чемпионат',`<div class="roadbook"><div id="seasonList">${this.cloud.active()?'Сверяем результаты…':'Включи сохранение в профиле для чемпионата.'}</div>
      <p>Один балл за секунду дрифта и ещё один за секунду в паре. За заезд учитываются до 90 секунд каждого показателя. Езди в одиночку, в паре или онлайн. В зачёт идут завершённые заезды от 100 м и 10 секунд.</p>
      <p>Начало сезона — первое число месяца по Екатеринбургу. Публикуются ник и результат. Выйдя из зачёта, ты скроешь свою строку. Награда сезона — место в рейтинге.</p>
      <div class="bookActions">${button('career','Карьера')}${button('season','Обновить')}</div></div>`,'roadWindow'));
    const target=document.getElementById('seasonList');
    if(!target||!this.cloud.active())return;
    try{
      const data=await this.remote(op);
      if(!target.isConnected)return;
      this.notEnrolled=data.me?'':this.cloud.account.id;
      const {me,rows,month}=data;
      target.innerHTML=`<section class="driverRank"><small>СЕЗОН · ${String(month).slice(-2)} / ${String(month).slice(0,4)}</small>
        <strong>${me?me.starts?'№ '+me.place+' · '+number(me.score)+' бал.':'Ты в зачёте':'Лига Балтыма'}</strong>
        ${me?button('season-out','Выйти из зачёта'):button('season-in','Участвовать под своим ником')}</section>
        <h3>Лидеры сезона</h3>${rows.map((r,i)=>`<div class="champRow ${r.mine?'earned':''}"><b>${i+1} · ${nickname(r.name)}</b><span>${r.score} бал.</span></div>`).join('')||'<p>Пока нет финишей. Первый номер свободен.</p>'}`;
    }catch{target.textContent='Не удалось связаться с чемпионатом. Повтори попытку.'}
  }
}
export function introduction(step=0){
  const [label,body,action,id]=[
    ['Поймай угол','Разгонись, поверни и коротко дёрни ручник. Подхвати занос газом и направь руль в сторону скольжения.','Заехать в школу','tour-school'],
    ['Подстрой машину','В гараже открой настройки машины. Сохрани до трёх сетапов и передай код напарнику.','Открыть гараж','garage'],
    ['Позови напарника','В онлайне открой «Друзья», обменяйтесь кодами. Собери комнату и нажми «Позвать».','Открыть онлайн','online']
  ][step];
  return `<aside class="firstRoad"><small>БЫСТРЫЙ СТАРТ · ${step+1}/3</small><strong>${label}</strong>
    <p>${body}</p><div>${button(id,action)}${button(step===2?'tour-skip':'tour-next',step===2?'Готово':'Далее')}</div>
    <button class="dismissRoad" data-action="tour-skip" aria-label="Пропустить подсказки">×</button></aside>`;
}
