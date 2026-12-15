/**
 * Twin Lantern Cove - Procedural Scene Rendering & Difference Registry
 * Canvas 2D scene generator supporting parameter mutations.
 */

export function defaultParams() {
  return {
    starCount: 18,
    lighthouseStripes: 5,
    darkWindow: -1, // index of lit window to turn dark (-1 = none)
    sailColor: '#e0e6ed',
    flagColor: '#e63946',
    boatShift: 0, // offset in pixels for sailboat X position
    crateCount: 3,
    lanterns: [true, true, true], // [left, middle, right] pier lanterns
    catX: 180, // position of cat on pier
    birdCount: 4,
    sunY: 90,
  };
}

// Normalized coordinate map for each potential difference (0..1 panel coordinates)
export const DIFF_SPOTS = {
  star: { id: 'star', x: 0.15, y: 0.12, r: 24, label: 'Missing Star' },
  lighthouse: { id: 'lighthouse', x: 0.32, y: 0.35, r: 28, label: 'Lighthouse Stripe' },
  window: { id: 'window', x: 0.58, y: 0.48, r: 20, label: 'Dark Window' },
  sail: { id: 'sail', x: 0.76, y: 0.55, r: 26, label: 'Sail Color' },
  flag: { id: 'flag', x: 0.74, y: 0.42, r: 18, label: 'Flag Color' },
  boat: { id: 'boat', x: 0.84, y: 0.62, r: 25, label: 'Boat Position' },
  crate: { id: 'crate', x: 0.45, y: 0.72, r: 22, label: 'Extra Crate' },
  lantern: { id: 'lantern', x: 0.28, y: 0.68, r: 20, label: 'Extinguished Lantern' },
  cat: { id: 'cat', x: 0.22, y: 0.66, r: 20, label: 'Cat Position' },
  bird: { id: 'bird', x: 0.48, y: 0.18, r: 22, label: 'Extra Bird' },
};

export function drawScene(ctx, panelX, panelY, w, h, params, time = 0) {
  ctx.save();
  ctx.translate(panelX, panelY);

  // Clip to panel bounds with rounded corners
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  // 1. Sky gradient (dusk / twilight)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  skyGrad.addColorStop(0, '#0a0f24');
  skyGrad.addColorStop(0.4, '#1b1b3a');
  skyGrad.addColorStop(0.8, '#4a2846');
  skyGrad.addColorStop(1, '#8c3b48');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.65);

  // 2. Stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < params.starCount; i++) {
    // Deterministic pseudo-random stars based on index
    const sx = ((i * 137.5) % w);
    const sy = ((i * 49.3) % (h * 0.35));
    const alpha = 0.3 + 0.5 * Math.sin(time * 2 + i);
    ctx.globalAlpha = Math.max(0.1, alpha);
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1.0;

  // 3. Sun with warm glow
  const sunX = w * 0.75;
  const sunY = params.sunY;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 60);
  sunGrad.addColorStop(0, 'rgba(255, 230, 150, 0.9)');
  sunGrad.addColorStop(0.5, 'rgba(235, 130, 60, 0.4)');
  sunGrad.addColorStop(1, 'rgba(200, 70, 50, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 60, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fffae6';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
  ctx.fill();

  // 4. Clouds
  ctx.fillStyle = 'rgba(255, 180, 160, 0.15)';
  drawCloud(ctx, w * 0.2, h * 0.15, 70, 20);
  drawCloud(ctx, w * 0.55, h * 0.25, 90, 25);

  // 5. Birds in sky
  ctx.strokeStyle = '#2a1e30';
  ctx.lineWidth = 1.5;
  const birdCount = Math.min(params.birdCount, 5);
  for (let b = 0; b < birdCount; b++) {
    const bx = w * (0.35 + b * 0.04);
    const by = h * (0.15 + (b % 2) * 0.05);
    drawBird(ctx, bx, by, time + b);
  }

  // 6. Distant hills / mountains
  ctx.fillStyle = '#1e1c36';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  ctx.lineTo(0, h * 0.55);
  ctx.bezierCurveTo(w * 0.2, h * 0.48, w * 0.4, h * 0.58, w * 0.7, h * 0.52);
  ctx.bezierCurveTo(w * 0.85, h * 0.49, w * 0.95, h * 0.54, w, h * 0.52);
  ctx.lineTo(w, h * 0.65);
  ctx.closePath();
  ctx.fill();

  // 7. Sea / Water gradient
  const seaGrad = ctx.createLinearGradient(0, h * 0.65, 0, h);
  seaGrad.addColorStop(0, '#0d1b2a');
  seaGrad.addColorStop(0.5, '#1b2a4a');
  seaGrad.addColorStop(1, '#08101d');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  // Water reflection of sun
  const refGrad = ctx.createLinearGradient(sunX - 30, h * 0.65, sunX + 30, h);
  refGrad.addColorStop(0, 'rgba(255, 200, 100, 0.3)');
  refGrad.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = refGrad;
  ctx.beginPath();
  ctx.moveTo(sunX - 25, h * 0.65);
  ctx.lineTo(sunX + 25, h * 0.65);
  ctx.lineTo(sunX + 50, h);
  ctx.lineTo(sunX - 50, h);
  ctx.closePath();
  ctx.fill();

  // 8. Distant harbor houses & town skyline
  drawHarborTown(ctx, w * 0.5, h * 0.52, w * 0.48, params);

  // 9. Striped Lighthouse
  drawLighthouse(ctx, w * 0.32, h * 0.55, params, time);

  // 10. Sailboats on water
  drawSailboat(ctx, w * 0.75 + params.boatShift, h * 0.62, params);
  drawSailboat(ctx, w * 0.55, h * 0.68, { sailColor: '#b0c4de', flagColor: '#4682b4', boatShift: 0 }, 0.7);

  // 11. Wooden Pier structure
  drawPier(ctx, 0, h * 0.68, w * 0.45, h * 0.32, params, time);

  // 12. Waves foreground overlay
  ctx.strokeStyle = 'rgba(120, 160, 200, 0.2)';
  ctx.lineWidth = 1;
  for (let wy = h * 0.7; wy < h; wy += 15) {
    ctx.beginPath();
    for (let wx = 0; wx < w; wx += 20) {
      const waveOffset = Math.sin(wx * 0.05 + time * 3 + wy) * 3;
      if (wx === 0) ctx.moveTo(wx, wy + waveOffset);
      else ctx.lineTo(wx, wy + waveOffset);
    }
    ctx.stroke();
  }

  // Frame border
  ctx.strokeStyle = '#2a3a5a';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, w, h);

  ctx.restore();
}

function drawCloud(ctx, x, y, width, height) {
  ctx.beginPath();
  ctx.arc(x, y, height, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(x + width * 0.4, y - height * 0.5, height * 1.2, Math.PI * 1, Math.PI * 1.8);
  ctx.arc(x + width * 0.8, y - height * 0.2, height * 0.9, Math.PI * 1.2, Math.PI * 2);
  ctx.arc(x + width, y, height * 0.8, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
}

function drawBird(ctx, x, y, t) {
  const flap = Math.sin(t * 6) * 6;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + flap * 0.5);
  ctx.quadraticCurveTo(x - 5, y - 6 + flap, x, y);
  ctx.quadraticCurveTo(x + 5, y - 6 + flap, x + 10, y + flap * 0.5);
  ctx.stroke();
}

function drawHarborTown(ctx, startX, baselineY, totalWidth, params) {
  const houses = [
    { w: 45, h: 50, roof: '#8b0000', wall: '#2c3548' },
    { w: 35, h: 65, roof: '#104e8b', wall: '#343f56' },
    { w: 50, h: 40, roof: '#556b2f', wall: '#293241' },
    { w: 40, h: 55, roof: '#8b4513', wall: '#3d4a65' },
  ];

  let curX = startX;
  houses.forEach((hInfo, idx) => {
    const hx = curX;
    const hy = baselineY - hInfo.h;

    // Walls
    ctx.fillStyle = hInfo.wall;
    ctx.fillRect(hx, hy, hInfo.w, hInfo.h);

    // Roof
    ctx.fillStyle = hInfo.roof;
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy);
    ctx.lineTo(hx + hInfo.w * 0.5, hy - 18);
    ctx.lineTo(hx + hInfo.w + 5, hy);
    ctx.closePath();
    ctx.fill();

    // Windows (lit or dark)
    const windowCols = 2;
    const windowRows = 2;
    const winW = 8;
    const winH = 10;
    const winPadX = 7;
    const winPadY = 10;

    let winCounter = 0;
    for (let r = 0; r < windowRows; r++) {
      for (let c = 0; c < windowCols; c++) {
        const globalWinIndex = idx * 4 + winCounter;
        const isDark = (params.darkWindow === globalWinIndex);
        
        ctx.fillStyle = isDark ? '#111622' : '#ffeb99';
        if (!isDark) {
          ctx.shadowColor = '#ffeb99';
          ctx.shadowBlur = 6;
        }
        ctx.fillRect(
          hx + 6 + c * (winW + winPadX),
          hy + 12 + r * (winH + winPadY),
          winW,
          winH
        );
        ctx.shadowBlur = 0;
        winCounter++;
      }
    }

    curX += hInfo.w + 6;
  });
}

function drawLighthouse(ctx, x, y, params, time) {
  const baseW = 32;
  const topW = 16;
  const height = 140;

  // Base stone foundation
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(x - baseW * 0.6, y - 25, baseW * 1.2, 25);

  // Tower body (striped)
  const stripes = params.lighthouseStripes;
  const stripeH = height / stripes;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e53e3e' : '#f7fafc';
    ctx.beginPath();
    const yTop = y - 25 - (i + 1) * stripeH;
    const yBot = y - 25 - i * stripeH;
    const wTop = baseW - (baseW - topW) * ((i + 1) / stripes);
    const wBot = baseW - (baseW - topW) * (i / stripes);

    ctx.moveTo(x - wBot * 0.5, yBot);
    ctx.lineTo(x + wBot * 0.5, yBot);
    ctx.lineTo(x + wTop * 0.5, yTop);
    ctx.lineTo(x - wTop * 0.5, yTop);
    ctx.closePath();
    ctx.fill();
  }

  // Lantern room top
  ctx.fillStyle = '#1a202c';
  ctx.fillRect(x - topW * 0.7, y - 25 - height - 15, topW * 1.4, 15);
  ctx.fillStyle = '#f6e05e';
  ctx.fillRect(x - topW * 0.4, y - 25 - height - 25, topW * 0.8, 12);
  
  // Roof cap
  ctx.beginPath();
  ctx.moveTo(x, y - 25 - height - 38);
  ctx.lineTo(x - topW * 0.8, y - 25 - height - 25);
  ctx.lineTo(x + topW * 0.8, y - 25 - height - 25);
  ctx.closePath();
  ctx.fillStyle = '#e53e3e';
  ctx.fill();

  // Rotating light beam cone
  const beamAngle = time * 1.5;
  const beamLength = 180;
  const beamX = x;
  const beamY = y - 25 - height - 20;

  const grad = ctx.createRadialGradient(beamX, beamY, 5, beamX, beamY, beamLength);
  grad.addColorStop(0, 'rgba(255, 253, 208, 0.6)');
  grad.addColorStop(0.5, 'rgba(255, 240, 150, 0.2)');
  grad.addColorStop(1, 'rgba(255, 240, 150, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(beamX, beamY);
  ctx.arc(beamX, beamY, beamLength, beamAngle - 0.35, beamAngle + 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawSailboat(ctx, x, y, params, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Hull
  ctx.fillStyle = '#4a3525';
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(35, 0);
  ctx.lineTo(25, 14);
  ctx.lineTo(-20, 14);
  ctx.closePath();
  ctx.fill();

  // Mast
  ctx.strokeStyle = '#2d1e12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -45);
  ctx.stroke();

  // Main sail
  ctx.fillStyle = params.sailColor;
  ctx.beginPath();
  ctx.moveTo(2, -42);
  ctx.lineTo(28, -10);
  ctx.lineTo(2, -5);
  ctx.closePath();
  ctx.fill();

  // Jib sail
  ctx.beginPath();
  ctx.moveTo(-2, -38);
  ctx.lineTo(-24, -12);
  ctx.lineTo(-2, -5);
  ctx.closePath();
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  // Flag on top of mast
  ctx.fillStyle = params.flagColor;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(12, -44);
  ctx.lineTo(0, -40);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPier(ctx, x, y, width, height, params, time) {
  // Wooden planks top
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(x, y, width, height);

  // Plank lines
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 2;
  for (let px = x + 20; px < x + width; px += 25) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + height);
    ctx.stroke();
  }

  // Pier supports underneath
  ctx.fillStyle = '#2b1b12';
  for (let px = x + 15; px < x + width - 10; px += 55) {
    ctx.fillRect(px, y + height, 12, 40);
  }

  // Crates on pier
  const crateColors = ['#8b5a2b', '#a0522d', '#cd853f'];
  for (let c = 0; c < params.crateCount; c++) {
    const cx = x + 50 + c * 28;
    const cy = y - 22;
    ctx.fillStyle = crateColors[c % crateColors.length];
    ctx.fillRect(cx, cy, 24, 22);
    ctx.strokeStyle = '#3d2817';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx, cy, 24, 22);
    // Crate cross brace
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 24, cy + 22);
    ctx.moveTo(cx + 24, cy);
    ctx.lineTo(cx, cy + 22);
    ctx.stroke();
  }

  // Lantern posts & lanterns
  const postPositions = [0.25, 0.55, 0.85];
  postPositions.forEach((posRatio, pIdx) => {
    const postX = x + width * posRatio;
    const postY = y;

    // Post
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(postX - 3, postY - 35, 6, 35);

    // Lantern fixture
    const isLit = params.lanterns[pIdx];
    ctx.fillStyle = isLit ? '#d69e2e' : '#4a5568';
    if (isLit) {
      ctx.shadowColor = '#ecc94b';
      ctx.shadowBlur = 10;
    }
    ctx.fillRect(postX - 7, postY - 48, 14, 16);
    ctx.shadowBlur = 0;

    // Cap
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.moveTo(postX, postY - 55);
    ctx.lineTo(postX - 9, postY - 48);
    ctx.lineTo(postX + 9, postY - 48);
    ctx.closePath();
    ctx.fill();
  });

  // Cat on pier
  const catX = params.catX;
  const catY = y - 14;
  ctx.fillStyle = '#e28743';
  // Body
  ctx.beginPath();
  ctx.ellipse(catX, catY, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.arc(catX + 10, catY - 8, 8, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.beginPath();
  ctx.moveTo(catX + 5, catY - 14);
  ctx.lineTo(catX + 8, catY - 20);
  ctx.lineTo(catX + 12, catY - 14);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(catX + 12, catY - 14);
  ctx.lineTo(catX + 15, catY - 20);
  ctx.lineTo(catX + 18, catY - 14);
  ctx.fill();
  // Tail
  ctx.strokeStyle = '#e28743';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(catX - 12, catY - 2);
  ctx.quadraticCurveTo(catX - 22, catY - 12, catX - 18, catY - 20);
  ctx.stroke();
}
