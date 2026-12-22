import { Run } from './session.js';
import { STEP } from './physics.js';
import { DEG, clamp } from './math.js';
import { bodyGap } from './tandem.js';
import { GATES, STOP } from './school-track.js';

const decimal = (n) => n.toFixed(1).replace('.', ',');
const seconds = (n) => decimal(n) + ' с';
const angle = (n) => Math.round(n) + '°';
const speed = (n) => Math.round(n) + ' км/ч';
const meters = (n) => decimal(Math.abs(n)) + ' м';
const gap = (n) => (Number.isFinite(n) ? meters(n) : '—');
export class SchoolRun extends Run {
  constructor(track, setup, assist = 2) {
    super(track, setup, 0, 'practice');
    const lesson = (this.school = track.school);
    this.distance = this.bestProgress = lesson.spawn;
    this.car.reset(track.at(lesson.spawn), lesson.speed || 0);
    if (lesson.speed) this.car.gear = 2;
    this.near = track.nearest(this.car.x, this.car.z);
    this.assist = assist;
    this.car.noDamage = true;
    this.success = false;
    this.grade = 0;
    this.peak = 0;
    this.maxError = this.error = 0;
    this.passed = this.entry = this.exit = this.turned = 0;
    this.hold = this.best = this.breakTime = this.braked = 0;
    this.closest = this.space = Infinity;
    this.cross = 0;
    this.unwind = false;
    this.commandTime = -1;
    this.reason = '';
  }
  get stars() {
    return this.grade;
  }
  get index() {
    return this.school.index;
  }
  get fraction() {
    switch (this.index) {
      case 0:
        return clamp(this.hold / 2.5);
      case 1:
        return this.done && this.success ? 1 : clamp(this.distance / STOP.mid, 0, 0.98);
      case 2:
        return this.passed / 3;
      case 3:
        return clamp(this.hold / 1.3);
      case 4:
        return clamp(this.entry / 18) * 0.5 + (this.turned ? clamp(this.exit / 12) * 0.5 : 0);
      case 5:
        return clamp(this.hold / 1.5);
    }
  }
  step(input, assist = this.assist, rivals = [], dt = STEP) {
    if (this.done || (!this.started && !(input.gas > 0.025))) return;
    this.assist = assist;
    this.before = this.distance;
    this.side = this.near.offset;
    this.leader = rivals[0];
    super.step(input, assist, rivals, dt);
  }
  end(reason, stars = 0) {
    this.done = true;
    this.reason = reason;
    this.success = stars > 0;
    this.grade = stars;
  }
  // Allow the suspension to settle over a very short excursion, but
  // never count the time outside the target or join unrelated attempts.
  sustain(valid, dt, grace = 0.07) {
    if (valid) {
      this.breakTime = 0;
      this.hold += dt;
      this.best = Math.max(this.best, this.hold);
    } else if ((this.breakTime += dt) > grace) {
      this.hold = this.error = 0;
    }
  }
  judgeStep(advance, dt, hit, forward) {
    const c = this.car,
      km = c.speed * 3.6,
      s = this.distance,
      a = c.beta / DEG;
    this.peak = Math.max(this.peak, km);
    if (this.crashed || hit > 0.05)
      return this.end(
        this.onEdge
          ? 'Коснулся вала. Выпрямляй колёса чуть раньше и оставляй больше места на выходе.'
          : 'Разворот. Убери немного газа и раньше начни ловить угол рулём.'
      );
    if (s < this.school.spawn - 1 || forward < -1.5)
      return this.end('Машина пошла назад. Отпусти тормоз, как только остановишься.');
    const moving = forward > 2 && advance > 0;
    switch (this.index) {
      case 0: {
        const ok = moving && km >= 38 && km <= 48;
        if (ok) this.error += Math.abs(km - 43) * dt;
        this.sustain(ok, dt);
        if (this.hold >= 2.5 - 1e-8) {
          const err = this.error / this.hold;
          return this.end(
            'Темп пойман. Так же дозируй газ в дуге, чтобы не распрямить машину резким сбросом.',
            err < 1.6 ? 3 : err < 3.3 ? 2 : 1
          );
        }
        break;
      }
      case 1: {
        // Predict where the car will stop with its own tyre compound.
        // The command is a reference point, never a brake input.
        const decel = Math.max(3, 9.81 * c.spec.mu * 0.84);
        if (this.commandTime < 0 && s + c.speed * 0.38 + (c.speed * c.speed) / (2 * decel) >= STOP.mid) {
          this.commandTime = this.time;
        }
        if (c.brake > 0.12 && km > 8) this.braked += dt;
        if (s > STOP.to) return this.end('Перелёт. Нажми тормоз чуть раньше и не держи газ одновременно.');
        if (c.speed < 0.67 && this.peak > 12 && this.time > 1) {
          if (this.peak < 40) return this.end('До торможения набери хотя бы 40 км/ч.');
          if (s < STOP.from)
            return this.end('До рамки осталось ' + meters(STOP.from - s) + '. Начни тормозить чуть позже.');
          if (Math.abs(this.near.offset) > 4.4)
            return this.end('Остановись внутри рамки. Перед торможением выровняй руль.');
          if (this.braked < 0.12) return this.end('Попробуй остановиться рабочим тормозом.');
          const d = Math.abs(s - STOP.mid);
          return this.end(
            'Машина остановилась в рамке. От центра до неё ' + meters(d) + '.',
            d <= 2 ? 3 : d < 5.4 ? 2 : 1
          );
        }
        break;
      }
      case 2: {
        const gate = GATES[this.passed];
        if (this.before < gate.s && s >= gate.s) {
          const f = (gate.s - this.before) / (s - this.before);
          const err = this.side + (this.near.offset - this.side) * f - gate.x;
          this.maxError = Math.max(this.maxError, Math.abs(err));
          const name = 'Створ ' + (this.passed + 1) + '. ';
          if (Math.abs(err) > 2.35)
            return this.end(
              name +
                'Проехал ' +
                (err > 0 ? 'правее' : 'левее') +
                ' центра на ' +
                meters(err) +
                '. Начни заход заранее.'
            );
          if (km < 24 || km > 60)
            return this.end(
              name +
                speed(km) +
                ' на входе. ' +
                (km > 60 ? 'Раньше отпусти газ.' : 'Поддерживай скорость газом.')
            );
          if (++this.passed === 3)
            return this.end(
              'Все три створа пройдены. Чем раньше начнёшь возвращать руль, тем меньше раскачка.',
              this.maxError <= 0.85 ? 3 : this.maxError < 1.65 ? 2 : 1
            );
        }
        break;
      }
      case 3: {
        const ok = this.drifting && a >= 15 && a <= 45 && km >= 25 && c.hand < 0.2;
        // A driver has to pass through 15° to reach the target. Count
        // the whole drift but judge precision after the initial rotation.
        const settle = 0.25;
        if (ok) this.error += Math.abs(a - 28) * clamp(this.hold + dt - settle, 0, dt);
        this.sustain(ok, dt);
        this.entry = Math.max(this.entry, a);
        // Time the hint before the body reaches the target. Releasing a
        // manual rack still leaves the car rotating for a few tenths.
        if (a + clamp((c.r / DEG) * 0.21, 0, 9) >= 8) this.unwind = true;
        if (a < 0) this.unwind = false;
        if (this.hold >= 1.3 - 1e-8) {
          const diff = this.error / (this.hold - settle);
          const tip =
            diff <= 4.5
              ? 'Попробуй переложиться из такого угла.'
              : this.entry > 34
                ? 'Прикрой газ чуть раньше.'
                : 'Добавь тяги, когда угол начнёт падать.';
          return this.end(
            'Среднее отклонение от 28° после входа — ' + decimal(diff) + '°. ' + tip,
            diff <= 4.5 ? 3 : diff < 9 ? 2 : 1
          );
        }
        break;
      }
      case 4: {
        if (a + clamp((c.r / DEG) * 0.21, 0, 9) >= 9) this.unwind = true;
        if (this.drifting && a >= 0 && km > 24) {
          this.entry = Math.max(this.entry, a);
          if (a >= 18 && !this.turned) this.turned = this.time;
        }
        if (this.turned) {
          const elapsed = this.time - this.turned;
          if (moving && Math.abs(a) < 5) this.cross += dt;
          if (this.drifting && a < 0 && km > 24) this.exit = Math.max(this.exit, -a);
          this.sustain(this.drifting && a <= -12 && km > 24, dt, 0.03);
          if (this.hold >= 0.19 && elapsed <= 3.3)
            return this.end(
              'Поменял сторону за ' +
                seconds(elapsed) +
                '. Чем меньше пауза на прямых колёсах, тем чище связка.',
              elapsed < 1.8 && this.cross < 0.32 ? 3 : elapsed < 2.5 ? 2 : 1
            );
          if (elapsed > 3.3)
            return this.end(
              this.exit > 3
                ? 'Чуть дольше поддержи левый угол газом после перекладки.'
                : 'Первая дуга получилась. Распусти руль и помоги кузову коротким импульсом влево.'
            );
        }
        break;
      }
      case 5: {
        if (!this.leader) break;
        this.space = bodyGap(c, this.leader);
        const dx = this.leader.x - c.x,
          dz = this.leader.z - c.z;
        const behind = dx * this.near.rz - dz * this.near.rx > -0.5;
        const ok = behind && this.pairGap <= 4 && this.time - this.lastTouch > 0.4;
        if (ok) {
          this.closest = Math.min(this.closest, this.pairGap);
          this.error += this.pairGap * dt;
        }
        this.sustain(ok, dt, this.contact ? 0 : 0.32);
        if (this.hold >= 1.5 - 1e-8) {
          const space = this.error / this.hold;
          return this.end(
            'Ты удержал синхронный занос со средним зазором ' +
              meters(space) +
              '. Попробуй другую роль в парных заездах.',
            space < 1.25 && !this.touches ? 3 : space < 2.5 ? 2 : 1
          );
        }
      }
    }
    if (s >= this.school.finish - 1 || this.time >= this.school.limit) this.end(this.advice);
  }
  get advice() {
    switch (this.index) {
      case 0:
        return this.peak < 38
          ? 'Смелее добавь газ до 42 км/ч.'
          : this.peak > 48
            ? 'Слишком быстро. На 42 км/ч отпусти газ, на 39 км/ч снова коротко нажми.'
            : 'Подавай газ чуть чаще, не опускай скорость ниже 38 км/ч.';
      case 1:
        return 'Разгонись до 40 км/ч. По команде нажми тормоз и замри в рамке.';
      case 2:
        return 'Проезжай створ между конусами, держи скорость выше 24 км/ч.';
      case 3:
        return this.entry < 15
          ? 'Дольше держи газ и поворот вправо, чтобы сорвать задние колёса.'
          : this.entry > 45
            ? 'Угол слишком большой. Отпусти руль и чуть убери газ раньше.'
            : 'Когда корма пошла в сторону, плавно добавляй тягу, чтобы держать угол.';
      case 4:
        return this.turned
          ? 'Первая дуга есть. На 20° отпусти руль и слегка направь его влево.'
          : 'Сначала набери 18° вправо. Для смены стороны нужна инерция.';
      case 5:
        return this.touches
          ? 'Перед сближением чуть сбрось газ. После касания отсчёт начинается заново.'
          : 'Поверни вместе с Искрой. В одном направлении заноса удержи зазор до 4 м.';
    }
  }
  get measures() {
    switch (this.index) {
      case 0:
        return ['В диапазоне', seconds(this.best), 'Максимум', speed(this.peak)];
      case 1:
        return ['Скорость', speed(this.peak), 'До центра', meters(STOP.mid - this.distance)];
      case 2:
        return ['Створы', this.passed + ' / 3', 'Отклонение', meters(this.maxError)];
      case 3:
        return ['Угол удержан', seconds(this.best), 'Пик вправо', angle(this.entry)];
      case 4:
        return ['Вход вправо', angle(this.entry), 'Выход влево', angle(this.exit)];
      case 5:
        return ['В паре', seconds(this.best), 'Зазор', gap(this.closest)];
    }
  }
  get guide() {
    const km = this.car.speed * 3.6,
      a = this.car.beta / DEG;
    if (!this.started)
      return [
        this.school.speed ? 'Газ + вправо' : 'Нажми газ',
        this.school.speed
          ? 'Старт с хода · ' + speed(this.school.speed * 3.6)
          : ['Держи 38–48 км/ч', 'Остановка в рамке', 'Первый створ справа', '', '', 'Следуй за Искрой'][
              this.index
            ],
        false,
      ];
    switch (this.index) {
      case 0:
        return [
          km < 38 ? 'Добавь газ' : km > 48 ? 'Сбрось газ' : 'Держи темп',
          '38–48 км/ч · ' + seconds(this.hold),
          km >= 38 && km <= 48,
        ];
      case 1:
        return [
          this.commandTime >= 0 ? 'Тормози' : 'Разгоняйся',
          this.distance < STOP.from
            ? 'До рамки ' + Math.ceil(STOP.from - this.distance) + ' м'
            : 'Замри в рамке',
          this.commandTime >= 0,
        ];
      case 2: {
        const g = GATES[Math.min(2, this.passed)];
        return [
          km > 60 ? 'Сбавь скорость' : g.x > 0 ? 'Створ справа' : 'Створ слева',
          Math.max(0, Math.ceil(g.s - this.distance)) + ' м · 24–60 км/ч',
          km >= 24 && km <= 60,
        ];
      }
      case 3: {
        const early = this.assist === 0 && this.unwind;
        const advise =
          a > 35
            ? 'Лови угол'
            : early && a < 12
              ? 'Распусти руль'
              : (early || a >= 15) && this.car.r > 0.5 && this.car.throttle > 0.48
                ? 'Прикрой газ'
                : a < 15
                  ? 'Газ + вправо'
                  : 'Держи дугу';
        return [advise, '15–45° · ' + seconds(this.hold), this.hold > 0];
      }
      case 4: {
        if (!this.turned && !(this.assist === 0 && this.unwind))
          return ['Вправо до 18°', 'Угол ' + angle(a), false];
        return a >= 0
          ? ['Руль влево', 'Нужен угол 12°', !!this.turned]
          : ['Лови занос', 'Влево ' + angle(-a) + ' / 12°', true];
      }
      case 5:
        return [
          this.space > 4 ? 'Догоняй' : this.partner ? 'Держи угол' : 'Повтори занос',
          'Зазор ' + gap(this.space) + ' · ' + seconds(this.hold),
          this.hold > 0,
        ];
    }
  }
}
