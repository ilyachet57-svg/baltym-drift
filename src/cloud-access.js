// Only the two public sign-in preparation steps may be retried.
// In particular a lost response to 'create' can mean the server already issued a code.
export function transient(e) {
  return e?.name === 'TypeError' || e?.name === 'AbortError' ||
    [502, 503, 504].includes(e?.status);
}

export async function prepareAccess(request, action, stillOpen = () => true) {
  if (action !== 'options' && action !== 'challenge') throw new Error('action');
  let result;
  try {
    result = await request(action);
  } catch (e) {
    if (!transient(e) || globalThis.navigator?.onLine === false || !stillOpen()) throw e;
    await new Promise(resolve => setTimeout(resolve, 450));
    if (!stillOpen() || globalThis.navigator?.onLine === false) throw e;
    result = await request(action);
  }
  if (typeof result?.clientId !== 'string' ||
      (result.clientId && !/^[1-9]\d{0,14}$/.test(result.clientId)) ||
      (action === 'challenge' && (!result.clientId || typeof result.nonce !== 'string' ||
        !/^[0-9A-Z]{32}$/.test(result.nonce))))
    throw new Error('format');
  return result;
}

export function accessProblem(e) {
  if (e?.status === 429) return 'Много попыток. Попробуй через пять минут.';
  if (e?.status === 403) return 'Облако отклонило запрос (403). Проверь, что игра открыта по официальной ссылке.';
  if (e?.status >= 500) return 'Сервер сохранений временно недоступен (' + e.status + '). Попробуй позже.';
  if (e?.status) return 'Облако отклонило запрос (' + e.status + '). Попробуй позже.';
  if (e?.message === 'format') return 'Ответ облака не удалось прочитать. Проверь подключение и повтори.';
  if (e?.name === 'AbortError') return 'Облако не ответило вовремя. Проверь связь и повтори.';
  if (globalThis.navigator?.onLine === false) return 'Нет интернета. Проверь подключение и повтори.'
  return 'Нет ответа от облака игры. Попробуй сменить сеть. Не очищай данные игры.';
}
