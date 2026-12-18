// finding somewhere to put the angel that doesn't cover text or controls.
// rects are { x, y, w, h } in page coordinates; spots are centre points.

export const overlaps = (a, b, pad = 0) =>
  a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

const area = (a, b) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export function findFreeSpot({ obstacles, size, bounds, rand = Math.random, tries = 80, pad = 16, avoid = null, minDist = 0 }) {
  let best = null;
  for (let i = 0; i < tries; i++) {
    const x = bounds.x + size.w / 2 + rand() * Math.max(0, bounds.w - size.w);
    const y = bounds.y + size.h / 2 + rand() * Math.max(0, bounds.h - size.h);
    if (avoid && Math.hypot(x - avoid.x, y - avoid.y) < minDist) continue;
    const box = { x: x - size.w / 2, y: y - size.h / 2, w: size.w, h: size.h };
    const hit = obstacles.reduce((n, o) => n + (overlaps(box, o, pad) ? area(box, o) + 1 : 0), 0);
    if (hit === 0) return { x, y, clear: true };
    if (!best || hit < best.hit) best = { x, y, hit };
  }
  return best ? { x: best.x, y: best.y, clear: false } : { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2, clear: false };
}
