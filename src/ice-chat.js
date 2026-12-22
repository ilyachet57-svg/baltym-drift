import { icon } from './icons.js';
import './ice-chat.css';

// The ice chat is part of the driving HUD. In particular it must never put
// the game into a menu state, clear pedal touches or apply the parking brake.
export class IceChat {
  constructor(hud, controls) {
    this.hud = hud;
    this.controls = controls;
    this.drafts = new WeakMap();
    this.queueFit = () => {
      if (!this.frame)
        this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          if (this.box) this.fit();
        });
    };
  }
  open(meeting) {
    if (this.box) return;
    const box = document.createElement('section');
    this.box = box;
    this.room = meeting.log;
    box.id = 'iceChat';
    box.setAttribute('aria-label', 'Чат на льду');
    box.innerHTML = `
      <div class="iceChatBar">
        <button data-action="meet-list" aria-label="Карта и участники чата">${icon('users')}Чат <small></small></button>
        <button data-action="ice-fold" aria-label="Оставить только сообщения" aria-pressed="false">${icon('shrink')}</button>
        <button data-action="continue-online" aria-label="Закрыть чат" title="Закрыть чат · Esc">${icon('close')}</button>
      </div>
      ${meeting.chatFields()}`;
    this.hud.classList.add('readingChat');
    this.hud.append(box);
    this.trigger = this.hud.querySelector('.meetHit');
    this.trigger.setAttribute('aria-expanded', 'true');
    this.input = box.querySelector('#chatText');
    this.input.value = this.drafts.get(this.room) || '';
    this.log = box.querySelector('#chatLog');
    this.readingBack = false;
    this.log.addEventListener(
      'scroll',
      () => {
        const log = this.log;
        if (log) this.readingBack = log.scrollHeight - log.clientHeight - log.scrollTop > 20;
      },
      { passive: true }
    );
    this.size = box.querySelector('.iceChatBar small');
    this.sync(meeting);
    meeting.unread = 0;
    this.fit();
    meeting.paintLog(true);
    window.addEventListener('resize', this.queueFit);
    window.visualViewport?.addEventListener('resize', this.queueFit);
    window.visualViewport?.addEventListener('scroll', this.queueFit);
    this.input.addEventListener('focus', this.queueFit);
    this.input.addEventListener('blur', this.queueFit);
    // Keep a tap on Send or Close under the finger while the IME is visible.
    box.addEventListener('pointerdown', (event) => {
      if (document.activeElement === this.input && event.target.closest('button')) event.preventDefault();
    });
    if (!this.controls.touchMode && !this.controls.keys.size) this.input.focus({ preventScroll: true });
  }
  sync(meeting) {
    if (!this.box) return;
    if (meeting.log !== this.room) return this.close();
    const count = meeting.net.roster.length;
    if (count !== this.count) {
      this.count = count;
      this.size.textContent = String(count);
    }
  }
  toggleRead() {
    if (!this.box) return;
    const compact = this.box.classList.toggle('onlyMessages');
    const btn = this.box.querySelector('[data-action="ice-fold"]');
    btn.innerHTML = icon(compact ? 'edit' : 'shrink');
    btn.setAttribute('aria-pressed', String(compact));
    btn.setAttribute('aria-label', compact ? 'Написать сообщение' : 'Оставить только сообщения');
    this.input.blur();
    this.fit();
    this.log.scrollTop = this.log.scrollHeight;
  }
  close() {
    if (!this.box) return;
    this.drafts.set(this.room, this.input.value);
    this.trigger.setAttribute('aria-expanded', 'false');
    this.input.blur();
    this.box.remove();
    this.hud.classList.remove('readingChat');
    window.removeEventListener('resize', this.queueFit);
    window.visualViewport?.removeEventListener('resize', this.queueFit);
    window.visualViewport?.removeEventListener('scroll', this.queueFit);
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = this.count = 0;
    this.room = this.box = this.input = this.trigger = this.log = this.size = null;
  }
  // Compute clear space only on open, folding, rotation or keyboard changes.
  // This includes custom pedal positions and the mirrored left-handed deck.
  fit() {
    const box = this.box,
      log = this.log;
    const atBottom = !this.readingBack;
    const view = window.visualViewport;
    const height = view?.height ?? innerHeight;
    const y = view?.offsetTop || 0;
    const keyboard = height < innerHeight - 60 || (document.activeElement === this.input && height < 240);
    const anchor = this.hud.querySelector('.raceColumn').getBoundingClientRect();
    const tools = this.hud.querySelector('.hudTools').getBoundingClientRect();
    const right = anchor.left + box.offsetWidth;
    const underTools = tools.left < right + 5;
    let top = y + (keyboard ? 4 : underTools ? tools.bottom + 7 : anchor.top);
    let bottom = y + height - 6;
    if (!keyboard || innerHeight < 240) {
      const blocks = [
        ...this.controls.el.querySelectorAll('[data-piece]:not([hidden])'),
        this.hud.querySelector('.meter'),
      ]
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width && r.left < right + 4 && r.right > anchor.left)
        .sort((a, b) => a.top - b.top);
      for (const rect of blocks) {
        if (rect.bottom <= top) continue;
        if (rect.top - top > 138 || rect.bottom > bottom - 138) {
          bottom = Math.min(bottom, rect.top - 6);
          break;
        }
        top = rect.bottom + 5;
      }
    }
    const compact = box.classList.contains('onlyMessages');
    const maxHeight = compact
      ? 122
      : Math.min(344, Math.max(204, height * (innerWidth < innerHeight ? 0.34 : 0.53)));
    const room = Math.max(76, Math.min(maxHeight, bottom - top));
    box.style.top = Math.round(top) + 'px';
    box.style.height = Math.floor(room) + 'px';
    box.classList.toggle('shortChat', room < 207);
    box.classList.toggle('typingChat', keyboard || room < 158);
    box.classList.toggle('miniChat', room < 110 && !compact);
    if (atBottom) log.scrollTop = log.scrollHeight;
  }
}
