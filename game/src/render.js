// Rendering: header HUD, the two picture panels, found markers, hint pulse,
// mistake flash, keyboard crosshair and overlays. Pure canvas, no assets.
import { PANEL_W, PANEL_H } from './scenes.js';

export const HEADER_H = 104;
export const FOOTER_H = 46;

export function computeLayout(width, height) {
  const gap = 26;
  const availW = width - 48;
  const availH = height - HEADER_H - FOOTER_H - 18;
  const scale = Math.min((availW - gap) / (PANEL_W * 2), availH / PANEL_H);
  const pw = PANEL_W * scale;
  const ph = PANEL_H * scale;
  const x0 = (width - pw * 2 - gap) / 2;
  const y0 = HEADER_H + (availH - ph) / 2 + 6;
  return {
    scale,
    gap,
    left: { x: x0, y: y0, w: pw, h: ph },
    right: { x: x0 + pw + gap, y: y0, w: pw, h: ph },
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawBackdrop(ctx, width, height) {
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, '#1b2440');
  g.addColorStop(0.6, '#232f52');
  g.addColorStop(1, '#2c3a63');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff10';
  for (let i = 0; i < 60; i++) {
    const x = (i * 173) % width;
    const y = (i * 97) % height;
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHeader(ctx, width, state) {
  const scene = state.scene;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 34px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Twin Pictures', 28, 36);
  ctx.fillStyle = '#cdd7f5';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`${scene.name} — ${scene.tagline}`, 30, 70);

  // scene tabs
  state.tabRects = [];
  let tx = 330;
  state.scenes.forEach((s, i) => {
    const label = `${i + 1}. ${s.name}`;
    ctx.font = '700 15px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 30;
    const active = i === state.sceneIndex;
    rr(ctx, tx, 18, w, 36, 18);
    ctx.fillStyle = active ? '#ffd166' : '#ffffff1c';
    ctx.fill();
    ctx.fillStyle = active ? '#26304f' : '#e6ebff';
    ctx.textAlign = 'center';
    ctx.fillText(label, tx + w / 2, 37);
    if (state.cleared[i]) {
      ctx.fillStyle = active ? '#1e7d4f' : '#7be0a3';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.fillText('✓', tx + w - 13, 37);
    }
    state.tabRects.push({ x: tx, y: 18, w, h: 36, index: i });
    tx += w + 10;
  });

  // remaining counter — the number the whole game turns on
  const remaining = scene.spots.length - state.found.size;
  const cx = width - 300;
  rr(ctx, cx, 14, 272, 72, 16);
  ctx.fillStyle = '#0f1730cc';
  ctx.fill();
  ctx.strokeStyle = '#ffd16688';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(String(remaining), cx + 20, 52);
  ctx.fillStyle = '#e6ebff';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(remaining === 1 ? 'difference left' : 'differences left', cx + 62, 40);
  ctx.fillStyle = '#9fb0dd';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(`${state.found.size} of ${scene.spots.length} found`, cx + 62, 66);
  // progress dots
  scene.spots.forEach((_, i) => {
    ctx.beginPath();
    ctx.arc(cx + 168 + i * 15, 66, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? '#2ee59d' : '#ffffff33';
    ctx.fill();
  });

  // timer bar
  const frac = Math.max(0, state.timeLeft / state.timeTotal);
  rr(ctx, 28, 90, width - 356, 8, 4);
  ctx.fillStyle = '#ffffff22';
  ctx.fill();
  rr(ctx, 28, 90, (width - 356) * frac, 8, 4);
  ctx.fillStyle = frac < 0.18 ? '#ff5d73' : '#2ee59d';
  ctx.fill();
}

export function drawFooter(ctx, width, height, state) {
  const y = height - FOOTER_H / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillStyle = '#e6ebff';
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  ctx.fillText(`⏱ ${mins}:${String(secs).padStart(2, '0')}`, 28, y);
  ctx.fillText(`Score ${state.score}`, 130, y);
  if (state.combo > 1) {
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`Combo ×${state.combo}`, 250, y);
  }
  ctx.fillStyle = state.mistakes ? '#ff8fa3' : '#9fb0dd';
  ctx.fillText(`Mistakes ${state.mistakes}`, 380, y);

  state.buttonRects = [];
  const buttons = [
    { id: 'hint', label: `💡 Hint (${state.hintsLeft})  [H]` },
    { id: 'restart', label: '↺ Restart  [R]' },
    { id: 'pause', label: state.paused ? '▶ Resume  [P]' : '⏸ Pause  [P]' },
    { id: 'sound', label: state.muted ? '🔇 Sound  [M]' : '🔊 Sound  [M]' },
  ];
  let bx = width - 28;
  ctx.font = '700 15px system-ui, sans-serif';
  for (let i = buttons.length - 1; i >= 0; i--) {
    const w = ctx.measureText(buttons[i].label).width + 28;
    bx -= w;
    rr(ctx, bx, height - FOOTER_H + 6, w, 34, 17);
    ctx.fillStyle = buttons[i].id === 'hint' && state.hintsLeft > 0 ? '#ffd166' : '#ffffff1c';
    ctx.fill();
    ctx.fillStyle = buttons[i].id === 'hint' && state.hintsLeft > 0 ? '#26304f' : '#e6ebff';
    ctx.textAlign = 'center';
    ctx.fillText(buttons[i].label, bx + w / 2, y);
    state.buttonRects.push({ x: bx, y: height - FOOTER_H + 6, w, h: 34, id: buttons[i].id });
    bx -= 10;
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8fa3d9';
  ctx.font = '600 13px system-ui, sans-serif';
  if (width >= 1180) ctx.fillText('Click either picture', 505, y);
}

function drawPanel(ctx, panel, scene, variant, state, now) {
  ctx.save();
  rr(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 18);
  ctx.fillStyle = '#f4f1de';
  ctx.shadowColor = '#00000066';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  ctx.scale(panel.w / PANEL_W, panel.h / PANEL_H);
  const shake = state.shakeUntil > now ? Math.sin(now / 18) * 4 : 0;
  ctx.translate(shake, 0);
  scene.paint(ctx, variant);
  ctx.restore();

  // found markers on both panels
  ctx.save();
  ctx.translate(panel.x, panel.y);
  ctx.scale(panel.w / PANEL_W, panel.h / PANEL_H);
  scene.spots.forEach((spot, i) => {
    if (!state.found.has(i)) return;
    const born = state.foundAt[i] || 0;
    const age = Math.min(1, (now - born) / 420);
    const pop = 1 + Math.sin(age * Math.PI) * 0.35;
    const r = Math.min(spot.r, 46) * pop;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff2e88';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    // check badge
    ctx.beginPath();
    ctx.arc(spot.x + r * 0.72, spot.y - r * 0.72, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#ff2e88';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const bx = spot.x + r * 0.72;
    const by = spot.y - r * 0.72;
    ctx.moveTo(bx - 7, by);
    ctx.lineTo(bx - 2, by + 6);
    ctx.lineTo(bx + 8, by - 6);
    ctx.stroke();
  });

  // hint pulse
  if (state.hintSpot !== null && state.hintUntil > now) {
    const spot = scene.spots[state.hintSpot];
    const phase = (now % 900) / 900;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 24 + phase * 46, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 209, 102, ${1 - phase})`;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 18, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // mistake X
  if (state.missMark && state.missMark.until > now && state.missMark.variant === variant) {
    const { x, y } = state.missMark;
    ctx.strokeStyle = '#ff2e4d';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16);
    ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16);
    ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPanels(ctx, layout, state, now) {
  drawPanel(ctx, layout.left, state.scene, 0, state, now);
  drawPanel(ctx, layout.right, state.scene, 1, state, now);
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [panel, label] of [[layout.left, 'ORIGINAL'], [layout.right, 'TWIN']]) {
    rr(ctx, panel.x + panel.w / 2 - 58, panel.y - 20, 116, 26, 13);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.fillStyle = '#26304f';
    ctx.fillText(label, panel.x + panel.w / 2, panel.y - 6);
  }
}

export function drawCrosshair(ctx, layout, state) {
  if (!state.keyboardMode) return;
  for (const panel of [layout.left, layout.right]) {
    const x = panel.x + (state.cursor.x / PANEL_W) * panel.w;
    const y = panel.y + (state.cursor.y / PANEL_H) * panel.h;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y);
    ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x, y + 30);
    ctx.stroke();
  }
}

export function drawToast(ctx, width, state, now) {
  if (!state.toast || state.toast.until <= now) return;
  ctx.font = '800 22px system-ui, sans-serif';
  const w = ctx.measureText(state.toast.text).width + 52;
  rr(ctx, (width - w) / 2, HEADER_H + 14, w, 48, 24);
  ctx.fillStyle = '#0f1730e6';
  ctx.fill();
  ctx.strokeStyle = '#2ee59d';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#eafff3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, width / 2, HEADER_H + 39);
}

export function drawOverlay(ctx, width, height, state) {
  if (!state.overlay) return;
  ctx.fillStyle = '#0b1122b8';
  ctx.fillRect(0, 0, width, height);
  const w = 560;
  const h = 330;
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#f7f3e3';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#26304f';
  ctx.font = '800 42px Georgia, serif';
  ctx.fillText(state.overlay.title, width / 2, y + 70);
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillStyle = '#4a5878';
  state.overlay.lines.forEach((text, i) => {
    ctx.fillText(text, width / 2, y + 128 + i * 34);
  });
  rr(ctx, width / 2 - 150, y + h - 82, 300, 54, 27);
  ctx.fillStyle = '#ff2e88';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(state.overlay.button, width / 2, y + h - 54);
  state.overlayRect = { x: width / 2 - 150, y: y + h - 82, w: 300, h: 54 };
}
