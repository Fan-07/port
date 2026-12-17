import { h } from './dom.js';
import { zwFind, lsbDecode } from '../lib/stego.js';
import { SECRETS } from '../lib/secrets.js';

const idOf = (msg) => Object.keys(SECRETS).find((k) => SECRETS[k] === msg);

async function readImageSecret(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = Math.min(img.naturalHeight, 8); // the message lives in the first rows
  const ctx = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
  ctx.drawImage(img, 0, 0);
  return lsbDecode(ctx.getImageData(0, 0, c.width, c.height, { colorSpace: 'srgb' }).data);
}

// decode mode: sweeps the page like a spectrogram and shows everything hidden in it.
export function mountDecode({ onFound }) {
  let on = false;
  const btn = h('button', { class: 'decode-btn', type: 'button', text: '⌕ decode', title: 'reveal hidden messages (D)' });
  const sweep = h('div', { class: 'decode-sweep', 'aria-hidden': 'true' });
  const card = h('div', { class: 'decode-card', role: 'status' });
  document.body.append(btn, sweep, card);

  const textSecrets = () => {
    const found = [];
    const walker = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const msgs = zwFind(n.nodeValue);
      if (msgs.length) found.push({ node: n, msgs });
    }
    return found;
  };

  const enable = async () => {
    on = true;
    document.body.classList.add('decoding');
    btn.textContent = '⌕ decoding';
    sweep.classList.remove('run'); void sweep.offsetWidth; sweep.classList.add('run');
    const hits = textSecrets();
    hits.forEach(({ node, msgs }, i) => setTimeout(() => {
      if (!on) return;
      const el = node.parentElement;
      msgs.forEach((m) => {
        el.append(h('mark', { class: 'stego-reveal' }, h('span', { text: 'hidden ' }), m));
        const id = idOf(m); if (id) onFound?.(id);
      });
    }, 300 + i * 250));
    let imageMsg = null;
    try { imageMsg = await readImageSecret('/img/bg-lineart.png'); } catch {}
    const lines = [`${hits.reduce((n, x) => n + x.msgs.length, 0)} hidden in the text`];
    if (imageMsg) { lines.push(`1 hidden in a background image:`, `"${imageMsg}"`); const id = idOf(imageMsg); if (id) onFound?.(id); }
    if (on) { card.replaceChildren(...lines.map((l) => h('p', { text: l }))); card.classList.add('show'); }
  };
  const disable = () => {
    on = false;
    document.body.classList.remove('decoding');
    btn.textContent = '⌕ decode';
    document.querySelectorAll('.stego-reveal').forEach((m) => m.remove());
    card.classList.remove('show');
  };
  const toggle = () => (on ? disable() : enable());

  btn.addEventListener('click', toggle);
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'd' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
    toggle();
  });
}
