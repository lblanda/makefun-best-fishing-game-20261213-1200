// The lake itself: sky by the hour, hills, dock, angler, water and everything in it.

import { SPOTS, WATER_Y, SCENE_W, timeBand } from './config.js';
import { drawFish } from './fish-art.js';

const SKIES = [
  { top: '#f2a56b', mid: '#f7c98b', low: '#fdeec9', sun: '#fff3c4', sunY: 300, tint: 'rgba(255,170,90,0.16)' },
  { top: '#4fa8d8', mid: '#8fd0ea', low: '#dff4f4', sun: '#fffbe8', sunY: 92, tint: 'rgba(255,255,255,0)' },
  { top: '#3d3a6e', mid: '#b85c7a', low: '#f7a56b', sun: '#ffb37a', sunY: 352, tint: 'rgba(90,40,90,0.18)' },
];

export function drawScene(ctx, g) {
  const spot = SPOTS[g.spot];
  const band = timeBand(g.minutes);
  const sky = SKIES[band];
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, SCENE_W, 720); ctx.clip();
  if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake * 14, (Math.random() - 0.5) * g.shake * 10);

  drawSky(ctx, g, sky, band);
  drawHills(ctx, g, spot, band);
  drawWater(ctx, g, spot, band);
  drawUnderwaterLife(ctx, g);
  drawShore(ctx, g, spot);
  drawAnglerAndRod(ctx, g);
  drawLineAndBobber(ctx, g);
  drawParticles(ctx, g);
  ctx.fillStyle = sky.tint; ctx.fillRect(0, 0, SCENE_W, 720);
  ctx.restore();
}

function drawSky(ctx, g, sky, band) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.top); grad.addColorStop(0.55, sky.mid); grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, SCENE_W, WATER_Y + 2);
  const sunX = band === 0 ? 720 : band === 1 ? 760 : 690;
  const glow = ctx.createRadialGradient(sunX, sky.sunY, 4, sunX, sky.sunY, 150);
  glow.addColorStop(0, 'rgba(255,240,190,0.85)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, sky.sunY - 160, 320, 320);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sky.sunY, band === 1 ? 34 : 42, 0, 7); ctx.fill();
  if (band === 2) {                                   // first stars + lantern moon
    ctx.fillStyle = 'rgba(255,255,240,0.85)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 173) % SCENE_W, y = (i * 67) % 200;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath(); ctx.arc(140, 78, 24, 0, 7); ctx.fill();
    ctx.fillStyle = sky.top;
    ctx.beginPath(); ctx.arc(152, 70, 21, 0, 7); ctx.fill();
  }
  ctx.fillStyle = band === 2 ? 'rgba(70,50,90,0.55)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + g.t * (4 + i)) % (SCENE_W + 240)) - 120;
    const cy = 56 + i * 34;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  // distant birds at dawn and dusk
  if (band !== 1) {
    ctx.strokeStyle = 'rgba(40,40,70,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = 300 + i * 90 + Math.sin(g.t * 0.4 + i) * 12, by = 110 + i * 22;
      const flap = Math.sin(g.t * 6 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx, by - 5, bx, by);
      ctx.quadraticCurveTo(bx, by - 5, bx + 11, by + flap); ctx.stroke();
    }
  }
}

function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.34 - i * 0.08), ty = y - h * (0.14 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - w, ty); ctx.lineTo(x, ty - h * 0.42); ctx.lineTo(x + w, ty);
    ctx.closePath(); ctx.fill();
  }
}

function drawHills(ctx, g, spot, band) {
  const far = band === 2 ? '#4a4470' : '#6fa08e';
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(180, 250, 420, 330);
  ctx.quadraticCurveTo(640, 210, 952, 340);
  ctx.lineTo(952, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = band === 2 ? '#2e3a56' : spot.hill;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.quadraticCurveTo(240, 300, 520, 372);
  ctx.quadraticCurveTo(760, 300, 952, 386);
  ctx.lineTo(952, WATER_Y); ctx.closePath(); ctx.fill();
  const pineColor = band === 2 ? '#1d2c40' : '#24503e';
  for (let i = 0; i < 16; i++) {
    const x = 30 + i * 60 + (i % 3) * 9;
    const y = WATER_Y - 14 - Math.abs(Math.sin(i * 1.7)) * 46;
    pine(ctx, x, y, 44 + (i % 4) * 13, pineColor);
  }
  // the far-shore lantern hut, lit at dusk
  ctx.fillStyle = '#5a4230'; ctx.fillRect(828, 352, 54, 36);
  ctx.fillStyle = '#3d2c20';
  ctx.beginPath(); ctx.moveTo(820, 354); ctx.lineTo(855, 328); ctx.lineTo(890, 354); ctx.closePath(); ctx.fill();
  ctx.fillStyle = band === 1 ? '#bfe0ea' : '#ffd97a';
  ctx.fillRect(846, 364, 16, 15);
  if (band === 2) {
    const glow = ctx.createRadialGradient(854, 371, 2, 854, 371, 46);
    glow.addColorStop(0, 'rgba(255,200,90,0.55)'); glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow; ctx.fillRect(806, 323, 96, 96);
  }
}

function drawWater(ctx, g, spot, band) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  grad.addColorStop(0, spot.shallow); grad.addColorStop(0.35, spot.deep); grad.addColorStop(1, '#07263a');
  ctx.fillStyle = grad; ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);
  // sun glitter path
  const sunX = band === 0 ? 720 : band === 1 ? 760 : 690;
  ctx.fillStyle = band === 2 ? 'rgba(255,170,110,0.35)' : 'rgba(255,246,200,0.4)';
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 8 + i * 11;
    const w = 26 + i * 7 + Math.sin(g.t * 2 + i * 1.7) * 16;
    ctx.fillRect(sunX - w / 2 + Math.sin(i * 2.3) * 18, y, w, 3);
  }
  // moving surface strokes
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const y = WATER_Y + 10 + (i % 6) * 16;
    const x = ((i * 149 + g.t * (14 + i % 5 * 4)) % (SCENE_W + 80)) - 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 3, x + 46, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, WATER_Y - 1, SCENE_W, 2);
  // depth-zone hints while aiming a cast
  if (g.phase === 'ready' || g.phase === 'charging') {
    const zones = [[330, 'SHALLOWS'], [580, 'LILY EDGE'], [800, 'DEEP']];
    ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    for (const [x, label] of zones) {
      ctx.fillStyle = 'rgba(4,34,48,0.35)';
      ctx.beginPath(); ctx.ellipse(x, 452, 96, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(230,250,255,0.85)';
      ctx.fillText(label, x, 457);
    }
  }
  for (const r of g.ripples) {
    ctx.strokeStyle = `rgba(235,252,255,${Math.max(0, r.alpha)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 7); ctx.stroke();
  }
}

function drawUnderwaterLife(ctx, g) {
  // weed beds and stones on the lake floor
  ctx.fillStyle = 'rgba(8,40,44,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.quadraticCurveTo(300, 668, 560, 696);
  ctx.quadraticCurveTo(800, 664, 952, 700); ctx.lineTo(952, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(46,140,110,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = 60 + i * 52, sway = Math.sin(g.t * 1.3 + i) * 9;
    ctx.beginPath(); ctx.moveTo(x, 712);
    ctx.quadraticCurveTo(x + sway, 668, x + sway * 1.6, 632 - (i % 3) * 16); ctx.stroke();
  }
  // ambient fish shadows cruising under the surface
  for (let i = 0; i < 5; i++) {
    const speed = 16 + i * 5;
    const x = ((i * 230 + g.t * speed) % (SCENE_W + 220)) - 110;
    const y = 500 + i * 34 + Math.sin(g.t + i * 2) * 8;
    ctx.fillStyle = 'rgba(6,36,52,0.4)';
    ctx.beginPath(); ctx.ellipse(x, y, 30 - i * 2, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 28 + i * 2, y); ctx.lineTo(x - 44 + i * 2, y - 9); ctx.lineTo(x - 44 + i * 2, y + 9);
    ctx.closePath(); ctx.fill();
  }
  // rising bubbles
  ctx.strokeStyle = 'rgba(220,248,255,0.6)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const x = 120 + ((i * 97) % 780);
    const y = 700 - ((g.t * (22 + i * 3) + i * 61) % 260);
    ctx.beginPath(); ctx.arc(x + Math.sin(g.t * 3 + i) * 4, y, 2 + (i % 3), 0, 7); ctx.stroke();
  }
  // the hooked fish, seen through the water (or leaping clear of it)
  if (g.phase === 'fight' && g.fish) {
    const f = g.fish;
    const leapY = f.leap > 0.55 ? WATER_Y - 10 - (f.leap - 0.55) * 52 : 0;
    const fy = leapY || f.y;
    const L = 74 + f.kg * 13;
    if (!leapY) {  // shadow first, then the fish itself, tinted by depth
      ctx.fillStyle = 'rgba(4,30,46,0.45)';
      ctx.beginPath(); ctx.ellipse(f.x, fy + 26, L * 0.55, 10, 0, 0, 7); ctx.fill();
    }
    drawFish(ctx, f.species, f.x, fy, L, f.runDir, g.t, leapY ? 1 : 0.92);
  }
}

function drawShore(ctx, g, spot) {
  // grassy bank the dock stands on
  ctx.fillStyle = g.spot === 1 ? '#4d7d45' : '#3f7350';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 430);
  ctx.quadraticCurveTo(120, 412, 238, 446);
  ctx.quadraticCurveTo(270, 560, 250, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < 24; i++) ctx.fillRect(8 + (i * 37) % 190, 452 + (i * 53) % 240, 3, 9);
  // willow overhanging the dock
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(24, 452); ctx.quadraticCurveTo(46, 330, 108, 262); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(96, 276); ctx.quadraticCurveTo(160, 238, 224, 252); ctx.stroke();
  ctx.strokeStyle = 'rgba(86,150,90,0.55)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 20; i++) {
    const x = 84 + i * 7.5, sway = Math.sin(g.t * 1.1 + i * 0.7) * 7;
    ctx.beginPath(); ctx.moveTo(x, 238 + (i % 4) * 9);
    ctx.quadraticCurveTo(x + sway, 306, x + sway * 1.5, 362 + (i % 3) * 20); ctx.stroke();
  }
  // wooden dock planks reaching over the water
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(120, 428, 168, 13);
  ctx.fillStyle = '#8d6a46';
  for (let i = 0; i < 6; i++) ctx.fillRect(124 + i * 27, 428, 23, 13);
  ctx.fillStyle = '#5d432c';
  ctx.fillRect(150, 441, 11, 66); ctx.fillRect(262, 441, 11, 84);
  // creel basket + lantern post on the dock
  ctx.fillStyle = '#a87f4a';
  ctx.beginPath(); ctx.moveTo(128, 428); ctx.lineTo(138, 398); ctx.lineTo(172, 398); ctx.lineTo(182, 428); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5c30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(155, 398, 17, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#3c4c66'; ctx.fillRect(282, 356, 6, 74);
  const lit = timeBand(g.minutes) !== 1;
  ctx.fillStyle = lit ? '#ffd97a' : '#cfe4ea';
  ctx.fillRect(274, 336, 22, 24);
  ctx.strokeStyle = '#2c3a4e'; ctx.lineWidth = 3; ctx.strokeRect(274, 336, 22, 24);
  if (lit) {
    const glow = ctx.createRadialGradient(285, 348, 2, 285, 348, 70);
    glow.addColorStop(0, 'rgba(255,205,95,0.6)'); glow.addColorStop(1, 'rgba(255,205,95,0)');
    ctx.fillStyle = glow; ctx.fillRect(212, 275, 146, 146);
  }
  // reeds + lily pads, thicker at the shallows
  const reedCount = g.spot === 1 ? 30 : 10;
  const reedStart = g.spot === 1 ? 330 : 742;
  ctx.strokeStyle = '#2f7d55'; ctx.lineWidth = 3.6;
  for (let i = 0; i < reedCount; i++) {
    const x = reedStart + i * (g.spot === 1 ? 16 : 19) + (i % 3) * 5;
    if (x > 930) break;
    const sway = Math.sin(g.t * 1.4 + i) * 6;
    const top = 372 - (i % 4) * 11;
    ctx.beginPath(); ctx.moveTo(x, 452);
    ctx.quadraticCurveTo(x + sway, 408, x + sway * 1.4, top); ctx.stroke();
    ctx.fillStyle = '#6e4f2a';
    ctx.fillRect(x + sway * 1.4 - 3, top - 8, 6, 16);
  }
  for (let i = 0; i < 7; i++) {
    const x = 430 + i * 68, y = 438 + (i % 3) * 15 + Math.sin(g.t * 1.6 + i) * 2;
    ctx.fillStyle = '#2e8a5e';
    ctx.beginPath(); ctx.ellipse(x, y, 25, 8, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = '#f2a7c3';
      for (let p = 0; p < 5; p++) {
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(p * 1.26) * 6, y - 6 + Math.sin(p * 1.26) * 3, 6, 4, p, 0, 7);
        ctx.fill();
      }
    }
  }
  void spot;
}

export function rodTip(g) {
  const bend = g.phase === 'fight' && g.fish ? g.fish.tension * 46
    : g.phase === 'charging' ? -g.power * 34 : Math.sin(g.t * 1.4) * 4;
  const lean = (g.lean || 0) * 26;
  return { x: 238 + lean + bend * 0.4, y: 268 + bend };
}

function drawAnglerAndRod(ctx, g) {
  const x = 196, y = 428;
  ctx.fillStyle = 'rgba(6,30,40,0.3)';
  ctx.beginPath(); ctx.ellipse(x + 8, y + 4, 34, 7, 0, 0, 7); ctx.fill();
  // legs, coat, scarf, hat — a small figure with a big job
  ctx.strokeStyle = '#33455e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 52); ctx.lineTo(x - 9, y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y - 52); ctx.lineTo(x + 17, y - 2); ctx.stroke();
  ctx.fillStyle = '#c65b3a';
  ctx.beginPath();
  ctx.moveTo(x - 17, y - 46); ctx.quadraticCurveTo(x - 20, y - 104, x, y - 112);
  ctx.quadraticCurveTo(x + 21, y - 104, x + 18, y - 46);
  ctx.quadraticCurveTo(x, y - 36, x - 17, y - 46); ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x + 2, y - 126, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9c44a';
  ctx.beginPath(); ctx.ellipse(x + 2, y - 136, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 2, y - 138, 15, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#2e7d8c'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 110); ctx.quadraticCurveTo(x + 12, y - 102, x + 16, y - 88); ctx.stroke();
  // arms to the rod grip
  ctx.strokeStyle = '#c65b3a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 8, y - 96); ctx.lineTo(x + 38, y - 74); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y - 88); ctx.lineTo(x + 30, y - 62); ctx.stroke();
  // the rod, bending with the fight
  const tip = rodTip(g);
  const grip = { x: x + 30, y: y - 66 };
  ctx.strokeStyle = g.equipped.rod === 'lanternrod' ? '#8a6a34' : '#6e4f2a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 12);
  ctx.quadraticCurveTo(grip.x + 44, grip.y - 62, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,248,255,0.75)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const px = grip.x + (tip.x - grip.x) * i / 3.4, py = grip.y + (tip.y - grip.y) * i / 3.4 - i * 7;
    ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.stroke();
  }
  if (g.equipped.rod === 'lanternrod') {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(tip.x, tip.y, 5, 0, 7); ctx.fill();
  }
}

function drawLineAndBobber(ctx, g) {
  const tip = rodTip(g);
  ctx.strokeStyle = 'rgba(245,252,255,0.92)';
  ctx.lineWidth = g.phase === 'fight' && g.fish && g.fish.tension > 0.75 ? 2.6 : 1.7;
  if (g.phase === 'flying' && g.bobber) {
    const t = g.bobber.flyT;
    const bx = g.bobber.fromX + (g.bobber.x - g.bobber.fromX) * t;
    const by = g.bobber.fromY + (WATER_Y - g.bobber.fromY) * t - Math.sin(t * Math.PI) * 130;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) - 40, bx, by); ctx.stroke();
    drawBobber(ctx, bx, by, 0);
  } else if ((g.phase === 'waiting' || g.phase === 'bite') && g.bobber) {
    const dip = g.bobber.dip * 17;
    const by = WATER_Y - 4 + dip + Math.sin(g.t * 2.4) * 2.5;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + g.bobber.x) / 2, Math.max(tip.y, by) + 56, g.bobber.x, by - 8); ctx.stroke();
    drawBobber(ctx, g.bobber.x, by, g.bobber.dip);
    if (g.phase === 'bite') {
      const pulse = 1 + Math.sin(g.t * 16) * 0.16;
      ctx.fillStyle = '#ffdf4d';
      ctx.strokeStyle = '#8a4a00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(g.bobber.x, by - 58, 23 * pulse, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a2e00'; ctx.font = '900 34px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', g.bobber.x, by - 46);
      ctx.strokeStyle = 'rgba(255,223,77,0.9)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(g.bobber.x, WATER_Y + 4, 44 * pulse, 11 * pulse, 0, 0, 7); ctx.stroke();
    }
  } else if (g.phase === 'fight' && g.fish) {
    const f = g.fish;
    const leapY = f.leap > 0.55 ? WATER_Y - 10 - (f.leap - 0.55) * 52 : 0;
    const fy = leapY || f.y;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, 60 - f.tension * 72);
    ctx.quadraticCurveTo((tip.x + f.x) / 2, (tip.y + fy) / 2 + sag, f.x + f.runDir * 52, fy - 4);
    ctx.stroke();
  } else if (g.phase === 'charging') {
    // aim arc preview: where this power lands
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([5, 7]); ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const lx = 250 + Math.min(1, 0.18 + g.power * 0.78) * 640;
      const px = tip.x + (lx - tip.x) * t;
      const py = tip.y + (WATER_Y - tip.y) * t - Math.sin(t * Math.PI) * 130;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawBobber(ctx, x, y, dip) {
  ctx.fillStyle = '#e8452e';
  ctx.beginPath(); ctx.arc(x, y, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff7ea';
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#33455e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 22 + dip * 8); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x, y - 24 + dip * 8, 4.5, 0, 7); ctx.fill();
}

function drawParticles(ctx, g) {
  ctx.fillStyle = 'rgba(240,253,255,0.92)';
  for (const p of g.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
