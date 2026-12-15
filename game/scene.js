/**
 * Twin Lantern Cove - Procedural Scene Rendering & Difference Registry v2
 * Canvas 2D scene generator supporting richer details & parameter mutations.
 */

export function defaultParams() {
  return {
    starCount: 18,
    lighthouseStripes: 5,
    darkWindow: -1,
    sailColor: '#e0e6ed',
    flagColor: '#e63946',
    boatShift: 0,
    crateCount: 3,
    lanterns: [true, true, true],
    catX: 180,
    birdCount: 4,
    sunY: 90,
  };
}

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

  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  // 1. Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  skyGrad.addColorStop(0, '#070b19');
  skyGrad.addColorStop(0.3, '#14142b');
  skyGrad.addColorStop(0.7, '#3c243f');
  skyGrad.addColorStop(1, '#7a3442');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.65);

  // 2. Stars & Shooting Star
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < params.starCount; i++) {
    const sx = ((i * 137.5) % w);
    const sy = ((i * 49.3) % (h * 0.35));
    const alpha = 0.3 + 0.5 * Math.sin(time * 2 + i);
    ctx.globalAlpha = Math.max(0.1, alpha);
    ctx.fillRect(sx, sy, 2, 2);
  }
  // Shooting star effect
  const shootProgress = (time * 0.4) % 10;
  if (shootProgress < 2) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const stX = w * 0.2 + shootProgress * 60;
    const stY = h * 0.05 + shootProgress * 30;
    ctx.moveTo(stX, stY);
    ctx.lineTo(stX - 30, stY - 15);
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  // 3. Sun / Moon glow
  const sunX = w * 0.75;
  const sunY = params.sunY;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 65);
  sunGrad.addColorStop(0, 'rgba(255, 235, 170, 0.95)');
  sunGrad.addColorStop(0.5, 'rgba(240, 140, 70, 0.4)');
  sunGrad.addColorStop(1, 'rgba(200, 60, 40, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 65, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff7d6';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
  ctx.fill();

  // 4. Clouds
  ctx.fillStyle = 'rgba(255, 170, 150, 0.18)';
  drawCloud(ctx, w * 0.18, h * 0.15, 75, 20);
  drawCloud(ctx, w * 0.52, h * 0.26, 95, 25);

  // 5. Birds in sky (gulls)
  ctx.strokeStyle = '#231828';
  ctx.lineWidth = 1.5;
  const birdCount = Math.min(params.birdCount, 6);
  for (let b = 0; b < birdCount; b++) {
    const bx = w * (0.3 + b * 0.045) + Math.sin(time + b) * 5;
    const by = h * (0.16 + (b % 2) * 0.06);
    drawGull(ctx, bx, by, time + b);
  }

  // 6. Distant hills
  ctx.fillStyle = '#18162e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  ctx.lineTo(0, h * 0.55);
  ctx.bezierCurveTo(w * 0.2, h * 0.48, w * 0.4, h * 0.58, w * 0.7, h * 0.52);
  ctx.bezierCurveTo(w * 0.85, h * 0.49, w * 0.95, h * 0.54, w, h * 0.52);
  ctx.lineTo(w, h * 0.65);
  ctx.closePath();
  ctx.fill();

  // 7. Sea gradient & shimmer reflection
  const seaGrad = ctx.createLinearGradient(0, h * 0.65, 0, h);
  seaGrad.addColorStop(0, '#0a1726');
  seaGrad.addColorStop(0.5, '#162642');
  seaGrad.addColorStop(1, '#060c16');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  // Shimmering reflection of sun/moon on water
  const refGrad = ctx.createLinearGradient(sunX - 40, h * 0.65, sunX + 40, h);
  refGrad.addColorStop(0, 'rgba(255, 210, 120, 0.4)');
  refGrad.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = refGrad;
  ctx.beginPath();
  ctx.moveTo(sunX - 30, h * 0.65);
  ctx.lineTo(sunX + 30, h * 0.65);
  ctx.lineTo(sunX + 70 + Math.sin(time * 5) * 10, h);
  ctx.lineTo(sunX - 70 + Math.cos(time * 5) * 10, h);
  ctx.closePath();
  ctx.fill();

  // 8. Harbor Town & Chimney Smoke
  drawHarborTown(ctx, w * 0.5, h * 0.52, w * 0.48, params, time);

  // 9. Lighthouse with lantern halo
  drawLighthouse(ctx, w * 0.32, h * 0.55, params, time);

  // 10. Sailboats & wakes
  drawSailboat(ctx, w * 0.75 + params.boatShift, h * 0.62, params, time);
  drawSailboat(ctx, w * 0.55, h * 0.68, { sailColor: '#b0c4de', flagColor: '#4682b4', boatShift: 0 }, time, 0.75);

  // 11. Pier, Rocks & Grass Tufts
  drawPierAndForeground(ctx, 0, h * 0.68, w * 0.45, h * 0.32, params, time);

  // 12. Waves foreground overlay
  ctx.strokeStyle = 'rgba(130, 170, 210, 0.25)';
  ctx.lineWidth = 1.2;
  for (let wy = h * 0.72; wy < h; wy += 14) {
    ctx.beginPath();
    for (let wx = 0; wx < w; wx += 18) {
      const waveOffset = Math.sin(wx * 0.06 + time * 3.5 + wy) * 3;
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

function drawGull(ctx, x, y, t) {
  const flap = Math.sin(t * 7) * 5;
  ctx.beginPath();
  ctx.moveTo(x - 9, y + flap * 0.5);
  ctx.quadraticCurveTo(x - 4, y - 5 + flap, x, y);
  ctx.quadraticCurveTo(x + 4, y - 5 + flap, x + 9, y + flap * 0.5);
  ctx.stroke();
}

function drawHarborTown(ctx, startX, baselineY, totalWidth, params, time) {
  const houses = [
    { w: 45, h: 50, roof: '#7a1c1c', wall: '#252e40' },
    { w: 35, h: 65, roof: '#0f3f75', wall: '#2e374d' },
    { w: 50, h: 40, roof: '#485c25', wall: '#232b38' },
    { w: 40, h: 55, roof: '#7a3b1a', wall: '#35415c' },
  ];

  let curX = startX;
  houses.forEach((hInfo, idx) => {
    const hx = curX;
    const hy = baselineY - hInfo.h;

    // Walls
    ctx.fillStyle = hInfo.wall;
    ctx.fillRect(hx, hy, hInfo.w, hInfo.h);

    // Door & Path
    ctx.fillStyle = '#111522';
    ctx.fillRect(hx + hInfo.w * 0.35, baselineY - 16, 12, 16);

    // Roof
    ctx.fillStyle = hInfo.roof;
    ctx.beginPath();
    ctx.moveTo(hx - 5, hy);
    ctx.lineTo(hx + hInfo.w * 0.5, hy - 18);
    ctx.lineTo(hx + hInfo.w + 5, hy);
    ctx.closePath();
    ctx.fill();

    // Chimney & Smoke curl on house 0 & 2
    if (idx === 0 || idx === 2) {
      ctx.fillStyle = '#4a5568';
      ctx.fillRect(hx + 8, hy - 28, 8, 14);

      // Smoke puffs
      ctx.fillStyle = 'rgba(200, 205, 215, 0.35)';
      const smokeY = hy - 32 - ((time * 15 + idx * 20) % 30);
      const smokeX = hx + 12 + Math.sin(time * 2 + idx) * 8;
      ctx.beginPath();
      ctx.arc(smokeX, smokeY, 6, 0, Math.PI * 2);
      ctx.arc(smokeX + 5, smokeY - 8, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Windows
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
          hy + 10 + r * (winH + winPadY),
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

  ctx.fillStyle = '#222938';
  ctx.fillRect(x - baseW * 0.6, y - 25, baseW * 1.2, 25);

  const stripes = params.lighthouseStripes;
  const stripeH = height / stripes;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d93838' : '#edf2f7';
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

  // Lantern room & glow halo
  const topY = y - 25 - height;
  ctx.fillStyle = '#1a202c';
  ctx.fillRect(x - topW * 0.7, topY - 15, topW * 1.4, 15);
  
  ctx.fillStyle = '#f6e05e';
  ctx.shadowColor = '#f6e05e';
  ctx.shadowBlur = 15;
  ctx.fillRect(x - topW * 0.4, topY - 25, topW * 0.8, 12);
  ctx.shadowBlur = 0;
  
  ctx.beginPath();
  ctx.moveTo(x, topY - 38);
  ctx.lineTo(x - topW * 0.8, topY - 25);
  ctx.lineTo(x + topW * 0.8, topY - 25);
  ctx.closePath();
  ctx.fillStyle = '#d93838';
  ctx.fill();

  // Rotating light beam cone
  const beamAngle = time * 1.5;
  const beamLength = 190;
  const beamX = x;
  const beamY = topY - 20;

  const grad = ctx.createRadialGradient(beamX, beamY, 5, beamX, beamY, beamLength);
  grad.addColorStop(0, 'rgba(255, 253, 215, 0.7)');
  grad.addColorStop(0.4, 'rgba(255, 240, 150, 0.25)');
  grad.addColorStop(1, 'rgba(255, 240, 150, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(beamX, beamY);
  ctx.arc(beamX, beamY, beamLength, beamAngle - 0.35, beamAngle + 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawSailboat(ctx, x, y, params, time, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Wake ripple behind boat
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-35, 12);
  ctx.lineTo(-55 + Math.sin(time * 6) * 4, 18);
  ctx.moveTo(-35, 12);
  ctx.lineTo(-55 + Math.cos(time * 6) * 4, 6);
  ctx.stroke();

  // Hull
  ctx.fillStyle = '#3d2817';
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(35, 0);
  ctx.lineTo(25, 14);
  ctx.lineTo(-20, 14);
  ctx.closePath();
  ctx.fill();

  // Mast & Sails
  ctx.strokeStyle = '#22140a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -45);
  ctx.stroke();

  ctx.fillStyle = params.sailColor;
  ctx.beginPath();
  ctx.moveTo(2, -42);
  ctx.lineTo(28, -10);
  ctx.lineTo(2, -5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-2, -38);
  ctx.lineTo(-24, -12);
  ctx.lineTo(-2, -5);
  ctx.closePath();
  ctx.fillStyle = '#cbd5e1';
  ctx.fill();

  ctx.fillStyle = params.flagColor;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(12, -44);
  ctx.lineTo(0, -40);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPierAndForeground(ctx, x, y, width, height, params, time) {
  // Foreground rocks at pier base
  ctx.fillStyle = '#1e2530';
  ctx.beginPath();
  ctx.arc(x + 15, y + 10, 18, 0, Math.PI * 2);
  ctx.arc(x + 35, y + 14, 14, 0, Math.PI * 2);
  ctx.fill();

  // Grass tufts on rocks
  ctx.strokeStyle = '#48bb78';
  ctx.lineWidth = 2;
  for (let gx = 5; gx < 45; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(x + gx, y + 8);
    ctx.lineTo(x + gx - 2, y);
    ctx.moveTo(x + gx, y + 8);
    ctx.lineTo(x + gx + 3, y - 2);
    ctx.stroke();
  }

  // Wooden planks top
  ctx.fillStyle = '#4e3524';
  ctx.fillRect(x, y, width, height);

  ctx.strokeStyle = '#322115';
  ctx.lineWidth = 2;
  for (let px = x + 20; px < x + width; px += 25) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + height);
    ctx.stroke();
  }

  // Pier supports underneath
  ctx.fillStyle = '#1b120c';
  for (let px = x + 15; px < x + width - 10; px += 55) {
    ctx.fillRect(px, y + height, 12, 40);
  }

  // Crates
  const crateColors = ['#7c4a1e', '#8b5a2b', '#a0522d'];
  for (let c = 0; c < params.crateCount; c++) {
    const cx = x + 50 + c * 28;
    const cy = y - 22;
    ctx.fillStyle = crateColors[c % crateColors.length];
    ctx.fillRect(cx, cy, 24, 22);
    ctx.strokeStyle = '#322115';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx, cy, 24, 22);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 24, cy + 22);
    ctx.moveTo(cx + 24, cy);
    ctx.lineTo(cx, cy + 22);
    ctx.stroke();
  }

  // Lantern posts & glowing halos
  const postPositions = [0.25, 0.55, 0.85];
  postPositions.forEach((posRatio, pIdx) => {
    const postX = x + width * posRatio;
    const postY = y;

    ctx.fillStyle = '#111';
    ctx.fillRect(postX - 3, postY - 35, 6, 35);

    const isLit = params.lanterns[pIdx];
    if (isLit) {
      // Glow halo on pier
      const haloGrad = ctx.createRadialGradient(postX, postY - 40, 5, postX, postY - 40, 45);
      haloGrad.addColorStop(0, 'rgba(252, 211, 77, 0.35)');
      haloGrad.addColorStop(1, 'rgba(252, 211, 77, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(postX, postY - 40, 45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f6e05e';
      ctx.shadowColor = '#f6e05e';
      ctx.shadowBlur = 12;
    } else {
      ctx.fillStyle = '#3a424e';
    }

    ctx.fillRect(postX - 7, postY - 48, 14, 16);
    ctx.shadowBlur = 0;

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
  ctx.fillStyle = '#d97736';
  ctx.beginPath();
  ctx.ellipse(catX, catY, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.strokeStyle = '#d97736';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(catX - 12, catY - 2);
  ctx.quadraticCurveTo(catX - 22, catY - 12, catX - 18, catY - 20);
  ctx.stroke();
}
