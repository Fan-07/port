const URL_ = 'https://api.github.com/repos/Fan-07/port/contents/public/data.json';

export function encodeJson(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj, null, 2) + '\n');
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

const why = (status, msg) =>
  status === 401 || status === 403 ? `github refused the token (${status}). check it has contents: write on Fan-07/port.`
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
