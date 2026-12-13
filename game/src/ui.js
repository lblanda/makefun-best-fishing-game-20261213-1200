// Everything that is not water: the day panel, tension meter, catch card,
// log book and tackle shop. The panel sits BESIDE the lake, never over it.

import { BAND_NAMES, DAY_GOAL, GEAR, SPOTS, SPECIES, clockText, timeBand } from './config.js';
import { dayGrade, dayWorth, gearOf, unsoldValue } from './world.js';
import { drawFish, starsText } from './fish-art.js';

const PANEL_X = 952;
const INK = '#eaf6f8', DIM = '#9fc3cc', GOLD = '#ffd94d', CARD = 'rgba(10,42,56,0.92)';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = CARD;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(160,220,230,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function text(ctx, s, x, y, size, color = INK, weight = 600, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

export function drawUI(ctx, g) {
  drawTopBar(ctx, g);
  drawSidePanel(ctx, g);
  drawBottomHint(ctx, g);
  if (g.phase === 'charging') drawPowerMeter(ctx, g);
  if (g.phase === 'fight' && g.fish) drawTensionMeter(ctx, g);
  if ((g.phase === 'caught' || g.phase === 'escaped') && g.catchCard) drawCatchCard(ctx, g);
  if (g.phase === 'shop') drawShop(ctx, g);
  if (g.phase === 'log') drawLogBook(ctx, g);
  if (g.phase === 'dayend') drawDayEnd(ctx, g);
  if (g.help && g.phase === 'ready') drawHelp(ctx, g);
  if (g.paused) {
    ctx.fillStyle = 'rgba(4,20,30,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    text(ctx, 'PAUSED — P to resume', 640, 370, 40, INK, 800, 'center');
  }
}

function drawTopBar(ctx, g) {
  panel(ctx, 14, 12, 924, 58, 14);
  text(ctx, 'LANTERNMERE', 32, 40, 24, GOLD, 900);
  text(ctx, 'one good day of fishing', 32, 60, 13, DIM, 600);
  const band = BAND_NAMES[timeBand(g.minutes)];
  text(ctx, `${clockText(g.minutes)}  ${band}`, 330, 48, 27, INK, 800);
  // day progress sun-track
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(330, 56, 170, 7, 4); ctx.fill();
  const frac = Math.min(1, (g.minutes - 360) / 840);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.roundRect(330, 56, 170 * frac, 7, 4); ctx.fill();
  text(ctx, `🐟 Caught ${g.log.length}`, 540, 48, 24, INK, 800);
  text(ctx, `Creel ${unsoldValue(g)} shells`, 540, 66, 14, DIM, 600);
  text(ctx, `Day worth ${dayWorth(g)} / ${DAY_GOAL}`, 716, 48, 22, dayWorth(g) >= DAY_GOAL ? '#8df0a8' : INK, 800);
  text(ctx, `Purse ${g.coins} shells`, 716, 66, 14, DIM, 600);
}

function drawSidePanel(ctx, g) {
  ctx.fillStyle = '#0a2a38'; ctx.fillRect(PANEL_X, 0, 328, 720);
  ctx.fillStyle = 'rgba(255,217,77,0.9)'; ctx.fillRect(PANEL_X, 0, 3, 720);
  const x = PANEL_X + 20;
  text(ctx, 'WHERE TO FISH', x, 38, 15, GOLD, 900);
  SPOTS.forEach((s, i) => {
    const y = 52 + i * 52;
    ctx.fillStyle = i === g.spot ? 'rgba(255,217,77,0.2)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(x, y, 288, 44, 10); ctx.fill();
    if (i === g.spot) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, `${s.key}  ${s.name}`, x + 12, y + 20, 17, i === g.spot ? GOLD : INK, 800);
    text(ctx, s.note, x + 12, y + 37, 12.5, DIM, 600);
  });
  text(ctx, 'YOUR TACKLE', x, 238, 15, GOLD, 900);
  const rows = [['rod', 'Rod'], ['line', 'Line'], ['bait', 'Bait']];
  rows.forEach(([slot, label], i) => {
    const item = gearOf(g, slot);
    text(ctx, label, x, 264 + i * 24, 14, DIM, 700);
    text(ctx, item.name, x + 52, 264 + i * 24, 15, INK, 800);
    text(ctx, item.note, x + 288, 264 + i * 24, 11.5, DIM, 600, 'right');
  });
  text(ctx, 'DAY LOG — what the day is worth', x, 362, 15, GOLD, 900);
  const recent = g.log.slice(-6).reverse();
  if (!recent.length) {
    text(ctx, 'No fish yet. The lake is patient.', x, 390, 14, DIM, 600);
    text(ctx, 'First catch goes here, counted.', x, 412, 14, DIM, 600);
  }
  recent.forEach((e, i) => {
    const y = 372 + i * 40;
    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    ctx.beginPath(); ctx.roundRect(x, y, 288, 34, 8); ctx.fill();
    drawFish(ctx, e.species, x + 34, y + 17, 46, 1, g.t + i, e.sold ? 0.45 : 1);
    text(ctx, e.species.name, x + 66, y + 15, 14.5, INK, 800);
    text(ctx, `${e.kg.toFixed(2)} kg · ${SPOTS[e.spot].name}`, x + 66, y + 29, 11.5, DIM, 600);
    text(ctx, e.sold ? 'sold' : `${e.value} sh`, x + 278, y + 22, 15, e.sold ? DIM : GOLD, 800, 'right');
  });
  const logBottom = 372 + Math.max(1, recent.length) * 40 + 8;
  text(ctx, `Total caught ${g.log.length} · best ${g.bestKg ? g.bestKg.toFixed(2) + ' kg' : '—'} · lost ${g.lost}`,
    x, Math.min(640, logBottom + 14), 13, DIM, 700);
  text(ctx, 'B shop · L log book · 1/2/3 spots', x, 672, 13.5, INK, 700);
  text(ctx, 'SPACE cast / strike / reel · A,D lean', x, 694, 13.5, INK, 700);
}

function drawBottomHint(ctx, g) {
  if (['shop', 'log', 'dayend'].includes(g.phase)) return;
  panel(ctx, 14, 648, 924, 58, 14);
  const urgent = g.phase === 'bite' || (g.phase === 'fight' && g.fish?.surging > 0);
  text(ctx, g.message, 476, 684, urgent ? 25 : 21, urgent ? GOLD : INK, urgent ? 900 : 700, 'center');
}

function drawPowerMeter(ctx, g) {
  panel(ctx, 300, 556, 380, 76, 14);
  text(ctx, 'CAST POWER — release to throw', 490, 582, 16, GOLD, 900, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(326, 592, 328, 22, 11); ctx.fill();
  const grad = ctx.createLinearGradient(326, 0, 654, 0);
  grad.addColorStop(0, '#57d38c'); grad.addColorStop(0.62, '#ffd94d'); grad.addColorStop(1, '#ff7a4d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(326, 592, 328 * g.power, 22, 11); ctx.fill();
  const depth = g.power < 0.36 ? 'SHALLOWS' : g.power < 0.72 ? 'LILY EDGE' : 'DEEP WATER';
  text(ctx, depth, 490, 608, 14, '#12303e', 900, 'center');
}

function drawTensionMeter(ctx, g) {
  const f = g.fish;
  const cap = gearOf(g, 'line').tension;
  panel(ctx, 250, 536, 480, 102, 14);
  const surging = f.surging > 0;
  text(ctx, surging ? '⚠ IT SURGES — EASE OFF!' : `LINE TENSION · ${f.species.name}`,
    490, 562, 18, surging ? '#ff9a6b' : GOLD, 900, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath(); ctx.roundRect(276, 572, 428, 24, 12); ctx.fill();
  const frac = Math.min(1, f.tension / cap);
  const grad = ctx.createLinearGradient(276, 0, 704, 0);
  grad.addColorStop(0, '#57d38c'); grad.addColorStop(0.6, '#ffd94d'); grad.addColorStop(1, '#ff4d4d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(276, 572, 428 * frac, 24, 12); ctx.fill();
  ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(700, 568); ctx.lineTo(700, 600); ctx.stroke();
  text(ctx, 'SNAP', 700, 566, 11, '#ff8a8a', 900, 'right');
  // distance-to-dock bar
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(276, 604, 428, 7, 4); ctx.fill();
  ctx.fillStyle = '#7fd4ea';
  ctx.beginPath(); ctx.roundRect(276, 604, 428 * (1 - f.dist), 7, 4); ctx.fill();
  text(ctx, 'hold SPACE to reel · release in a surge · A/D lean against its run', 490, 630, 13.5, DIM, 700, 'center');
}

function drawCatchCard(ctx, g) {
  const c = g.catchCard;
  panel(ctx, 252, 128, 476, 330, 20);
  if (c.lost) {
    text(ctx, 'IT GOT AWAY', 490, 176, 32, '#ff9a6b', 900, 'center');
    drawFish(ctx, c.species, 490, 262, 210, -1, g.t, 0.75);
    text(ctx, `a ${c.species.name}, about ${c.kg.toFixed(2)} kg`, 490, 356, 20, INK, 700, 'center');
    text(ctx, 'SPACE to cast again', 490, 424, 17, GOLD, 800, 'center');
    return;
  }
  text(ctx, `CAUGHT!  #${c.count} today`, 490, 172, 32, GOLD, 900, 'center');
  // splash ring behind the fish
  ctx.strokeStyle = 'rgba(160,230,245,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(490, 292, 168, 34, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(490, 292, 120, 23, 0, 0, 7); ctx.stroke();
  drawFish(ctx, c.species, 490, 258, 240, 1, g.t);
  text(ctx, c.species.name, 490, 352, 30, INK, 900, 'center');
  text(ctx, `${starsText(c.species.stars)}   ${c.kg.toFixed(2)} kg   ·   ${c.value} shells`, 490, 382, 20, GOLD, 800, 'center');
  text(ctx, c.species.blurb, 490, 410, 15, DIM, 600, 'center');
  text(ctx, 'SPACE to keep fishing · B to sell & upgrade', 490, 438, 15, INK, 700, 'center');
}

function drawShop(ctx, g) {
  ctx.fillStyle = 'rgba(4,22,32,0.62)'; ctx.fillRect(0, 0, 952, 720);
  panel(ctx, 56, 84, 840, 556, 20);
  text(ctx, 'TACKLE SHOP — sell the creel, upgrade the cast', 476, 128, 27, GOLD, 900, 'center');
  text(ctx, `Purse ${g.coins} shells · creel worth ${unsoldValue(g)} shells · day worth ${dayWorth(g)} / ${DAY_GOAL}`,
    476, 156, 17, INK, 700, 'center');
  const slots = [['rod', 'RODS — cast farther'], ['line', 'LINES — hold more tension'], ['bait', 'BAIT — bites sooner, rarer fish']];
  slots.forEach(([slot, label], si) => {
    const y = 186 + si * 128;
    text(ctx, label, 92, y, 15, DIM, 900);
    GEAR.filter((i) => i.slot === slot).forEach((item, ii) => {
      const x = 92 + ii * 262;
      const equipped = g.equipped[slot] === item.id;
      const owned = g.owned[item.id];
      ctx.fillStyle = equipped ? 'rgba(255,217,77,0.18)' : 'rgba(255,255,255,0.06)';
      ctx.beginPath(); ctx.roundRect(x, y + 12, 248, 92, 12); ctx.fill();
      if (equipped) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke(); }
      text(ctx, item.name, x + 14, y + 40, 18, equipped ? GOLD : INK, 900);
      text(ctx, item.note, x + 14, y + 62, 13, DIM, 600);
      const tag = equipped ? 'EQUIPPED' : owned ? 'owned — click to equip' : `${item.price} shells`;
      text(ctx, tag, x + 14, y + 88, 15, owned ? '#8df0a8' : GOLD, 800);
    });
  });
  text(ctx, 'S sell whole creel · click a card to buy/equip · B or Esc to close', 476, 616, 16, INK, 700, 'center');
}

function drawLogBook(ctx, g) {
  ctx.fillStyle = 'rgba(4,22,32,0.62)'; ctx.fillRect(0, 0, 952, 720);
  panel(ctx, 56, 84, 840, 556, 20);
  text(ctx, 'THE LAKE BOOK — every species, every catch', 476, 128, 27, GOLD, 900, 'center');
  text(ctx, `Caught ${g.log.length} fish · day worth ${dayWorth(g)} shells · goal ${DAY_GOAL}`, 476, 156, 17, INK, 700, 'center');
  SPECIES.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 92 + col * 262, y = 182 + row * 138;
    const mine = g.log.filter((e) => e.species.id === s.id);
    const best = mine.reduce((m, e) => Math.max(m, e.kg), 0);
    ctx.fillStyle = mine.length ? 'rgba(255,217,77,0.13)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x, y, 248, 124, 12); ctx.fill();
    drawFish(ctx, s, x + 124, y + 42, 130, 1, g.t + i, mine.length ? 1 : 0.38);
    text(ctx, s.name, x + 124, y + 86, 16, mine.length ? INK : DIM, 900, 'center');
    text(ctx, mine.length ? `×${mine.length} · best ${best.toFixed(2)} kg · ${starsText(s.stars)}`
      : `not caught yet · ${starsText(s.stars)}`, x + 124, y + 108, 13, mine.length ? GOLD : DIM, 700, 'center');
  });
  text(ctx, 'Spot, hour and cast depth decide what bites. L or Esc to close.', 476, 616, 16, INK, 700, 'center');
}

function drawDayEnd(ctx, g) {
  ctx.fillStyle = 'rgba(6,18,36,0.66)'; ctx.fillRect(0, 0, 952, 720);
  panel(ctx, 176, 108, 600, 480, 22);
  const [grade, line] = dayGrade(g);
  text(ctx, '🌙 LANTERNS LIT — DAY DONE', 476, 162, 25, GOLD, 900, 'center');
  text(ctx, grade, 476, 208, 40, INK, 900, 'center');
  text(ctx, line, 476, 240, 17, DIM, 600, 'center');
  const best = g.log.reduce((m, e) => (e.kg > (m?.kg || 0) ? e : m), null);
  if (best) {
    drawFish(ctx, best.species, 476, 318, 230, 1, g.t);
    text(ctx, `best fish: ${best.species.name}, ${best.kg.toFixed(2)} kg`, 476, 392, 18, INK, 800, 'center');
  }
  text(ctx, `caught ${g.log.length} · lost ${g.lost} · casts ${g.casts}`, 476, 432, 19, INK, 700, 'center');
  text(ctx, `day worth ${dayWorth(g)} shells (goal ${DAY_GOAL}) · purse ${g.coins}`, 476, 464, 19,
    dayWorth(g) >= DAY_GOAL ? '#8df0a8' : GOLD, 800, 'center');
  text(ctx, 'R — fish another day', 476, 528, 20, GOLD, 900, 'center');
}

function drawHelp(ctx, g) {
  panel(ctx, 236, 150, 480, 300, 20);
  text(ctx, 'HOW TO FISH LANTERNMERE', 476, 192, 24, GOLD, 900, 'center');
  const lines = [
    '1 · HOLD SPACE to charge, release to cast.',
    '   Farther casts reach deeper, heavier fish.',
    '2 · Little bobber dips are nibbles — WAIT.',
    '   Strike with SPACE only when it PLUNGES.',
    '3 · HOLD SPACE to reel. Ease off in a surge',
    '   or the line snaps. A/D lean against its run.',
    '4 · Sell in the shop (B), buy better tackle,',
    '   try all 3 spots as the light changes.',
    `Goal: a day worth ${DAY_GOAL} shells by 20:00.`,
  ];
  lines.forEach((l, i) => text(ctx, l, 276, 228 + i * 24, 16.5, i === 8 ? GOLD : INK, i === 8 ? 900 : 600));
  void g;
}
