import { BATTLE_TASKS, battleBrief, battleResult, battlePanel, validBattleResult,
  nextBattleSeries, packBattleSeries, validBattleSeries } from './battle.js';
import { icon, iconButton } from './icons.js';
import { nickname } from './profile.js';
import { sanitizeTalk, CHAT_LIMIT } from './meetnet.js';

const member = n => Number.isSafeInteger(n) && n >= 0;
const pilots = net => [...net.roster].sort((a,b)=>a.slot-b.slot);
const stage = net => net.pairBattle === 'score' ? 'На очки' :
  BATTLE_TASKS.find(t=>t.id===net.taskId)?.title || 'Задание';

// The organizer only scores the two entrants present at the lights. Slot
// numbers can change between rounds, so series totals use room member IDs.
export class BattleDesk {
  constructor(net, toast) {
    this.net = net;
    this.toast = toast;
    this.fit = () => {
      const v = window.visualViewport;
      if (!this.chat || !v) return;
      this.chat.style.height = v.height + 'px';
      this.chat.style.top = v.offsetTop + 'px';
    };
    this.clear();
  }
  clear() {
    this.clearChat();
    this.round = null;
    this.board = null;
    this.series = [];
    this.selected = null;
    this.edit = false;
  }
  start() {
    this.closeChat();
    this.selected = null;
    this.edit = false;
    const n = this.net;
    if (!n.pairBattle || !n.isHost || n.roster.length !== 2) return;
    if (this.round?.round === n.raceNo) return;
    this.round = {round:n.raceNo,drivers:pilots(n).map(p=>({
      id:p.roomMemberId, slot:p.slot, name:nickname(p.name)
    })),results:[null,null]};
  }
  finish(run) {
    if (this.net.pairBattle && !this.net.spectator)
      this.net.submitBattle(battleResult(run,this.net));
  }
  input(slot,raw) {
    const n=this.net, r=this.round;
    if (!n.isHost || !n.pairBattle || !r || r.round !== n.raceNo) return false;
    const i=r.drivers.findIndex(d=>d.slot===slot);
    if (i<0 || r.results[i]) return false;
    const result=validBattleResult(raw,n);
    if (!result) return false;
    r.results[i]=result;
    if (r.results.every(Boolean)) this.series=nextBattleSeries(this.series,r.drivers,r.results,n);
    const state = {round:r.round,drivers:r.drivers.map(({id,name})=>({id,name})),
      results:[...r.results],series:packBattleSeries(this.series)};
    n.publishBattle(state);
    return true;
  }
  dnf(slot) {
    return this.input(slot, battleResult(null,this.net));
  }
  receive(data) {
    const n=this.net;
    if (!n.pairBattle || !data || !member(data.round) || data.round>n.raceNo ||
        (this.board && this.board.round>data.round) ||
        !Array.isArray(data.drivers) || data.drivers.length!==2 ||
        !Array.isArray(data.results) || data.results.length!==2) return false;
    if (!data.drivers.every(p=>member(p?.id) && typeof p.name==='string') ||
        data.drivers[0].id===data.drivers[1].id) return false;
    const drivers=data.drivers.map(({id,name})=>({id,name:nickname(name)}));
    const results=data.results.map(r=>validBattleResult(r,n));
    if (results.some((r,i)=>!r && data.results[i]!==null)) return false;
    if (this.board?.round===data.round &&
        this.board.results.some((r,i)=>r && !results[i])) return false;
    const series=validBattleSeries(data.series);
    if (!series) return false;
    if (!n.isHost) this.series=series;
    this.board={round:data.round,drivers,results};
    if (n.h.isLobby()) n.refreshLobby();
    return true;
  }
  lobby() {
    const n=this.net;
    if (!n.pairBattle) return '';
    const list=pilots(n), viewers=n.viewers || [];
    const canEdit=n.isHost && !n.live && viewers.length>0;
    const editing=canEdit && this.edit;
    const board=this.board;
    const result=board && (!n.live || board.round===n.raceNo)
      ? battlePanel(n,board.drivers,board.results,this.series) : '';
    const names=list.map((p,i)=>`<span><small>${i?'Догоняет':'Ведёт'}</small>${nickname(p.name)}</span>`).join('');
    return `<section class="duelDesk">
      <div class="duelTitle">${icon('flag')}<b>Парные · ${stage(n)}</b><span>${n.live?'Заезд ':'Далее · '}${n.raceNo+(n.live?0:1)}</span></div>
      <p>${battleBrief(n)}</p>
      ${list.length===2?'<div class="duelOrder">'+names+'</div>':''}
      ${n.allowSpectators?`<div class="duelActions">
        <button data-action="duel-seats">${icon('users')}${editing?'Готово':canEdit?'Сменить пилотов':'Трибуна'} <small>${viewers.length}/${n.spectatorLimit}</small></button>
        ${n.spectator?chatButton(this.unread):''}
      </div>`:''}
      ${this.edit&&n.allowSpectators?this.seats(list,viewers,editing):''}
      ${result}
    </section>`;
  }
  seats(list,viewers,editing) {
    const choice=list.find(p=>p.roomMemberId===this.selected);
    const vacant=list.length<2;
    if (!choice) this.selected=null;
    const picking=editing && !vacant;
    const hint=vacant?'Выбери зрителя на свободное место.':choice?
      'Кто заменит пилота '+nickname(choice.name)+'?':'Выбери, кто уходит на трибуну, затем выбери замену.';
    const buttons=picking?list.map(p=>`<button data-action="duel-out" data-value="${p.roomMemberId}"
      aria-pressed="${p===choice}">${nickname(p.name)}${p.slot===this.net.slot?' · ты':''}</button>`).join(''):'';
    const people=viewers.map(p=>{
      const name=nickname(p.name)+(p.slot===this.net.slot?' · ты':'');
      return editing?`<button data-action="duel-in" data-value="${p.roomMemberId}"
        ${!vacant&&!choice?'disabled':''}>${name}${icon('steer')}</button>`:`<span>${name}</span>`;
    }).join('');
    return `<div class="duelSeats">
      <p>${editing?hint:!viewers.length?'На трибуне пока никого.':this.net.live?'Сменить состав можно после финиша.':'Ведущий комнаты выбирает следующую пару.'}</p>
      ${buttons?'<div class="duelPicks">'+buttons+'</div>':''}
      ${people?'<div class="duelFans">'+people+'</div>':''}
    </div>`;
  }
  handle(id,value) {
    const n=this.net;
    if (this.chat && ['escape','pause','close','watch-exit','duel-hide'].includes(id)) {
      this.closeChat();
      return true;
    }
    if (typeof id !== 'string' || !id.startsWith('duel-')) return false;
    if (!n.ready || !n.pairBattle) return true;
    if (id==='duel-chat' && n.spectator) {
      if (this.chat) this.closeChat();
      else this.openChat();
      return true;
    }
    if (!n.h.isLobby()) return true;
    if (id==='duel-seats') {
      this.edit=!this.edit;
      this.selected=null;
    } else if (n.isHost && !n.live && this.edit) {
      const person=n.roster.find(p=>p.roomMemberId===Number(value));
      if (id==='duel-out' && person) this.selected=person.roomMemberId;
      if (id==='duel-in') {
        const driver=n.roster.find(p=>p.roomMemberId===this.selected);
        const viewer=n.viewers.find(p=>p.roomMemberId===Number(value));
        if (viewer && (driver || n.roster.length<2) &&
            n.swap(driver?.slot??-1,viewer.slot,driver?.roomMemberId,viewer.roomMemberId)) {
          this.toast(nickname(viewer.name)+' за рулём');
        } else this.toast('Состав изменился. Выбери пару ещё раз.');
        this.selected=null;
      }
    }
    n.refreshLobby();
    return true;
  }
  clearChat() {
    this.closeChat();
    this.messages=[];
    this.unread=0;
  }
  updateBadge() {
    for (const e of document.querySelectorAll('[data-stand-count]'))
      e.textContent=this.unread ? String(this.unread) : '';
  }
  message(msg) {
    if (!this.net.spectator || !this.net.pairBattle || !msg || typeof msg.name!=='string') return;
    const text=sanitizeTalk(msg.text);
    if (!text) return;
    const line={name:nickname(msg.name),text};
    this.messages.push(line);
    if (this.messages.length>48) this.messages.shift();
    if (this.chat) this.append(line);
    else {
      this.unread=Math.min(48,this.unread+1);
      this.updateBadge();
    }
  }
  append(msg) {
    const log=this.chat.querySelector('[role=log]');
    const near=log.scrollHeight-log.scrollTop-log.clientHeight<32;
    const line=document.createElement('p'), author=document.createElement('b');
    author.textContent=msg.name;
    line.append(author,document.createTextNode(' '+msg.text));
    log.append(line);
    if (log.childElementCount>48) log.firstElementChild.remove();
    if (near) log.scrollTop=log.scrollHeight;
  }
  openChat() {
    this.unread=0;
    this.updateBadge();
    const box=this.chat=document.createElement('aside');
    box.className='standTalk';
    box.innerHTML=`<section aria-label="Чат зрителей">
      <header><div><b>Трибуна</b><small>Пишут и читают только зрители</small></div>
        ${iconButton('close','duel-hide','Закрыть чат зрителей')}</header>
      <div role="log" aria-live="polite" data-empty="Обсудите заезд"></div>
      <form><input type="text" maxlength="${CHAT_LIMIT}" enterkeyhint="send" autocomplete="off"
        placeholder="Сообщение" aria-label="Сообщение зрителям">
        <button type="submit" aria-label="Отправить зрителям">${icon('go')}</button></form>
    </section>`;
    document.body.append(box);
    this.fit();
    for (const msg of this.messages) this.append(msg);
    const log=box.querySelector('[role=log]');
    log.scrollTop=log.scrollHeight;
    const input=box.querySelector('input');
    box.querySelector('form').addEventListener('submit',e=>{
      e.preventDefault();
      e.stopPropagation();
      const text=sanitizeTalk(input.value);
      if (!text || !this.net.spectator) return;
      if (this.net.viewerChat(text)===false) return this.toast('Подожди секунду перед отправкой');
      input.value='';
      input.focus({preventScroll:true});
    });
    box.addEventListener('keydown',e=>{
      e.stopPropagation();
      if (e.key==='Escape') this.closeChat();
    });
    window.visualViewport?.addEventListener('resize',this.fit);
    window.visualViewport?.addEventListener('scroll',this.fit);
    input.focus({preventScroll:true});
  }
  closeChat() {
    if (!this.chat) return;
    window.visualViewport?.removeEventListener('resize',this.fit);
    window.visualViewport?.removeEventListener('scroll',this.fit);
    this.chat.remove();
    this.chat=null;
  }
}

export const chatButton = (unread=0) => `<button data-action="duel-chat" aria-label="Чат зрителей">
  ${icon('chat')}<span>Чат</span><i data-stand-count>${unread||''}</i></button>`;
