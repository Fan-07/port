import { test, expect } from 'vitest';
import { saveData, encodeJson } from '../src/lib/github.js';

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
