// Lanternmere entry point: canvas, game loop, and staged screenshot scenes.
// ?shot=cover|fight|shop|dusk drives the real game into a real state for photos.

import { SPECIES } from './config.js';
import { drawScene } from './render.js';
import { drawUI } from './ui.js';
import { attachInput, makeInput } from './input.js';
import { newDay, spawnSplash, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;

let g = newDay(seed);
const input = makeInput();
attachInput(canvas, g, input, { restart: () => { g = newDay(); attachInput(canvas, g, input, { restart: () => {} }); } });

function seedLog(g, entries) {
  for (const [id, kg, spot, band, sold] of entries) {
    const species = SPECIES.find((s) => s.id === id);
    const value = Math.max(2, Math.round(species.price * (0.45 + kg / species.kg[1])));
    g.log.push({ species, kg, value, spot, band, sold });
    g.bestKg = Math.max(g.bestKg, kg);
  }
}

function stageShot(name) {
  g.help = false;
  if (name === 'cover') {
    // Mid-morning at the dock: a Lantern Pike leaping on the line, day already worth fishing.
    g.minutes = 10 * 60 + 24; g.spot = 0; g.coins = 86; g.soldToday = 24;
    seedLog(g, [['perch', 0.82, 0, 0, true], ['bream', 1.34, 0, 0, true],
      ['trout', 1.62, 0, 1, false], ['perch', 0.64, 0, 1, false],
      ['carp', 2.85, 0, 1, false], ['minnow', 0.21, 0, 1, false], ['bream', 1.05, 0, 1, false]]);
    const pike = SPECIES.find((s) => s.id === 'pike');
    g.phase = 'fight'; g.casts = 11; g.hooked = 8; g.lost = 1;
    g.fish = { species: pike, kg: 3.4, value: 74, dist: 0.24, tension: 0.68, slackT: 0, strainT: 0,
      runDir: 1, runT: 1, surgeT: 9, surging: 0, x: 505, y: 486, leap: 0.97, stamina: 1 };
    g.message = 'It leaps! Keep the tension in the gold — not the red.';
    spawnSplash(g, 505, 408, 34);
  } else if (name === 'fight') {
    // Dusk at the deep hole: a Moonwhisker surging, line near snapping.
    g.minutes = 18 * 60 + 42; g.spot = 2; g.coins = 132; g.soldToday = 118;
    g.equipped = { rod: 'ash', line: 'silk', bait: 'grub' };
    g.owned = { willow: true, twine: true, crumb: true, ash: true, silk: true, grub: true };
    seedLog(g, [['trout', 2.1, 2, 0, true], ['pike', 3.9, 2, 1, true],
      ['carp', 3.4, 2, 1, false], ['eel', 1.8, 1, 1, false], ['bream', 1.5, 2, 1, false],
      ['trout', 1.4, 2, 2, false], ['perch', 0.9, 2, 2, false], ['pike', 2.6, 2, 2, false]]);
    const cat = SPECIES.find((s) => s.id === 'catfish');
    g.phase = 'fight'; g.casts = 16; g.hooked = 10; g.lost = 2;
    g.fish = { species: cat, kg: 5.6, value: 96, dist: 0.52, tension: 1.12, slackT: 0, strainT: 0,
      runDir: -1, runT: 1, surgeT: 9, surging: 0.7, x: 580, y: 520, leap: 0, stamina: 1 };
    g.message = '⚠ IT SURGES — EASE OFF!';
    spawnSplash(g, 580, 408, 26);
  } else if (name === 'shop') {
    g.minutes = 13 * 60 + 5; g.spot = 1; g.coins = 148; g.soldToday = 92;
    g.equipped = { rod: 'ash', line: 'twine', bait: 'grub' };
    g.owned = { willow: true, twine: true, crumb: true, ash: true, grub: true };
    seedLog(g, [['eel', 2.2, 1, 0, true], ['perch', 0.7, 1, 0, true],
      ['carp', 3.1, 1, 1, false], ['bream', 1.2, 1, 1, false], ['eel', 1.4, 1, 1, false],
      ['minnow', 0.3, 1, 1, false], ['pike', 2.9, 1, 1, false]]);
    g.prevPhase = 'ready'; g.phase = 'shop'; g.casts = 13; g.lost = 1;
    g.message = 'Sell the creel, then the Silk Line is yours.';
  } else if (name === 'dusk') {
    // Dawn in the reed shallows, bobber plunging: the strike moment.
    g.minutes = 7 * 60 + 12; g.spot = 1; g.coins = 64; g.soldToday = 38;
    g.equipped = { rod: 'willow', line: 'silk', bait: 'grub' };
    g.owned = { willow: true, twine: true, crumb: true, silk: true, grub: true };
    seedLog(g, [['perch', 0.95, 1, 0, true], ['minnow', 0.28, 1, 0, true],
      ['bream', 1.44, 1, 0, false], ['eel', 1.1, 1, 0, false], ['perch', 0.58, 1, 0, false]]);
    g.phase = 'bite'; g.biteWindow = 0.9; g.casts = 8; g.lost = 0;
    g.bobber = { x: 640, depth: 1, dip: 1, flyT: 1, fromX: 238, fromY: 268 };
    g.message = 'IT PLUNGED — STRIKE NOW! (SPACE)';
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
let statusT = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  g.lean = input.lean;
  if (!shot) updateWorld(g, dt, input);
  else { g.t += dt; }                       // staged photos stay in their moment
  const sx = canvas.width / 1280, sy = canvas.height / 720;
  ctx.setTransform(sx, 0, 0, sy, 0, 0);
  ctx.fillStyle = '#0b1d26'; ctx.fillRect(0, 0, 1280, 720);
  drawScene(ctx, g);
  drawUI(ctx, g);
  statusT += dt;
  if (statusT > 0.6) {
    statusT = 0;
    status.textContent = `${g.phase}. ${g.message} Caught ${g.log.length} fish.`;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
