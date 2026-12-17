import { h } from './dom.js';

// the lower angel. click it and it ascends, then drifts back down.
export function mountAngel({ onParry, onSecret } = {}) {
  const mount = document.getElementById('angel');
  const say = h('p', { class: 'angel-say' });
  const btn = h('button', { class: 'angel', type: 'button', 'aria-label': 'a lower angel. click to say hi', 'data-sfx': 'confirm' },
    h('img', { src: '/img/angel.svg', alt: '', width: 96, height: 112 }));
  mount.append(say, btn);

  let away = false, hits = 0;
  btn.addEventListener('click', () => {
    if (away) return;
    away = true; hits++;
    onParry?.();
    if (hits === 3) onSecret?.();
    say.textContent = hits === 3 ? 'it remembers you now.' : 'the angel ascended...';
    btn.classList.add('ascend');
    setTimeout(() => { btn.classList.remove('ascend'); say.textContent = '...it returned.'; }, 3000);
    setTimeout(() => { say.textContent = ''; away = false; }, 5200);
  });
}
