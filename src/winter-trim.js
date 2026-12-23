// Shared by the decal atlas and the WebGL-free renderer. All three cuts
// fit the existing banner UV island, including the gutter at reduced LOD.
export function sunstrip(g, cut) {
  const width = 1465, height = 124;
  const dark = '#090f1c', ice = '#f2fcff', flame = '#ff4b11', gold = '#ffda18';
  const base = cut === 1 ? '#0751b2' : cut === 2 ? dark : gold;
  const block = (x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  g.save();
  g.beginPath();
  g.rect(0, 0, width, height);
  g.clip();
  block(0, 0, width, height, base);
  g.translate(width / 2, 0);
  g.transform(1, 0, -0.19, 1, 12, 0);
  for (const sign of [-1, 1]) {
    g.save();
    g.scale(sign, 1);
    if (cut === 1) {
      // The blue checker fades to navy towards each end of the screen.
      block(352, 0, 415, height, '#082651');
      for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
        const color = (i + j) % 2 ? '#0c67cf' : i < 5 ? ice : '#70c6fe';
        block(353 + 42*i, 42*j - 1, 42, 42, color);
      }
    } else if (cut === 2) {
      block(400, 0, 395, height, flame);
      for (let i = 0; i < 3; i++) {
        const x = 444 + 82*i;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + 54, 0);
        g.lineTo(x + 15, 62);
        g.lineTo(x + 54, height);
        g.lineTo(x, height);
        g.lineTo(x - 39, 62);
        g.closePath();
        g.fillStyle = i === 0 ? ice : dark;
        g.fill();
      }
    } else {
      block(0, 3, 780, 7, dark);
      block(0, 113, 780, 7, dark);
      for (let i = 0; i < 4; i++) block(494 + i*72, 0, 33, height, dark);
    }
    g.restore();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = cut === 3 ? dark : ice;
  g.font = (cut === 3 ? 110 : 122) + 'px "Russo One", Arial, sans-serif';
  g.fillText(['', 'БАЛТЫМ', 'ДАЙ УГЛА', 'ЗИМНИЙ КОРЧ'][cut], 0, 69, [0, 648, 738, 936][cut]);
  g.restore();
}

export const strapColor = [0, 0xff2417, 0xffdb06];

// Both fixings are away from the plates, the 2106 overriders, fog light,
// exhaust and the alloy face bolts on the rally beam.
export const strapX = (cfg, front) => front ? (cfg.kit === 3 ? 0.422 : 0.362) : -0.289;
