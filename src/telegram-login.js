// Telegram Login v6 polls popup.closed every 200 ms. Safari may deliver a
// queued postMessage after that check has already removed the SDK listener.
// The SDK returns no window handle. Observe only its synchronous window.open
// call and restore the property before returning control to the page.
const origin = 'https://oauth.telegram.org';
function openLogin(login, options, callback, observe) {
  const descriptor = Object.getOwnPropertyDescriptor(window, 'open');
  const open = window.open;
  function capture(...args) {
    const child = Reflect.apply(open, window, args);
    if (args[1] === 'telegram_oidc_login') {
      const url = new URL(args[0], location.href);
      if (url.origin === origin && url.pathname === '/auth' &&
          url.searchParams.get('response_type') === 'post_message' &&
          url.searchParams.get('client_id') === String(options.client_id) &&
          url.searchParams.get('nonce') === options.nonce) observe(child);
    }
    return child;
  }
  // Locked-down browsers and Telegram's in-app bridge keep the normal SDK flow.
  try { window.open = capture; } catch {}
  try { login.auth(options, callback); }
  finally {
    if (window.open === capture) {
      if (descriptor) Object.defineProperty(window, 'open', descriptor);
      else delete window.open;
    }
  }
}

// Used only for routing a delayed reply to the current attempt. The server
// still checks the signature, claims and single-use challenge on every login.
function matchesRequest(token, nonce) {
  if (typeof token !== 'string' || token.length > 8192 ||
      !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return false;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, '='))).nonce === nonce;
  } catch { return false; }
}

export function telegramPopup({clientId, nonce}, waiting, signal) {
  return new Promise((resolve, reject) => {
    const login = window.Telegram.Login;
    let popup, closed = false, done = false, grace;
    const timeout = setTimeout(() => finish(null, closed ? 'return' : 'timeout', true), 105000);
    const cancel = () => finish(null, 'cancel', true);
    function finish(token, reason, stop = false) {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      clearTimeout(grace);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('pageshow', resume);
      window.removeEventListener('message', lateReply);
      signal?.removeEventListener('abort', cancel);
      if (stop) {
        try { login.close?.(); } catch {}
      }
      popup = undefined;
      if (token) resolve({id_token:token});
      else reject(Object.assign(new Error('telegram-popup'), {
        popupError:true, loginReason:'telegram_' + reason,
      }));
    }
    function resume() {
      if (!closed || done) return;
      clearTimeout(grace);
      if (!document.hidden) grace = setTimeout(() => finish(null, 'return'), 5500);
    }
    function lateReply(event) {
      if (!closed || !popup || event.origin !== origin || event.source !== popup) return;
      let data = event.data;
      if (typeof data === 'string') {
        if (data.length > 16384) return;
        try { data = JSON.parse(data); } catch { return; }
      }
      if (data?.event !== 'auth_result') return;
      if (data.error) return callback({error:data.error});
      if (matchesRequest(data.result, nonce)) finish(data.result);
    }
    function callback(data) {
      if (done) return;
      if (data?.error === 'popup_closed') {
        if (!closed) {
          closed = true;
          waiting();
          resume();
        }
        return;
      }
      if (typeof data?.id_token === 'string' && data.id_token) return finish(data.id_token);
      const declined = ['declined', 'access_denied', 'user_declined', 'cancelled'].includes(data?.error);
      finish(null, declined ? 'cancel' : 'rejected');
    }
    if (signal?.aborted) return cancel();
    signal?.addEventListener('abort', cancel);
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', resume);
    window.addEventListener('message', lateReply);
    try {
      openLogin(login, {client_id:Number(clientId), lang:'ru', scope:['profile'], nonce},
        callback, child => { popup = child; });
      if (popup === null) finish(null, 'popup', true);
    } catch { finish(null, 'sdk', true); }
  });
}
