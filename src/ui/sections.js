import { h } from './dom.js';
import { mailtoUrl, gmailUrl } from '../lib/contact.js';

const level = (id, num, title, sub, ...body) =>
  h('section', { id, class: 'level', 'data-level': num },
    h('header', { class: 'level-head' },
      h('span', { class: 'level-num', text: num }),
      h('h2', { class: 'level-title', text: title }),
      sub && h('span', { class: 'level-sub', text: sub })),
    ...body);

const pad = (n) => String(n).padStart(2, '0');

function hero(c) {
  const ext = { target: '_blank', rel: 'noopener' };
  return h('section', { class: 'hero', id: 'top' },
    h('p', { class: 'hero-layer', text: 'layer 0 // prelude' }),
    h('h1', { class: 'hero-name', 'data-text': 'PRABHAV' }, 'PRABHAV'),
    h('p', { class: 'hero-tag' }, 'building ', h('span', { class: 'red', text: 'stuff' }), ', one at a time.'),
    h('p', { class: 'hero-status', id: 'presence' }, h('span', { class: 'dot' }), ' v1 // waking up...'),
    h('nav', { class: 'hero-links' },
      h('a', { href: c.links.github, ...ext, text: 'github' }),
      c.links.linkedin && h('a', { href: c.links.linkedin, ...ext, text: 'linkedin' }),
      h('a', { href: '#contact', text: 'contact' })),
    h('p', { class: 'hint', text: '* press SPACE to read the testaments' }),
    h('div', { id: 'angel', class: 'angel-mount' }),
    h('a', { class: 'scroll-hint', href: '#about', text: 'descend ↓' }));
}

export function renderSections(root, c) {
  root.replaceChildren(
    h('nav', { class: 'topnav' },
      h('a', { href: '#top', class: 'brand' }, h('img', { src: '/img/cat6.png', alt: '' }), 'fawn'),
      h('div', { class: 'topnav-links' },
        ...[['about', 'about'], ['weapons', 'skills'], ['projects', 'projects'], ['footage', 'videos'], ['testaments', 'testaments'], ['contact', 'contact']]
          .map(([id, t]) => h('a', { href: `#${id}`, text: t })))),
    h('main', {},
      hero(c),
      level('about', '0-1', 'about', 'who is this machine',
        h('div', { class: 'panel' }, ...c.about.map((p) => h('p', { text: p }))),
        h('div', { class: 'panel' },
          h('p', { class: 'panel-label', text: 'blood log // github activity' }),
          h('div', { id: 'contrib', class: 'contrib', text: 'loading...' }))),
      level('weapons', '0-2', 'weapons', 'skills, loadout',
        h('div', { class: 'slots' }, ...c.skills.map((s, i) =>
          h('div', { class: 'slot' },
            h('span', { class: 'slot-key', text: i + 1 }),
            h('h3', { text: s.name }),
            h('ul', {}, ...s.items.map((it) => h('li', { text: it }))))))),
      level('projects', '1-1', 'projects', 'things i made',
        h('div', { class: 'grid' }, ...c.projects.map((p, i) =>
          h('a', { class: 'card', href: p.url || null, target: '_blank', rel: 'noopener' },
            h('span', { class: 'card-kicker', text: `repo ${pad(i + 1)}` }),
            h('h3', { text: p.name }),
            h('p', { text: p.desc }),
            h('div', { class: 'tags' }, ...p.tags.map((t) => h('span', { text: t }))))))),
      c.videos.length && level('footage', '1-2', 'footage', 'recorded evidence',
        h('div', { class: 'videos' }, ...c.videos.map((v) =>
          h('figure', { class: 'video' },
            h('div', { class: 'video-frame' },
              h('iframe', { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}`, title: v.title, loading: 'lazy', allowfullscreen: true, allow: 'encrypted-media; picture-in-picture' })),
            h('figcaption', { text: v.title }))))),
      level('testaments', '2-1', 'testaments', 'leave something behind',
        h('div', { class: 'panel' },
          h('div', { id: 'testament-list', class: 'testaments', text: 'loading...' }),
          h('a', { id: 'testament-new', class: 'btn', target: '_blank', rel: 'noopener', text: '+ write a testament' }),
          h('p', { class: 'small', text: 'testaments are github issues. you need a github account to write one.' }))),
      level('contact', 'P-1', 'contact', 'open a channel',
        h('div', { class: 'panel contact' },
          h('p', { text: "wanna build something? say hi." }),
          h('a', { class: 'btn btn-big', href: mailtoUrl(c.links.email), 'data-sfx': 'confirm', text: '▶ send transmission' }),
          h('div', { class: 'contact-alt' },
            h('button', { class: 'btn', id: 'copy-email', type: 'button', text: 'copy address' }),
            h('a', { class: 'btn', href: gmailUrl(c.links.email), target: '_blank', rel: 'noopener', text: 'open in gmail' })),
          h('p', { class: 'small' }, 'no mail app? copy it: ', h('span', { class: 'red', text: c.links.email }))))),
    h('footer', { class: 'results' },
      h('p', { class: 'results-title', text: 'level complete' }),
      h('div', { class: 'results-grid' },
        ...[['time', 'r-time', '0:00'], ['clicks', 'r-clicks', '0'], ['style', 'r-style', 'D'], ['secrets', 'r-secrets', '0 / 1']]
          .map(([k, id, v]) => h('div', {}, h('span', { text: k }), h('strong', { id, text: v })))),
      h('p', { class: 'small', text: `${new Date().getFullYear()} prabhav kuikel. no machines were harmed.` })));
}
