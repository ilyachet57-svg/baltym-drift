import { icon } from './icons.js';

const contact = 'aicreator014';
export const telegram = '@' + contact;
const variants = ['2101', '2102', '2103', '2104', '2105', '2106', '2107'];
const offers = [
  { id: 'private', title: 'Только мне', price: '5 000 ₽', access: 'только для моего аккаунта' },
  { id: 'public', title: 'Всем игрокам', price: '15 000 ₽', access: 'для всех игроков' },
];
export const startingPrice = offers[0].price;

export function shopLink(model = '', access = 'private', profileId = '') {
  const car = variants.includes(model) ? 'свой ВАЗ-' + model : 'свои Жигули';
  const offer = offers.find((o) => o.id === access) || offers[0];
  const receipt = offer.id === 'private' && /^[0-9A-Z]{16}$/.test(profileId)
    ? ' Номер профиля ' + profileId + '.' : '';
  const draft = `Привет! Хочу добавить ${car} в «Балтым Дрифт» ${offer.access} за ${offer.price}.${receipt} Могу прислать фото. Какие детали нужны и сколько займёт работа?`;
  return 'https://t.me/' + contact + '?text=' + encodeURIComponent(draft);
}

export function shopForm() {
  return `<fieldset class="orderPlans">
    <legend>Кто сможет выбрать машину в гараже?</legend>
    <div class="orderOptions">
    ${offers.map((o, i) => `<label class="orderPlan">
      <input type="radio" name="shopAccess" value="${o.id}" ${i === 0 ? 'checked' : ''}>
      <span>${o.title}<b>${o.price}</b></span>
    </label>`).join('')}
    </div></fieldset>
    <label class="orderModel">Модель<select id="shopCar"><option value="">Выбрать</option>${variants.map((n) => '<option value="' + n + '">ВАЗ-' + n + '</option>').join('')}<option value="other">Другая</option></select></label>
    <p>Прикрепи в Telegram фото спереди, сбоку и сзади. Укажи цвет, диски и наклейки.</p>
    <div class="orderLinks"><a class="primary skew" id="shopTelegram" href="${shopLink()}" target="_blank" rel="noopener noreferrer">${icon('send')}<span>Написать разработчику</span></a>
    <button class="orderCopy" data-action="shop-copy" aria-label="Скопировать ник в Telegram">${telegram}${icon('copy')}</button></div>
    <p class="orderNote">Сроки и оплата — в переписке.</p>`;
}
