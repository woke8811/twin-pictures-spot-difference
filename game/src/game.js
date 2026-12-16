// Twin Pictures — a spot-the-difference game in three painted scenes.
// Click either panel where the twins differ; find all seven before the
// clock runs out. Keyboard: arrows move the twin crosshairs, Enter marks,
// H hints, R restarts, P pauses, M mutes, 1-3 switch scenes.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  computeLayout, drawBackdrop, drawHeader, drawFooter, drawPanels,
  drawCrosshair, drawToast, drawOverlay,
} from './render.js';
import { playFound, playMiss, playHint, playWin, playClick, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const TIME_PER_SCENE = 240;
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  scenes: SCENES,
  sceneIndex: 0,
  scene: SCENES[0],
  found: new Set(),
  foundAt: {},
  cleared: [false, false, false],
  score: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintSpot: null,
  hintUntil: 0,
  timeTotal: TIME_PER_SCENE,
  timeLeft: TIME_PER_SCENE,
  paused: false,
  overlay: null,
  overlayRect: null,
  toast: null,
  missMark: null,
  shakeUntil: 0,
  keyboardMode: false,
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2 },
  muted: false,
  tabRects: [],
  buttonRects: [],
  finishedAll: false,
};

let layout = computeLayout(innerWidth, innerHeight);
let lastFrame = performance.now();

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layout = computeLayout(innerWidth, innerHeight);
}

function announce(text) {
  statusEl.textContent = text;
}

function startScene(index, keepScore) {
  state.sceneIndex = index;
  state.scene = SCENES[index];
  state.found = new Set();
  state.foundAt = {};
  state.combo = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintSpot = null;
  state.timeTotal = TIME_PER_SCENE;
  state.timeLeft = TIME_PER_SCENE;
  state.paused = false;
  state.overlay = null;
  state.missMark = null;
  if (!keepScore) state.score = 0;
  announce(`${state.scene.name}: find ${state.scene.spots.length} differences.`);
}

function remaining() {
  return state.scene.spots.length - state.found.size;
}

function markAt(px, py, variant) {
  if (state.overlay || state.paused) return;
  let best = -1;
  let bestDist = Infinity;
  state.scene.spots.forEach((spot, i) => {
    if (state.found.has(i)) return;
    const d = Math.hypot(px - spot.x, py - spot.y);
    if (d <= spot.r && d < bestDist) {
      best = i;
      bestDist = d;
    }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.foundAt[best] = now;
    state.combo += 1;
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    if (state.hintSpot === best) state.hintSpot = null;
    playFound(state.combo);
    const spot = state.scene.spots[best];
    state.toast = {
      text: `✓ Found: ${spot.label}  +${gained}`,
      until: now + 2100,
    };
    announce(`Found: ${spot.label}. ${remaining()} left.`);
    if (remaining() === 0) sceneCleared();
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 8);
    state.missMark = { x: px, y: py, variant, until: now + 650 };
    state.shakeUntil = now + 320;
    playMiss();
    announce(`Not a difference. Minus 8 seconds. ${remaining()} left.`);
  }
}

function sceneCleared() {
  state.cleared[state.sceneIndex] = true;
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  playWin();
  const allDone = state.cleared.every(Boolean);
  const next = state.cleared.findIndex((c) => !c);
  state.finishedAll = allDone;
  state.overlay = {
    title: allDone ? '🏆 All twins solved!' : `🎉 ${state.scene.name} solved!`,
    lines: [
      `All ${state.scene.spots.length} differences found with ${Math.ceil(state.timeLeft)}s to spare.`,
      `Time bonus +${bonus} · Mistakes ${state.mistakes}`,
      `Total score ${state.score}`,
    ],
    button: allDone ? 'Play again  [Enter]' : `Next scene: ${SCENES[next].name}  [Enter]`,
    nextIndex: allDone ? 0 : next,
  };
  announce(state.overlay.title);
}

function timeUp() {
  state.overlay = {
    title: '⏰ Time up!',
    lines: [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${state.scene.name}.`,
      `Score so far ${state.score} · Mistakes ${state.mistakes}`,
      'A hint pulses around one hiding place — spend them early.',
    ],
    button: `Retry ${state.scene.name}  [Enter]`,
    nextIndex: state.sceneIndex,
  };
  announce('Time up.');
}

function useHint() {
  if (state.overlay || state.paused || state.hintsLeft <= 0) return;
  const hidden = state.scene.spots
    .map((_, i) => i)
    .filter((i) => !state.found.has(i));
  if (!hidden.length) return;
  state.hintSpot = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  playHint();
  announce(`Hint: watch the golden ring. ${state.hintsLeft} hints left.`);
}

function panelPoint(clientX, clientY) {
  for (const [panel, variant] of [[layout.left, 0], [layout.right, 1]]) {
    if (
      clientX >= panel.x && clientX <= panel.x + panel.w &&
      clientY >= panel.y && clientY <= panel.y + panel.h
    ) {
      return {
        x: ((clientX - panel.x) / panel.w) * PANEL_W,
        y: ((clientY - panel.y) / panel.h) * PANEL_H,
        variant,
      };
    }
  }
  return null;
}

function inside(rect, x, y) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

canvas.addEventListener('pointerdown', (event) => {
  const x = event.clientX;
  const y = event.clientY;
  if (state.overlay) {
    if (inside(state.overlayRect, x, y)) {
      playClick();
      startScene(state.overlay.nextIndex, !state.finishedAll);
      if (state.finishedAll) {
        state.cleared = [false, false, false];
        state.finishedAll = false;
        state.score = 0;
      }
    }
    return;
  }
  for (const tab of state.tabRects) {
    if (inside(tab, x, y)) {
      playClick();
      startScene(tab.index, true);
      return;
    }
  }
  for (const btn of state.buttonRects) {
    if (inside(btn, x, y)) {
      if (btn.id === 'hint') useHint();
      else if (btn.id === 'restart') { playClick(); startScene(state.sceneIndex, true); }
      else if (btn.id === 'pause') { playClick(); state.paused = !state.paused; }
      else if (btn.id === 'sound') { state.muted = toggleMute(); }
      return;
    }
  }
  const point = panelPoint(x, y);
  if (point) markAt(point.x, point.y, point.variant);
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (state.overlay && (key === 'enter' || key === ' ')) {
    startScene(state.overlay.nextIndex, !state.finishedAll);
    if (state.finishedAll) {
      state.cleared = [false, false, false];
      state.finishedAll = false;
      state.score = 0;
    }
    event.preventDefault();
    return;
  }
  if (key.startsWith('arrow')) {
    state.keyboardMode = true;
    const step = event.shiftKey ? 6 : 22;
    if (key === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(PANEL_W, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(PANEL_H, state.cursor.y + step);
    event.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    state.keyboardMode = true;
    markAt(state.cursor.x, state.cursor.y, 0);
    event.preventDefault();
  } else if (key === 'h') useHint();
  else if (key === 'r') startScene(state.sceneIndex, true);
  else if (key === 'p') state.paused = !state.paused;
  else if (key === 'm') state.muted = toggleMute();
  else if (key >= '1' && key <= '3') startScene(Number(key) - 1, true);
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.paused && !state.overlay && !shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      timeUp();
    }
  }
  drawBackdrop(ctx, innerWidth, innerHeight);
  drawHeader(ctx, innerWidth, state);
  drawPanels(ctx, layout, state, now);
  drawCrosshair(ctx, layout, state);
  drawFooter(ctx, innerWidth, innerHeight, state);
  drawToast(ctx, innerWidth, state, now);
  if (state.paused && !state.overlay) {
    state.overlay = null;
    ctx.fillStyle = '#0b112299';
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = '#f7f3e3';
    ctx.font = '800 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏸ Paused — press P to resume', innerWidth / 2, innerHeight / 2);
  }
  drawOverlay(ctx, innerWidth, innerHeight, state);
  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=cover|market|garden|win): real renders of the
// game mid-play, used for the entry's screenshots/ folder.
function poseForShot() {
  const now = performance.now();
  const found = (indices) => {
    indices.forEach((i) => {
      state.found.add(i);
      state.foundAt[i] = now - 1000;
    });
  };
  if (shotMode === 'cover') {
    startScene(0, false);
    found([0, 2, 5]);
    state.score = 375;
    state.combo = 3;
    state.timeLeft = 173;
    state.toast = { text: '✓ Found: the red sail stripe vanished  +150', until: now + 60000 };
  } else if (shotMode === 'market') {
    startScene(1, false);
    found([0, 3, 4, 6]);
    state.cleared[0] = true;
    state.score = 940;
    state.combo = 4;
    state.mistakes = 1;
    state.timeLeft = 141;
    state.toast = { text: '✓ Found: the star sign became a moon  +175', until: now + 60000 };
  } else if (shotMode === 'garden') {
    startScene(2, false);
    found([0, 1]);
    state.cleared[0] = true;
    state.cleared[1] = true;
    state.score = 1520;
    state.hintsLeft = 2;
    state.hintSpot = 6;
    state.hintUntil = now + 60000;
    state.timeLeft = 196;
  } else if (shotMode === 'win') {
    startScene(2, false);
    found([0, 1, 2, 3, 4, 5, 6]);
    state.cleared = [true, true, true];
    state.score = 2310;
    state.timeLeft = 88;
    state.overlay = {
      title: '🏆 All twins solved!',
      lines: [
        'All 7 differences found with 88s to spare.',
        'Time bonus +176 · Mistakes 2',
        'Total score 2310',
      ],
      button: 'Play again  [Enter]',
      nextIndex: 0,
    };
  }
}

addEventListener('resize', resize);
resize();
if (shotMode) poseForShot();
else startScene(0, false);
state.muted = isMuted();
requestAnimationFrame(frame);
