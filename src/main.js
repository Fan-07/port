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
