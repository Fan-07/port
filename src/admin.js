import './styles/theme.css';
import './styles/admin.css';
import { h } from './ui/dom.js';
import { normalizeContent } from './lib/content.js';
import { saveData, listPending, approveEntry, rejectEntry } from './lib/github.js';

const TOKEN_KEY = 'uk-admin-token';
const root = document.getElementById('admin');

const area = (name, value, rows = 4) => h('textarea', { name, rows }, value);
const field = (label, input, hint) => h('label', { class: 'field' }, h('span', { text: label }), input, hint && h('small', { text: hint }));

function projectRow(p = { name: '', url: '', desc: '', tags: [] }) {
  const row = h('fieldset', { class: 'proj-row' },
    h('input', { name: 'p-name', placeholder: 'name', value: p.name }),
    h('input', { name: 'p-url', placeholder: 'https://github.com/...', value: p.url }),
    h('input', { name: 'p-desc', placeholder: 'description', value: p.desc }),
    h('input', { name: 'p-tags', placeholder: 'tags, comma separated', value: p.tags.join(', ') }),
    h('button', { type: 'button', class: 'btn', onclick: () => row.remove(), text: 'remove' }));
  return row;
}

function collect(form, base) {
  const v = (n) => form.elements[n].value.trim();
  const lines = (n) => v(n).split('\n').map((l) => l.trim()).filter(Boolean);
  return {
    ...base,
    about: v('about').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
    skills: lines('skills').map((l) => {
      const [name, items = ''] = l.split(':');
      return { name: name.trim(), items: items.split(',').map((s) => s.trim()).filter(Boolean) };
    }),
    projects: [...form.querySelectorAll('.proj-row')].map((r) => ({
      name: r.querySelector('[name=p-name]').value.trim(),
      url: r.querySelector('[name=p-url]').value.trim(),
      desc: r.querySelector('[name=p-desc]').value.trim(),
      tags: r.querySelector('[name=p-tags]').value.split(',').map((s) => s.trim()).filter(Boolean),
    })).filter((p) => p.name),
    videos: lines('videos').map((l) => {
      const [id, ...t] = l.split('|');
      return { id: id.trim(), title: t.join('|').trim() };
    }),
    links: { github: v('github'), linkedin: v('linkedin'), email: v('email') },
    ambience: v('amb-src') ? { src: v('amb-src'), label: v('amb-label') } : null,
  };
}

async function boot() {
  let raw = {};
  try { raw = await (await fetch('/data.json', { cache: 'no-cache' })).json(); } catch {}
  const c = normalizeContent(raw);
  const status = h('p', { class: 'status', 'aria-live': 'polite' });
  const token = h('input', { type: 'password', name: 'token', autocomplete: 'off', value: localStorage.getItem(TOKEN_KEY) || '' });
  const projects = h('div', {}, ...c.projects.map(projectRow));

  const form = h('form', { class: 'admin-form' },
    h('h1', { text: 'admin' }),
    field('github token', token, 'fine-grained token, only Fan-07/port, contents + issues: read & write. stays in this browser.'),
    h('button', { type: 'button', class: 'btn', text: 'forget token', onclick: () => { localStorage.removeItem(TOKEN_KEY); token.value = ''; } }),
    field('about', area('about', c.about.join('\n\n'), 6), 'blank line between paragraphs.'),
    field('skills', area('skills', c.skills.map((s) => `${s.name}: ${s.items.join(', ')}`).join('\n')), 'one per line, "group: a, b, c".'),
    h('div', { class: 'field' }, h('span', { text: 'projects' }), projects,
      h('button', { type: 'button', class: 'btn', text: '+ project', onclick: () => projects.append(projectRow()) })),
    field('videos', area('videos', c.videos.map((x) => `${x.id} | ${x.title}`).join('\n'), 3), 'one per line, "youtubeId | title".'),
    field('github url', h('input', { name: 'github', value: c.links.github })),
    field('linkedin url', h('input', { name: 'linkedin', value: c.links.linkedin })),
    field('email', h('input', { name: 'email', type: 'email', value: c.links.email })),
    field('ambience file', h('input', { name: 'amb-src', value: c.ambience?.src || '' }), 'e.g. /audio/ambience.mp3 (put the file in public/audio).'),
    field('ambience label', h('input', { name: 'amb-label', value: c.ambience?.label || '' })),
    h('button', { type: 'submit', class: 'btn btn-big', text: 'save & deploy' }),
    status);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    localStorage.setItem(TOKEN_KEY, token.value.trim());
    status.textContent = 'saving...';
    const r = await saveData(fetch, token.value.trim(), collect(form, raw));
    status.textContent = r.ok ? 'saved. vercel will redeploy in a minute.' : r.message;
    status.className = `status ${r.ok ? 'ok' : 'err'}`;
  });
  // guestbook queue: nothing shows on the site until it's approved here
  const queue = h('div', { class: 'queue' });
  const qStatus = h('p', { class: 'status', 'aria-live': 'polite' });
  const loadQueue = async () => {
    localStorage.setItem(TOKEN_KEY, token.value.trim());
    qStatus.textContent = 'loading...'; qStatus.className = 'status';
    const r = await listPending(fetch, token.value.trim());
    if (!r.ok) { qStatus.textContent = r.message; qStatus.className = 'status err'; return; }
    qStatus.textContent = r.entries.length ? `${r.entries.length} waiting for approval.` : 'nothing waiting. all caught up.';
    queue.replaceChildren(...r.entries.map((e) => {
      const row = h('article', { class: 'queue-row' },
        h('div', {},
          h('strong', { text: e.name }), h('time', { text: new Date(e.date).toLocaleString() }),
          h('a', { href: e.url, target: '_blank', rel: 'noopener', text: '#' + e.number }),
          h('p', { text: e.body })));
      const act = (fn, done) => async () => {
        row.classList.add('busy');
        const res = await fn(fetch, token.value.trim(), e.number);
        if (res.ok) { row.replaceChildren(h('p', { class: 'status ok', text: `${e.name}: ${done}` })); }
        else { row.classList.remove('busy'); qStatus.textContent = res.message; qStatus.className = 'status err'; }
      };
      row.append(h('div', { class: 'queue-actions' },
        h('button', { type: 'button', class: 'btn', text: 'approve', onclick: act(approveEntry, 'approved. it shows on the site now.') }),
        h('button', { type: 'button', class: 'btn', text: 'reject', onclick: act(rejectEntry, 'rejected and closed.') })));
      return row;
    }));
  };
  const moderation = h('section', { class: 'admin-form' },
    h('h1', { text: 'guestbook queue' }),
    h('p', { class: 'small', text: 'new entries stay hidden until you approve them.' }),
    h('button', { type: 'button', class: 'btn', text: 'load queue', onclick: loadQueue }),
    qStatus, queue);
  root.replaceChildren(form, moderation);
  if (token.value) loadQueue();
}
boot();
