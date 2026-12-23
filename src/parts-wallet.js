import { costLabel, spikes } from './spikes.js';

export function orderLink({id,amount}) {
  const draft=`Балтым Дрифт • заказ №${id}\nХочу пополнить баланс на ${amount} Шипов за ${amount} ₽. Как оплатить?`;
  return 'https://t.me/aicreator014?text='+encodeURIComponent(draft);
}

export function walletPanel(room, price) {
  const {cloud,page,receipt,item,draft,busy}=room;
  const wallet=cloud.active()?cloud.account.wallet:null;
  const balance=wallet?.balance||0;
  const short=price-balance;
  const selected=item.levels[draft[item.key]];
  let title='Шипы', html='';
  if (busy) {
    title='Магазин';
    html='<p role="status">Проверяем баланс…</p>';
  } else if (page==='error') {
    title='Проверить баланс';
    html=`<p>${room.reason}</p><button class="spikeCTA" data-action="fit-refresh">Обновить</button>`;
  } else if (!cloud.active()) {
    title='Сохрани покупки';
    html=`<p>Для пополнения войди через Telegram или создай облачный профиль с личным кодом. Баланс и детали будут доступны на всех твоих устройствах.</p>
      <button class="spikeCTA" data-action="fit-login">Открыть профиль</button>
      <small>Примерка бесплатна</small>`;
  } else if (page==='receipt' && receipt) {
    title='К оплате '+receipt.amount+' ₽';
    html=`<p>Отправь заявку <b>@aicreator014</b> и договорись об оплате. После проверки перевода разработчик зачислит ${receipt.amount} Шипов.</p>
      <div class="spikeReceipt">Заказ № <b>${receipt.id}</b></div>
      <a class="spikeCTA" href="${orderLink(receipt)}" target="_blank" rel="noopener noreferrer">Открыть Telegram ↗</a>
      <button data-action="fit-refresh">Проверить зачисление</button>
      <small role="status">${room.waiting?'Ждём подтверждения. Повторно платить не нужно.':'Код восстановления никому не отправляй.'}</small>`;
  } else if (page==='confirm' && price>0 && short<=0) {
    title='Подтвердить покупку';
    html=`<div class="spikeRow"><b>${item.title} · ${selected}</b><span>${costLabel(price)}</span></div>
      <p>Деталь останется у тебя для всех машин. На счёте после покупки будет ${spikes(balance-price)}.</p>
      <button class="spikeCTA" data-action="fit-confirm" data-value="${item.key}:${draft[item.key]}">Купить за ${price} Шипов</button>
      <button data-action="fit-close">Отмена</button>`;
  } else {
    title='Пополнить Шипы';
    html=`<p>${short>0?'До покупки «'+selected+'» не хватает '+short+' Шипов. ':'Выбери сумму пополнения. '}</p>
      <div class="spikePacks">${[100,200,300].map(n=>`<button data-action="fit-order" data-value="${n}" class="${Math.ceil(short/100)*100===n?'exact':''}">${spikes(n)}<strong>Шипов</strong>${wallet?.pending.some(o=>o.amount===n)?'<small>Заявка</small>':''}</button>`).join('')}</div>
      <small>Сумму в рублях покажем перед отправкой заявки в Telegram. Деньги автоматически не спишутся.</small>
      <button data-action="fit-refresh">Проверить зачисление</button>`;
  }
  return `<section class="spikeSheet" role="dialog" aria-modal="true" aria-label="${title}">
    <header><button aria-label="Вернуться в магазин" data-action="fit-close" ${busy?'disabled':''}>‹ Назад</button><span>Шипы ${spikes(balance)}</span></header>
    <div><h2>${title}</h2>${html}</div></section>`;
}
