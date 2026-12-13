// Every Lanternmere species, drawn to look like itself: body plan, pattern, fins.
// drawFish(ctx, species, x, y, length, facing, t) — facing 1 = head right.

function bodyPath(ctx, shape, L) {
  const h = shape === 'round' ? 0.52 : shape === 'deep' ? 0.44 : shape === 'eel' ? 0.13
    : shape === 'pike' ? 0.2 : shape === 'cat' ? 0.3 : 0.27;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.bezierCurveTo(L * 0.28, -L * h, -L * 0.22, -L * h * 0.92, -L * 0.42, -L * 0.06);
  ctx.bezierCurveTo(-L * 0.22, L * h * 0.9, L * 0.28, L * h, L * 0.5, 0);
  ctx.closePath();
  return h;
}

function tailAndFins(ctx, s, L, wag) {
  ctx.fillStyle = s.fin;
  ctx.beginPath();                                    // tail
  ctx.moveTo(-L * 0.4, 0);
  ctx.lineTo(-L * 0.62, -L * 0.24 + wag);
  ctx.lineTo(-L * 0.56, wag * 0.4);
  ctx.lineTo(-L * 0.62, L * 0.24 + wag);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();                                    // dorsal fin
  ctx.moveTo(L * 0.12, -L * 0.2);
  ctx.quadraticCurveTo(-L * 0.05, -L * 0.42, -L * 0.26, -L * 0.16);
  ctx.quadraticCurveTo(-L * 0.05, -L * 0.24, L * 0.12, -L * 0.2);
  ctx.fill();
  ctx.globalAlpha = 0.85;                             // pectoral fin
  ctx.beginPath();
  ctx.moveTo(L * 0.18, L * 0.08);
  ctx.quadraticCurveTo(L * 0.02, L * 0.3 + wag * 0.5, -L * 0.1, L * 0.26);
  ctx.quadraticCurveTo(L * 0.05, L * 0.12, L * 0.18, L * 0.08);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function pattern(ctx, s, L, h) {
  ctx.save();
  bodyPath(ctx, s.shape, L); ctx.clip();
  if (s.pattern === 'bars') {
    ctx.fillStyle = 'rgba(90,30,10,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(L * (0.28 - i * 0.16), -L * h, L * 0.07, L * h * 2);
  } else if (s.pattern === 'speckle' || s.pattern === 'moss') {
    ctx.fillStyle = s.pattern === 'moss' ? 'rgba(46,66,28,0.6)' : 'rgba(30,70,100,0.55)';
    for (let i = 0; i < 26; i++) {
      const px = L * (0.42 - ((i * 37) % 80) / 100), py = L * (((i * 53) % 44) / 100 - 0.22);
      ctx.beginPath(); ctx.arc(px, py, L * (0.018 + (i % 3) * 0.008), 0, 7); ctx.fill();
    }
  } else if (s.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(150,100,20,0.5)'; ctx.lineWidth = Math.max(1, L * 0.012);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
      ctx.beginPath();
      ctx.arc(L * (0.34 - c * 0.12), L * (-0.18 + r * 0.13), L * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  } else if (s.pattern === 'lantern') {
    for (let i = 0; i < 7; i++) {
      const px = L * (0.3 - i * 0.11), py = L * (i % 2 ? 0.07 : -0.08);
      const glow = ctx.createRadialGradient(px, py, 0, px, py, L * 0.07);
      glow.addColorStop(0, 'rgba(255,230,150,0.95)');
      glow.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(px, py, L * 0.07, 0, 7); ctx.fill();
    }
  } else if (s.pattern === 'glass') {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = Math.max(1, L * 0.014);
    ctx.beginPath(); ctx.moveTo(L * 0.44, 0); ctx.lineTo(-L * 0.4, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(220,80,80,0.75)';
    ctx.beginPath(); ctx.arc(L * 0.3, -L * 0.02, L * 0.045, 0, 7); ctx.fill();
  } else if (s.pattern === 'velvet') {
    const sheen = ctx.createLinearGradient(0, -L * h, 0, L * h);
    sheen.addColorStop(0, 'rgba(190,170,255,0.55)');
    sheen.addColorStop(0.5, 'rgba(190,170,255,0)');
    sheen.addColorStop(1, 'rgba(20,10,50,0.45)');
    ctx.fillStyle = sheen; ctx.fillRect(-L * 0.5, -L * h, L, L * h * 2);
  } else if (s.pattern === 'crown') {
    ctx.fillStyle = 'rgba(255,205,90,0.9)';
    for (let i = 0; i < 4; i++) {
      const px = L * (0.3 - i * 0.17);
      ctx.beginPath();
      ctx.moveTo(px, -L * 0.3); ctx.lineTo(px + L * 0.05, -L * 0.44); ctx.lineTo(px + L * 0.1, -L * 0.3);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(90,20,10,0.4)';
    ctx.fillRect(-L * 0.45, -L * 0.04, L * 0.9, L * 0.08);
  }
  ctx.restore();
}

export function drawFish(ctx, s, x, y, L, facing = 1, t = 0, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(t * 7 + x * 0.02) * L * 0.05;
  if (s.shape === 'eel') {
    ctx.strokeStyle = s.body; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const px = L * (0.45 - i * 0.11), py = Math.sin(t * 5 - i * 0.9) * L * 0.07;
      ctx.lineWidth = L * (0.13 - i * 0.011);
      ctx.beginPath(); ctx.moveTo(px, py);
      ctx.lineTo(px - L * 0.12, Math.sin(t * 5 - (i + 1) * 0.9) * L * 0.07); ctx.stroke();
    }
    ctx.fillStyle = s.belly;
    ctx.beginPath(); ctx.arc(L * 0.47, Math.sin(t * 5) * L * 0.07, L * 0.055, 0, 7); ctx.fill();
  } else {
    tailAndFins(ctx, s, L, wag);
    const grad = ctx.createLinearGradient(0, -L * 0.3, 0, L * 0.3);
    grad.addColorStop(0, s.body); grad.addColorStop(0.62, s.body); grad.addColorStop(1, s.belly);
    const h = bodyPath(ctx, s.shape, L);
    ctx.fillStyle = grad; ctx.fill();
    pattern(ctx, s, L, h);
    ctx.strokeStyle = 'rgba(10,30,40,0.35)'; ctx.lineWidth = Math.max(1, L * 0.012);
    bodyPath(ctx, s.shape, L); ctx.stroke();
    // gill curve
    ctx.strokeStyle = 'rgba(10,30,40,0.4)';
    ctx.beginPath(); ctx.arc(L * 0.3, 0, L * 0.17, -1.1, 1.1); ctx.stroke();
    if (s.shape === 'cat') {
      ctx.strokeStyle = 'rgba(240,246,255,0.9)'; ctx.lineWidth = Math.max(1.2, L * 0.016);
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * 0.46, dir * L * 0.05);
        ctx.quadraticCurveTo(L * 0.66, dir * L * 0.16, L * 0.78, dir * L * 0.1 + wag * 0.3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L * 0.46, dir * L * 0.02);
        ctx.quadraticCurveTo(L * 0.62, dir * L * 0.05, L * 0.72, dir * L * 0.2); ctx.stroke();
      }
    }
    if (s.shape === 'pike') {
      ctx.fillStyle = s.body;
      ctx.beginPath();
      ctx.moveTo(L * 0.42, -L * 0.07); ctx.lineTo(L * 0.68, -L * 0.015); ctx.lineTo(L * 0.42, L * 0.05);
      ctx.closePath(); ctx.fill();
    }
  }
  // eye + mouth, the bits that make it a creature
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(L * 0.36, -L * 0.07, L * 0.045, 0, 7); ctx.fill();
  ctx.fillStyle = '#12222e';
  ctx.beginPath(); ctx.arc(L * 0.375, -L * 0.07, L * 0.026, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(10,30,40,0.65)'; ctx.lineWidth = Math.max(1, L * 0.014);
  ctx.beginPath(); ctx.arc(L * 0.47, L * 0.03, L * 0.045, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

export function starsText(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }
