export const REPO = 'Fan-07/port';
export const LABEL = 'testament';

export async function loadTestaments(fetchFn = fetch) {
  try {
    const r = await fetchFn(`https://api.github.com/repos/${REPO}/issues?labels=${LABEL}&state=open&sort=created&direction=asc&per_page=30`);
    if (r.status === 403) return { ok: false, message: 'rate limited, try again in a bit.' };
    if (!r.ok) return { ok: false, message: `the testaments got lost in the void (http ${r.status}).` };
    const issues = await r.json();
    return {
      ok: true,
      entries: issues.filter((i) => !i.pull_request).map((i) => ({ name: i.title, body: i.body || '', date: i.created_at })),
    };
  } catch {
    return { ok: false, message: 'the testaments got lost in the void.' };
  }
}

export const newTestamentUrl = () =>
  `https://github.com/${REPO}/issues/new?labels=${LABEL}&title=${encodeURIComponent('your name (or anonymous)')}&body=${encodeURIComponent('your message')}`;

export async function loadPresence(fetchFn = fetch, id) {
  const off = { online: false, status: 'offline // no signal', activity: null };
  try {
    const j = await (await fetchFn(`https://api.lanyard.rest/v1/users/${id}`)).json();
    if (!j?.success || !j.data) return off;
    const status = j.data.discord_status || 'offline';
    const act = (j.data.activities || []).find((a) => a.type !== 4);
    return { online: status !== 'offline', status, activity: act?.name ?? null };
  } catch {
    return off;
  }
}

export async function loadContributions(fetchFn = fetch, user) {
  try {
    const r = await fetchFn(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
    if (!r.ok) return [];
    const j = await r.json();
    return (j.contributions || []).map(({ date, level }) => ({ date, level }));
  } catch {
    return [];
  }
}
