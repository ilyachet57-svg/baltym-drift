import { FESTIVE_FIR } from './plaza.js';

const TAU = 2 * Math.PI;
function circle(g, x, y, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
function star(g, y, r, color = '#ffda61') {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10, d = i % 2 ? r * 0.47 : r;
    g.lineTo(Math.sin(a) * d, y - Math.cos(a) * d);
  }
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

// This mark belongs to the ground, below all cars and selectable pilot pins.
export function firPin(g, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(size / 20, size / 20);
  g.lineJoin = 'round';
  g.strokeStyle = '#0a2938';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, -7);
  g.lineTo(6, 1);
  g.lineTo(3, 1);
  g.lineTo(8, 8);
  g.lineTo(-8, 8);
  g.lineTo(-3, 1);
  g.lineTo(-6, 1);
  g.closePath();
  g.fillStyle = '#60e7a4';
  g.stroke();
  g.fill();
  star(g, -7, 4);
  g.restore();
}

function glow(g, x, y, radius, color) {
  const light = g.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color + '00');
  circle(g, x, y, radius, light);
}

// Cache the snow, boughs, ornaments and lights once. The second, smaller
// layer pulses a few bulbs without repainting radial gradients.
function makeFir() {
  const layer = width => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = width * 1.25;
    const g = canvas.getContext('2d');
    g.scale(width / 20, width / 20);
    g.translate(10, 21);
    return g;
  };
  const tree = layer(384), pulse = layer(192);
  const colors = ['#ff4b45', '#ffbf38', '#2999ff'];
  const lamps = ['#ffc849', '#ffde68', '#ff4848', '#ffc849', '#ffde68', '#41f5ed'];
  tree.save();
  tree.scale(1, 0.44);
  glow(tree, 0, 0, 9, '#193551');
  tree.restore();
  tree.fillStyle = '#583d2e';
  tree.fillRect(-0.55, -3.4, 1.1, 3.5);
  circle(tree, 0, 0, FESTIVE_FIR.r, '#102e43');
  circle(tree, 0, 0, FESTIVE_FIR.r * 0.85, '#f7cd65');
  circle(tree, 0, 0, FESTIVE_FIR.r * 0.66, '#24404c');
  for (let i = 0; i < 5; i++) {
    const y = -3.75 - i * 2.92, r = 7.5 - i * 1.34;
    const count = 23 - i * 4;
    const shade = tree.createLinearGradient(0, y - 4.3, 0, y + 2);
    shade.addColorStop(0, '#0e3939');
    shade.addColorStop(0.54, '#197459');
    shade.addColorStop(1, '#06292b');
    tree.beginPath();
    tree.moveTo(0, y - 3.9);
    for (let j = 0; j <= count; j++) {
      const t = 2 * j / count - 1;
      const h = y + (1 - t * t) * (1.38 - i * 0.2);
      tree.lineTo(r * t, h + Math.sin(j * 11 + i) * 0.18);
      if (j < count) tree.lineTo(r * (t + 1 / count), h - 0.58);
    }
    tree.closePath();
    tree.fillStyle = shade;
    tree.fill();
    tree.strokeStyle = '#0d3438';
    tree.lineWidth = 0.12;
    tree.stroke();
    for (let j = 0; j < count; j++) {
      const t = 2 * (j + 0.5) / count - 1;
      const h = y + (1 - t * t) * (1.38 - i * 0.2) - 0.62;
      tree.fillStyle = j % 3 ? '#afd9df' : '#e3fcff';
      tree.beginPath();
      tree.moveTo(r * t, h);
      tree.lineTo(r * t - 0.38, h - 0.2);
      tree.lineTo(r * t * 0.75, h - 0.5);
      tree.fill();
    }
    const bulbs = 31 - i * 6;
    for (let j = 0; j <= bulbs; j++) {
      const t = 2 * j / bulbs - 1;
      const x = t * r * 0.81, z = y - 1.2 + (1 - t * t) * 0.89 + t * 0.42;
      const light = lamps[(j + 3 * i) % lamps.length];
      glow(tree, x, z, 0.53, light);
      circle(tree, x, z, 0.106, '#fff8d3');
      if ((i + j) % 3 === 0) glow(pulse, x, z, 0.94, light);
      if (j % 5 === 2) {
        circle(tree, x, z + 0.73, 0.37, '#103030');
        circle(tree, x, z + 0.68, 0.34, colors[(i + j) % 3]);
        circle(tree, x - 0.1, z + 0.56, 0.09, '#fffae5');
      }
    }
  }
  glow(tree, 0, -19, 2.15, '#ffb21c');
  star(tree, -19, 1.35);
  star(tree, -19, 0.76, '#fff6b3');
  glow(pulse, 0, -19, 1.85, '#ffdd6c');
  return [tree.canvas, pulse.canvas];
}

let art;
export function drawFir(g, angle) {
  art ??= makeFir();
  g.save();
  g.translate(FESTIVE_FIR.x, FESTIVE_FIR.z);
  // Keep the crown upright as the camera rotates around the fixed base.
  g.rotate(angle);
  g.drawImage(art[0], -10, -21, 20, 25);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.44 + 0.38 * Math.sin(performance.now() * 0.0025);
  g.drawImage(art[1], -10, -21, 20, 25);
  g.restore();
}
