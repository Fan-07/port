export const RANKS = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'ULTRAKILL'];
const MAX = RANKS.length * 100 - 1;

const rankOf = (pts) => RANKS[Math.min(RANKS.length - 1, Math.floor(pts / 100))];

export function createMeter({ decayPerSec = 8, onEvent = () => {}, initialBest = 'D' } = {}) {
  let pts = 0;
  let bestIdx = Math.max(0, RANKS.indexOf(initialBest));

  const bump = () => { bestIdx = Math.max(bestIdx, RANKS.indexOf(rankOf(pts))); };

  return {
    add(points, label) {
      pts = Math.min(MAX, pts + points);
      bump();
      onEvent({ label, points, rank: rankOf(pts) });
    },
    tick(dtSec) { pts = Math.max(0, pts - decayPerSec * dtSec); },
    rank: () => rankOf(pts),
    points: () => pts,
    best: () => RANKS[bestIdx],
  };
}
