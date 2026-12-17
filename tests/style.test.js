import { test, expect } from 'vitest';
import { createMeter, RANKS } from '../src/lib/style.js';

test('ranks in order', () => expect(RANKS).toEqual(['D','C','B','A','S','SS','SSS','ULTRAKILL']));
test('rank thresholds', () => {
  const m = createMeter();
  expect(m.rank()).toBe('D');
  m.add(100, 'x'); expect(m.rank()).toBe('C');
  m.add(1000, 'x'); expect(m.rank()).toBe('ULTRAKILL'); expect(m.points()).toBe(799);
});
test('decay never below 0', () => { const m = createMeter({ decayPerSec: 10 }); m.add(15, 'x'); m.tick(5); expect(m.points()).toBe(0); });
test('best rank sticks', () => { const m = createMeter(); m.add(450, 'x'); m.tick(100); expect(m.best()).toBe('S'); });
test('onEvent reports bonus label', () => { const seen = []; const m = createMeter({ onEvent: (e) => seen.push(e) }); m.add(10, 'click'); expect(seen[0]).toEqual({ label: 'click', points: 10, rank: 'D' }); });
