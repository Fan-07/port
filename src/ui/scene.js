// hero backdrop: an original scratchy ink scene (red sun, light shafts, jagged towers),
// drawn procedurally into three layers that drift slowly and lean with the mouse.

const RED = '#d10a0f';

function rng(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// a hand-drawn line: several jittered passes
function scratch(ctx, r, x1, y1, x2, y2, { w = 1, passes = 3, jit = 3, color = '#000', alpha = 0.9 } = {}) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let p = 0; p < passes; p++) {
    ctx.globalAlpha = alpha * (0.5 + r() * 0.5);
    ctx.lineWidth = w * (0.4 + r());
    ctx.beginPath();
    ctx.moveTo(x1 + (r() - 0.5) * jit, y1 + (r() - 0.5) * jit);
    const mx = (x1 + x2) / 2 + (r() - 0.5) * jit * 2, my = (y1 + y2) / 2 + (r() - 0.5) * jit * 2;
    ctx.quadraticCurveTo(mx, my, x2 + (r() - 0.5) * jit, y2 + (r() - 0.5) * jit);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function layer(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function drawBack(w, h, r) {
  const c = layer(w, h), ctx = c.getContext('2d');
  const cx = w * 0.5, cy = h * 0.42, R = Math.min(w, h) * 0.34;
  // red sun, built from scratches so the edge is ragged
  ctx.fillStyle = RED; ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 900; i++) {
    const a = r() * Math.PI * 2, d = R * (0.7 + r() * 0.35), len = 10 + r() * 40, t = a + (r() - 0.5) * 0.6;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
    scratch(ctx, r, x, y, x + Math.cos(t) * len, y + Math.sin(t) * len, { color: RED, w: 1.2, passes: 1, jit: 2, alpha: 0.8 });
  }
  // dark hatching across the sun
  for (let i = 0; i < 160; i++) {
    const x = cx + (r() - 0.5) * R * 2, y = cy + (r() - 0.5) * R * 2, len = 20 + r() * 90, a = -0.9 + (r() - 0.5) * 0.4;
    scratch(ctx, r, x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, { color: '#000', w: 1, passes: 1, alpha: 0.5 });
  }
  // white light shafts fanning down from above
  for (let i = 0; i < 7; i++) {
    const top = w * (0.15 + i * 0.12) + (r() - 0.5) * 60, spread = (r() - 0.5) * w * 0.5;
    for (let k = 0; k < 14; k++) {
      const off = (r() - 0.5) * 26;
      scratch(ctx, r, top + off, -20, top + spread + off * 3, h * (0.55 + r() * 0.3), { color: '#f2f0ec', w: 1.4, passes: 1, jit: 6, alpha: 0.35 });
    }
  }
  return c;
}

function drawMid(w, h, r) {
  const c = layer(w, h), ctx = c.getContext('2d');
  // jagged towers rising from the bottom, sharper and taller toward the sides
  const base = h * 0.98;
  ctx.fillStyle = '#000';
  let x = -20;
  while (x < w + 20) {
    const bw = 18 + r() * 60, edge = Math.abs(x / w - 0.5) * 2;
    const top = base - h * (0.12 + edge * 0.45 + r() * 0.18);
    ctx.beginPath();
    ctx.moveTo(x, base); ctx.lineTo(x + r() * 6, top + r() * 20);
    ctx.lineTo(x + bw * 0.5, top - r() * 40); ctx.lineTo(x + bw - r() * 6, top + r() * 20);
    ctx.lineTo(x + bw, base); ctx.fill();
    // lit windows: tiny white ticks
    for (let k = 0; k < bw / 6; k++) {
      if (r() < 0.55) continue;
      const wx = x + r() * bw, wy = top + 20 + r() * (base - top - 30);
      scratch(ctx, r, wx, wy, wx + (r() - 0.5) * 3, wy + 4 + r() * 10, { color: '#f2f0ec', w: 1, passes: 1, jit: 1, alpha: 0.55 });
    }
    // spikes / antennae
    if (r() < 0.35) scratch(ctx, r, x + bw / 2, top, x + bw / 2 + (r() - 0.5) * 20, top - 40 - r() * 90, { w: 2, passes: 2 });
    x += bw * (0.6 + r() * 0.5);
  }
  return c;
}

function drawFront(w, h, r) {
  const c = layer(w, h), ctx = c.getContext('2d');
  // loose diagonal scratches across everything, mostly near the edges
  for (let i = 0; i < 120; i++) {
    const side = r() < 0.5 ? r() * w * 0.3 : w - r() * w * 0.3;
    const y = r() * h, len = 40 + r() * 200, a = -2.2 + r() * 0.5;
    scratch(ctx, r, side, y, side + Math.cos(a) * len, y + Math.sin(a) * len, {
      color: r() < 0.25 ? RED : r() < 0.5 ? '#f2f0ec' : '#000', w: 1.2, passes: 1, jit: 5, alpha: 0.45,
    });
  }
  return c;
}

// one fixed backdrop behind the whole page with three scenes that crossfade as you scroll:
// the drawn ink scene (hero), the red-sun art (about, skills), the line art (projects onward).
// each drifts slowly and leans with the mouse; now and then the visible one gets an "impulse"
// (a hard contrast jolt).
const SCENES = [
  { sections: ['top'] },
  { img: '/img/bg-sun.webp', sections: ['about', 'weapons'] },
  { img: '/img/bg-lineart.png', sections: ['projects', 'footage', 'testaments', 'contact'] },
];

export function mountBackdrop() {
  const root = document.createElement('div');
  root.className = 'backdrop';
  root.setAttribute('aria-hidden', 'true');
  document.body.prepend(root);

  const panels = SCENES.map((sc, i) => {
    const panel = document.createElement('div');
    panel.className = `bd bd-${i}`;
    const inner = document.createElement('div');
    inner.className = 'bd-inner';
    if (sc.img) {
      const img = new Image();
      img.src = sc.img; img.alt = ''; img.decoding = 'async';
      inner.append(img);
    }
    panel.append(inner);
    root.append(panel);
    return { panel, inner };
  });

  // the drawn scene renders into panel 0 as three parallax layers
  let inkLayers = [];
  const buildInk = () => {
    const w = Math.round(innerWidth * 1.1), h = Math.round(innerHeight * 1.1);
    const r = rng(1999);
    inkLayers = [drawBack(w, h, r), drawMid(w, h, r), drawFront(w, h, r)];
    inkLayers.forEach((cv, i) => { cv.className = `scene-layer scene-${i}`; });
    panels[0].inner.replaceChildren(...inkLayers);
  };
  buildInk();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildInk, 250); });

  // which scene is showing follows the section in the middle of the screen
  let active = 0;
  const show = (i) => { active = i; panels.forEach((p, k) => p.panel.classList.toggle('on', k === i)); };
  show(0);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const i = SCENES.findIndex((sc) => sc.sections.includes(e.target.id));
    if (i >= 0) show(i);
  }), { rootMargin: '-45% 0px -45% 0px' });
  SCENES.flatMap((sc) => sc.sections).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
  const depth = [6, 12, 22];
  const tick = (t) => {
    if (window.__hitstop) return requestAnimationFrame(tick);
    mx += (tx - mx) * 0.03; my += (ty - my) * 0.03;
    const sy = scrollY * 0.03;
    inkLayers.forEach((cv, i) => {
      const dx = Math.sin(t / (9000 + i * 2500) + i) * (3 + i * 2) - mx * depth[i];
      const dy = Math.cos(t / (11000 + i * 3000) + i) * (2 + i) - my * depth[i] * 0.6;
      cv.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });
    panels.slice(1).forEach(({ inner }, i) => {
      const dx = Math.sin(t / (12000 + i * 3000)) * 8 - mx * 18;
      const dy = Math.cos(t / (14000 + i * 2000)) * 6 - my * 12 - sy;
      const z = 1.08 + Math.sin(t / 16000 + i) * 0.015;
      inner.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${z})`;
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // impulse: a sudden contrast jolt on whichever scene is showing, every ~7-16s
  const impulse = () => {
    setTimeout(() => {
      if (!document.hidden) {
        const p = panels[active].panel;
        p.classList.remove('impulse'); void p.offsetWidth; p.classList.add('impulse');
        setTimeout(() => p.classList.remove('impulse'), 650);
      }
      impulse();
    }, 7000 + Math.random() * 9000);
  };
  impulse();
}
