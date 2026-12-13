// Lanternmere's lake book: every spot, species and piece of gear, in one place.
// Weights are [spot dock/reeds/deep, time dawn/day/dusk, depth near/mid/far].

export const DAY_START = 6 * 60;          // 06:00
export const DAY_END = 20 * 60;           // 20:00, lanterns lit
export const DAY_GOAL = 220;              // shells to call it one good day
export const WATER_Y = 408;               // surface line in the 1280x720 scene
export const SCENE_W = 952;               // water scene; the log panel sits beside it

export const SPOTS = [
  { id: 'dock', name: 'Willow Dock', key: '1', note: 'easy casts, honest fish',
    sky: ['#7ec8e3', '#cfeef2'], hill: '#3f7d6b', deep: '#14586e', shallow: '#2e93a8' },
  { id: 'reeds', name: 'Reed Shallows', key: '2', note: 'snags, eels and ambush fish',
    sky: ['#8fd0b8', '#e8f3cf'], hill: '#4a7d4f', deep: '#175e57', shallow: '#3aa184' },
  { id: 'deep', name: 'Deep Lantern Hole', key: '3', note: 'far casts, heavy shadows',
    sky: ['#5b7fb8', '#c9d6ee'], hill: '#33506e', deep: '#0d3555', shallow: '#22648c' },
];

export const SPECIES = [
  { id: 'minnow', name: 'Glass Minnow', kg: [0.08, 0.35], price: 14, fight: 0.35, stars: 1,
    body: '#bfe6ea', belly: '#f4feff', fin: '#7fc4d4', pattern: 'glass', shape: 'slim',
    w: [3, 4, 1,  2, 4, 2,  5, 3, 1], blurb: 'You can read a newspaper through it.' },
  { id: 'perch', name: 'Ember Perch', kg: [0.3, 1.1], price: 26, fight: 0.55, stars: 1,
    body: '#e8873a', belly: '#ffd9a0', fin: '#b34a24', pattern: 'bars', shape: 'deep',
    w: [5, 3, 2,  4, 5, 3,  4, 4, 2], blurb: 'Stripes like a coal that learned to swim.' },
  { id: 'bream', name: 'Suncoin Bream', kg: [0.5, 1.8], price: 34, fight: 0.6, stars: 2,
    body: '#e9c44a', belly: '#fff0b8', fin: '#c78f2a', pattern: 'scales', shape: 'round',
    w: [5, 2, 1,  3, 5, 2,  3, 5, 2], blurb: 'Round, golden, and worth its weight in soup.' },
  { id: 'trout', name: 'Frostfin Trout', kg: [0.6, 2.4], price: 48, fight: 0.85, stars: 2,
    body: '#7fb6c9', belly: '#eef7f7', fin: '#4a7f9e', pattern: 'speckle', shape: 'slim',
    w: [2, 2, 4,  5, 2, 4,  2, 4, 5], blurb: 'Cold-water sprinter. Loves the first light.' },
  { id: 'carp', name: 'Mossback Carp', kg: [1.2, 4.5], price: 42, fight: 0.8, stars: 2,
    body: '#7d8f4a', belly: '#d8ddae', fin: '#55663a', pattern: 'moss', shape: 'deep',
    w: [3, 5, 3,  2, 4, 3,  2, 4, 4], blurb: 'Slow, stubborn, and older than the dock.' },
  { id: 'eel', name: 'Velvet Eel', kg: [0.8, 3.0], price: 58, fight: 0.95, stars: 3,
    body: '#4a3f6e', belly: '#9a8fc4', fin: '#322a4e', pattern: 'velvet', shape: 'eel',
    w: [1, 6, 2,  1, 2, 6,  4, 4, 2], blurb: 'A ribbon of dusk that ties itself in knots.' },
  { id: 'pike', name: 'Lantern Pike', kg: [1.5, 5.5], price: 72, fight: 1.15, stars: 3,
    body: '#3e7d5a', belly: '#cfe8c0', fin: '#26543c', pattern: 'lantern', shape: 'pike',
    w: [2, 4, 4,  3, 3, 5,  1, 4, 5], blurb: 'Its flank spots glow faintly at dusk.' },
  { id: 'catfish', name: 'Moonwhisker Catfish', kg: [2.5, 8.0], price: 88, fight: 1.25, stars: 4,
    body: '#5a6e8c', belly: '#c9d4e4', fin: '#3c4c66', pattern: 'whisker', shape: 'cat',
    w: [1, 2, 6,  1, 1, 7,  0, 3, 7], blurb: 'Whiskers first, opinions later. Deep water only.' },
  { id: 'king', name: 'King of Reeds', kg: [3.0, 9.5], price: 160, fight: 1.5, stars: 5,
    body: '#b8452e', belly: '#ffd9a8', fin: '#7e2a1c', pattern: 'crown', shape: 'deep',
    w: [0, 5, 2,  2, 1, 6,  0, 3, 5], blurb: 'One per lake, they say. The reeds bow when it passes.' },
];

export const GEAR = [
  { slot: 'rod', id: 'willow', name: 'Willow Rod', price: 0, cast: 1.0, note: 'bends like it means it' },
  { slot: 'rod', id: 'ash', name: 'Ashwood Rod', price: 90, cast: 1.18, note: '+18% cast, steadier tip' },
  { slot: 'rod', id: 'lanternrod', name: 'Lantern Rod', price: 210, cast: 1.38, note: '+38% cast, glows at dusk' },
  { slot: 'line', id: 'twine', name: 'Hemp Twine', price: 0, tension: 1.0, note: 'snaps if you bully it' },
  { slot: 'line', id: 'silk', name: 'Silk Line', price: 70, tension: 1.35, note: '+35% tension headroom' },
  { slot: 'line', id: 'silver', name: 'Silverthread', price: 170, tension: 1.8, note: '+80% tension headroom' },
  { slot: 'bait', id: 'crumb', name: 'Bread Crumb', price: 0, bite: 1.0, rare: 0, note: 'the classics still bite' },
  { slot: 'bait', id: 'grub', name: 'Glow Grub', price: 55, bite: 1.45, rare: 0.6, note: 'bites sooner, better fish' },
  { slot: 'bait', id: 'moth', name: 'Dusk Moth', price: 130, bite: 1.9, rare: 1.4, note: 'the deep ones cannot resist' },
];

export function timeBand(minutes) {
  if (minutes < 9 * 60) return 0;        // dawn
  if (minutes < 17 * 60) return 1;       // day
  return 2;                              // dusk
}
export const BAND_NAMES = ['Dawn', 'Midday', 'Dusk'];

export function clockText(minutes) {
  const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Pick what bites: spot, time of day, cast depth and bait all move the odds.
export function pickSpecies(spot, band, depth, rareBoost, rand) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = s.w[spot] * s.w[3 + band] * s.w[6 + depth];
    if (s.stars >= 3) w *= 1 + rareBoost;
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[1];
}

export function rollWeight(species, rand) {
  const t = Math.pow(rand(), 1.6);                 // big ones are rare
  return +(species.kg[0] + t * (species.kg[1] - species.kg[0])).toFixed(2);
}

export function fishValue(species, kg) {
  return Math.max(2, Math.round(species.price * (0.45 + kg / species.kg[1])));
}
