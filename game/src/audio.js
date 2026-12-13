// Tiny WebAudio lake sounds: no files, no network, all synthesized on first input.

let ctx = null;
let muted = false;

export function unlockAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function splashNoise(dur = 0.25, gain = 0.06) {
  if (!ctx || muted) return;
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
}

export const sfx = {
  cast() { tone(300, 0.28, 'sine', 0.05, 720); },
  plop() { splashNoise(0.18, 0.07); tone(180, 0.16, 'sine', 0.06, 70); },
  nibble() { tone(880, 0.07, 'triangle', 0.035); },
  bite() { tone(1180, 0.12, 'triangle', 0.09); tone(1560, 0.16, 'triangle', 0.08, null, 0.09); splashNoise(0.2, 0.05); },
  hook() { tone(520, 0.14, 'square', 0.045, 880); },
  reel() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.012); },
  surge() { splashNoise(0.4, 0.09); tone(160, 0.35, 'sawtooth', 0.03, 90); },
  snap() { tone(2200, 0.1, 'square', 0.07, 300); splashNoise(0.3, 0.08); },
  escape() { tone(600, 0.4, 'sine', 0.06, 240); splashNoise(0.35, 0.06); },
  catchFish() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, null, i * 0.09)); splashNoise(0.3, 0.05); },
  coin() { tone(1568, 0.1, 'square', 0.04); tone(2093, 0.18, 'square', 0.04, null, 0.07); },
  buy() { tone(784, 0.12, 'triangle', 0.06); tone(1175, 0.2, 'triangle', 0.06, null, 0.08); },
  deny() { tone(220, 0.18, 'square', 0.04, 180); },
  dayEnd() { [392, 523, 659].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, null, i * 0.18)); },
};
