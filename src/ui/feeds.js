import { h } from './dom.js';
import { loadTestaments, newTestamentUrl, loadPresence, loadContributions } from '../lib/feeds.js';

const DISCORD_ID = '915972726634729503';

export async function mountTestaments() {
  document.getElementById('testament-new').href = newTestamentUrl();
  const list = document.getElementById('testament-list');
  const r = await loadTestaments();
  if (!r.ok) return list.replaceChildren(h('p', { text: r.message }));
  if (!r.entries.length) return list.replaceChildren(h('p', { text: 'no testaments yet. be the first.' }));
  list.replaceChildren(...r.entries.map((e) =>
    h('article', { class: 'testament' },
      h('strong', { text: e.name }),
      h('time', { datetime: e.date, text: new Date(e.date).toLocaleDateString() }),
      h('p', { text: e.body }))));
}

export function mountPresence() {
  const el = document.getElementById('presence');
  const paint = async () => {
    const p = await loadPresence(fetch, DISCORD_ID);
    const label = p.online ? `v1 // ${p.status === 'dnd' ? 'busy' : p.status}${p.activity ? ` // playing ${p.activity}` : ''}` : `v1 // ${p.status}`;
    el.replaceChildren(h('span', { class: `dot ${p.online ? p.status : ''}` }), ' ', label);
  };
  paint();
  setInterval(paint, 30000);
}

export async function mountContributions() {
  const el = document.getElementById('contrib');
  const days = await loadContributions(fetch, 'Fan-07');
  if (!days.length) return (el.textContent = 'no signal from github.');
  const first = new Date(days[0].date).getDay();
  el.replaceChildren(
    ...Array.from({ length: first }, () => h('i', { style: 'visibility:hidden' })),
    ...days.map((d) => h('i', { 'data-l': d.level, title: d.date })));
}

export function bindSpaceToTestaments(onJump) {
  addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(e.target?.tagName)) return;
    e.preventDefault();
    document.getElementById('testaments')?.scrollIntoView({ behavior: 'smooth' });
    onJump?.();
  });
}
