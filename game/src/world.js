// The day on the lake: state machine for cast -> wait -> bite -> fight -> catch,
// plus the log, the purse and the shop. Rendering reads this; input drives it.

import { DAY_START, DAY_END, DAY_GOAL, GEAR, SPOTS, pickSpecies, rollWeight, fishValue, timeBand } from './config.js';
import { sfx } from './audio.js';

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newDay(seed = (Math.random() * 1e9) | 0) {
  return {
    seed, rand: makeRng(seed),
    minutes: DAY_START, spot: 0,
    phase: 'ready',            // ready | charging | flying | waiting | bite | fight | caught | escaped | shop | log | dayend
    prevPhase: 'ready',
    power: 0, powerDir: 1, aim: 0.55,
    bobber: null,              // {x, depth, dip, ripple}
    waitT: 0, biteAt: 0, nibbles: [], biteWindow: 0,
    fish: null,                // hooked fish + fight numbers
    message: 'Hold SPACE to charge your cast — release to throw.',
    messageT: 0,
    coins: 40, earnedToday: 0, soldToday: 0,
    log: [],                   // {species, kg, value, spot, band, sold}
    owned: { willow: true, twine: true, crumb: true },
    equipped: { rod: 'willow', line: 'twine', bait: 'crumb' },
    casts: 0, hooked: 0, lost: 0, bestKg: 0,
    paused: false, help: true, t: 0, shake: 0,
    catchCard: null, shopCursor: 0, lean: 0,
    particles: [], ripples: [], floaters: [],
  };
}

export const gearOf = (g, slot) => GEAR.find((x) => x.id === g.equipped[slot]);
export const unsoldValue = (g) => g.log.filter((e) => !e.sold).reduce((s, e) => s + e.value, 0);
export const dayWorth = (g) => g.soldToday + unsoldValue(g);

function say(g, text) { g.message = text; g.messageT = 0; }

export function startCharge(g) {
  if (g.phase !== 'ready') return;
  g.phase = 'charging'; g.power = 0; g.powerDir = 1; g.help = false;
}

export function releaseCast(g) {
  if (g.phase !== 'charging') return;
  const rod = gearOf(g, 'rod');
  const dist = 0.18 + g.power * 0.78 * rod.cast;          // 0..~1.2 of the scene
  const x = 250 + Math.min(1, dist) * 640;
  const depth = dist < 0.45 ? 0 : dist < 0.78 ? 1 : 2;   // near / mid / far water
  g.bobber = { x, depth, dip: 0, flyT: 0, fromX: 238, fromY: 268 };
  g.phase = 'flying'; g.casts++;
  g.minutes += 4;
  sfx.cast();
  say(g, depth === 2 ? 'A long cast into the deep water…' : depth === 1 ? 'Out past the lily pads…' : 'A gentle cast in the shallows…');
}

function scheduleBite(g) {
  const bait = gearOf(g, 'bait');
  const base = 2.2 + g.rand() * 4.5;
  g.biteAt = base / bait.bite;
  g.waitT = 0;
  g.nibbles = [];
  const n = 1 + Math.floor(g.rand() * 3);
  for (let i = 0; i < n; i++) g.nibbles.push({ at: g.biteAt * (0.25 + 0.6 * g.rand()), done: false });
  g.nibbles.sort((a, b) => a.at - b.at);
}

export function pressAction(g) {
  // One button, read differently by phase — that reading IS the game.
  if (g.phase === 'waiting') {
    say(g, 'Too soon! You scared it off. Wait for the bobber to plunge.');
    g.phase = 'ready'; g.bobber = null; sfx.escape();
    return;
  }
  if (g.phase === 'bite') return hookFish(g);
  if (g.phase === 'caught' || g.phase === 'escaped') {
    g.phase = g.minutes >= DAY_END ? 'dayend' : 'ready';
    g.catchCard = null; g.fish = null; g.bobber = null;
    if (g.phase === 'dayend') sfx.dayEnd();
    else say(g, 'Cast again — the light is changing.');
  }
}

function hookFish(g) {
  const band = timeBand(g.minutes);
  const bait = gearOf(g, 'bait');
  const species = pickSpecies(g.spot, band, g.bobber.depth, bait.rare, g.rand);
  const kg = rollWeight(species, g.rand);
  g.fish = {
    species, kg, value: fishValue(species, kg),
    dist: 0.55 + g.bobber.depth * 0.2,     // 1 = far, 0 = at the dock
    tension: 0.35, slackT: 0, strainT: 0,
    runDir: g.rand() < 0.5 ? -1 : 1, runT: 0, surgeT: 1.6 + g.rand() * 2, surging: 0,
    x: g.bobber.x, y: 470 + g.bobber.depth * 55, leap: 0, stamina: 1,
  };
  g.phase = 'fight'; g.hooked++;
  g.shake = 0.35;
  sfx.hook();
  say(g, `Hooked! Something ${kg > 2 ? 'heavy' : 'lively'} — reel with SPACE, ease off when it surges!`);
  spawnSplash(g, g.fish.x, 408, 26);
}

export function updateFight(g, dt, reeling, lean) {
  const f = g.fish; if (!f) return;
  const line = gearOf(g, 'line');
  const cap = line.tension;
  f.runT -= dt; f.surgeT -= dt;
  if (f.runT <= 0) { f.runDir = g.rand() < 0.5 ? -1 : 1; f.runT = 0.9 + g.rand() * 1.4; }
  if (f.surgeT <= 0 && f.surging <= 0) {
    f.surging = 0.85; f.surgeT = 2.2 + g.rand() * 2.4; sfx.surge();
    spawnSplash(g, f.x, 408, 18);
  }
  if (f.surging > 0) f.surging -= dt;
  const surge = f.surging > 0 ? 1 : 0;
  const leanHelp = lean === -f.runDir ? 0.16 : lean === f.runDir ? -0.1 : 0;
  if (reeling) {
    f.dist -= dt * (0.16 - f.species.fight * 0.035) * (surge ? 0.35 : 1);
    f.tension += dt * (0.38 * f.species.fight + surge * 1.05 - leanHelp);
    f.slackT = 0;
    if (Math.random() < 0.5) sfx.reel();
  } else {
    f.tension -= dt * (0.55 + leanHelp);
    f.dist += dt * 0.045 * f.species.fight * (surge ? 2.2 : 1);
    if (f.tension < 0.14) { f.slackT += dt; } else f.slackT = 0;
  }
  f.tension = Math.max(0.04, Math.min(1.25, f.tension));
  f.dist = Math.max(0, Math.min(1.05, f.dist));
  f.x = 268 + f.dist * 600 + Math.sin(g.t * 2.1) * 14 + f.runDir * surge * 26;
  f.y = 452 + f.dist * 120 + Math.sin(g.t * 3.2) * 12;
  f.leap = f.dist < 0.34 ? Math.max(0, Math.sin(g.t * 2.6)) : 0;
  if (Math.random() < dt * 6) spawnSplash(g, f.x, 408, 3);

  if (f.tension >= cap) {
    f.strainT += dt;
    if (f.strainT > 0.45) return loseFish(g, 'snap');
  } else f.strainT = Math.max(0, f.strainT - dt * 2);
  if (f.slackT > 1.6) return loseFish(g, 'slack');
  if (f.dist > 1.02) return loseFish(g, 'ran');
  if (f.dist <= 0.015) return landFish(g);
}

function loseFish(g, why) {
  g.lost++; g.phase = 'escaped'; g.shake = 0.5;
  const name = g.fish.species.name;
  if (why === 'snap') { sfx.snap(); say(g, `SNAP! The line gave way — the ${name} is gone. Ease off during a surge.`); }
  if (why === 'slack') { sfx.escape(); say(g, `Slack line… the ${name} shook the hook free. Keep some tension on.`); }
  if (why === 'ran') { sfx.escape(); say(g, `It ran for the deep and took your bait. Reel sooner, lean against the run.`); }
  g.catchCard = { lost: true, species: g.fish.species, kg: g.fish.kg, why };
  g.minutes += 6;
}

function landFish(g) {
  const f = g.fish;
  const entry = { species: f.species, kg: f.kg, value: f.value, spot: g.spot, band: timeBand(g.minutes), sold: false };
  g.log.push(entry);
  g.bestKg = Math.max(g.bestKg, f.kg);
  g.catchCard = { lost: false, ...entry, count: g.log.length };
  g.phase = 'caught'; g.shake = 0.25;
  g.minutes += 8;
  sfx.catchFish();
  spawnSplash(g, 300, 408, 34);
  say(g, `Landed! A ${f.species.name}, ${f.kg.toFixed(2)} kg — worth ${f.value} shells.`);
}

export function updateWorld(g, dt, input) {
  if (g.paused) return;
  g.t += dt; g.messageT += dt;
  g.shake = Math.max(0, g.shake - dt);
  if (['ready', 'charging', 'waiting', 'fight'].includes(g.phase)) {
    g.minutes += dt * 0.55;                       // the day drifts by
    if (g.minutes >= DAY_END && g.phase === 'ready') { g.phase = 'dayend'; sfx.dayEnd(); }
  }
  if (g.phase === 'charging') {
    g.power += g.powerDir * dt * 0.85;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  }
  if (g.phase === 'flying' && g.bobber) {
    g.bobber.flyT += dt * 1.5;
    if (g.bobber.flyT >= 1) {
      g.phase = 'waiting'; g.bobber.dip = 0;
      scheduleBite(g);
      sfx.plop(); addRipple(g, g.bobber.x, 408, 1);
      say(g, 'Watch the bobber. Little dips are nibbles — strike only on the plunge!');
    }
  }
  if (g.phase === 'waiting' && g.bobber) {
    g.waitT += dt;
    g.bobber.dip = Math.max(0, g.bobber.dip - dt * 3);
    for (const n of g.nibbles) {
      if (!n.done && g.waitT >= n.at) {
        n.done = true; g.bobber.dip = 0.45; sfx.nibble();
        addRipple(g, g.bobber.x, 408, 0.5);
        say(g, 'Nibble… wait for it…');
      }
    }
    if (g.waitT >= g.biteAt) {
      g.phase = 'bite'; g.biteWindow = 0.95; g.bobber.dip = 1;
      sfx.bite(); addRipple(g, g.bobber.x, 408, 1.6);
      say(g, 'IT PLUNGED — STRIKE NOW! (SPACE)');
    }
  }
  if (g.phase === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) {
      g.phase = 'ready'; g.bobber = null; sfx.escape();
      say(g, 'Gone. The plunge is your moment — strike inside it.');
      g.minutes += 3;
    }
  }
  if (g.phase === 'fight') updateFight(g, dt, input.reeling, input.lean);
  updateParticles(g, dt);
}

export function spawnSplash(g, x, y, n) {
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x: x + (Math.random() - 0.5) * 36, y,
      vx: (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 170,
      life: 0.5 + Math.random() * 0.5, r: 1.5 + Math.random() * 2.6,
    });
  }
}
export function addRipple(g, x, y, scale) {
  g.ripples.push({ x, y, r: 4, scale, alpha: 0.75 });
}
function updateParticles(g, dt) {
  for (const p of g.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  g.particles = g.particles.filter((p) => p.life > 0 && p.y < 720);
  for (const r of g.ripples) { r.r += dt * 46 * r.scale; r.alpha -= dt * 0.55; }
  g.ripples = g.ripples.filter((r) => r.alpha > 0);
  if (Math.random() < dt * 0.7) addRipple(g, 320 + Math.random() * 580, 412 + Math.random() * 26, 0.6);
}

export function switchSpot(g, i) {
  if (!['ready', 'caught', 'escaped'].includes(g.phase) || i === g.spot) return;
  g.spot = i; g.phase = 'ready'; g.bobber = null; g.catchCard = null;
  g.minutes += 12;
  say(g, `${SPOTS[i].name} — ${SPOTS[i].note}. The walk took 12 minutes.`);
}

export function openPanel(g, panel) {
  if (g.phase === panel) { g.phase = g.prevPhase; return; }
  if (['fight', 'bite', 'flying', 'charging'].includes(g.phase)) return;
  g.prevPhase = g.phase === 'shop' || g.phase === 'log' ? g.prevPhase : g.phase;
  g.phase = panel;
}
export function closePanel(g) {
  if (g.phase === 'shop' || g.phase === 'log') g.phase = g.prevPhase;
}

export function sellAll(g) {
  const value = unsoldValue(g);
  if (!value) { sfx.deny(); say(g, 'Nothing unsold in the creel.'); return; }
  for (const e of g.log) e.sold = true;
  g.coins += value; g.soldToday += value; g.earnedToday += value;
  sfx.coin();
  say(g, `Sold the creel for ${value} shells. Purse: ${g.coins}.`);
}

export function buyOrEquip(g, item) {
  if (g.owned[item.id]) {
    g.equipped[item.slot] = item.id; sfx.buy();
    say(g, `${item.name} equipped.`);
    return;
  }
  if (g.coins < item.price) { sfx.deny(); say(g, `${item.name} costs ${item.price} shells — sell fish first (S in the shop).`); return; }
  g.coins -= item.price; g.owned[item.id] = true; g.equipped[item.slot] = item.id;
  sfx.buy();
  say(g, `Bought and equipped the ${item.name}. ${item.note}.`);
}

export function dayGrade(g) {
  const worth = dayWorth(g);
  if (worth >= DAY_GOAL * 1.6) return ['Legend of Lanternmere', 'The dock will talk about today all winter.'];
  if (worth >= DAY_GOAL) return ['One Good Day', 'Goal met, creel heavy, lanterns lit.'];
  if (worth >= DAY_GOAL * 0.55) return ['A Fair Day', 'Supper is sorted. The King still swims.'];
  return ['A Quiet Day', 'The lake keeps its secrets — cast again tomorrow.'];
}
