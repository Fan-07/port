// slow drifting embers. laid back: few particles, low opacity.
export function startEmbers(canvas) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const fit = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; };
  fit(); addEventListener('resize', fit);
  const make = () => ({ x: Math.random(), y: 1 + Math.random() * 0.2, s: 1 + Math.random() * 2, v: 0.00015 + Math.random() * 0.0004, w: Math.random() * 6.28 });
  const ps = Array.from({ length: 40 }, () => ({ ...make(), y: Math.random() }));
  const loop = (t) => {
    if (window.__hitstop) return requestAnimationFrame(loop);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of ps) {
      p.y -= p.v; p.x += Math.sin(t / 2000 + p.w) * 0.0002;
      if (p.y < -0.05) Object.assign(p, make());
      const a = Math.min(1, p.y) * 0.5;
      ctx.fillStyle = `rgba(236,235,232,${(a * 0.6).toFixed(2)})`;
      ctx.fillRect(p.x * canvas.width, p.y * canvas.height, p.s * devicePixelRatio, p.s * devicePixelRatio);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
