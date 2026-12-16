// Twin Pictures — three hand-painted canvas scenes.
// Each painter draws the same scene twice; `variant` 1 flips exactly the
// seven listed differences, so the two panels are near-identical by design.
// Panel space is 560 x 420 logical pixels; difference spots use that space.

export const PANEL_W = 560;
export const PANEL_H = 420;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 42 * scale, 17 * scale, fill);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 28 * scale, 13 * scale, fill);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 30 * scale, 14 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 12 * scale, 27 * scale, 15 * scale, fill);
}

function bird(ctx, x, y, scale, stroke) {
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function tree(ctx, x, y, scale, greens) {
  rect(ctx, x - 5 * scale, y - 52 * scale, 10 * scale, 54 * scale, '#6b4632');
  circle(ctx, x, y - 86 * scale, 38 * scale, greens[0]);
  circle(ctx, x - 30 * scale, y - 62 * scale, 27 * scale, greens[1]);
  circle(ctx, x + 30 * scale, y - 62 * scale, 27 * scale, greens[2]);
  circle(ctx, x - 12 * scale, y - 100 * scale, 22 * scale, greens[1]);
  const r = rng(Math.round(x * 7 + y));
  for (let i = 0; i < 9; i++) {
    circle(ctx, x + (r() - 0.5) * 72 * scale, y - (55 + r() * 55) * scale, 3.2 * scale, '#ffd166');
  }
}

function house(ctx, x, y, w, h, wall, roof, litWindows) {
  rect(ctx, x, y, w, h, wall);
  poly(ctx, [[x - 8, y + 2], [x + w / 2, y - h * 0.52], [x + w + 8, y + 2]], roof);
  rect(ctx, x + w * 0.42, y + h * 0.48, w * 0.18, h * 0.52, '#5d4037');
  circle(ctx, x + w * 0.55, y + h * 0.74, 2.6, '#ffd166');
  const cols = 2;
  for (let i = 0; i < cols; i++) {
    const wx = x + w * (0.14 + i * 0.58);
    const wy = y + h * 0.2;
    rect(ctx, wx, wy, w * 0.2, h * 0.24, litWindows[i] ? '#ffe29a' : '#33566b');
    line(ctx, wx + w * 0.1, wy, wx + w * 0.1, wy + h * 0.24, '#00000033', 2);
    line(ctx, wx, wy + h * 0.12, wx + w * 0.2, wy + h * 0.12, '#00000033', 2);
  }
}

// ---------------------------------------------------------------- harbor
function paintHarbor(ctx, v) {
  sky(ctx, '#7ec8e3', '#bfe7f2', '#fdf3d8');
  // Difference 1: the sun wears a ring on the right panel.
  circle(ctx, 86, 72, 34, '#ffd94d');
  circle(ctx, 86, 72, 27, '#ffe985');
  if (v === 1) {
    ctx.beginPath();
    ctx.arc(86, 72, 44, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  cloud(ctx, 230, 58, 0.9, '#ffffffdd');
  cloud(ctx, 430, 44, 0.7, '#ffffffcc');
  cloud(ctx, 350, 96, 0.55, '#ffffffbb');
  bird(ctx, 180, 110, 1, '#33566b');
  bird(ctx, 240, 132, 0.8, '#33566b');
  // Difference 2: one gull is missing on the right.
  if (v === 0) bird(ctx, 310, 104, 0.9, '#33566b');

  // distant headland + lighthouse
  poly(ctx, [[380, 238], [470, 178], [560, 205], [560, 260], [380, 260]], '#7fb069');
  poly(ctx, [[380, 238], [470, 178], [500, 192], [430, 252]], '#95c47c');
  const lx = 486;
  const ly = 196;
  poly(ctx, [[lx - 13, ly], [lx - 9, ly - 78], [lx + 9, ly - 78], [lx + 13, ly]], '#f8f9fa');
  // Difference 3: lighthouse stripes change colour.
  const stripe = v === 0 ? '#e63946' : '#457b9d';
  poly(ctx, [[lx - 11.4, ly - 18], [lx + 11.4, ly - 18], [lx + 10.6, ly - 36], [lx - 10.6, ly - 36]], stripe);
  poly(ctx, [[lx - 9.8, ly - 52], [lx + 9.8, ly - 52], [lx + 9.2, ly - 68], [lx - 9.2, ly - 68]], stripe);
  rect(ctx, lx - 11, ly - 92, 22, 15, '#264653');
  circle(ctx, lx, ly - 84, 5.5, '#ffe29a');
  poly(ctx, [[lx - 14, ly - 92], [lx, ly - 106], [lx + 14, ly - 92]], '#e63946');

  // shore houses
  house(ctx, 28, 196, 74, 62, '#fff3e0', '#c65d3b', [true, false]);
  // Difference 4: the blue house has both windows lit on the right.
  house(ctx, 118, 206, 64, 54, '#dbeafe', '#33566b', v === 0 ? [false, true] : [true, true]);
  tree(ctx, 212, 262, 0.85, ['#4c956c', '#74b98a', '#2f7d5b']);
  tree(ctx, 330, 266, 0.65, ['#74b98a', '#95c47c', '#4c956c']);

  // quay
  rect(ctx, 0, 258, PANEL_W, 26, '#b08968');
  for (let x = 6; x < PANEL_W; x += 34) line(ctx, x, 260, x, 282, '#8a6a4f', 3);
  // crates; difference 5: one crate fewer on the right.
  const crates = v === 0 ? 3 : 2;
  for (let i = 0; i < crates; i++) {
    roundRect(ctx, 236 + i * 30, 230, 27, 27, 3, i % 2 ? '#c98f5f' : '#a9713f');
    line(ctx, 236 + i * 30, 230, 263 + i * 30, 257, '#7c4f2a', 2.5);
    line(ctx, 263 + i * 30, 230, 236 + i * 30, 257, '#7c4f2a', 2.5);
  }
  // lamp posts
  for (const px of [60, 420]) {
    line(ctx, px, 258, px, 206, '#264653', 4);
    circle(ctx, px, 200, 8, '#ffe29a');
    circle(ctx, px, 200, 12, '#ffe29a44');
  }

  // sea
  const sea = ctx.createLinearGradient(0, 284, 0, PANEL_H);
  sea.addColorStop(0, '#2a9d8f');
  sea.addColorStop(1, '#1d6f7a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 284, PANEL_W, PANEL_H - 284);
  const r = rng(41);
  ctx.strokeStyle = '#ffffff55';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 26; i++) {
    const wx = r() * PANEL_W;
    const wy = 296 + r() * 108;
    ctx.beginPath();
    ctx.arc(wx, wy, 10 + r() * 14, Math.PI * 1.08, Math.PI * 1.62);
    ctx.stroke();
  }

  // sailboat; difference 6: sail stripe; difference 7: flag colour.
  const bx = 150;
  const by = 356;
  line(ctx, bx, by - 118, bx, by - 6, '#5d4037', 5);
  poly(ctx, [[bx + 6, by - 112], [bx + 6, by - 18], [bx + 66, by - 18]], '#ffffff');
  if (v === 0) poly(ctx, [[bx + 6, by - 66], [bx + 6, by - 44], [bx + 38, by - 44]], '#e63946');
  poly(ctx, [[bx - 6, by - 100], [bx - 6, by - 18], [bx - 48, by - 18]], '#f1faee');
  poly(ctx, [[bx, by - 118], [bx + 30, by - 110], [bx, by - 100]], v === 0 ? '#ffb703' : '#8338ec');
  poly(ctx, [[bx - 62, by], [bx + 72, by], [bx + 48, by + 26], [bx - 38, by + 26]], '#c65d3b');
  rect(ctx, bx - 62, by - 5, 134, 7, '#8a4b2a');
  circle(ctx, bx - 24, by + 12, 6, '#ffe29a');
  circle(ctx, bx + 8, by + 12, 6, '#ffe29a');
  circle(ctx, bx + 38, by + 12, 6, '#ffe29a');
  ellipse(ctx, bx + 4, by + 36, 74, 7, '#ffffff33');

  // little fishing boat + buoy
  poly(ctx, [[392, 372], [468, 372], [448, 392], [408, 392]], '#457b9d');
  line(ctx, 430, 372, 430, 332, '#5d4037', 4);
  poly(ctx, [[430, 332], [430, 366], [458, 366]], '#ffe8d6');
  circle(ctx, 510, 398, 11, '#e63946');
  rect(ctx, 499, 394, 22, 7, '#f8f9fa');
  circle(ctx, 510, 384, 4, '#ffd166');
}

// ---------------------------------------------------------------- market
function paintMarket(ctx, v) {
  sky(ctx, '#f7c98b', '#fde8c9', '#fff7e6');
  circle(ctx, 492, 62, 30, '#ffb703');
  circle(ctx, 492, 62, 23, '#ffd166');
  cloud(ctx, 120, 52, 0.8, '#ffffffcc');
  cloud(ctx, 330, 40, 0.6, '#ffffffbb');

  // back buildings
  house(ctx, 16, 120, 96, 118, '#f4a261', '#9d4e2f', [false, true]);
  house(ctx, 430, 112, 104, 126, '#e9c46a', '#bc6c25', [true, false]);
  rect(ctx, 196, 96, 168, 142, '#f6bd8f');
  poly(ctx, [[186, 98], [280, 44], [374, 98]], '#a44a3f');
  // clock tower window; difference 1: clock hands show another time.
  circle(ctx, 280, 128, 27, '#fff7e6');
  ctx.beginPath();
  ctx.arc(280, 128, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#7c4f2a';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 280 + Math.sin(a) * 21, 128 - Math.cos(a) * 21, 1.8, '#7c4f2a');
  }
  line(ctx, 280, 128, 280, 110, '#264653', 4);
  if (v === 0) line(ctx, 280, 128, 294, 136, '#264653', 4);
  else line(ctx, 280, 128, 266, 140, '#264653', 4);
  circle(ctx, 280, 128, 3.4, '#e63946');
  rect(ctx, 252, 182, 56, 56, '#8a5a44');
  circle(ctx, 280, 196, 10, '#ffe29a');

  // cat on the left roof; difference 2: tail curls the other way / cat colour.
  const cat = v === 0 ? '#3d405b' : '#e07a5f';
  ellipse(ctx, 66, 96, 20, 12, cat);
  circle(ctx, 84, 88, 10, cat);
  poly(ctx, [[77, 82], [79, 71], [84, 80]], cat);
  poly(ctx, [[86, 80], [92, 71], [93, 83]], cat);
  circle(ctx, 81, 88, 1.8, '#ffe29a');
  circle(ctx, 88, 88, 1.8, '#ffe29a');
  ctx.beginPath();
  if (v === 0) ctx.arc(44, 92, 13, Math.PI * 0.4, Math.PI * 1.5);
  else ctx.arc(44, 84, 13, Math.PI * 1.1, Math.PI * 2.2);
  ctx.strokeStyle = cat;
  ctx.lineWidth = 5;
  ctx.stroke();

  // string lanterns; difference 3: one lantern is unlit on the right.
  ctx.beginPath();
  ctx.moveTo(0, 158);
  ctx.quadraticCurveTo(280, 206, PANEL_W, 150);
  ctx.strokeStyle = '#7c4f2a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const lanternColors = ['#e63946', '#ffb703', '#2a9d8f', '#8338ec', '#f15bb5', '#457b9d', '#e76f51'];
  for (let i = 0; i < 7; i++) {
    const t = 0.08 + i * 0.14;
    const lx = t * PANEL_W;
    const ly = 158 + Math.sin(t * Math.PI) * 30 - t * 8;
    line(ctx, lx, ly, lx, ly + 10, '#7c4f2a', 2);
    const lit = !(v === 1 && i === 3);
    ellipse(ctx, lx, ly + 24, 11, 14, lit ? lanternColors[i] : '#9a8c98');
    if (lit) ellipse(ctx, lx, ly + 24, 17, 20, lanternColors[i] + '33');
    line(ctx, lx - 8, ly + 14, lx + 8, ly + 14, '#7c4f2a', 2.4);
  }

  // ground
  rect(ctx, 0, 330, PANEL_W, 90, '#d9ae7e');
  const r = rng(7);
  for (let i = 0; i < 40; i++) ellipse(ctx, r() * PANEL_W, 340 + r() * 70, 14 + r() * 16, 4, '#c79a67');

  // left stall: fruit; difference 4: awning stripes; difference 5: fruit colour.
  stall(ctx, 36, 238, 196, v === 0 ? '#e63946' : '#2a9d8f');
  fruitPile(ctx, 74, 316, v === 0 ? '#e63946' : '#f4841f');
  fruitPile(ctx, 140, 316, '#8ac926');
  fruitPile(ctx, 202, 316, '#ffb703');
  // right stall: flowers and bread
  stall(ctx, 328, 238, 196, '#8338ec');
  for (let i = 0; i < 5; i++) {
    const fx = 360 + i * 36;
    line(ctx, fx, 322, fx, 296, '#2f7d5b', 3);
    // difference 6: the middle flower changes colour.
    const petal = i === 2 ? (v === 0 ? '#f15bb5' : '#00bbf9') : ['#e63946', '#ffb703', '#f15bb5', '#ff8fa3', '#8338ec'][i];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 7, 288 + Math.sin(a) * 7, 6, petal);
    }
    circle(ctx, fx, 288, 4.6, '#fff3b0');
    poly(ctx, [[fx - 11, 322], [fx + 11, 322], [fx + 8, 340], [fx - 8, 340]], '#b5651d');
  }
  // hanging sign between stalls; difference 7: star becomes a moon.
  line(ctx, 280, 238, 280, 258, '#7c4f2a', 3);
  roundRect(ctx, 248, 258, 64, 46, 8, '#264653');
  if (v === 0) star(ctx, 280, 281, 15, '#ffd166');
  else {
    circle(ctx, 280, 281, 14, '#ffd166');
    circle(ctx, 288, 276, 12, '#264653');
  }
  // barrels and a bicycle-ish wheel pair at the edges
  for (const bx of [14, 520]) {
    roundRect(ctx, bx, 356, 30, 42, 8, '#a9713f');
    line(ctx, bx, 368, bx + 30, 368, '#7c4f2a', 3);
    line(ctx, bx, 386, bx + 30, 386, '#7c4f2a', 3);
  }
}

function stall(ctx, x, y, w, awning) {
  rect(ctx, x + 8, y + 34, 7, 96, '#7c4f2a');
  rect(ctx, x + w - 15, y + 34, 7, 96, '#7c4f2a');
  rect(ctx, x, y + 78, w, 14, '#a9713f');
  rect(ctx, x + 4, y + 92, w - 8, 40, '#8a5a44');
  for (let i = 0; i < 8; i++) {
    const sx = x - 6 + i * ((w + 12) / 8);
    poly(ctx, [[sx, y + 38], [sx + (w + 12) / 16, y], [sx + (w + 12) / 8, y + 38]], i % 2 ? '#fff7e6' : awning);
  }
  for (let i = 0; i < 8; i++) {
    const sx = x - 6 + (i + 0.5) * ((w + 12) / 8);
    circle(ctx, sx, y + 39, (w + 12) / 16, i % 2 ? '#fff7e6' : awning);
  }
}

function fruitPile(ctx, cx, cy, color) {
  const rows = [5, 4, 3];
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * 17;
      const y = cy - row * 14;
      circle(ctx, x, y, 9, color);
      circle(ctx, x - 3, y - 3, 2.6, '#ffffff88');
      line(ctx, x, y - 8, x + 3, y - 13, '#5d4037', 2);
    }
  });
  rect(ctx, cx - 46, cy + 8, 92, 16, '#a9713f');
}

function star(ctx, cx, cy, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// ---------------------------------------------------------------- garden
function paintGarden(ctx, v) {
  sky(ctx, '#14213d', '#24365e', '#3a5a80');
  const r = rng(99);
  for (let i = 0; i < 90; i++) {
    const sx = r() * PANEL_W;
    const sy = r() * 210;
    circle(ctx, sx, sy, r() * 1.7 + 0.6, '#ffffff' + (r() > 0.5 ? 'cc' : '77'));
  }
  // Difference 1: crescent moon on the left, full moon on the right.
  circle(ctx, 472, 70, 34, '#f4f1de');
  circle(ctx, 460, 60, 6, '#e0dcc8');
  circle(ctx, 486, 84, 5, '#e0dcc8');
  if (v === 0) circle(ctx, 492, 58, 30, '#1b2a4a');
  circle(ctx, 472, 70, 52, '#f4f1de18');

  // hills
  ellipse(ctx, 90, 430, 300, 150, '#1e4d3b');
  ellipse(ctx, 470, 440, 320, 165, '#256149');
  rect(ctx, 0, 356, PANEL_W, 64, '#1e4d3b');

  tree(ctx, 66, 330, 1.25, ['#14532d', '#1e6b45', '#0f4023']);
  tree(ctx, 502, 336, 1.05, ['#14532d', '#1e6b45', '#0f4023']);
  tree(ctx, 168, 316, 0.7, ['#1e6b45', '#2a9d6f', '#14532d']);

  // owl on a branch; difference 2: eyes open vs asleep.
  line(ctx, 40, 196, 150, 178, '#5d4037', 8);
  ellipse(ctx, 104, 156, 24, 30, '#8a5a44');
  ellipse(ctx, 104, 168, 15, 19, '#e8c39e');
  circle(ctx, 94, 140, 10, '#f4f1de');
  circle(ctx, 114, 140, 10, '#f4f1de');
  if (v === 0) {
    circle(ctx, 94, 140, 4.6, '#14213d');
    circle(ctx, 114, 140, 4.6, '#14213d');
  } else {
    line(ctx, 87, 140, 101, 140, '#14213d', 3);
    line(ctx, 107, 140, 121, 140, '#14213d', 3);
  }
  poly(ctx, [[99, 149], [109, 149], [104, 157]], '#ffb703');
  poly(ctx, [[84, 126], [90, 112], [97, 124]], '#8a5a44');
  poly(ctx, [[111, 124], [118, 112], [124, 126]], '#8a5a44');

  // tent with string lights; difference 3: one bulb colour; diff 4: window lit.
  poly(ctx, [[228, 352], [312, 238], [396, 352]], '#e76f51');
  poly(ctx, [[312, 238], [396, 352], [340, 352]], '#d95f43');
  poly(ctx, [[288, 352], [312, 292], [336, 352]], v === 0 ? '#5d2e1f' : '#ffd166');
  line(ctx, 312, 238, 312, 218, '#f4f1de', 3);
  poly(ctx, [[312, 218], [340, 226], [312, 234]], '#2a9d8f');
  ctx.beginPath();
  ctx.moveTo(196, 262);
  ctx.quadraticCurveTo(312, 310, 428, 256);
  ctx.strokeStyle = '#f4f1de88';
  ctx.lineWidth = 2;
  ctx.stroke();
  const bulbs = ['#ffd166', '#f15bb5', '#00bbf9', '#8ac926', '#ff8fa3', '#ffb703', '#c77dff'];
  for (let i = 0; i < 7; i++) {
    const t = 0.06 + i * 0.147;
    const bx = 196 + t * 232;
    const by = 262 + Math.sin(t * Math.PI) * 34 - t * 6;
    const color = i === 3 && v === 1 ? '#e63946' : bulbs[i];
    circle(ctx, bx, by + 8, 6.5, color);
    circle(ctx, bx, by + 8, 12, color + '33');
  }

  // fence; difference 5: a missing picket on the right.
  for (let i = 0; i < 9; i++) {
    if (v === 1 && i === 6) continue;
    const fx = 356 + i * 23;
    poly(ctx, [[fx, 330], [fx + 7, 316], [fx + 14, 330], [fx + 14, 366], [fx, 366]], '#a9713f');
  }
  rect(ctx, 352, 338, 204, 6, '#8a5a44');
  rect(ctx, 352, 354, 204, 6, '#8a5a44');

  // pond with lilies; difference 6: lily flower colour.
  ellipse(ctx, 128, 388, 118, 27, '#2a6f97');
  ellipse(ctx, 128, 384, 104, 21, '#3590b8');
  for (const [lx, ly] of [[66, 386], [150, 396], [196, 382]]) {
    ellipse(ctx, lx, ly, 20, 8, '#2a9d6f');
    poly(ctx, [[lx, ly], [lx + 20, ly - 4], [lx + 18, ly + 5]], '#3590b8');
  }
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    circle(ctx, 150 + Math.cos(a) * 7, 388 + Math.sin(a) * 4, 5.5, v === 0 ? '#f15bb5' : '#ffd166');
  }
  circle(ctx, 150, 388, 3.6, '#fff3b0');
  const r2 = rng(5);
  ctx.strokeStyle = '#ffffff44';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(40 + r2() * 180, 376 + r2() * 24, 9 + r2() * 10, Math.PI * 1.1, Math.PI * 1.6);
    ctx.stroke();
  }

  // mushrooms; difference 7: spots on the big cap.
  mushroom(ctx, 452, 398, 1.15, v === 0 ? 5 : 2);
  mushroom(ctx, 498, 406, 0.8, 4);
  mushroom(ctx, 418, 408, 0.62, 3);

  // fireflies
  const r3 = rng(23);
  for (let i = 0; i < 22; i++) {
    const fx = r3() * PANEL_W;
    const fy = 180 + r3() * 190;
    circle(ctx, fx, fy, 5, '#ffe29a33');
    circle(ctx, fx, fy, 2, '#ffe29a');
  }
  // grass tufts and flowers
  const r4 = rng(31);
  for (let i = 0; i < 46; i++) {
    const gx = r4() * PANEL_W;
    const gy = 350 + r4() * 62;
    line(ctx, gx, gy, gx - 3, gy - 9, '#2a9d6f', 2);
    line(ctx, gx + 3, gy, gx + 6, gy - 8, '#2a9d6f', 2);
    if (r4() > 0.72) circle(ctx, gx + 8, gy - 4, 3, ['#f15bb5', '#ffd166', '#c77dff'][i % 3]);
  }
}

function mushroom(ctx, x, y, scale, spots) {
  rect(ctx, x - 8 * scale, y - 26 * scale, 16 * scale, 27 * scale, '#f4f1de');
  ctx.beginPath();
  ctx.arc(x, y - 24 * scale, 27 * scale, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#e63946';
  ctx.fill();
  const r = rng(Math.round(x));
  for (let i = 0; i < spots; i++) {
    circle(ctx, x + (r() - 0.5) * 38 * scale, y - (30 + r() * 16) * scale, 4.4 * scale, '#ffffff');
  }
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor Dawn',
    tagline: 'Sails, gulls and a striped lighthouse',
    paint: paintHarbor,
    spots: [
      { x: 86, y: 72, r: 52, label: 'the sun gained a ring' },
      { x: 310, y: 104, r: 34, label: 'a gull flew away' },
      { x: 486, y: 158, r: 44, label: 'lighthouse stripes changed colour' },
      { x: 150, y: 222, r: 38, label: 'both blue-house windows lit' },
      { x: 308, y: 243, r: 36, label: 'one crate went missing' },
      { x: 172, y: 300, r: 40, label: 'the red sail stripe vanished' },
      { x: 162, y: 247, r: 36, label: 'the flag turned purple' },
    ],
  },
  {
    id: 'market',
    name: 'Market Afternoon',
    tagline: 'Lanterns, fruit stalls and a roof cat',
    paint: paintMarket,
    spots: [
      { x: 280, y: 128, r: 40, label: 'the clock tells another time' },
      { x: 70, y: 92, r: 46, label: 'the roof cat changed colour' },
      { x: 280, y: 214, r: 38, label: 'the middle lantern went dark' },
      { x: 134, y: 252, r: 62, label: 'the fruit awning turned teal' },
      { x: 74, y: 300, r: 48, label: 'apples became oranges' },
      { x: 432, y: 288, r: 36, label: 'the middle flower turned blue' },
      { x: 280, y: 281, r: 42, label: 'the star sign became a moon' },
    ],
  },
  {
    id: 'garden',
    name: 'Garden Night',
    tagline: 'An owl, a tent and fireflies',
    paint: paintGarden,
    spots: [
      { x: 472, y: 70, r: 54, label: 'the crescent moon filled in' },
      { x: 104, y: 146, r: 48, label: 'the owl fell asleep' },
      { x: 312, y: 300, r: 34, label: 'one string bulb turned red' },
      { x: 312, y: 338, r: 36, label: 'the tent doorway lit up' },
      { x: 501, y: 340, r: 40, label: 'a fence picket is missing' },
      { x: 150, y: 388, r: 40, label: 'the lily flower turned gold' },
      { x: 452, y: 368, r: 44, label: 'mushroom spots faded' },
    ],
  },
];
