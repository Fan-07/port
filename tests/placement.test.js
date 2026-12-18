import { test, expect } from 'vitest';
import { overlaps, findFreeSpot } from '../src/lib/placement.js';

const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test('overlaps with padding', () => {
  expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 12, y: 0, w: 10, h: 10 }, 0)).toBe(false);
  expect(overlaps({ x: 0, y: 0, w: 10, h: 10 }, { x: 12, y: 0, w: 10, h: 10 }, 3)).toBe(true);
});
test('skips spots that cover an obstacle', () => {
  const obstacles = [{ x: 0, y: 0, w: 500, h: 500 }];
  // first candidate lands on the obstacle, second is clear
  const spot = findFreeSpot({ obstacles, size: { w: 100, h: 100 }, bounds: { x: 0, y: 0, w: 1000, h: 1000 }, rand: seq(0.1, 0.1, 0.8, 0.8) });
  expect(spot.clear).toBe(true);
  expect(overlaps({ x: spot.x - 50, y: spot.y - 50, w: 100, h: 100 }, obstacles[0], 0)).toBe(false);
});
test('stays inside bounds', () => {
  const s = findFreeSpot({ obstacles: [], size: { w: 100, h: 100 }, bounds: { x: 0, y: 200, w: 400, h: 300 }, rand: seq(0, 0) });
  expect(s.x).toBeGreaterThanOrEqual(50); expect(s.y).toBeGreaterThanOrEqual(250);
  const t = findFreeSpot({ obstacles: [], size: { w: 100, h: 100 }, bounds: { x: 0, y: 200, w: 400, h: 300 }, rand: seq(0.999, 0.999) });
  expect(t.x).toBeLessThanOrEqual(350); expect(t.y).toBeLessThanOrEqual(450);
});
test('no free space: returns the least-covered spot, marked not clear', () => {
  const s = findFreeSpot({ obstacles: [{ x: 0, y: 0, w: 1000, h: 1000 }], size: { w: 100, h: 100 }, bounds: { x: 0, y: 0, w: 1000, h: 1000 }, rand: Math.random, tries: 20 });
  expect(s.clear).toBe(false);
});
test('keeps away from the previous spot', () => {
  const s = findFreeSpot({ obstacles: [], size: { w: 100, h: 100 }, bounds: { x: 0, y: 0, w: 1000, h: 1000 }, avoid: { x: 100, y: 100 }, minDist: 300, rand: seq(0.05, 0.05, 0.9, 0.9) });
  expect(Math.hypot(s.x - 100, s.y - 100)).toBeGreaterThanOrEqual(300);
});
