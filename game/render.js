/**
 * Twin Lantern Cove - HUD & Layout Renderer
 */
import { drawScene } from './scene.js';

export const HINT_RECT = { x: 1050, y: 15, w: 120, h: 40 };

export function layout(W, H) {
  const margin = 40, top = 100, bottom = 40;
  const pw = (W - margin * 3) / 2;
  const ph = H - top - bottom;
  return { left: { x: margin, y: top, w: pw, h: ph }, right: { x: margin * 2 + pw, y: top, w: pw, h: ph } };
}

export function drawGame(ctx, state, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0,0,W,H);

  if (state.screen === 'cover') {
    const L = layout(W, H);
    drawScene(ctx, L.left.x, L.left.y, L.left.w, L.left.h, state.base, state.timeVal);
    drawScene(ctx, L.right.x, L.right.y, L.right.w, L.right.h, state.mutant, state.timeVal);
    
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#f59e0b'; ctx.font = 'bold 80px sans-serif'; ctx.textAlign='center';
    ctx.fillText('TWIN LANTERN COVE', W/2, H/2 - 50);
    ctx.fillStyle = '#fff'; ctx.font = '30px sans-serif';
    ctx.fillText('Spot the differences between the twins!', W/2, H/2);
    ctx.font = '20px sans-serif'; ctx.fillStyle = '#94a3b8';
    ctx.fillText('3 levels - 5/7/10 differences', W/2, H/2 + 35);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(W/2-100, H/2+70, 200, 60);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.fillText('START GAME', W/2, H/2+110);
    return;
  }

  const L = layout(W, H);
  [L.left, L.right].forEach((p, i) => {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(p.x-4, p.y-4, p.w+8, p.h+8);
    drawScene(ctx, p.x, p.y, p.w, p.h, i === 0 ? state.base : state.mutant, state.timeVal);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.roundRect(p.x+24, p.y+10, 160, 40, 20); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign='left'; ctx.fillText(i === 0 ? 'ORIGINAL' : 'TWIN', p.x+49, p.y+38);
  });

  state.diffs.forEach(d => { if(d.found) { [L.left, L.right].forEach(p => drawMarker(ctx, p, d)); }});
  if(state.hint) drawHintRing(ctx, L, state.hint, state.timeVal);
  drawHUD(ctx, state, W);
  if(state.screen === 'win') drawWin(ctx, state, W, H);
  if(state.screen === 'over') drawOver(ctx, W, H);
  if(state.screen === 'pause') drawPause(ctx, W, H);
}

function drawMarker(ctx, p, d) {
  ctx.save();
  const x = p.x + d.x * p.w, y = p.y + d.y * p.h;
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 25, 0, Math.PI*2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#f59e0b'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('✓', x-10, y+10);
  ctx.restore();
}

function drawHintRing(ctx, L, d, t) {
  const pulse = 1 + Math.sin(t * 10) * 0.2;
  [L.left, L.right].forEach(p => {
    ctx.save(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(p.x + d.x * p.w, p.y + d.y * p.h, 40 * pulse, 0, Math.PI*2);
    ctx.stroke(); ctx.restore();
  });
}

function drawHUD(ctx, s, W) {
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0,0,W, 80);
  ctx.fillStyle = '#94a3b8'; ctx.font = '16px sans-serif'; ctx.textAlign='left'; ctx.fillText('TWIN LANTERN COVE', 16, 25);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.fillText(`LEVEL ${s.level}`, 16, 55);
  ctx.fillStyle = '#f59e0b'; ctx.fillText(`FOUND ${s.found}/${s.total}`, 200, 55);
  ctx.fillText(`LEFT ${s.total - s.found}`, 350, 55);
  // Timer
  ctx.fillStyle = '#334155'; ctx.fillRect(500, 30, 300, 25);
  ctx.fillStyle = s.time < 10 ? '#ef4444' : '#22c55e';
  ctx.fillRect(500, 30, 300 * (s.time/s.maxTime), 25);
  ctx.fillStyle = '#fff'; ctx.fillText(`${Math.ceil(s.time)}s`, 820, 50);
  // Score
  ctx.fillStyle = '#fff'; ctx.fillText(`SCORE ${s.score}`, 880, 50);
  // Streak Indicator
  if (s.streak >= 2) {
    ctx.fillStyle = '#f97316'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`🔥 x${s.streak}`, 880, 25);
  }
  // Hint
  ctx.fillStyle = '#d97706'; ctx.fillRect(HINT_RECT.x, HINT_RECT.y, HINT_RECT.w, HINT_RECT.h);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('HINT', HINT_RECT.x + 35, HINT_RECT.y + 28);
}

function drawWin(ctx, s, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#f59e0b'; ctx.font = 'bold 60px sans-serif'; ctx.textAlign='center';
  ctx.fillText('LEVEL COMPLETE', W/2, H/2);
  ctx.fillText('⭐'.repeat(s.stars), W/2, H/2+70);
}

function drawOver(ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#ef4444'; ctx.font = 'bold 60px sans-serif'; ctx.textAlign='center';
  ctx.fillText('TIME OVER', W/2, H/2);
}

function drawPause(ctx, W, H) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#fff'; ctx.textAlign='center'; ctx.fillText('PAUSED', W/2, H/2);
}
