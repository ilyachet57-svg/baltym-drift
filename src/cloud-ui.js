import { checkIssuedCode, cloudFailure, cloudRequest, cloudUrl } from './cloud.js';
import { networkReport, noteNetwork, telegramIssue } from './network-report.js';
import { telegramPopup } from './telegram-login.js';
import { accessProblem, prepareAccess, transient } from './cloud-access.js';
import { cloudBadge } from './cloud-badge.js';
import { icon } from './icons.js';
import { chooseAvatar } from './avatars.js';
import { normalizeProgress } from './cloud-progress.js';

const $ = (id) => document.getElementById(id);
const cloudIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M7 18H6a5 5 0 0 1-.7-9.95A7 7 0 0 1 19 9a4.5 4.5 0 0 1 0 9h-2"/><path class="cloudUpload" d="M12 21V10m-3.5 3.5L12 10l3.5 3.5"/><path class="cloudSaved" d="M8.5 16.5l3 3 5.5-7"/></svg>';
export const cloudField = () => `<button type="button" id="cloudOpen" aria-controls="cloudPanel" aria-expanded="false">
  ${cloudIcon}<span aria-live="polite" aria-atomic="true"><b id="cloudTitle">Гость</b>
  <small id="cloudDetail">Прогресс только на устройстве</small></span><strong id="cloudAction">Войти</strong></button>
  <section id="cloudPanel" aria-label="Облачное сохранение" hidden></section>`;
const message = (e, restoring) => {
  if (e?.message === 'pending-switch') return 'Сначала дождись сохранения текущего гаража в облаке. Затем повтори вход.';
  if (e?.message === 'empty-switch') return 'В этом профиле пока нет сохранения. Текущий гараж остался на месте.';
  if (telegramIssue(e?.loginReason)) return telegramIssue(e.loginReason);
  if (e?.message === 'storage') return 'Разреши хранение данных на этом устройстве и попробуй снова.';
  if (e?.message === 'timeout') return 'Telegram не подтвердил вход вовремя. Повтори вход.';
  if (e?.status === 409) return 'Этот Telegram уже привязан к другому профилю.';
  if (e?.status === 401) return 'Облако не подтвердило вход. Зайди в свой профиль ещё раз.';
  if (restoring && (e?.status === 404 || e?.status === 400)) return 'Сохранение не найдено. Проверь код и повтори ввод.';
  if (e?.message === 'invalid') return 'Не удалось прочитать сохранение. Прогресс на устройстве остался без изменений.';
  return accessProblem(e);
};
const action = (id, label, cls = '') => `<button type="button" id="cloud${id}" class="${cls}">${label}</button>`;

let loading;
function telegramSDK() {
  if (window.Telegram?.Login?.auth) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://oauth.telegram.org/js/telegram-login.js?6';
    script.referrerPolicy = 'no-referrer';
    script.async = true;
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error('sdk'));
    };
    const timer = setTimeout(fail, 9000);
    script.onload = () => {
      clearTimeout(timer);
      if (window.Telegram?.Login?.auth) resolve();
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch((e) => { loading = null; throw e; });
  return loading;
}

export class CloudPanel {
  constructor(cloud) {
    this.cloud = cloud;
    cloud.listener = () => this.update();
    const wake = () => { if (!document.hidden) this.turn?.renew?.(); };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pageshow', wake);
    window.addEventListener('online', () => {
      if (this.turn?.retry) this.turn.retry();
      else if (this.prefetchFailed) this.options = null;
    });
    window.addEventListener('storage', (event) => {
      if (event.key === 'baltym-cloud-v1' || event.key === null) this.update();
    });
  }
  mount() {
    this.disarm(this.turn);
    this.turn = {};
    if (!$('cloudOpen')) return;
    this.update();
    $('cloudOpen').onclick = () => this.menu();
    const c = this.cloud;
    if (c.active() && !c.joining && !c.busy && !c.deferred &&
        (c.retry || Date.now() - c.verifiedAt > 30000)) c.sync(true);
    // Public capabilities only. No account or SDK is created for guests.
    if (cloudUrl()) this.getOptions();
  }
  getOptions() {
    // Keep a failed prefetch visible to a panel opened while it was pending.
    if (!this.options) {
      this.prefetchFailed = false;
      this.options = prepareAccess(cloudRequest, 'options').catch(failure => {
        this.prefetchFailed = true;
        return { failure };
      });
    }
    return this.options;
  }
  update() {
    const cloud = this.cloud, linked = cloud.active();
    const [state, title, detail] = cloudBadge(cloud);
    const profile = document.querySelector('.mainTop .profile');
    if (profile) {
      profile.dataset.state = state;
      profile.title = title + ' · ' + detail;
      profile.setAttribute('aria-label', 'Профиль ' + cloud.profile.name + '. ' + title + '. ' + detail);
    }
    const entry = $('cloudOpen');
    if (!entry) return;
    entry.dataset.state = state;
    entry.disabled = state === 'check' && !linked;
    const write = (id, value) => {
      const el = $(id);
      if (el && el.textContent !== value) el.textContent = value;
    };
    write('cloudTitle', title);
    write('cloudDetail', detail);
    write('cloudAction', state === 'check' ? '' : linked ? 'Открыть' : 'Войти');
    write('cloudStatus', title + ' · ' + detail);
    if ($('cloudStatus') && linked) {
      if (state === 'offline' && cloud.syncFailure) this.diagnostic('sync', cloud.syncFailure);
      else if (state === 'saved') this.diagnostic('sync');
    }
    if ($('cloudIssue')) $('cloudIssue').hidden = !(linked && state === 'saved' && cloud.account.canIssueCode);
    if (!linked && $('cloudStatus')) this.close();
    const submit = document.querySelector('.welcome #pilotForm [type="submit"] span');
    if (submit && !submit.dataset.room) {
      if (submit.textContent === 'Войти в комнату') submit.dataset.room = '1';
      else submit.textContent = linked ? 'Продолжить' : 'Играть без входа';
    }
  }
  current(turn) {
    return this.turn === turn && !!$('cloudPanel') && !$('cloudPanel').hidden;
  }
  disarm(turn) {
    if (!turn) return;
    clearTimeout(turn.renewTimer);
    turn.renew = null;
    turn.popup?.abort();
    turn.popup = null;
  }
  close() {
    const pane = $('cloudPanel');
    if (!pane || pane.hidden) return false;
    if ($('cloudBack')?.disabled) return true;
    this.disarm(this.turn);
    this.turn = {};
    pane.hidden = true;
    pane.replaceChildren();
    $('pilotForm').classList.remove('cloudVisible');
    $('cloudOpen').setAttribute('aria-expanded', 'false');
    $('cloudOpen').focus({ preventScroll: true });
    pane.closest('.window').scrollTop = 0;
    this.update();
    return true;
  }
  draw(title, html) {
    this.disarm(this.turn);
    const pane = $('cloudPanel');
    $('pilotForm').classList.add('cloudVisible');
    $('cloudOpen').setAttribute('aria-expanded', 'true');
    pane.hidden = false;
    pane.innerHTML = `<div class="cloudHead">${action('Back', icon('prev') + 'Назад')}<b>${title}</b></div>
      ${html}<p id="cloudError" role="alert" hidden></p>
      <div id="cloudDiagnostic" hidden></div>`;
    pane.closest('.window').scrollTop = 0;
    $('cloudBack').onclick = () => this.close();
    this.turn = {};
    return this.turn;
  }
  diagnostic(source, detail, reason) {
    const box = $('cloudDiagnostic');
    if (!box) return;
    if (!detail) {
      if (box.dataset.source !== source) return;
      box.hidden = true;
      box.replaceChildren();
      delete box.dataset.source;
      return;
    }
    // A public options prefetch can complete while the failed save is on screen.
    // Render the status of the request the player is actually asking about.
    noteNetwork('cloud', detail);
    const open = box.querySelector('details')?.open;
    box.dataset.source = source;
    box.innerHTML = networkReport(reason);
    box.hidden = false;
    if (open) box.querySelector('details').open = true;
  }
  error(value) {
    const out = $('cloudError');
    if (out) {
      out.hidden = false;
      out.textContent = value;
      out.scrollIntoView({block:'nearest'});
    }
  }
  async task(button, work) {
    const turn = this.turn;
    if (button.disabled || turn.busy) return;
    turn.busy = true;
    button.disabled = true;
    $('cloudError').hidden = true;
    this.diagnostic('task');
    let label = button.textContent;
    button.textContent = 'Подождите…';
    try {
      await work(turn);
    } catch (e) {
      if (this.current(turn)) {
        if (e.popupError) return this.error(message(e));
        const creating = button.id === 'cloudCreate' || button.id === 'cloudIssue';
        if (button.id === 'cloudIssue' && e.status === 409) {
          button.hidden = true;
          this.error('Код уже был выдан. Для входа используй прежний код или Telegram.');
          return;
        }
        if (e.loginReason || transient(e) || e.status >= 500 || e.status === 403 || e.status === 429 ||
            e.message === 'format' || e.message === 'offline' || e.name === 'SecurityError')
          this.diagnostic('task', cloudFailure(e), e.loginReason);
        if (creating) label = 'Повторить запрос кода';
        const detail = message(e, button.id === 'cloudRestore');
        const duplicate = $('cloudTelegramSlot')?.firstElementChild?.textContent === detail;
        this.error(creating && duplicate ? 'Код не получен. Прогресс остался на устройстве.'
          : (creating ? 'Код не получен. ' : '') + detail);
      }
    } finally {
      turn.busy = false;
      if (button.isConnected) {
        button.textContent = label;
        button.disabled = false;
      }
    }
  }
  menu() {
    const cloud = this.cloud;
    const a = cloud.active() ? cloud.account : null;
    const turn = this.draw(a ? 'Твоё сохранение' : 'Облачный профиль', a
      ? `<p id="cloudStatus"></p>${a.wallet ? `<p>Шипы · ${a.wallet.balance} &nbsp; Деталей в коллекции · ${a.wallet.grants.length}</p>` : ''}<div class="cloudRef">Номер профиля <b>${a.id}</b></div>
        <p>Укажи этот номер при заказе личной машины. Код восстановления никому не отправляй.</p>
        <div id="cloudPurchases" hidden></div>
        ${action('Issue', 'Получить личный код')}
        <div id="cloudTelegramSlot"></div>
        ${action('Done', 'Готово', 'primary') }${action('Leave', 'Отключить на устройстве')}`
      : `<p class="cloudIntro">Сохрани гараж, покупки и достижения через Telegram или по личному коду.</p>
        <div id="cloudTelegramSlot"></div>
        ${action('Enter', 'У меня есть код')}
        ${action('Create', 'Получить личный код', 'primary')}
        <small>Новый код создаёт отдельный профиль. Если уже играл с облаком, войди прежним способом.</small>`);
    if (a) {
      this.update();
      const list = $('cloudPurchases');
      for (const purchase of a.purchases) {
        const name = document.createElement('p');
        name.textContent = 'Приобретено · ' + purchase.label;
        list.hidden = false;
        list.append(name);
      }
      $('cloudDone').onclick = () => this.close();
      $('cloudIssue').onclick = (e) => this.task(e.currentTarget, async t => {
        $('cloudBack').disabled = true;
        try {
          const code = await cloud.issueCode();
          if (this.current(t)) this.showCode(code, true);
        } finally {
          if (this.current(t)) $('cloudBack').disabled = false;
        }
      });
      $('cloudLeave').onclick = () => this.disconnect();
      if (a.telegram) return;
    } else {
      $('cloudEnter').onclick = () => this.enter();
      const backup = cloud.localCopy();
      if (backup && !cloud.account && cloud.profile.enrolled) {
        $('cloudEnter').insertAdjacentHTML('beforebegin', action('LocalCopy','Вернуть гостевой гараж'));
        $('cloudLocalCopy').onclick = () => {
          this.draw('Гостевой гараж', '<b id="cloudGuestName"></b><p>Откроем копию с этого устройства. Облачные профили останутся без изменений.</p>' +
            action('LocalRestore','Вернуть гостевой гараж','primary') + action('Done','Отмена'));
          $('cloudGuestName').textContent = backup.profile.name + ' · Круги ' + backup.profile.laps;
          $('cloudDone').onclick = () => this.menu();
          $('cloudLocalRestore').onclick = e => this.task(e.currentTarget, () => {
            const profile = cloud.restoreLocal();
            $('nickname').value = profile.name;
            $('pilotCountry').value = profile.country || 'skip';
            chooseAvatar('avatar',profile.avatar);
            this.close();
          });
        };
      }
      $('cloudCreate').onclick = (e) => this.task(e.currentTarget, async (t) => {
        const result = await cloudRequest('create');
        if (this.current(t)) this.created(result);
      });
    }
    this.prepareTelegram(turn, a);
  }
  async prepareTelegram(turn, account) {
    if (!this.current(turn)) return;
    this.disarm(turn);
    const slot = $('cloudTelegramSlot');
    turn.retry = null;
    this.diagnostic('access');
    slot.textContent = 'Проверяем связь с облаком…';
    try {
      const options = await this.getOptions();
      if (options.failure) {
        this.options = null;
        throw options.failure;
      }
      if (!this.current(turn)) return;
      if (!options.clientId) {
        slot.textContent = 'Вход через Telegram отключён. Доступен личный код.';
        this.options = null;
        return;
      }
      slot.innerHTML = action('Telegram', 'Подключаем Telegram…');
      const button = $('cloudTelegram');
      button.disabled = true;
      const issued = Date.now();
      const challenge = await prepareAccess(action => cloudRequest(action, {checkKeys:true}),
        'challenge', () => this.current(turn) && button.isConnected);
      if (!this.current(turn)) return;
      await telegramSDK();
      if (!this.current(turn)) return;
      if ($('cloudCreate')) $('cloudCreate').classList.remove('primary');
      button.disabled = false;
      button.textContent = account ? 'Привязать Telegram' : 'Войти через Telegram';
      // The server ticket lives 5 minutes. Leave at least two minutes for
      // the popup, and never replace a nonce while its popup is active.
      const old = () => Date.now() - issued >= 180000 || Date.now() < issued;
      const renew = () => {
        if (!this.current(turn) || !button.isConnected || turn.busy || document.hidden) return;
        if (old()) this.prepareTelegram(turn, account);
      };
      turn.renew = renew;
      turn.renewTimer = setTimeout(renew, Math.max(0, issued + 180000 - Date.now()));
      button.onclick = () => {
        if (!this.current(turn) || turn.busy || button.disabled || !button.isConnected) return;
        this.disarm(turn);
        if (old()) {
          this.error('Обновляем запрос. Нажми кнопку ещё раз, когда она станет доступна.');
          return this.prepareTelegram(turn, account);
        }
        this.telegramLogin(turn, button, challenge, account);
      };
    } catch (e) {
      if (!this.current(turn)) return;
      const sdk = e?.message === 'sdk';
      $('cloudCreate')?.classList.add('primary');
      slot.innerHTML = '<p role="status"></p>';
      slot.firstChild.textContent = sdk
        ? 'Облако ответило. Вход через Telegram не загрузился. Можно использовать личный код.'
        : telegramIssue(e?.loginReason) || accessProblem(e);
      if (!sdk) this.diagnostic('access', cloudFailure(e), e.loginReason);
      if (e?.status === 429) return;
      slot.insertAdjacentHTML('beforeend', action('Retry', sdk ? 'Загрузить Telegram ещё раз' : 'Проверить связь'));
      const retry = () => {
        if (!this.current(turn) || turn.busy || !$('cloudRetry')) return;
        if (!sdk) this.options = null;
        this.prepareTelegram(turn, account);
      };
      $('cloudRetry').onclick = retry;
      if (sdk || transient(e)) turn.retry = retry;
    }
  }
  telegramLogin(turn, button, challenge, account) {
    const { nonce } = challenge;
    // Open synchronously from a tap so iOS Safari can show the popup.
    this.task(button, async () => {
      turn.popup = new AbortController();
      const data = await telegramPopup(challenge, () => {
        if (this.current(turn)) button.textContent = 'Ждём ответ Telegram…';
      }, turn.popup.signal);
      if (!this.current(turn)) return;
      button.textContent = 'Проверяем вход…';
      const result = await cloudRequest('telegram', {idToken:data.id_token, nonce, token:account?.token, allowChoice:true});
      if (!this.current(turn)) return;
      if (result?.profiles) return this.linkedProfiles(result);
      if (account) {
        await this.cloud.sync(true);
        if (this.current(turn)) this.menu();
      } else if (result.snapshot) this.confirm(result);
      else await this.accept(result);
    }).finally(() => {
      if (this.current(turn)) this.prepareTelegram(turn, account);
    });
  }
  linkedProfiles({pick,profiles}) {
    if (!/^[0-9A-Z]{48}$/.test(pick) || !Array.isArray(profiles) ||
        ![1,2].includes(profiles.length) || !profiles.every(p => /^[0-9A-Z]{16}$/.test(p?.id))) throw Error('invalid');
    const multiple = profiles.length > 1;
    const title = multiple ? 'Выбери гараж' : 'Профиль найден';
    const hint = multiple ? 'У этого Telegram два сохранения. Выбери, с какого продолжить.' :
      'Этот Telegram уже привязан к профилю. Войти в него?';
    const turn = this.draw(title, '<p>' + hint + '</p><div class="cloudChoices"></div>' +
      '<small>Гаражи, Шипы и покупки останутся раздельными.' +
      (this.cloud.active() ? ' Для возврата в текущий профиль понадобится прежний способ входа.' : '') +
      '</small>' + action('CancelPick','Отмена'));
    const group = $('cloudPanel').querySelector('.cloudChoices');
    $('cloudCancelPick').onclick = () => this.menu();
    profiles.forEach((p,index) => {
      const card = document.createElement('div');
      card.className = 'cloudChoice';
      card.innerHTML = '<div><strong></strong><small></small></div>' +
        action('Pick' + index, multiple ? 'Войти' : 'Войти в привязанный профиль','chooseLinked');
      group.append(card);
      card.querySelector('strong').textContent = p.name || 'Профиль без заездов';
      const source = p.source === 'web' ? 'Браузер' : p.source === 'mini' ? 'Mini App' : 'Telegram';
      const last = p.updated ? new Date(p.updated).toLocaleDateString('ru-RU',{day:'numeric', month:'short'}) : '';
      card.querySelector('small').textContent = [source, 'Круги ' + p.laps, last, '№…' + p.id.slice(-4)].filter(Boolean).join(' · ');
      const button = $('cloudPick' + index);
      button.setAttribute('aria-label', button.textContent + ' · ' + (p.name || source));
      button.onclick = () => this.task(button, async () => {
        if (!this.cloud.switchReady()) throw Error('pending-switch');
        $('cloudBack').disabled = $('cloudCancelPick').disabled = true;
        try {
          const result = await cloudRequest('chooseTelegram',{pick,id:p.id});
          if (!this.current(turn)) return;
          if (result?.id !== p.id || !result.telegram) throw Error('invalid');
          await this.accept(result,true);
        } catch (e) {
          if (!this.current(turn)) return;
          this.menu();
          this.error(e.status === 401 ? 'Выбор профиля истёк. Подтверди вход через Telegram ещё раз.' : message(e));
        } finally {
          if (this.current(turn)) $('cloudBack').disabled = $('cloudCancelPick').disabled = false;
        }
      });
    });
  }
  created(result) {
    checkIssuedCode(result);
    this.showCode(result.code, false, result);
  }
  showCode(code, existing, result) {
    this.draw('Сохрани код', `<p>Он понадобится для входа с другого устройства. Держи его в секрете. Код показывается один раз.</p>
      <input id="cloudKey" aria-label="Личный код" readonly autocomplete="off" spellcheck="false">
      ${action('Copy', 'Скопировать код') }${action('Done', 'Я сохранил код', 'primary')}
      <small>${existing ? 'Код открывает этот же гараж. Вход через Telegram останется доступен.' :
        this.cloud.profile.enrolled ? 'Нажми «Я сохранил код» и дождись отметки «Сохранено в облаке».' : 'Сохранение начнётся после заполнения профиля.'}</small>`);
    const field = $('cloudKey');
    field.value = code.match(/.{1,4}/g).join('-');
    field.onclick = () => field.select();
    $('cloudCopy').onclick = async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(field.value);
        btn.textContent = 'Код скопирован';
      } catch {
        field.focus();
        field.select();
        btn.textContent = 'Выделено · скопируй вручную';
      }
    };
    $('cloudDone').onclick = existing ? () => this.close() : e => this.task(e.currentTarget, () => this.accept(result));
  }
  enter() {
    this.draw('Вернуть прогресс', `<label>Личный код<input id="cloudInput" maxlength="45" autocomplete="off"
      autocapitalize="characters" spellcheck="false" placeholder="Вставь код сохранения"></label>
      ${action('Restore', 'Найти профиль', 'primary')}
      <small>Вводи код только на странице игры. Даже разработчику он не нужен.</small>`);
    const input = $('cloudInput');
    $('cloudRestore').onclick = e => {
      const code = input.value.toUpperCase().replace(/[-\s]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
      if (!/^[0-9A-HJKMNP-TV-Z]{26}$/.test(code)) return this.error('Введи все 26 знаков личного кода.');
      this.task(e.currentTarget, async (t) => {
        const result = await cloudRequest('restore', {code});
        if (this.current(t)) this.confirm(result);
      });
    };
    input.onkeydown = e => {
      if (e.key === 'Enter') { e.preventDefault(); $('cloudRestore').click(); }
    };
  }
  confirm(result) {
    const data = normalizeProgress(result.snapshot);
    if (!data) return this.error(message(new Error('invalid')));
    this.draw('Профиль найден', `<b class="cloudName" id="cloudName"></b>
      <p>Круги · ${data.profile.laps} &nbsp; Победы в Кубке · ${data.cup.reduce((s,c)=>s+c.wins,0)}</p>
      <p>${this.cloud.profile.enrolled ? 'Объединим лучшие результаты. Покупки, Шипы, ник и настройки машины возьмём из облака.' : 'Восстановим гараж, покупки и награды. Настройки управления останутся на этом устройстве.'}</p>
      ${action('Confirm', this.cloud.profile.enrolled ? 'Объединить прогресс' : 'Восстановить', 'primary')}`);
    $('cloudName').textContent = data.profile.name;
    $('cloudConfirm').onclick = e => this.task(e.currentTarget, () => this.accept(result));
  }
  async accept(result, separate = false) {
    const turn = this.turn;
    $('cloudBack').disabled = true;
    const profile = await (separate ? this.cloud.openLinked(result) : this.cloud.connect(result)).finally(() => {
      if (this.current(turn)) $('cloudBack').disabled = false;
    });
    if (!this.current(turn)) return;
    if (profile) {
      $('nickname').value = profile.name;
      $('pilotCountry').value = profile.country || 'skip';
      chooseAvatar('avatar', profile.avatar);
    }
    this.close();
  }
  disconnect() {
    this.draw('Отключить облако?', `<p>Прогресс останется на устройстве. Шипы и купленные детали доступны в твоём профиле. Для повторного входа понадобится личный код или привязанный Telegram.</p>
      ${action('Disconnect','Отключить на устройстве')}${action('Done','Оставить подключённым','primary')}`);
    $('cloudDisconnect').onclick = e => this.task(e.currentTarget, async () => {
      await this.cloud.leave();
      this.close();
    });
    $('cloudDone').onclick = () => this.close();
  }
}
