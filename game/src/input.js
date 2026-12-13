// Keyboard and mouse, mapped onto the one-button reading game.
// SPACE (or mouse hold) charges / strikes / reels; A,D or arrows lean.

import { unlockAudio, toggleMute } from './audio.js';
import { buyOrEquip, closePanel, openPanel, pressAction, releaseCast, sellAll, startCharge, switchSpot } from './world.js';
import { GEAR } from './config.js';

export function makeInput() {
  return { held: false, reeling: false, lean: 0, keys: new Set() };
}

export function attachInput(canvas, g, input, hooks) {
  const press = () => {
    unlockAudio();
    if (g.phase === 'ready') startCharge(g);
    else if (['waiting', 'bite', 'caught', 'escaped'].includes(g.phase)) pressAction(g);
    input.held = true;
    input.reeling = g.phase === 'fight';
  };
  const release = () => {
    if (g.phase === 'charging') releaseCast(g);
    input.held = false;
    input.reeling = false;
  };

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    input.keys.add(k);
    unlockAudio();
    if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
    else if (k === '1' || k === '2' || k === '3') switchSpot(g, Number(k) - 1);
    else if (k === 'b') openPanel(g, 'shop');
    else if (k === 'l') openPanel(g, 'log');
    else if (k === 's' && g.phase === 'shop') sellAll(g);
    else if (k === 'escape') closePanel(g);
    else if (k === 'p') g.paused = !g.paused;
    else if (k === 'm') toggleMute();
    else if (k === 'h') g.help = !g.help;
    else if (k === 'r' && g.phase === 'dayend') hooks.restart();
    updateLean(input);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    input.keys.delete(k);
    if (k === ' ' || k === 'enter') release();
    updateLean(input);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toScene(canvas, e);
    unlockAudio();
    if (g.phase === 'shop') return shopClick(g, p);
    if (p.x > 952) return sideClick(g, p);
    press();
  });
  window.addEventListener('pointerup', () => release());
  canvas.addEventListener('pointermove', (e) => {
    const p = toScene(canvas, e);
    g.aim = Math.max(0, Math.min(1, p.x / 952));
  });
}

function updateLean(input) {
  const left = input.keys.has('a') || input.keys.has('arrowleft');
  const right = input.keys.has('d') || input.keys.has('arrowright');
  input.lean = left ? -1 : right ? 1 : 0;
}

export function toScene(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 720 };
}

function sideClick(g, p) {
  for (let i = 0; i < 3; i++) {
    const y = 52 + i * 52;
    if (p.y >= y && p.y <= y + 44) return switchSpot(g, i);
  }
}

function shopClick(g, p) {
  const slots = ['rod', 'line', 'bait'];
  slots.forEach((slot, si) => {
    const y = 186 + si * 128;
    GEAR.filter((i) => i.slot === slot).forEach((item, ii) => {
      const x = 92 + ii * 262;
      if (p.x >= x && p.x <= x + 248 && p.y >= y + 12 && p.y <= y + 104) buyOrEquip(g, item);
    });
  });
}
