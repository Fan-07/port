import './styles/theme.css';
import { normalizeContent } from './lib/content.js';
import { renderSections } from './ui/sections.js';
import { startEmbers } from './ui/embers.js';

async function boot() {
  let raw = {};
  try { raw = await (await fetch('/data.json', { cache: 'no-cache' })).json(); } catch {}
  const content = normalizeContent(raw);
  renderSections(document.getElementById('app'), content);
  startEmbers(document.getElementById('embers'));
  return content;
}

export const ready = boot();

import { mountTestaments, mountPresence, mountContributions, bindSpaceToTestaments } from './ui/feeds.js';

ready.then(() => {
  mountTestaments();
  mountPresence();
  mountContributions();
  bindSpaceToTestaments(() => document.dispatchEvent(new CustomEvent('sfx', { detail: 'click' })));
});

import { initSound } from './ui/sound.js';
import { mountAmbience } from './ui/ambience.js';
import { mountHud } from './ui/hud.js';
import { mountAngel } from './ui/angel.js';
import { mountDecode } from './ui/decode.js';

initSound();
ready.then((content) => {
  mountAmbience(content.ambience);
  const hud = mountHud();
  mountAngel({ onParry: hud.parry, onSecret: () => hud.secret('angel') });
  mountDecode({ onFound: hud.secret });
  document.getElementById('copy-email')?.addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(content.links.email); e.target.textContent = 'copied'; }
    catch { e.target.textContent = content.links.email; }
    setTimeout(() => (e.target.textContent = 'copy address'), 2000);
  });
});

import { mountBackdrop } from './ui/scene.js';
ready.then(() => {
  mountBackdrop();
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.level, .card, .slot').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
});
