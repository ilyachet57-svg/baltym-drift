import { icon, iconButton } from './icons.js';
import { panel, tabs, action } from './menu.js';
import { CARS, PARTS, vehicleSpec } from './specs.js';
import { current } from './profile.js';
import { adjustments, invoice, points } from './hardware.js';
import { mountBuild, unlockAdjustment } from './winter-build.js';
import {
  ADJUSTMENTS,
  buildsFor,
  matchesSetup,
  applySetup,
  personalSetup,
  rememberSetup,
  tuneValues,
  tuneLabel,
} from './tuning.js';
import {
  autoBlip,
  DEFAULT_HAND,
  handLimit,
  leverPull,
  leverGas,
  padLayouts,
  padSide,
  smoothPedal,
  READY_LAYOUTS,
  PIECES,
  collides,
  encodeRect,
  pedalAt,
} from './pad-layout.js';
import { driveControlMarkup, positionDeck } from './controls.js';
import { clamp } from './math.js';

const done = (id = 'close') => action(id, 'Готово', 'tick');
const find = (sel) => document.querySelector('#overlay ' + sel);
const group = (key, title, values, index) =>
  `<section class="driverChoice"><b>${title}</b>${tabs(key, values, index)}</section>`;

const testLever = () =>
  `<button type="button" class="testLever" aria-label="Проверить ручник">${icon('hand')}<b>0%</b><span>Газ 0%</span></button>`;

function leverTip(s) {
  const pressure = s.handMode === 'smooth' ? 'Веди вниз, чтобы ослабить ручник.' : 'Ручник держит усилие до отпускания.';
  return pressure + (s.handClutch ? ' Сдвиг вбок добавит газ.' : '');
}

function pedals(s) {
  const linear = smoothPedal(s);
  const pedalHelp = linear
    ? 'Верх педали даёт полный газ, середина — 50%.'
    : 'Нажми для полного газа. Веди вниз для сброса.';
  return panel(
    'Педали и КПП',
    `
 <div class="pedalGrid inputGrid">
   <div class="driverChoices">
    ${group('gas-mode', 'Педаль газа', ['Кнопка', 'Плавный'], +linear)}
    ${group('hand-mode', 'Ручник', ['Кнопка', 'Плавный'], +(s.handMode === 'smooth'))}
    ${group('clutch-mode', 'Сцепление', ['Авто', 'Кнопка'], +s.clutch)}
    ${group('gear-mode', 'КПП', ['Авто', 'Вручную'], +s.manual)}
    ${s.manual && s.clutch ? `<button data-action="strict-clutch" class="strictOption" aria-pressed="${s.strictClutch}"><i>${icon('tick')}</i>Требовать выжим при смене</button>` : ''}
   </div>
   <div class="pedalAdvice">
    <div class="tryGas">
     <div class="benchPads">
       ${testLever()}
       <button type="button" class="testPedal" aria-label="Проверить педаль газа"><i></i><b>0%</b><span>ГАЗ</span></button>
     </div>
     <div><b>Попробуй здесь</b><p>${pedalHelp}</p><p>${s.handStrength ? leverTip(s) : 'Ручник отключён. Усилие меняется в гараже.'}</p></div>
    </div>
    <p>${s.manual ? '«−» и «+» переключают R, N и 1–5.' : 'Для заднего хода держи тормоз после остановки.'}${s.clutch ? ' Для срыва колёс кратко выжми сцепление под газом.' : ''}</p>
   </div>
 </div>
 <div class="driveFoot">
   <button class="minorTool" data-action="layout">${icon('edit')}Раскладка</button>
   <small class="keyNote">W · газ &nbsp; 1–9 · 10–90%${s.manual ? ' &nbsp; Q / E · КПП' : ''}${s.clutch ? ' &nbsp; X · сцепление' : ''}</small>
   ${done()}
 </div>`,
    'pedalPage'
  );
}

function handbrake(s) {
  const linked = s.handClutch,
    auto = autoBlip(s);
  const tip = !linked
    ? 'Для перегазовки выжми сцепление и нажми газ. Кнопку сцепления можно включить в «Педали и КПП».'
    : auto
      ? 'На ходу мотор сам поднимет обороты с выжатым сцеплением. Газом можно задать свои.'
      : 'Подними обороты газом и отпусти ручник. Сцепление включится само. Если держишь педаль сцепления, отпусти и её.';
  return panel(
    'Ручник',
    `
    <div class="pedalGrid">
      <div class="driverChoices">
        <label class="setupParam">
          <span>Усилие ручника</span><output for="handStrength"></output>
          <input type="range" id="handStrength" min="0" max="100" step="1" value="${s.handStrength}" aria-label="Усилие ручника">
        </label>
        ${group('hand-link', 'Выжим сцепления', ['Отдельно', 'С ручником'], +linked)}
        ${linked ? group('hand-blip', 'Перегазовка', ['Газом', 'Авто'], +auto) : '<div class="manualLever">Ручник тормозит только задние колёса. Мотор остаётся связан с ними.</div>'}
      </div>
      <div class="pedalAdvice">
        <div class="tryGas tryLever">
          ${testLever()}
          <div><b>Попробуй здесь</b><p>${leverTip(s)}</p></div>
        </div>
        <p>${tip}</p>
      </div>
    </div>
    <div class="driveFoot">
      <button class="minorTool" data-action="hand-reset">${icon('hand')}По умолчанию</button>
      <small class="keyNote">Пробел · ручник &nbsp; W или 1–9 · газ</small>
      ${done()}
    </div>`,
    'pedalPage handPage'
  );
}

function tryLever(s, onChange) {
  const input = find('#handStrength'),
    value = input?.previousElementSibling;
  const b = find('.testLever'),
    pct = b.querySelector('b'),
    gas = b.querySelector('span');
  let touch, x, y, area;
  function show(pressure, throttle) {
    pct.textContent = Math.round(100 * pressure) + '%';
    gas.textContent = 'Газ ' + Math.round(100 * throttle) + '%';
    b.style.setProperty('--pressure', pct.textContent);
    b.classList.toggle('trying', touch != null);
  }
  function update() {
    if (input) {
      value.textContent = s.handStrength ? s.handStrength + '%' : 'Выкл · 0%';
      input.setAttribute('aria-valuetext', value.textContent);
    }
    b.disabled = !s.handStrength;
    if (touch == null) show(0, 0);
  }
  update();
  if (input) input.oninput = () => {
    s.handStrength = +input.value;
    update();
    onChange();
  };
  function point(e) {
    if (touch !== e.pointerId) return;
    show(
      leverPull(s, e.clientY - y, area.height) * handLimit(s),
      s.handClutch ? leverGas(e.clientX - x, area.width) : 0
    );
  }
  b.onpointerdown = (e) => {
    if (touch != null || e.button !== 0) return;
    e.preventDefault();
    touch = e.pointerId;
    b.setPointerCapture(touch);
    area = b.getBoundingClientRect();
    x = e.clientX;
    y = e.clientY;
    point(e);
  };
  b.onpointermove = point;
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      (e) => {
        if (touch !== e.pointerId) return;
        touch = null;
        show(0, 0);
      };
}

function tryPedal(settings) {
  tryLever(settings);
  const b = find('.testPedal');
  let touch, origin, rect;
  const show = (v) => {
    const label = Math.round(v * 100) + '%';
    b.style.setProperty('--pedal', label);
    b.querySelector('b').textContent = label;
  };
  function point(e) {
    if (touch !== e.pointerId) return;
    const shift = clamp(1 - (e.clientY - origin - 7) / Math.max(22, rect.height * 0.49));
    show(smoothPedal(settings) ? pedalAt(e.clientY, rect.top, rect.height) : shift);
  }
  b.onpointerdown = (e) => {
    if (touch != null) return;
    e.preventDefault();
    touch = e.pointerId;
    b.setPointerCapture(touch);
    origin = e.clientY;
    rect = b.getBoundingClientRect();
    point(e);
  };
  b.onpointermove = point;
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      (e) => {
        if (touch === e.pointerId) {
          touch = null;
          show(0);
        }
      };
}

function presetID(p) {
  const active = personalSetup(p),
    builds = buildsFor(p.model);
  return matchesSetup(active, p.savedSetups[p.model])
    ? builds.length
    : builds.findIndex((b) => matchesSetup(active, b));
}

function tuning(p, parts) {
  const cfg = current(p),
    spec = vehicleSpec({...cfg,tune:p.tuning[p.model]}),
    setup = p.tuning[p.model],
    favourite = p.savedSetups[p.model];
  const active = presetID(p);
  const builds = buildsFor(p.model);
  const selectors = [...builds, { name: 'Мой' }]
    .map(
      ({ name }, i) =>
        `<button class="${i === active ? 'active' : ''}" aria-pressed="${i === active}" data-action="build" data-value="${i}" ${i === builds.length && !favourite ? 'disabled' : ''}>${name}</button>`
    )
    .join('');
  const rows = parts
    ? PARTS.map(({ title, key, levels, unit, icon: badge }, i) => {
        const value = key === 'engine' ? spec.hp : levels[cfg[key]];
        return `<section class="partOpt">
      ${icon(badge)}<div><span>${title}</span><b>${value}${unit || ''}</b></div>
      <button data-action="part-lower" data-value="${i}" aria-label="${title}, назад">${icon('prev')}</button>
      <button data-action="part-higher" data-value="${i}" aria-label="${title}, дальше">${icon('next')}</button>
    </section>`;
      }).join('')
    : ADJUSTMENTS.map((item, i) => {
        const { label, key, low, high, step } = item,
          value = setup[key];
        if (adjustments[key] && !p.tech.includes(key))
          return `<button type="button" class="setupParam techUnlock" data-action="adjust-open" data-value="${i}">
            <span>${label}</span><output>${tuneLabel(item,value)}</output>
            <b>Открыть · ${points(adjustments[key].price)}</b></button>`;
        return `<label class="setupParam"><span>${label}</span><output>${tuneLabel(item, value)}</output>
    <input type="range" min="${low}" max="${high}" step="${key === 'finalDrive' && value === 444 ? 1 : step}" data-tune="${i}" value="${value}" aria-label="${label}" aria-valuetext="${tuneLabel(item, value)}"></label>`;
      }).join('');
  const guide = [
    null,
    p.settings.assist === 0
      ? 'Попробуй на второй при 45–60 км/ч. Начни с 60% газа и меняй угол педалью.'
      : 'Длинная вторая передача для плавных поправок газом в паре.',
    'Выворот до 61°. Удерживай угол газом и контррулением.',
    'Жёсткая подвеска и меньше блокировки. Перед сменой дуги чуть отпусти газ.',
  ];
  const note = parts
    ? 'Примерь деталь стрелками. Покупка за очки откроет её для всех машин.'
    : guide[active] || 'Двигай ползунки. «Запомнить» сохранит настройки и детали в слоте «Мой».';
  return panel(
    'ВАЗ-' + CARS[p.model].id,
    `
 <div class="carBuildLine"><span>${spec.hp} л.с.</span><span>${spec.lock}°</span><button class="configsBtn" data-action="config-list">Мои сетапы</button><strong>${points(p.credits)}</strong></div>
 <div class="tabs carPresets">${selectors}</div>
 <div class="adjustmentGrid ${parts ? 'detailGrid' : ''}">${rows}</div>
 <p class="tuneHint" role="status">${note}</p>
 <div class="driveFoot">
   <button class="minorTool" data-action="part-tab">${icon(parts ? 'tune' : 'engine')}${parts ? 'Настройки' : 'Детали'}</button>
   <button class="minorTool" data-action="remember-setup">${icon('star')}Запомнить</button>
   ${done()}
 </div>`,
    'tunePage'
  );
}

function layoutView(s) {
  const side = padSide(innerWidth, innerHeight);
  return `<section class="layoutTool" role="dialog" aria-modal="true" aria-label="Раскладка">
   <div class="layoutBar">
    ${iconButton('close', 'cancel-layout', 'Отменить изменения')}
    <h2>Раскладка</h2>
    ${tabs('layout-preset', READY_LAYOUTS, s.layouts[side].preset)}
    ${done('save-layout')}
   </div>
   <div class="layoutSub">
     <span id="pieceLabel">Газ</span>
     <button data-action="piece-minus" aria-label="Уменьшить">−</button>
     <output id="pieceScale">100%</output>
     <button data-action="piece-plus" aria-label="Увеличить">+</button>
     <button data-action="layout-reset">${icon('reset')} Сбросить</button>
     <small id="pieceHint" role="status">Перетащи кнопки на удобные места</small>
   </div>
   <div class="padPreview">${driveControlMarkup(true)}</div>
 </section>`;
}

class Editor {
  constructor(settings) {
    this.settings = { ...settings, layouts: padLayouts(settings.layouts) };
    this.key = 'gas';
  }
  attach() {
    const root = (this.root = find('.padPreview'));
    this.label = find('#pieceLabel');
    this.scale = find('#pieceScale');
    this.hint = find('#pieceHint');
    this.refresh();
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    root.onpointerdown = (event) => {
      const node = event.target.closest('[data-piece]');
      if (!node || event.button !== 0 || this.drag) return;
      event.preventDefault();
      this.select(node.dataset.piece);
      root.setPointerCapture(event.pointerId);
      this.drag = {
        node,
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        r: this.map.positions[this.key],
      };
      node.classList.add('lifting');
    };
    root.onpointermove = (e) => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      const { w, h } = this.map;
      const x = clamp(d.r.x + e.clientX - d.x, 0, w - d.r.w);
      const y = clamp(d.r.y + e.clientY - d.y, 0, h - d.r.h);
      d.moved = { ...d.r, x, y };
      d.node.style.transform = 'translate(' + (x - d.r.x) + 'px,' + (y - d.r.y) + 'px)';
      d.bad = this.overlaps(d.moved);
      d.node.classList.toggle('badSpot', d.bad);
    };
    root.onpointerup =
      root.onpointercancel =
      root.onlostpointercapture =
        (e) => {
          const d = this.drag;
          if (!d || d.id !== e.pointerId) return;
          if (e.type === 'pointerup' && d.moved && !d.bad) this.write(d.moved);
          this.refresh();
          if (d.bad) this.hint.textContent = 'Выбери свободное место';
        };
    root.onkeydown = (e) => {
      const node = e.target.closest('[data-piece]');
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
      if (!node || !step) return;
      e.preventDefault();
      this.select(node.dataset.piece);
      const { positions, w, h } = this.map,
        r = positions[this.key];
      const move = { ...r, x: clamp(r.x + 5 * step[0], 0, w - r.w), y: clamp(r.y + 5 * step[1], 0, h - r.h) };
      if (!this.overlaps(move)) {
        this.write(move);
        this.refresh();
      }
    };
  }
  get layout() {
    return this.settings.layouts[this.map.side];
  }
  write(r) {
    this.layout.buttons[this.key] = encodeRect(r, this.map.w, this.map.h);
  }
  overlaps(r) {
    return Object.entries(this.map.positions).some(([k, p]) => k !== this.key && collides(r, p));
  }
  select(key) {
    const { positions } = this.map;
    this.key = positions[key] ? key : 'gas';
    this.root.querySelector('.selectedPiece')?.classList.remove('selectedPiece');
    this.root.querySelector('[data-piece="' + this.key + '"]').classList.add('selectedPiece');
    this.label.textContent = PIECES[this.key];
    const percent = Math.round(100 * positions[this.key].scale);
    this.scale.textContent = percent + '%';
    find('[data-action=piece-minus]').disabled = percent <= 75;
    find('[data-action=piece-plus]').disabled = percent >= 135;
    this.hint.textContent = 'Перетащи кнопки на удобные места';
  }
  refresh() {
    if (this.drag) {
      this.drag.node.style.transform = '';
      this.drag.node.classList.remove('lifting', 'badSpot');
      this.drag = null;
    }
    this.root.querySelector('.gasPercent').textContent = '45%';
    this.map = positionDeck(this.root, this.settings, {
      analog: this.settings.controls !== 'keys',
      tilt: this.settings.controls === 'tilt',
      edit: true,
    });
    if (!this.map) return;
    for (const node of find('.layoutBar').querySelectorAll('[data-action=layout-preset]')) {
      const yes = this.layout.preset === +node.dataset.value;
      node.classList.toggle('active', yes);
      node.setAttribute('aria-pressed', String(yes));
    }
    this.select(this.key);
  }
  action(id, n) {
    if (!this.map || this.drag) return;
    if (id === 'layout-preset' || id === 'layout-reset') {
      if (id === 'layout-preset' && READY_LAYOUTS[n]) this.layout.preset = n;
      this.layout.buttons = {};
    } else if (id === 'piece-minus' || id === 'piece-plus') {
      const { w, h, positions } = this.map,
        old = positions[this.key];
      const scale = clamp(Math.round(old.scale * 100) + (id === 'piece-plus' ? 5 : -5), 75, 135) * 0.01;
      const bw = clamp((old.w * scale) / old.scale, 42, w),
        bh = clamp((old.h * scale) / old.scale, 42, h);
      const cx = clamp(old.x + (old.w - bw) * 0.5, 0, w - bw),
        cy = clamp(old.y + (old.h - bh) * 0.5, 0, h - bh);
      this.write({ x: cx, y: cy, w: bw, h: bh, scale });
    } else return;
    this.refresh();
  }
}

function offer(p,order) {
  const {cost,label,slider}=order;
  const missing=cost-p.credits;
  return panel(label,`<p class="helpText">${slider ? 'Откроется весь диапазон регулировки.' : 'Установим конфиг. В цену входят только новые детали и регулировки.'} Покупка действует для всех машин.</p>
    <div class="line"><span>Баланс</span><b>${points(p.credits)}</b></div>
    <div class="line"><span>Цена</span><b>${points(cost)}</b></div>
    <div class="actions"><button class="textButton" data-action="tech-cancel">Назад</button>
    ${missing>0 ? '<span class="techDeficit">Не хватает '+points(missing)+'</span>' : action('tech-confirm',slider?'Открыть':'Купить и установить','tick')}</div>
    <p class="techError" role="status"></p>`,'techConfirm','tech-cancel');
}
export class DriverOptions {
  constructor(h) {
    this.h = h;
    window.addEventListener('resize', () => {
      if (this.h.popup() === 'layout') this.editor?.refresh();
    });
  }
  show(id) {
    const { p, open } = this.h;
    if (id === 'layout') {
      this.editor = new Editor(p.settings);
      open('layout', layoutView(this.editor.settings));
      this.editor.attach();
    } else if (id === 'handbrake') {
      open(id, handbrake(p.settings));
      tryLever(p.settings, () => {
        this.h.controls.render();
        this.h.save();
      });
    } else if (id === 'pedals') {
      open('pedals', pedals(p.settings));
      tryPedal(p.settings);
    } else {
      open('setup', tuning(p, this.parts));
      for (const input of find('.tunePage').querySelectorAll('[data-tune]')) {
        const item = ADJUSTMENTS[input.dataset.tune];
        const hint = () => {
          find('.tuneHint').textContent = item.note;
        };
        input.onpointerdown = input.onfocus = hint;
        input.oninput = () => {
          // When leaving the exact 4.44 preset, step left to 4.40 and
          // right to 4.45, then resume normal five-hundredth steps.
          const raw = +input.value;
          const value = item.key==='finalDrive' && raw===443 && p.tuning[p.model].finalDrive===444
            ? 440 : tuneValues({ [item.key]: raw })[item.key];
          if (item.key === 'finalDrive' && value !== 444) input.step = item.step;
          input.value = value;
          p.tuning[p.model][item.key] = value;
          const updated=vehicleSpec({...current(p),tune:p.tuning[p.model]});
          const specs=find('.carBuildLine').querySelectorAll('span');
          specs[0].textContent=updated.hp+' л.с.';
          specs[1].textContent=updated.lock+'°';
          input.previousElementSibling.textContent = tuneLabel(item, value);
          input.setAttribute('aria-valuetext', tuneLabel(item, value));
          const active = presetID(p);
          for (const el of find('.carPresets').children) {
            el.classList.toggle('active', +el.dataset.value === active);
            el.setAttribute('aria-pressed', String(+el.dataset.value === active));
          }
          hint();
          this.h.save();
        };
      }
    }
  }
  close(id) {
    if (location.hash === '#' + id) history.replaceState(null, '', location.pathname + location.search);
    if (id === 'setup') this.h.retune();
    if (id === 'layout' || id === 'handbrake') {
      this.editor = null;
      if (this.fromPedals) return this.show('pedals');
    }
    this.h.back(this.fromSettings);
  }
  action(id, n) {
    const { p, save, popup, controls } = this.h,
      current = popup(),
      s = p.settings;
    if (['pedals', 'setup', 'layout', 'handbrake'].includes(id)) {
      if (current !== 'pedals') this.fromSettings = current === 'settings';
      this.fromPedals = current === 'pedals';
      this.parts = false;
      this.order = null;
      this.show(id);
      return true;
    }
    if (!['pedals', 'setup', 'layout', 'handbrake'].includes(current)) return false;
    if (current==='setup' && this.order) {
      const {slider,draft,model,cost}=this.order;
      if (id==='tech-confirm' && p.model===model && cost<=p.credits &&
          (slider ? !p.tech.includes(slider) : invoice(p,draft).cost===cost)) {
        const ok=slider ? unlockAdjustment(p,slider) : mountBuild(p,draft,false);
        if (!ok) {
          find('.techError').textContent='Не удалось сохранить. Очки не списаны.';
          return true;
        }
        save();
      }
      this.order=null;
      this.show(current);
      return true;
    }
    if (id === 'close' || id === 'escape' || id === 'cancel-layout' || id === 'save-layout') {
      if (current === 'layout' && id === 'save-layout') {
        s.layouts = padLayouts(this.editor.settings.layouts);
        save();
        controls.render();
      }
      this.close(current);
      return true;
    }
    if (current === 'layout') {
      this.editor.action(id, n);
      return true;
    }
    if (current === 'handbrake') {
      if (id === 'hand-link') s.handClutch = !!n;
      else if (id === 'hand-blip') s.handBlip = !!n;
      else if (id === 'hand-reset') {
        s.handStrength = DEFAULT_HAND;
        s.handClutch = true;
        s.handBlip = null;
      } else return true;
      controls.render();
    } else if (current === 'pedals') {
      if (id === 'gas-mode') s.gasMode = n ? 'smooth' : 'button';
      else if (id === 'hand-mode') s.handMode = n ? 'smooth' : 'button';
      else if (id === 'clutch-mode') s.clutch = !!n;
      else if (id === 'gear-mode') s.manual = !!n;
      else if (id === 'strict-clutch') s.strictClutch = !s.strictClutch;
      else return true;
      controls.render();
    } else {
      const preview=(label,draft,slider)=>{
        const cost=slider ? adjustments[slider].price : invoice(p,draft).cost;
        if (!cost) return applySetup(p,draft);
        this.order={label,draft,slider,cost,model:p.model};
        this.h.open('setup',offer(p,this.order));
      };
      if (id==='adjust-open') {
        const item=ADJUSTMENTS[n];
        if (item && adjustments[item.key] && !p.tech.includes(item.key)) preview(item.label,null,item.key);
      } else if (id === 'build') {
        const builds = buildsFor(p.model);
        const draft=n===builds.length ? p.savedSetups[p.model] : builds[n];
        if (draft) preview(draft.name || 'Мой конфиг',draft);
      } else if (id === 'part-tab') this.parts = !this.parts;
      else if (id === 'remember-setup') rememberSetup(p);
      else if ((id === 'part-higher' || id === 'part-lower') && PARTS[n]) {
        const cfg = p.garage[p.model],
          key = PARTS[n].key;
        const level=(cfg[key] + (id === 'part-higher' ? 1 : 3)) % 4;
        const part=PARTS[n],value=part.levels[level];
        preview(part.title+' · '+(key==='engine'?CARS[p.model].hp+value:value)+(part.unit||''),
          {...personalSetup(p),[key]:level});
      } else return true;
      if (this.order) return true;
    }
    save();
    this.show(current);
    if (id === 'remember-setup')
      find('.tuneHint').textContent = 'Настройки и детали сохранены в «Мой» для этой машины.';
    return true;
  }
}
