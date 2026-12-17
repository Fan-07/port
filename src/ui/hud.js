import { h } from './dom.js';
import { createMeter, RANKS } from '../lib/style.js';
import { SECRET_TOTAL } from '../lib/secrets.js';

// laid-back style meter: bottom-right, small, decays slowly.
export function mountHud() {
  const rankEl = h('strong', { class: 'hud-rank', text: 'D' });
  const bar = h('i', {});
  const feed = h('div', { class: 'hud-feed' });
  document.body.append(h('aside', { class: 'hud', 'aria-hidden': 'true' },
    h('span', { class: 'hud-label', text: 'style' }), rankEl, h('div', { class: 'hud-bar' }, bar), feed));

  let clicks = 0;
  const secrets = new Set();
  const meter = createMeter({
    decayPerSec: 6,
    initialBest: localStorage.getItem('uk-best') || 'D',
    onEvent: ({ label }) => {
      const line = h('p', { text: `+ ${label}` });
      feed.prepend(line);
      setTimeout(() => line.remove(), 1800);
    },
  });

  const paint = () => {
    const r = meter.rank();
    rankEl.textContent = r;
    rankEl.dataset.rank = r;
    bar.style.width = `${meter.points() % 100}%`;
    localStorage.setItem('uk-best', meter.best());
    document.getElementById('r-style').textContent = meter.best();
    document.getElementById('r-clicks').textContent = clicks;
    document.getElementById('r-secrets').textContent = `${secrets.size} / ${SECRET_TOTAL}`;
  };

  let last = performance.now();
  const t0 = Date.now();
  const loop = (now) => {
    meter.tick((now - last) / 1000); last = now; paint();
    const s = Math.floor((Date.now() - t0) / 1000);
    document.getElementById('r-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  addEventListener('click', () => { clicks++; meter.add(10, 'click'); });
  const seen = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !seen.has(e.target.id)) { seen.add(e.target.id); meter.add(25, 'scrollshot'); }
  }), { threshold: 0.4 });
  document.querySelectorAll('.level').forEach((s) => io.observe(s));

  return {
    parry: () => meter.add(50, 'parry'),
    secret: (id) => { if (!secrets.has(id)) { secrets.add(id); meter.add(100, 'secret found'); } },
  };
}

export { RANKS };
