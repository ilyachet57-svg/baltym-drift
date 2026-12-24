import { RESULTS_SITE } from './hosts.js';

const api = RESULTS_SITE + '/api/push';
const preference = 'baltym-news-v1';

// A Telegram launch flag is only a UI hint. Never forward its data to the push API.
export function pushContext(env) {
  const { location, navigator } = env;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const standalone = !!(navigator.standalone || env.matchMedia?.('(display-mode: standalone)').matches);
  let reason = '';
  const handlers = env.webkit?.messageHandlers;
  const app = env.Telegram?.WebApp;
  if (env.TelegramWebviewProxy || (handlers?.performAction && handlers.contentInterface && handlers.blobInterface) ||
      /Telegram/i.test(navigator.userAgent) || /(?:^#|&)tgWebApp(?:Data|Version|Platform)=./.test(location.hash) ||
      (app?.initData && (env.baltymMiniLaunch || new URLSearchParams(location.search).get('mini') === '1')))
    reason = 'telegram';
  else if (ios && !standalone) reason = 'install';
  else if (!env.isSecureContext || location.protocol !== 'https:') reason = 'https';
  else if (env.top !== env || !navigator.serviceWorker || !env.PushManager || !env.Notification)
    reason = 'unsupported';
  return { reason, ios, standalone };
}

function publicKey(value) {
  if (typeof value !== 'string' || !/^[\w-]{87}=?$/.test(value)) throw Error('key');
  const bytes = Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  if (bytes.length !== 65 || bytes[0] !== 4) throw Error('key');
  return bytes;
}

async function request(action, subscription) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(api, {
      cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      signal: controller.signal,
      ...(action ? {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ action, subscription }),
      } : {}),
    });
    if (!response.ok) throw Error(({ 410: 'expired', 429: 'limit', 502: 'delivery' })[response.status] || 'service');
    const data = await response.json();
    if (data?.ok !== true || (action && typeof data.subscribed !== 'boolean')) throw Error('service');
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// The ready promise never rejects, even if an offline install fails.
async function getManager(worker) {
  let timer;
  try {
    const registration = await Promise.race([
      worker.ready,
      new Promise((_, reject) => { timer = setTimeout(() => reject(Error('worker')), 9000); }),
    ]);
    return registration.pushManager;
  } finally {
    clearTimeout(timer);
  }
}

export class PushClient {
  constructor(env, redraw, send = request) {
    this.env = env;
    this.redraw = redraw;
    this.send = send;
    this.device = pushContext(env);
    this.state = this.device.reason || 'off';
    this.note = '';
    try { this.preference = env.localStorage.getItem(preference); } catch {}
  }
  remember(value) {
    this.preference = value;
    // Keep only the UI choice. The subscription itself belongs to PushManager.
    try { this.env.localStorage.setItem(preference, value); } catch {}
  }
  get permission() {
    return this.env.Notification?.permission;
  }
  get suggest() {
    return this.device.standalone && !this.device.reason && !this.preference && this.permission === 'default';
  }
  async run(operation, fn) {
    if (this.busy || this.device.reason) return;
    this.busy = operation;
    this.note = '';
    this.redraw();
    try {
      await fn();
    } catch (e) {
      if (e?.message === 'expired' && this.subscription) {
        await this.remove(true);
        if (!this.subscription) {
          this.note = 'Подписка истекла. Включи уведомления заново.';
          if (!this.key && this.prepare) {
            try { this.key = publicKey((await this.send()).publicKey); } catch {}
          }
        }
      } else if (this.permission === 'denied') this.state = 'denied';
      else if (operation === 'enable' && !this.subscription && this.permission === 'default') {
        this.state = 'off';
        this.note = 'Разрешение не получено. Можно попробовать ещё раз.';
      } else {
        if (operation !== 'test') this.state = 'error';
        this.note = e?.message === 'limit' ? (operation === 'test' ? 'Повтори проверку через 30 секунд.' : 'Слишком часто. Повтори позже.') :
          e?.message === 'delivery' ? 'Доставка временно недоступна. Повтори позже.' :
          operation === 'test' ? 'Не удалось отправить проверку. Попробуй позже.' :
          e?.message === 'worker' ? 'Обнови страницу, чтобы завершить установку игры.' :
          'Нет связи со службой уведомлений. Проверь интернет и повтори.';
      }
    } finally {
      this.busy = '';
      this.redraw();
    }
  }
  // Reconcile existing browser subscriptions on startup. Never invoke
  // subscribe() or request permission as a side effect of visiting the game.
  check(panel = true) {
    if (this.device.reason || (!panel && this.permission !== 'granted')) return;
    if (panel && !this.preference) this.remember('seen');
    if (this.busy === 'check' && panel) this.prepare = true;
    if (this.busy) return;
    this.prepare = panel;
    return this.run('check', async () => {
      if (this.permission === 'denied') {
        this.state = 'denied';
        return;
      }
      this.manager = await getManager(this.env.navigator.serviceWorker);
      this.subscription = await this.manager.getSubscription();
      if (this.subscription && this.preference === 'off') {
        // A previous local unsubscribe failed. Do not silently renew it.
        await this.remove();
        if (this.subscription) return;
      } else if (this.subscription && this.permission === 'granted') {
        const json = this.subscription.toJSON();
        const status = await this.send('status', json);
        if (this.permission !== 'granted') this.state = 'denied';
        else if (!status.subscribed) await this.confirm(json);
        else this.enabled();
        return;
      }
      this.state = 'off';
      if (this.prepare) this.key = publicKey((await this.send()).publicKey);
    });
  }
  enabled() {
    this.remember('on');
    this.state = 'on';
  }
  async confirm(json) {
    if (!(await this.send('subscribe', json)).subscribed) throw Error('service');
    this.enabled();
  }
  enable() {
    if (this.state !== 'off' || !this.key || !this.manager) return;
    return this.run('enable', async () => {
      if (this.permission === 'denied') {
        this.state = 'denied';
        return;
      }
      // subscribe() requests permission in the click itself. Both the worker
      // and the application server key are ready before the button is shown.
      this.subscription = await this.manager.subscribe({ userVisibleOnly: true, applicationServerKey: this.key });
      this.remember('seen');
      await this.confirm(this.subscription.toJSON());
    });
  }
  async remove(expired = false) {
    const sub = this.subscription;
    this.remember('off');
    const [remote, local] = await Promise.allSettled([
      expired ? { subscribed: false } : this.send('unsubscribe', sub.toJSON()), sub.unsubscribe(),
    ]);
    if (local.status !== 'fulfilled' || (!local.value && await this.manager.getSubscription())) {
      this.state = 'error';
      this.note = 'Браузер не отключил уведомления. Повтори отключение.';
      return;
    }
    this.subscription = null;
    this.state = 'off';
    if (remote.status !== 'fulfilled' || remote.value.subscribed)
      this.note = 'На этом устройстве отключено. Сервер не подтвердил удаление подписки.';
  }
  disable() {
    if (!this.subscription) return;
    return this.run('disable', async () => {
      await this.remove();
      if (!this.subscription && !this.key && !this.note)
        this.key = publicKey((await this.send()).publicKey);
    });
  }
  test() {
    if (this.state !== 'on' || !this.subscription) return;
    return this.run('test', async () => {
      if (!(await this.send('test', this.subscription.toJSON())).subscribed) {
        this.state = 'error';
        this.note = 'Подписка не найдена. Проверь её ещё раз.';
      } else this.note = 'Проверка отправлена. Посмотри уведомления на этом устройстве.';
    });
  }
}
