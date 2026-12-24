// The race-clock estimate and a round trip are different quantities.
// On HTTPS display actual RTT to our relay, not time in a mailbox.
export function motionStatus(network, now) {
  const links = network.isHost ? [...network.connections] : [[0, network.hostConn]];
  let direct = 0,
    count = 0,
    delay = -1,
    ping = -1,
    relayPing = false,
    silent = false;
  const retries = [];
  for (const [slot, link] of links) {
    if (!link?.open || link.spectator) continue;
    count++;
    const fast = link.drive;
    const active = fast?.active && now - fast.lastPong < 490;
    if (active || (!link.radio && link.peerConnection)) direct++;
    else if (fast?.canRetry) retries.push(fast);
    const server = !active && link.radio;
    const rtt = active ? (fast.meanRtt ?? fast.rtt)
      : server && now - network.radio?.last < 3400 ? network.radio.roundTrip
      : !server && now - link.pongAt < 8000 ? link.pingMs : undefined;
    if (Number.isFinite(rtt) && rtt > ping && rtt > 0) {
      ping = rtt;
      relayPing = !!server;
    }
    const d = network.drivers.get(slot);
    const latest = d?.list[d.list.length - 1];
    if (!latest || d.done || d.pose.parked) continue;
    if (now - latest.received > 1100) silent = true;
    else if (Number.isFinite(d.transit)) delay = Math.max(delay, d.transit);
  }
  if (!count) return null;
  const mode =
    direct === count ? 'Напрямую' : direct === 0 ? 'Через сервер' : direct + ' из ' + count + ' напрямую';
  const prefix = network.isHost ? 'Движение' : 'К ведущему';
  const age = silent
    ? 'Ждём данные'
    : delay >= 0
      ? (count > 1 ? 'До ' : '≈ ') + Math.max(1, Math.round(delay)) + ' мс'
      : '';
  const pingText = ping < 0 ? '' : (relayPing ? 'Пинг сервера ' : count > 1 ? 'Пинг до ' : 'Пинг ')
    + Math.max(1, Math.round(ping)) + ' мс';
  return { direct, count, caption: prefix + ' · ' + mode, age, pingText, retries };
}

export function linkReadout(root, network) {
  const radio = root.querySelector('.radioBar');
  if (!radio) return;
  const row = document.createElement('div');
  row.className = 'motionStatus';
  radio.closest('.window')?.classList.add('networkMenu');
  const caption = document.createElement('span'),
    age = document.createElement('span'),
    retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Напрямую';
  retry.setAttribute('aria-label', 'Повторить попытку прямого соединения');
  row.append(caption, age, retry);
  radio.insertAdjacentElement('afterend', row);
  const sync = () => {
    const state = motionStatus(network, performance.now());
    row.hidden = !state && !network.resuming;
    if (network.resuming) {
      caption.textContent = 'Восстанавливаем соединение…';
      age.textContent = '';
      row.classList.remove('allDirect');
      retry.hidden = true;
      return;
    }
    if (!state) return;
    caption.textContent = state.caption;
    age.textContent = state.age === 'Ждём данные' ? state.age : state.pingText || state.age;
    row.title = 'Пинг — время туда и обратно. У ведущего указано наибольшее значение.'
      + (state.age ? ' Возраст координат при получении — ' + state.age + '.' : '');
    retry.hidden = !state.retries.length;
    row.classList.toggle('allDirect', state.direct === state.count);
  };
  retry.onclick = () => {
    const state = motionStatus(network, performance.now());
    let sent = false;
    for (const link of state?.retries || []) if (link.retry()) sent = true;
    sync();
    if (sent) age.textContent = 'Проверяем…';
  };
  sync();
  const timer = setInterval(sync, 1250);
  return () => clearInterval(timer);
}
