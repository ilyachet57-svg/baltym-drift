import { smoothPedal } from './pad-layout.js';

// Only counters are retained. The controls object, individual button states,
// pose and raw sensor readings never leave the simulation.
const merge = (previous, next, mixed = 'mixed') =>
  previous == null || previous === next ? next : mixed;
const ms = (seconds, limit) => Math.min(limit, Math.round(seconds * 1000));

export class DriveAnalysis {
  active = 0;
  drift = 0;
  speed = 0;
  angle = 0;
  hand = 0;
  full = 0;
  counter = 0;
  close = 0;
  spins = 0;
  spinning = false;
  lastSpin = -1;
  nextDevice = 0;

  // Match Controls.read priorities. A connected gamepad or a selected tilt
  // preset alone is not evidence that the player steered with it.
  devices(input, controls) {
    const { touches, keys, pad, tilt, settings } = controls;
    let turn, pedal;
    if (touches?.size) {
      for (const touch of touches.values()) {
        if (touch.start === 'turn' || touch.start === 'left' || touch.start === 'right')
          turn = touch.wheel ? 'wheel' : input.analog ? 'slider' : 'buttons';
        if (touch.start === 'gas') pedal = smoothPedal(settings) ? 'smooth' : 'button';
      }
    }
    if (!turn && Math.abs(input.steer) > 0.05) {
      if (keys?.has('ArrowLeft') || keys?.has('ArrowRight') || keys?.has('KeyA') || keys?.has('KeyD'))
        turn = 'keyboard';
      else if (pad?.steer) turn = 'pad';
      else if (tilt?.status === 'ready' && controls.tiltTurn) turn = 'tilt';
    }
    if (turn) this.control = merge(this.control, turn);
    if (input.gas > 0.01) {
      if (keys?.has('KeyW') || keys?.has('ArrowUp')) pedal = merge(pedal, 'button');
      else if (pad?.gas) pedal = merge(pedal, 'analog');
      else if (!pedal && keys?.size) {
        for (const key of keys) if (key.startsWith('Digit')) pedal = 'button';
      }
      if (pedal) this.gas = merge(this.gas, pedal);
    }
  }

  sample(r, input, controls, dt, assist) {
    const c = r.car;
    // On the plaza, a menu may apply an automatic handbrake. Do not count
    // that as player input. Ignore parked time and almost stationary spins.
    if (!r.started || !c || c.parked || !(c.speed >= 0.5) || !Number.isFinite(c.speed) ||
        !(dt > 0 && dt < 1) || (controls.value && controls.value !== input)) return;
    this.active += dt;
    this.speed += c.speed * dt;
    this.assist = merge(this.assist, assist === 0 || assist === 1 || assist === 2 ? assist : 3, 3);
    if (this.active >= this.nextDevice) {
      this.devices(input, controls);
      this.nextDevice = this.active + 0.08;
    }
    if (input.hand > 0.05) this.hand += dt;
    if (input.gas >= 0.95) this.full += dt;
    if (r.drifting) {
      this.drift += dt;
      this.angle += r.angle * dt;
      if (Math.abs(input.steer) > 0.05 && input.steer * c.beta < 0) this.counter += dt;
      if (r.mode !== 'solo' && r.partner && r.pairGap <= 1.75) this.close += dt;
    }
    // Entering a spin is one event, even when the slip oscillates near 80°.
    if (r.angle < 55 && c.u > 0) this.spinning = false;
    if (r.angle > 80 && c.speed >= 4.6 && c.gear > 0 && !this.spinning) {
      this.spinning = true;
      if (this.active - this.lastSpin > 0.85) {
        this.spins++;
        this.lastSpin = this.active;
      }
    }
  }

  summary(r, run) {
    const active = ms(this.active, run.time);
    if (!active || !Number.isFinite(this.angle) || !Number.isFinite(this.speed)) return;
    const drift = ms(this.drift, Math.min(active,run.drift));
    return {
      control: this.control ?? 'mixed',
      assist: this.assist,
      gas: this.gas ?? 'mixed',
      active,
      drift,
      angle: drift ? Math.round(10 * this.angle / this.drift) : 0,
      speed: Math.round(36 * this.speed / this.active),
      hand: ms(this.hand, active),
      full: ms(this.full, active),
      counter: ms(this.counter, drift),
      spins: this.spins,
      resets: r.resetCount || 0,
      close: ms(this.close, Math.min(drift,run.pair)),
    };
  }
}
