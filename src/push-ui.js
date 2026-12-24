import { PushClient } from './push.js';
import { panel } from './menu.js';
import { icon } from './icons.js';
import './push.css';

const bell = '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 10a6.5 6.5 0 0 1 13 0c0 3.8 1.1 5.2 2 6.5H3.5c1-1.3 2-2.7 2-6.5ZM10 20a2.5 2.5 0 0 0 4 0M12 2v1.5"/></svg>';
const entry = (home) =>
  '<button class="pushEntry' + (home ? ' iconBtn' : '') + '" data-action="push-news" type="button" aria-label="Уведомления" title="Уведомления">' +
  bell + '<span>Уведомления</span></button>';
const channel = '<a href="https://t.me/mnogoii" rel="noopener noreferrer" target="_blank">Канал в Telegram' +
  icon('next') + '</a>';
const waiting = {
  check: 'Проверяем подписку…', enable: 'Подключаем уведомления…',
  disable: 'Отключаем уведомления…', test: 'Отправляем проверку…',
};

function instructions(client) {
  switch (client.state) {
    case 'telegram': return 'Открой канал игры, подпишись и включи уведомления в канале. Тогда новости придут в Telegram.';
    case 'install': return 'На iPhone или iPad открой игру в Safari. Нажми «Поделиться» → «На экран Домой» и запусти игру с иконки. Нужна версия системы 16.4 или новее.';
    case 'https': return 'Для уведомлений открой игру по защищённому адресу HTTPS.';
    case 'unsupported': return 'В этом браузере уведомления недоступны. Можно читать новости в Telegram.';
    case 'denied': return client.device.ios
      ? 'В настройках устройства открой «Уведомления» → «Балтым Дрифт» и разреши уведомления. Затем вернись в игру.'
      : 'Уведомления заблокированы. Разреши их в настройках сайта в браузере и вернись в игру.';
    case 'on': return 'Уведомления включены на этом устройстве.';
    case 'off': return client.permission === 'granted'
      ? 'Уведомления на этом устройстве выключены.'
      : 'После нажатия «Включить» разреши уведомления на этом устройстве.';
    default: return '';
  }
}

export class PushNews {
  constructor(openDialog) {
    this.openDialog = openDialog;
    this.client = new PushClient(window, () => this.render());
  }
  home(root) {
    if (this.client.suggest)
      root.querySelector('.mainTop [data-action="settings"]')?.insertAdjacentHTML('beforebegin', entry(true));
  }
  settings(root) {
    root.querySelector('.mainSettings header h2')?.insertAdjacentHTML('afterend', entry(false));
    this.render();
  }
  open(fromSettings) {
    this.fromSettings = fromSettings;
    this.openDialog('push', panel('Уведомления',
      '<div class="pushLead"><i>' + bell + '</i><div><b>Новости Балтыма</b>' +
      '<p>Обновления игры и анонсы соревнований от автора.</p></div></div>' +
      '<p id="pushStatus" role="status" aria-live="polite"></p><div id="pushActions"></div>',
      'pushWindow'));
    this.client.check();
    this.render();
  }
  render() {
    const client = this.client;
    const active = client.state === 'on';
    document.querySelector('.mainSettings .pushEntry')?.classList.toggle('subscribed', active);
    if (!client.suggest) document.querySelector('.mainTop .pushEntry')?.remove();
    const actions = document.getElementById('pushActions');
    if (!actions) return;
    const status = document.getElementById('pushStatus');
    status.textContent = waiting[client.busy] || client.note || instructions(client);
    status.classList.toggle('subscribed', active);
    actions.replaceChildren();
    function add(label, method, main = false) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.push = method;
      if (main) button.className = 'pushPrimary';
      button.textContent = label;
      button.onclick = () => client[method]();
      actions.append(button);
    }
    if (client.busy) return;
    if (client.device.reason) {
      actions.innerHTML = channel;
      const link = actions.querySelector('a');
      const app = window.Telegram?.WebApp;
      if (client.state === 'telegram' && app?.openTelegramLink) {
        link.onclick = event => {
          try {
            app.openTelegramLink(link.href);
            event.preventDefault();
          } catch { /* Older clients can still follow the link. */ }
        };
      }
    } else if (active) {
      add('Проверить доставку', 'test', true);
      add('Отключить', 'disable');
    } else if (client.state === 'off' && client.key) {
      add('Включить', 'enable', true);
    } else {
      add('Проверить снова', 'check', true);
      if (client.subscription) add('Отключить', 'disable');
    }
  }
}
