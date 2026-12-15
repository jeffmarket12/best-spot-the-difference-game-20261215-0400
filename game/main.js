/**
 * Twin Lantern Cove - Main Game Implementation (Fixed Params Initialization)
 */
import { LEVELS, mutatedParams } from './levels.js';
import { drawGame, layout, HINT_RECT } from './render.js';
import { soundCorrect, soundWrong, soundClick, soundWin, setMuted, getMuted } from './audio.js';
import { initShotStaging } from './shots.js';
import { defaultParams } from './scene.js';

const canvas = document.createElement('canvas');
canvas.id = 'gameCanvas';
document.getElementById('gameContainer').appendChild(canvas);
const ctx = canvas.getContext('2d');

const LOGICAL_W = 1280;
const LOGICAL_H = 720;

let state = {
  screen: 'cover',
  level: 1,
  score: 0,
  streak: 0,
  time: 90,
  maxTime: 90,
  base: defaultParams(),
  mutant: defaultParams(),
  diffs: [],
  found: 0,
  total: 5,
  hint: null,
  stars: 3
};

function resize() {
  canvas.width = LOGICAL_W;
  canvas.height = LOGICAL_H;
}
window.addEventListener('resize', resize);
resize();

function loadLevel(idx) {
  const res = mutatedParams(idx);
  state.level = idx + 1;
  state.maxTime = LEVELS[idx].time;
  state.time = LEVELS[idx].time;
  state.base = defaultParams();
  state.mutant = res.params;
  state.diffs = res.diffs;
  state.found = 0;
  state.total = res.diffs.length;
  state.hint = null;
}

// Initialize default level so cover screen panels render successfully
loadLevel(0);

const stateManager = {
  state: state,
  setScreen(s) { state.screen = s; },
  loadLevel(idx) { loadLevel(idx); },
  setFoundCount(cnt) {
    for (let i = 0; i < cnt && i < state.diffs.length; i++) {
      state.diffs[i].found = true;
      state.found++;
    }
  },
  triggerHint() {
    const unfound = state.diffs.find(d => !d.found);
    if (unfound) state.hint = unfound;
  },
  setAllFound() {
    state.diffs.forEach(d => d.found = true);
    state.found = state.total;
    state.stars = 3;
  }
};

initShotStaging(stateManager);

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (LOGICAL_W / rect.width);
  const y = (e.clientY - rect.top) * (LOGICAL_H / rect.height);

  soundClick();
  if (state.screen === 'cover') { loadLevel(0); state.screen = 'play'; return; }
  if (state.screen === 'win') {
    if (state.level < LEVELS.length) { loadLevel(state.level); state.screen = 'play'; }
    else { state.screen = 'cover'; state.score = 0; }
    return;
  }
  if (state.screen === 'over' || state.screen === 'pause') { state.screen = 'play'; return; }

  if (x >= HINT_RECT.x && x <= HINT_RECT.x + HINT_RECT.w && y >= HINT_RECT.y && y <= HINT_RECT.y + HINT_RECT.h) {
    const unfound = state.diffs.find(d => !d.found);
    if (unfound) { state.hint = unfound; state.score = Math.max(0, state.score - 50); }
    return;
  }

  const L = layout(LOGICAL_W, LOGICAL_H);
  [L.left, L.right].forEach(p => {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      const px = (x - p.x) / p.w, py = (y - p.y) / p.h;
      state.diffs.forEach(d => {
        if (!d.found && Math.hypot(px - d.x, py - d.y) < 0.08) {
          d.found = true; state.found++; state.score += 150; state.hint = null; soundCorrect();
          if (state.found >= state.total) { state.screen = 'win'; soundWin(); }
        }
      });
    }
  });
});

let lastT = performance.now();
let animTime = 0;
function loop(t) {
  const dt = (t - lastT) / 1000;
  lastT = t;
  if (state.screen === 'play' && !window.__shotReady) {
    animTime += dt;
    state.time -= dt;
    if (state.time <= 0) { state.time = 0; state.screen = 'over'; }
  }
  drawGame(ctx, { ...state, timeVal: animTime }, LOGICAL_W, LOGICAL_H);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
