import { test, expect } from 'vitest';
import { normalizeContent } from '../src/lib/content.js';

test('empty input gets safe defaults', () => {
  const c = normalizeContent({});
  expect(c.about).toEqual([]); expect(c.skills).toEqual([]); expect(c.projects).toEqual([]); expect(c.videos).toEqual([]);
  expect(c.links.email).toBe('kuikelprabhav@gmail.com');
  expect(c.ambience).toBeNull();
});
test('garbage input does not throw', () => expect(normalizeContent(null).projects).toEqual([]));
test('project fields filled', () => {
  const p = normalizeContent({ projects: [{ name: 'a' }] }).projects[0];
  expect(p).toEqual({ name: 'a', url: '', desc: '', tags: [] });
});
test('ambience without src is dropped', () => expect(normalizeContent({ ambience: { label: 'x' } }).ambience).toBeNull());
