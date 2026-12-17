import { h } from './dom.js';
import { sfx } from './sound.js';

// the lower angel, as a pixel map. letters pick colours from the current palette.
const ART = `
.........HHHHHH.........
.......HH......HH.......
.........HHHHHH.........
........................
..W.......GGGG.......W..
.WWW.....GMMMMG.....WWW.
WWwWW....GMMMMG....WWwWW
.WWwWW....GGGG....WWwWW.
..WWwWW..GRRRRG..WWwWW..
...WWwWWGRRRRRRGWWwWW...
....WWwWRRRRRRRRWwWW....
..W..WWRRRGRRGRRRWW..W..
.WWW..RRRRGRRGRRRR..WWW.
WWwWW.RRRRGGGGRRRR.WWwWW
.WWwWWRRRRRGGRRRRRWWwWW.
..WWwWRRRRRGGRRRRRWwWW..
...WWRRRRRRGGRRRRRRWW...
.....RRRRRRGGRRRRRR.....
.....RRRRRRGGRRRRRR.....
......RRRRRGGRRRRR......
......RRRRRGGRRRRR......
.......RRRRGGRRRR.......
........RRRGGRRR........
.........RRGGRR.........
..........RGGR..........
...........GG...........
...........GG...........
............G...........`.trim().split('\n');

const PALETTES = [
  { name: 'gold', H: '#f6d77a', G: '#e8c46a', M: '#fff6d8', R: '#f2efe9', W: '#e9e4da', w: '#c9a54a', glow: '232,196,106' },
  { name: 'crimson', H: '#ff8a7a', G: '#d10a0f', M: '#ffd6d0', R: '#2a0c0e', W: '#e0d6d6', w: '#8a0a10', glow: '224,0,11' },
  { name: 'azure', H: '#bfe6ff', G: '#4aa8ff', M: '#eaf6ff', R: '#e8f0f7', W: '#d4e2ef', w: '#2f6ea8', glow: '95,180,255' },
  { name: 'violet', H: '#e3c8ff', G: '#9b6bff', M: '#f5ecff', R: '#1c1426', W: '#dcd2ea', w: '#5b3ea8', glow: '155,107,255' },
  { name: 'jade', H: '#c9ffd9', G: '#3ddc84', M: '#eafff1', R: '#e9f3ec', W: '#cfe3d6', w: '#1f8a52', glow: '61,220,132' },
  { name: 'ash', H: '#ffffff', G: '#9aa3ad', M: '#ffffff', R: '#0e0f11', W: '#c4c8cc', w: '#5a6068', glow: '220,220,230' },
];

function angelSvg(p) {
  const rects = ART.flatMap((row, y) => [...row].map((c, x) => (p[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${p[c]}"/>` : ''))).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 28" width="96" height="112" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}

const LINES = ['parried. it landed somewhere else on the page.', 'knocked clean off. go find it.', 'it came back in a different light, somewhere.', 'again? it\'s hiding further down.', 'it keeps coming back.'];

// spots live anywhere on the page: a section, a side (the gutter beside the content), and how far down it.
const SECTIONS = ['top', 'about', 'weapons', 'projects', 'testaments', 'contact'];

function randomSpot(prev) {
  const ids = SECTIONS.filter((id) => document.getElementById(id) && id !== prev?.id);
  return { id: ids[Math.floor(Math.random() * ids.length)], side: Math.random() < 0.5 ? 'left' : 'right', fy: 0.15 + Math.random() * 0.7 };
}

function spotToPx({ id, side, fy }) {
  const sec = document.getElementById(id);
  const app = document.getElementById('app').getBoundingClientRect();
  const r = sec.getBoundingClientRect();
  const content = sec.querySelector('.panel, .grid, .slots') || sec;
  const cr = content.getBoundingClientRect();
  const gutter = side === 'left' ? cr.left : innerWidth - cr.right;
  // middle of the gutter if there's room, otherwise hug the edge
  const x = gutter > 160 ? (side === 'left' ? gutter / 2 : innerWidth - gutter / 2) : side === 'left' ? 64 : innerWidth - 64;
  return { x, y: r.top - app.top + r.height * fy };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function mountAngel({ onParry, onSecret } = {}) {
  const mount = document.getElementById('angel');
  document.getElementById('app').append(mount); // lives on the whole page, not just the hero
  const say = h('p', { class: 'angel-say' });
  const toast = h('p', { class: 'angel-toast', role: 'status' });
  document.body.append(toast);
  const btn = h('button', { class: 'angel', type: 'button', 'aria-label': 'a lower angel. click to parry it', 'data-sfx': 'none' });
  mount.append(btn, say);

  // the parry arm is V1's real arm, keyed out of a green-screen clip (scripts/key-parry.sh).
  // the clip starts with the arm already out and holding (the game's hitstop, ~0.37s), then pulls back.
  // RATE slows the clip down; the freeze and the hide stretch with it.
  const RATE = 0.55, HOLD = Math.round(370 / RATE), CLIP = Math.round(720 / RATE);
  const canAlphaVideo = !!document.createElement('video').canPlayType('video/webm; codecs="vp9"') && !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const arm = canAlphaVideo
    ? h('video', { class: 'parry-arm', src: '/parry/parry.webm', muted: true, playsinline: true, preload: 'auto', 'aria-hidden': 'true' })
    : h('img', { class: 'parry-arm', src: '/parry/parry-hold.png', alt: '', 'aria-hidden': 'true' });
  if (canAlphaVideo) arm.muted = true;
  const flash = h('div', { class: 'parry-flash', 'aria-hidden': 'true' });
  document.body.append(arm, flash);

  let palette = 0, spot = { id: 'top', side: 'right', fy: 0.7 }, busy = false, hits = 0;
  const paint = () => {
    const p = PALETTES[palette];
    btn.innerHTML = angelSvg(p);
    btn.style.setProperty('--glow', p.glow);
  };
  const place = () => { const { x, y } = spotToPx(spot); mount.style.left = `${x}px`; mount.style.top = `${y}px`; };
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(place, 200); });
  paint(); place();

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy = true; hits++;
    // 1. impact: the arm is out, everything freezes, white flash, the background flips
    sfx.parry();
    onParry?.();
    arm.classList.add('show');
    if (canAlphaVideo) { arm.currentTime = 0; arm.playbackRate = RATE; arm.play().catch(() => {}); }
    document.body.classList.add('hitstop', 'parry-frame');
    window.__hitstop = true;
    btn.classList.add('struck');
    flash.style.transition = 'none';
    flash.style.opacity = '0.85';
    requestAnimationFrame(() => { flash.style.transition = 'opacity .45s ease-out'; flash.style.opacity = '0'; });
    await wait(reduce ? 150 : HOLD);

    // 2. release: the page moves again, the angel gets knocked away, the arm follows through and pulls back
    window.__hitstop = false;
    document.body.classList.remove('hitstop', 'parry-frame');
    if (!reduce) document.getElementById('app').animate([{ transform: 'translate(6px,-4px)' }, { transform: 'translate(-5px,3px)' }, { transform: 'none' }], { duration: 170 });
    const away = Math.random() < 0.5 ? -1 : 1;
    btn.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${away * 700}px, -500px) rotate(${away * 540}deg) scale(.6)`, opacity: 0 }],
      { duration: 650, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
    if (!canAlphaVideo) arm.animate([{ transform: 'none' }, { transform: 'translate(-30%, 60%)' }], { duration: 550, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => { arm.classList.remove('show'); arm.getAnimations().forEach((x) => x.cancel()); if (canAlphaVideo) arm.pause(); }, CLIP - HOLD + 40);
    toast.textContent = hits === 3 ? 'parried three times. it seems to like you.' : LINES[(hits - 1) % LINES.length];
    toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3200);
    if (hits === 3) onSecret?.();

    // 4. it comes back somewhere else, in new colours
    await wait(1400);
    btn.classList.remove('struck');
    btn.getAnimations().forEach((a) => a.cancel());
    palette = (palette + 1 + Math.floor(Math.random() * (PALETTES.length - 1))) % PALETTES.length;
    spot = randomSpot(spot);
    paint(); place();
    btn.animate([{ opacity: 0, transform: 'translateY(-40px) scale(.7)', filter: 'brightness(4)' }, { opacity: 1, transform: 'none', filter: 'none' }],
      { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
    await wait(400);
    busy = false;
  });
}
