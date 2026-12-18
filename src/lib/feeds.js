export const REPO = 'Fan-07/port';
// a visitor opens an issue titled "[guestbook] name". it stays hidden until the owner
// adds the "approved" label from /admin (visitors can't add labels themselves).
export const APPROVED = 'approved';
const PREFIX = /^\s*\[guestbook\]\s*/i;

export const isGuestbookIssue = (issue) => PREFIX.test(issue?.title || '');
export const entryName = (title) => (title || '').replace(PREFIX, '').trim() || 'anonymous';

export async function loadTestaments(fetchFn = fetch) {
  try {
    const r = await fetchFn(`https://api.github.com/repos/${REPO}/issues?labels=${APPROVED}&state=open&sort=created&direction=asc&per_page=50`);
    if (r.status === 403) return { ok: false, message: 'rate limited, try again in a bit.' };
    if (!r.ok) return { ok: false, message: `couldn't load the guestbook (http ${r.status}).` };
    const issues = await r.json();
    return {
      ok: true,
      entries: issues.filter((i) => !i.pull_request && isGuestbookIssue(i))
        .map((i) => ({ name: entryName(i.title), body: i.body || '', date: i.created_at })),
    };
  } catch {
    return { ok: false, message: "couldn't load the guestbook." };
  }
}

export const newTestamentUrl = () =>
  `https://github.com/${REPO}/issues/new?title=${encodeURIComponent('[guestbook] your name (or anonymous)')}&body=${encodeURIComponent('your message')}`;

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
