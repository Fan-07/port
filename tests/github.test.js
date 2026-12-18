import { test, expect } from 'vitest';
import { saveData, encodeJson, listPending, approveEntry, rejectEntry } from '../src/lib/github.js';

const decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));

function fakeFetch({ getStatus = 200, putStatus = 200 } = {}) {
  const calls = [];
  const fn = async (url, opts = {}) => {
    calls.push({ url, opts });
    const status = opts.method === 'PUT' ? putStatus : getStatus;
    return { ok: status < 400, status, json: async () => (status < 400 ? { sha: 'abc123' } : { message: 'Bad credentials' }) };
  };
  return { fn, calls };
}

test('encodes utf-8 safely', () => expect(decode(encodeJson({ place: 'नेपाल' }))).toContain('नेपाल'));
test('put carries sha and content', async () => {
  const { fn, calls } = fakeFetch();
  const r = await saveData(fn, 'tok', { place: 'नेपाल' });
  expect(r).toEqual({ ok: true });
  const put = calls.find((c) => c.opts.method === 'PUT');
  expect(put.url).toBe('https://api.github.com/repos/Fan-07/port/contents/public/data.json');
  const body = JSON.parse(put.opts.body);
  expect(body.sha).toBe('abc123');
  expect(JSON.parse(decode(body.content))).toEqual({ place: 'नेपाल' });
  expect(put.opts.headers.Authorization).toBe('Bearer tok');
});
test('bad token → error mentioning token', async () => {
  const r = await saveData(fakeFetch({ getStatus: 401 }).fn, 'bad', {});
  expect(r.ok).toBe(false);
  expect(r.message).toMatch(/token/);
});
test('missing token', async () => expect((await saveData(fakeFetch().fn, '', {})).ok).toBe(false));

function recorder(body = []) {
  const calls = [];
  return { calls, fn: async (url, opts = {}) => { calls.push({ url, opts }); return { ok: true, status: 200, json: async () => body }; } };
}
test('pending = open guestbook issues without approved label', async () => {
  const { fn, calls } = recorder([
    { number: 1, title: '[guestbook] a', body: 'x', labels: [], created_at: 't' },
    { number: 2, title: '[guestbook] b', body: 'y', labels: [{ name: 'approved' }], created_at: 't' },
    { number: 3, title: 'some bug', body: '', labels: [], created_at: 't' },
    { number: 4, title: '[guestbook] pr', labels: [], pull_request: {}, created_at: 't' },
  ]);
  const r = await listPending(fn, 'tok');
  expect(r.ok).toBe(true);
  expect(r.entries.map((e) => e.number)).toEqual([1]);
  expect(r.entries[0].name).toBe('a');
  expect(calls[0].opts.headers.Authorization).toBe('Bearer tok');
});
test('approve adds the approved label', async () => {
  const { fn, calls } = recorder();
  expect(await approveEntry(fn, 'tok', 7)).toEqual({ ok: true });
  expect(calls[0].url).toBe('https://api.github.com/repos/Fan-07/port/issues/7/labels');
  expect(calls[0].opts.method).toBe('POST');
  expect(JSON.parse(calls[0].opts.body)).toEqual({ labels: ['approved'] });
});
test('reject closes the issue as not planned with a rejected label', async () => {
  const { fn, calls } = recorder();
  expect(await rejectEntry(fn, 'tok', 7)).toEqual({ ok: true });
  const patch = calls.find((c) => c.opts.method === 'PATCH');
  expect(patch.url).toBe('https://api.github.com/repos/Fan-07/port/issues/7');
  expect(JSON.parse(patch.opts.body)).toEqual({ state: 'closed', state_reason: 'not_planned', labels: ['rejected'] });
});
test('moderation without token fails cleanly', async () => expect((await approveEntry(recorder().fn, '', 1)).ok).toBe(false));
