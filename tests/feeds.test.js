import { test, expect } from 'vitest';
import { loadTestaments, newTestamentUrl, loadPresence, loadContributions } from '../src/lib/feeds.js';

const res = (status, body) => async () => ({ ok: status < 400, status, json: async () => body });

test('testaments 403 → rate limited', async () =>
  expect(await loadTestaments(res(403, {}))).toEqual({ ok: false, message: 'rate limited, try again in a bit.' }));
test('testaments network error', async () => {
  const r = await loadTestaments(async () => { throw new Error('x'); });
  expect(r.ok).toBe(false);
});
test('testaments parse issues, skip PRs', async () => {
  const r = await loadTestaments(res(200, [
    { title: 'sam', body: 'hi', created_at: '2026-12-01T00:00:00Z' },
    { title: 'pr', body: '', created_at: '2026-12-01T00:00:00Z', pull_request: {} },
  ]));
  expect(r).toEqual({ ok: true, entries: [{ name: 'sam', body: 'hi', date: '2026-12-01T00:00:00Z' }] });
});
test('new testament url', () => expect(newTestamentUrl()).toMatch(/^https:\/\/github\.com\/Fan-07\/port\/issues\/new\?labels=testament&title=/));
test('presence not in lanyard', async () =>
  expect(await loadPresence(res(404, { success: false }), '1')).toEqual({ online: false, status: 'offline // no signal', activity: null }));
test('presence dnd with activity', async () => {
  const r = await loadPresence(res(200, { success: true, data: { discord_status: 'dnd', activities: [{ type: 4, state: 'x' }, { type: 0, name: 'ULTRAKILL' }] } }), '1');
  expect(r).toEqual({ online: true, status: 'dnd', activity: 'ULTRAKILL' });
});
test('presence offline', async () => {
  const r = await loadPresence(res(200, { success: true, data: { discord_status: 'offline', activities: [] } }), '1');
  expect(r.online).toBe(false);
});
test('contributions', async () => {
  const r = await loadContributions(res(200, { contributions: [{ date: '2026-01-01', level: 2, count: 3 }] }), 'Fan-07');
  expect(r).toEqual([{ date: '2026-01-01', level: 2 }]);
});
test('contributions failure → []', async () => expect(await loadContributions(res(500, {}), 'Fan-07')).toEqual([]));
