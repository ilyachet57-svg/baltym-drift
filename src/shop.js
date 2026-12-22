import { icon } from './icons.js';
import { panel } from './menu.js';

const contact = 'aicreator014';
export const telegram = '@' + contact;
const variants = ['2101', '2102', '2103', '2104', '2105', '2106', '2107'];
export function shopLink(model = '') {
  const car = variants.includes(model) ? 'свою машину ВАЗ-' + model : 'свои Жигули';
  const draft =
    'Привет! Хочу добавить ' +
    car +
    ' в «Балтым Дрифт» за 1 000 ₽. Могу прислать фотографии. Какие детали нужны и сколько займёт работа?';
  return 'https://t.me/' + contact + '?text=' + encodeURIComponent(draft);
}
export function storefront() {
  return panel(
    'Магазин',
    `<div class="orderHeadline"><h3>Своя Жига</h3><b>1 000 ₽</b></div>
    <p>Добавь свою машину в игру по фото. Покажи её спереди, сбоку и сзади. Укажи цвет, диски и наклейки.</p>
    <label class="orderModel">Модель<select id="shopCar"><option value="">Выбрать</option>${variants.map((n) => '<option value="' + n + '">ВАЗ-' + n + '</option>').join('')}<option value="other">Другая</option></select></label>
    <div class="orderLinks"><a class="primary skew" id="shopTelegram" href="${shopLink()}" target="_blank" rel="noopener noreferrer">${icon('send')}<span>Написать разработчику</span></a>
    <button class="orderCopy" data-action="shop-copy" aria-label="Скопировать ник в Telegram">${telegram}${icon('copy')}</button></div>
    <p class="orderNote">В Telegram прикрепи фото и отправь заявку. Срок и оплату обсуди в чате.</p>`,
    'shopWindow'
  );
}
