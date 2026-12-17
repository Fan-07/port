import { h } from './dom.js';
import { isMuted, setMuted, onMuteChange } from './sound.js';

const VOLUME = 0.08;

// one quiet looping track. fades in after the first interaction (browsers block autoplay).
export function mountAmbience(amb) {
  const audio = amb ? new Audio(amb.src) : null;
  if (audio) { audio.loop = true; audio.volume = 0; audio.preload = 'auto'; }
  let available = !!audio;

  const btn = h('button', { class: 'mute', type: 'button', 'aria-label': 'toggle sound' });
  const paint = () => { btn.textContent = isMuted() ? '♪ sound off' : '♪ sound on'; btn.title = available && amb?.label ? amb.label : ''; };
  btn.addEventListener('click', () => setMuted(!isMuted()));
  document.body.append(btn);
  paint();

  const fadeTo = (target) => {
    if (!audio) return;
    const step = () => {
      const d = target - audio.volume;
      if (Math.abs(d) < 0.005) { audio.volume = target; if (!target) audio.pause(); return; }
      audio.volume = Math.max(0, Math.min(1, audio.volume + Math.sign(d) * 0.004));
      setTimeout(step, 60);
    };
    step();
  };
  const start = () => {
    if (!audio || isMuted() || !available) return;
    audio.play().then(() => fadeTo(VOLUME)).catch(() => { addEventListener('pointerdown', start, { once: true }); });
  };
  audio?.addEventListener('error', () => { available = false; paint(); });
  addEventListener('pointerdown', start, { once: true });
  addEventListener('keydown', start, { once: true });
  onMuteChange((m) => { paint(); if (m) fadeTo(0); else start(); });
}
