import { REPO, APPROVED, isGuestbookIssue, entryName } from './feeds.js';

const API = `https://api.github.com/repos/${REPO}`;
const URL_ = `${API}/contents/public/data.json`;

export function encodeJson(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj, null, 2) + '\n');
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

const why = (status, msg) =>
  status === 401 || status === 403 ? `github refused the token (${status}). check it has contents and issues: read & write on Fan-07/port.`
    : `github said ${status}${msg ? `: ${msg}` : ''}`;

export async function saveData(fetchFn, token, json) {
  if (!token) return { ok: false, message: 'paste a token first.' };
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
  try {
    const cur = await fetchFn(URL_, { headers });
    if (!cur.ok) return { ok: false, message: why(cur.status, (await cur.json())?.message) };
    const { sha } = await cur.json();
    const put = await fetchFn(URL_, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'update data.json from /admin', content: encodeJson(json), sha }),
    });
    if (!put.ok) return { ok: false, message: why(put.status, (await put.json())?.message) };
    return { ok: true };
  } catch {
    return { ok: false, message: "couldn't reach github." };
  }
}

// ---- guestbook moderation (token needs Issues: read & write) ----
const auth = (token) => ({ Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' });

async function call(fetchFn, token, url, opts = {}) {
  if (!token) return { ok: false, message: 'paste a token first.' };
  try {
    const r = await fetchFn(url, { ...opts, headers: { ...auth(token), ...(opts.body ? { 'Content-Type': 'application/json' } : {}) } });
    if (!r.ok) return { ok: false, message: why(r.status, (await r.json().catch(() => null))?.message) };
    return { ok: true, data: await r.json().catch(() => null) };
  } catch {
    return { ok: false, message: "couldn't reach github." };
  }
}

export async function listPending(fetchFn, token) {
  const r = await call(fetchFn, token, `${API}/issues?state=open&sort=created&direction=asc&per_page=100`);
  if (!r.ok) return r;
  const entries = (r.data || [])
    .filter((i) => !i.pull_request && isGuestbookIssue(i) && !(i.labels || []).some((l) => l.name === APPROVED))
    .map((i) => ({ number: i.number, name: entryName(i.title), body: i.body || '', date: i.created_at, url: i.html_url }));
  return { ok: true, entries };
}

export async function approveEntry(fetchFn, token, number) {
  const r = await call(fetchFn, token, `${API}/issues/${number}/labels`, { method: 'POST', body: JSON.stringify({ labels: [APPROVED] }) });
  return r.ok ? { ok: true } : r;
}

export async function rejectEntry(fetchFn, token, number) {
  const r = await call(fetchFn, token, `${API}/issues/${number}`, {
    method: 'PATCH', body: JSON.stringify({ state: 'closed', state_reason: 'not_planned', labels: ['rejected'] }),
  });
  return r.ok ? { ok: true } : r;
}
