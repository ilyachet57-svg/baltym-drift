// Keep just the last safe result of each stage, in this tab only.
const stages = new Map(Object.entries({
  cloud: 'Облако', rooms: 'Список комнат', invite: 'Приглашение',
  signal: 'Поиск ведущего', direct: 'Прямая связь', relay: 'Сервер комнат',
  mqtt: 'Пара через MQTT',
}));
const messages = new Map(Object.entries({
  timeout: 'нет ответа вовремя', network: 'ошибка сети', offline: 'нет интернета',
  open: 'канал открыт', connected: 'подключено', disconnected: 'связь прервалась',
  'peer-unavailable': 'ведущий недоступен', 'unavailable-id': 'код комнаты занят',
  'socket-error': 'ошибка канала связи', 'socket-closed': 'канал связи закрыт',
  'browser-incompatible': 'браузер не поддерживает WebRTC',
  'server-error': 'ошибка сервера', webrtc: 'не удалось установить связь по WebRTC',
  blocked: 'запрос отклонён', failed: 'не удалось подключиться', waiting: 'ждём ответа ведущего',
  closed: 'комната закрыта', busy: 'сервер занят', create: 'создание комнаты не подтверждено',
  relay: 'сервер комнат не отвечает', missing: 'нет данных для входа',
  security: 'проверка безопасности не пройдена', expired: 'срок действия истёк',
  invalid: 'данные не приняты', unavailable: 'нет связи', format: 'неверный формат данных',
  excluded: 'ведущий исключил из встречи', meetFull: 'на площадке нет мест',
  full: 'комната заполнена', running: 'заезд уже идёт',
}));
const latest = new Map();
const loginIssues = new Map(Object.entries({
  telegram_return: 'TG-RETURN · Подтверждение не вернулось в игру. Повтори вход и дождись ответа, не закрывая окно Telegram вручную.',
  telegram_popup: 'TG-POPUP · Браузер заблокировал окно Telegram. Разреши всплывающие окна для игры и повтори вход.',
  telegram_timeout: 'TG-WAIT · Время ожидания Telegram истекло. Начни вход заново.',
  telegram_cancel: 'TG-CANCEL · Вход отменён в Telegram. Можно повторить вход.',
  telegram_sdk: 'TG-OPEN · Не удалось запустить вход через Telegram. Обнови страницу и попробуй снова.',
  telegram_challenge: 'TG-RENEW · Запрос уже использован или истёк. Нажми «Войти через Telegram» ещё раз.',
  telegram_time: 'TG-TIME · Срок действия ответа Telegram истёк. Начни вход заново.',
  telegram_nonce: 'TG-MATCH · Ответ относится к другому запросу. Закрой старое окно Telegram и повтори вход.',
  telegram_keys: 'TG-KEYS · Сервер игры не смог получить ключи проверки Telegram. Попробуй чуть позже.',
  telegram_client: 'TG-APP · Ответ выдан для другого приложения. Сообщи этот код разработчику.',
  telegram_algorithm: 'TG-ALG · Формат подписи Telegram не поддерживается. Сообщи этот код разработчику.',
  telegram_signature: 'TG-SIGN · Не удалось проверить подпись Telegram. Повтори вход.',
  telegram_claims: 'TG-DATA · Telegram вернул неожиданный формат профиля. Сообщи этот код разработчику.',
  telegram_session: 'TG-SESSION · Сначала войди в прежний облачный профиль, затем привяжи Telegram.',
  telegram_rejected: 'TG-VERIFY · Не удалось проверить ответ Telegram. Повтори вход и при повторной ошибке сообщи этот код.',
}));
export const telegramIssue = reason => loginIssues.get(reason);

export function noteNetwork(stage, detail) {
  if (!stages.has(stage)) return;
  const http = Number.isInteger(detail) && detail >= 100 && detail <= 599;
  latest.set(stage, http || messages.has(detail) ? detail : null);
}

export function clearRoomReport() {
  for (const stage of ['invite', 'signal', 'direct', 'relay', 'mqtt']) latest.delete(stage);
}

const healthy = value => value === 'connected' || value === 'open' || (value >= 200 && value < 300);
const unreachable = value => ['timeout', 'network', 'unavailable', 'relay', 'socket-error', 'socket-closed'].includes(value);

function advice() {
  const values = [...latest.values()];
  const cloud = latest.get('cloud');
  const rooms = latest.get('rooms');
  const invite = latest.get('invite');
  if (!values.length) return 'Пока нет данных. Открой проверку связи ниже.';
  if (values.every(healthy)) return 'Последние проверки прошли успешно.';
  if (values.includes('offline')) return 'Подключись к интернету и повтори попытку.';
  if (latest.has('mqtt') && !healthy(latest.get('mqtt')))
    return 'Оба сервера проверяются автоматически. Попроси ведущего открыть игру и прислать новое приглашение.';
  const noList = unreachable(rooms);
  if (unreachable(cloud) && (noList || unreachable(latest.get('relay'))))
    return (noList ? 'Нет ответа от облака и списка комнат.' : 'Нет ответа от облака и сервера комнат.') +
      ' Не очищай данные игры. Проверь Wi-Fi и мобильную сеть. Если сбой повторяется в обеих сетях, возможна проблема у хостинга или сетевого фильтра. Вдвоём попробуйте «Онлайн → По коду → Прямая пара».';
  if (cloud >= 500 && (rooms >= 500 || latest.get('relay') >= 500))
    return 'Облако и комнаты временно недоступны. Не очищай данные игры. Повтори попытку позже. Вдвоём попробуйте «Онлайн → По коду → Прямая пара».';
  if (cloud === 429) return 'Подожди пять минут перед новой попыткой входа.';
  if (values.includes(429) || values.includes('busy')) return 'Подожди минуту перед новой попыткой.';
  if ([401, 'expired'].includes(cloud)) return 'Открой профиль и войди в аккаунт заново.';
  if (cloud === 409) return 'Проверь данные в окне облака перед повторным сохранением.';
  if (['invalid', 'expired', 'missing', 'format', 404, 410].includes(invite)) return 'Попроси ведущего прислать новое приглашение.';
  if (values.includes(403) || values.includes('blocked'))
    return 'Запрос отклонён. Если включён VPN, сравни результат с выключенным VPN. Не очищай данные игры.';
  if (values.some(v => v >= 500)) return 'Ошибка на стороне сервера. Попробуй ещё раз чуть позже.';
  if (healthy(latest.get('relay')) && !healthy(latest.get('direct')) && latest.has('direct'))
    return 'Есть связь через сервер комнат. Можно играть без прямого соединения.';
  if (values.includes('unavailable-id')) return 'Создай комнату ещё раз, чтобы получить другой код.';
  if (values.some(v => ['full', 'meetFull', 'excluded', 'closed', 'running'].includes(v)))
    return 'Выбери другую комнату или создай свою.';
  if (values.some(v => ['peer-unavailable', 'waiting'].includes(v)))
    return 'Проверь код комнаты и попроси ведущего оставить игру открытой.';
  if (values.includes('browser-incompatible')) return 'Открой игру в Safari или Chrome.';
  if (values.some(unreachable) || values.includes('webrtc'))
    return 'Переключись между Wi-Fi и мобильной сетью и повтори попытку.';
  return 'Повтори попытку. Если ошибка останется, скопируй результат для разработчика.';
}

let listening = false;
function enableCopy() {
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener('click', async event => {
    const button = event.target.closest?.('.netReport button[data-net-copy]');
    if (!button) return;
    const report = button.closest('.netReport');
    const text = report.querySelector('textarea');
    const feedback = report.querySelector('[role="status"]');
    try {
      await navigator.clipboard.writeText(text.defaultValue);
      feedback.textContent = 'Скопировано';
      text.hidden = true;
    } catch {
      feedback.textContent = 'Скопируй выделенный текст вручную.';
      text.hidden = false;
      text.focus();
      text.select();
    }
  });
}

export function networkReport(loginReason) {
  enableCopy();
  const lines = [];
  const rows = [];
  for (const [stage, label] of stages) {
    if (!latest.has(stage)) continue;
    const value = latest.get(stage);
    const message = typeof value === 'number' ? `HTTP ${value}` : messages.get(value) || 'ошибка';
    lines.push(`${label} — ${message}`);
    rows.push(`<div class="netRow${healthy(value) ? ' netOk' : ''}"><dt>${label}</dt><dd>${message}</dd></div>`);
  }
  const hint = telegramIssue(loginReason) || advice();
  const title = lines.length && ![...latest.values()].every(healthy) ? 'Почему не подключается?' : 'Диагностика связи';
  // Snapshot belongs to this particular panel. No profile, invite or arbitrary error text.
  return `<details class="netReport"><summary>${title}</summary>
    ${rows.length ? `<dl>${rows.join('')}</dl>` : ''}
    <div class="netHint">${hint}</div>
    <div class="netActions"><button type="button" data-net-copy>Скопировать</button>
      <a href="./connect.html" target="_blank" rel="noopener noreferrer">Проверить связь</a></div>
    <div role="status"></div>
    <textarea readonly hidden rows="4" aria-label="Результат проверки">${['Балтым Дрифт • Диагностика связи', ...lines, hint].join('\n')}</textarea>
  </details>`;
}
