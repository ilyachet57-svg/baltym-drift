import { avatar } from './avatars.js';
import { nickname } from './profile.js';
import { cleanCode } from './invites.js';
import './friends.css';

const tagRx=/^[0-9A-HJKMNP-TV-Z]{10}$/;
const roomName={q:'Квалификация',r:'Парный заезд',m:'Встреча на льду'};
const button=(op,label,id='',cls='')=>`<button class="${cls}" data-social="${op}" data-id="${id}">${label}</button>`;
export class Friends {
  constructor({cloud,net,qual,profile,idle}){
    Object.assign(this,{cloud,net,qual,profile,idle});
    this.panel=document.createElement('dialog');
    this.panel.className='paddock';
    document.body.append(this.panel);
    this.panel.onclick=e=>{
      e.stopPropagation();
      if(e.target===this.panel)return this.panel.close();
      const b=e.target.closest('button');
      if(b) this.act(b.dataset.social,b.dataset.id);
    };
    this.panel.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='Enter'&&e.target.matches('input'))this.act('ask');
    };
    this.panel.onclose=()=>{this.panel.innerHTML='';this.confirm='';};
    this.panel.addEventListener('cancel',e=>e.stopPropagation());
    window.addEventListener('online',()=>this.pulse());
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.pulse()});
    setInterval(()=>this.pulse(),12000);
  }
  withFriend(code,name){
    return code&&code===this.crewCode&&this.crewOwner===this.cloud.account?.id&&this.crew?.has(name);
  }
  team(code,name){
    if(code!==this.crewCode||this.crewOwner!==this.cloud.account?.id){
      this.crew=new Set();this.crewCode=code;this.crewOwner=this.cloud.account?.id;
    }
    this.crew.add(nickname(name));
  }
  room(){
    const n=this.net;
    if(n.ready&&cleanCode(n.code)&&(n.meet||!n.live))return (n.meet?'m':'r')+n.code;
    const q=this.qual.room;
    if(q&&cleanCode(q.code)&&!this.qual.driving)return 'q'+q.code;
    return '';
  }
  decorate(parent,popup){
    if(!['directory','online','lobby','exit','meetPeople','meetChat','qual','meetJoin','profile','meet'].includes(popup)){
      if(this.panel.open)this.panel.close();
      return;
    }
    const header=parent.querySelector('.window header');
    if(!header||popup==='profile')return;
    header.querySelector('h2')?.insertAdjacentHTML('afterend',
      '<button class="friendsEntry" data-action="friends" aria-label="Друзья и приглашения">Друзья<i></i></button>');
    this.badge();
  }
  badge(){
    document.querySelectorAll('.friendsEntry i').forEach(el=>{
      el.textContent=this.n>0?this.n:'';
    });
    document.querySelectorAll('[data-action="online"]').forEach(el=>el.classList.toggle('hasMail',!!this.n));
  }
  async pulse(){
    if(document.hidden||this.busy||!this.cloud.active()||this.cloud.joining)return;
    const id=this.cloud.account.id;
    if(this.lastID!==id){this.lastID=id;this.n=0;this.quiet=false;this.data=null;this.badge()}
    if(!this.panel.open&&(this.quiet||(!this.idle()&&!this.net.ready)))return;
    await this.sync(this.panel.open?'list':'pulse');
  }
  async sync(op,to,room){
    const c=this.cloud;
    if(!c.active()||c.joining||this.busy)return;
    const {id,token}=c.account;
    this.busy=true;
    try{
      const data=await c.request('friends',{token,op,to,room});
      if(!c.active()||id!==c.account.id)return;
      this.lastID=id;
      this.quiet=!data.joined;
      if(!data.joined)return;
      const news=data.rows.filter(r=>r.room||r.state==='in');
      this.n=news.length;
      this.badge();
      if(op==='pulse'){
        if(this.panel.open)setTimeout(()=>this.sync('list'),0);
        return;
      }
      this.data=data;
      if(this.panel.open)this.render(data);
      return true;
    } catch(e){
      if(op!=='pulse')this.note(e.status===404?'Пилот с таким кодом не найден':e.status===409?
        'Действие недоступно. Проверь сохранение или обнови список.':e.status===429?'Слишком часто. Попробуй позже.':
        e.status===401?'Заново войди в профиль':'Нет связи. Проверь интернет.');
    } finally {this.busy=false}
  }
  note(text){const el=this.panel.querySelector('output');if(el)el.textContent=text}
  open(){
    if(!this.panel.open)this.panel.showModal();
    const has=this.cloud.active()&&!this.cloud.joining;
    const account=has&&this.cloud.account.id;
    if(this.lastID!==account){this.data=null;this.lastID=account}
    this.panel.innerHTML=`<section><header><h2>Друзья</h2>${button('close','Закрыть')}</header>
      ${has?`<div class="myTag"><span>Мой код друга</span>${button('copy','…')}${button('refresh','Обновить')}</div>
        <div class="askFriend"><input type="text" inputmode="text" placeholder="Код друга" maxlength="14" aria-label="Код друга" autocapitalize="characters" autocomplete="off" spellcheck="false">${button('ask','Добавить','','ice')}</div>
        <output role="status">Обновляем список…</output><div class="crew"></div>
        <footer>${button('visibility','Скрыть онлайн')}<small>Только друзья видят, что ты в игре. Код друга нельзя использовать для входа в аккаунт.</small></footer>`:
        '<p>Зайди в профиль и включи облачное сохранение. Так друзья останутся с тобой и на другом устройстве.</p>'+
        (this.net.active||this.qual.active?'<p>Это можно сделать из главного меню после заезда.</p>':button('login','Открыть профиль','','ice'))}
    </section>`;
    if(has){if(this.data)this.render(this.data);this.sync('list')}
  }
  render(data){
    const root=this.panel, room=this.room();
    if(!root.open||!root.querySelector('.crew'))return;
    root.querySelector('[data-social=copy]').textContent=data.tag.slice(0,5)+' '+data.tag.slice(5);
    root.querySelector('[data-social=visibility]').textContent=data.visible?'Скрыть онлайн':'Показывать онлайн';
    const rows=data.rows.filter(r=>tagRx.test(r.tag));
    this.note(rows.length?'Друзей в игре · '+rows.filter(r=>r.online).length:'Обменяйтесь кодами. Нажми на свой код, чтобы скопировать.');
    const cards=rows.map(({tag,name,avatar:pic,state,online,room:inv})=>{
      const invite=roomName[inv?.[0]]&&cleanCode(inv.slice(1));
      const text=invite?roomName[inv[0]]:state==='out'?'Заявка отправлена':state==='in'?'Хочет дружить':online?'В игре':'Не в сети';
      let actions=this.confirm===tag?button('remove','Удалить?',tag,'danger')+button('no','Нет'):
        state==='in'?button('accept','Принять',tag,'ice')+button('remove','Отклонить',tag):
        state==='out'?button('remove','Отозвать',tag):
        invite?(this.net.active||this.qual.active?'':button('join','Войти',tag,'ice'))+button('dismiss','Скрыть',tag):
        (room?button('invite',this.sent?.get(tag)===room?'Ещё раз':'Позвать',tag,'ice'):'')+button('confirm','Удалить',tag);
      return `<article>${avatar(pic)}<div><strong>${nickname(name)}</strong><small class="${online||invite?'active':''}">${text}</small></div><aside>${actions}</aside></article>`;
    }).join('');
    const list=root.querySelector('.crew');
    if(list.innerHTML!==cards)list.innerHTML=cards;
  }
  async act(op,id){
    if(op==='close')return this.panel.close();
    if(op==='login'){this.panel.close();return this.profile()}
    if(op==='refresh')return this.sync('list');
    if(!this.data||!this.cloud.active()||this.lastID!==this.cloud.account.id)return this.open();
    if(op==='copy'){
      try{await navigator.clipboard.writeText(this.data.tag);this.note('Код скопирован')}
      catch{this.note('Мой код · '+this.data.tag)}
      return;
    }
    if(op==='visibility')return this.sync(this.data.visible?'hide':'show');
    if(op==='ask'){
      const input=this.panel.querySelector('input');
      const code=input.value.toUpperCase().replace(/[\s-]/g,'');
      if(!tagRx.test(code)||code===this.data.tag)return this.note('Нужны 10 символов из вкладки «Друзья» другого пилота');
      if(await this.sync(op,code)){input.value='';this.note('Заявка отправлена')}
      return;
    }
    const row=this.data.rows.find(r=>r.tag===id);
    if(op==='confirm'||op==='no'){this.confirm=op==='no'?'':id;return this.render(this.data)}
    if(!row||this.busy)return;
    this.confirm='';
    if(op==='join'){
      const code=cleanCode(row.room?.slice(1)),mode=row.room?.[0];
      if(!code||!roomName[mode]||this.net.active||this.qual.active)return;
      this.panel.close();
      this.net.directory.stop();
      this.team(code,row.name);
      this.sync('dismiss',id,row.room);
      if(mode==='q')this.qual.connect(code);else this.net.connect(false,code,mode==='m');
      return;
    }
    if(op==='invite'){
      const room=this.room();
      if(!room)return this.note('Открой комнату и позови друга из неё');
      if(await this.sync(op,id,room)){
        this.team(room.slice(1),row.name);
        this.sent??=new Map();this.sent.set(id,room);
        this.render(this.data);this.note('Приглашение отправлено на 2 минуты');
      }
    }else if(['accept','remove','dismiss'].includes(op))await this.sync(op,id,row.room);
  }
}
