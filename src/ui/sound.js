// web-audio beeps. silent until the first user gesture, mute persisted.
let ctx = null;
let muted = localStorage.getItem('uk-muted') === '1';
const listeners = new Set();

export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  localStorage.setItem('uk-muted', v ? '1' : '0');
  listeners.forEach((fn) => fn(v));
}
export const onMuteChange = (fn) => listeners.add(fn);

function tone(freq, dur, vol, type = 'square') {
  if (muted || !ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}

function noise(dur, vol, hp = 2000) {
  if (muted || !ctx) return;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
  src.buffer = buf; src.connect(f).connect(g).connect(ctx.destination); src.start();
}

export const sfx = {
  none: () => {},
  // metallic clang: a sharp crack of noise, two ringing partials, and a low thump
  parry: () => {
    noise(0.12, 0.35, 1800);
    tone(1480, 0.55, 0.06, 'triangle'); tone(2230, 0.4, 0.035, 'square'); tone(3150, 0.25, 0.02, 'triangle');
    tone(95, 0.18, 0.12, 'sine');
  },
  hover: () => tone(1200, 0.03, 0.012),
  click: () => { tone(660, 0.05, 0.03); setTimeout(() => tone(990, 0.05, 0.025), 40); },
  back: () => tone(440, 0.07, 0.03, 'triangle'),
  error: () => { tone(200, 0.08, 0.03, 'sawtooth'); setTimeout(() => tone(150, 0.1, 0.03, 'sawtooth'), 60); },
  confirm: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.08, 0.025), i * 55)),
};

export function initSound() {
  const unlock = () => { ctx ??= new AudioContext(); };
  addEventListener('pointerdown', unlock, { once: true });
  addEventListener('keydown', unlock, { once: true });
  document.addEventListener('sfx', (e) => sfx[e.detail]?.());
  document.addEventListener('pointerover', (e) => { if (e.target.closest?.('a, button')) sfx.hover(); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest?.('a, button');
    if (t) (sfx[t.dataset.sfx] || sfx.click)();
  });
}
