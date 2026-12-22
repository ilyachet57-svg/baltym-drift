import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vector3, PerspectiveCamera } from 'three';
import { SunShadow } from '../src/sun-shadow.js';
import { World } from '../src/world.js';
import { tandemTest } from '../src/frame-test.js';

// A held shadow map produces a sawtooth along the driving direction. Track
// the projected chassis over two drifts, including alternating mirror frames.
for (const tuned of [true, false]) {
  test(
    'Moving shadow follows every rendered tandem pose with stable texel phase (' +
      (tuned ? 'phone' : 'standard') +
      ')',
    () => {
      const shadow = new SunShadow();
      const camera = new PerspectiveCamera();
      const { advance } = tandemTest();
      let updates = 0,
        renders = 0,
        mirrors = 0,
        target = null;
      const w = {
        sunShadow: shadow,
        show: false,
        tuned,
        theme: 4,
        lighting: { sun: new Vector3(-0.59, 0.23, -0.78) },
        scene: { overrideMaterial: null },
        eyes: { active: false },
        mirror: {
          draw: () => {
            mirrors++;
          },
        },
        renderer: {
          info: { reset() {} },
          getRenderTarget() {
            return target;
          },
          setRenderTarget(t) {
            target = t;
          },
          render(scene, cam) {
            if (cam === shadow.camera) {
              assert.equal(target, shadow.target);
              assert.equal(scene.overrideMaterial, shadow.depthMaterial);
              updates++;
            } else {
              assert.equal(target, null);
              assert.equal(scene.overrideMaterial, null);
              renders++;
            }
          },
        },
      };
      const plan = { shadow: 1, reflection: 1 };
      const p = new Vector3(),
        q = new Vector3();
      for (let i = 0; i < 720; ++i) {
        const { own, others } = advance((i * 1000) / 60);
        World.prototype.drawViews.call(w, own, 0, plan, !i, i % 2 === 0, 1, camera);
        const m = shadow.uniforms.sunProjection.value;
        p.set(own.x, 0, own.z).applyMatrix4(m);
        q.set(others[0].x, 0, others[0].z).applyMatrix4(m);
        for (const v of [p.x, p.y]) {
          const texel = v * 0.5 * shadow.target.width;
          assert.ok(Math.abs(texel - Math.round(texel)) < 1e-8, 'shadow grid must move with the car');
        }
        assert.ok(Math.max(Math.abs(q.x), Math.abs(q.y)) < 0.96, 'tandem caster stays in the shadow map');
        assert.equal(updates, i + 1);
      }
      assert.equal(renders, 720);
      assert.equal(mirrors, 360);
      shadow.target.dispose();
      shadow.depthMaterial.dispose();
    }
  );
}
test('An interrupted sun pass restores the active target and original material', () => {
  const s = new SunShadow(),
    original = {},
    saved = {};
  let active = saved;
  const w = {
    theme: 0,
    scene: { overrideMaterial: original },
    lighting: { sun: new Vector3(0.1, 0.45, 0.6) },
    renderer: {
      getRenderTarget() {
        return active;
      },
      setRenderTarget(target) {
        active = target;
      },
      render() {
        throw Error('interrupted');
      },
    },
  };
  assert.throws(() => s.draw(w, { x: 2, z: 5, yaw: 0, beta: 0, speed: 14 }, 2), /interrupted/);
  assert.equal(w.scene.overrideMaterial, original);
  assert.equal(active, saved);
  s.target.dispose();
  s.depthMaterial.dispose();
});
