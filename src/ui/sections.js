import { h } from './dom.js';
import { mailtoUrl, gmailUrl } from '../lib/contact.js';
import { zwEncode } from '../lib/stego.js';
import { SECRETS, SECRET_TOTAL } from '../lib/secrets.js';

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
    h('h1', { class: 'hero-name', 'data-text': 'fawn' }, 'fawn'),
    h('p', { class: 'hero-tag' }, 'cryptanalysing, one at a time.', h('span', { class: 'cursor', text: '_' })),
    h('nav', { class: 'hero-links' },
      h('a', { href: c.links.github, ...ext, text: 'github' }),
      c.links.linkedin && h('a', { href: c.links.linkedin, ...ext, text: 'linkedin' }),
      h('a', { href: '#contact', text: 'contact' })),
    h('p', { class: 'hint', text: '* press SPACE to open the guestbook' }),
    h('p', { class: 'hint hint-2', text: '* press D to decode what this page is hiding' }),
    h('div', { id: 'angel', class: 'angel-mount' }),
    h('a', { class: 'scroll-hint', href: '#about', text: 'scroll' }));
}

export function renderSections(root, c) {
  root.replaceChildren(
    h('nav', { class: 'topnav' },
      h('a', { href: '#top', class: 'brand' }, h('img', { src: '/img/pfp.webp', alt: '' }), 'fawn'),
      h('div', { class: 'topnav-links' },
        ...[['about', 'about'], ['weapons', 'skills'], ['projects', 'projects'], ['footage', 'videos'], ['testaments', 'guestbook'], ['contact', 'contact']]
          .filter(([id]) => id !== 'footage' || c.videos.length > 0).map(([id, t]) => h('a', { href: `#${id}`, text: t })))),
    h('main', {},
      hero(c),
      level('about', '0-1', 'about', null,
        h('div', { class: 'panel' },
          h('div', { class: 'about-head' },
            h('img', { src: '/img/pfp.webp', alt: 'profile picture' }),
            h('div', {}, h('strong', { text: 'prabhav kuikel' }), h('span', { text: 'fawn · 16 · nepal' }), h('p', { class: 'hero-status', id: 'presence' }, h('span', { class: 'dot' }), ' checking...'))),
          ...c.about.map((p, i) => h('p', { text: i === 0 ? p + zwEncode(SECRETS.about) : p }))),
        h('div', { class: 'panel' },
          h('p', { class: 'panel-label', text: 'github activity' }),
          h('div', { id: 'contrib', class: 'contrib', text: 'loading...' }))),
      level('weapons', '0-2', 'skills', 'what i work with',
        h('div', { class: 'slots' }, ...c.skills.map((s, i) =>
          h('div', { class: 'slot' },
            h('span', { class: 'slot-key', text: i + 1 }),
            h('h3', { text: s.name }),
            h('ul', {}, ...s.items.map((it) => h('li', { text: it }))))))),
      level('projects', '1-1', 'projects', null,
        h('div', { class: 'grid' }, ...c.projects.map((p, i) =>
          h('a', { class: 'card', href: p.url || null, target: '_blank', rel: 'noopener' },
            h('span', { class: 'card-kicker', text: `repo ${pad(i + 1)}` }),
            h('h3', { text: p.name }),
            h('p', { text: p.name === 'sono' ? p.desc + zwEncode(SECRETS.sono) : p.desc }),
            h('div', { class: 'tags' }, ...p.tags.map((t) => h('span', { text: t }))))))),
      c.videos.length > 0 && level('footage', '1-2', 'videos', null,
        h('div', { class: 'videos' }, ...c.videos.map((v) =>
          h('figure', { class: 'video' },
            h('div', { class: 'video-frame' },
              h('iframe', { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}`, title: v.title, loading: 'lazy', allowfullscreen: true, allow: 'encrypted-media; picture-in-picture' })),
            h('figcaption', { text: v.title }))))),
      level('testaments', '2-1', 'guestbook', 'leave a note',
        h('div', { class: 'panel' },
          h('div', { id: 'testament-list', class: 'testaments', text: 'loading...' }),
          h('a', { id: 'testament-new', class: 'btn', target: '_blank', rel: 'noopener', text: '+ sign the guestbook' }),
          h('p', { class: 'small', text: 'entries are github issues, so you need a github account. they show up here once i approve them.' }))),
      level('contact', 'P-1', 'contact', null,
        h('div', { class: 'panel contact' },
          h('p', { text: "wanna build something? say hi." }),
          h('a', { class: 'btn btn-big', href: mailtoUrl(c.links.email), 'data-sfx': 'confirm', text: 'email me' }),
          h('div', { class: 'contact-alt' },
            h('button', { class: 'btn', id: 'copy-email', type: 'button', text: 'copy address' }),
            h('a', { class: 'btn', href: gmailUrl(c.links.email), target: '_blank', rel: 'noopener', text: 'open in gmail' })),
          h('p', { class: 'small' }, 'no mail app? copy it: ', h('span', { class: 'red', text: c.links.email }))))),
    h('footer', { class: 'results' },
      h('p', { class: 'results-line' },
        ...[['time', 'r-time', '0:00'], ['clicks', 'r-clicks', '0'], ['best style', 'r-style', 'D'], ['secrets', 'r-secrets', `0 / ${SECRET_TOTAL}`]]
          .flatMap(([k, id, v], n) => [n ? ' · ' : '', `${k} `, h('span', { id, text: v })])),
      h('p', { class: 'small', text: `${new Date().getFullYear()} prabhav kuikel. thanks for stopping by.${zwEncode(SECRETS.footer)}` })));
}
