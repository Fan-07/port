const arr = (v) => (Array.isArray(v) ? v : []);
const str = (v) => (typeof v === 'string' ? v : '');

export function normalizeContent(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const links = r.links && typeof r.links === 'object' ? r.links : {};
  const amb = r.ambience && typeof r.ambience === 'object' && str(r.ambience.src) ? r.ambience : null;
  return {
    about: arr(r.about).map(str).filter(Boolean),
    skills: arr(r.skills).map((s) => ({ name: str(s?.name), items: arr(s?.items).map(str) })),
    projects: arr(r.projects).map((p) => ({
      name: str(p?.name), url: str(p?.url), desc: str(p?.desc), tags: arr(p?.tags).map(str),
    })),
    videos: arr(r.videos).map((v) => ({ id: str(v?.id), title: str(v?.title) })).filter((v) => v.id),
    links: {
      github: str(links.github) || 'https://github.com/Fan-07',
      linkedin: str(links.linkedin),
      email: str(links.email) || 'kuikelprabhav@gmail.com',
    },
    ambience: amb ? { src: str(amb.src), label: str(amb.label) } : null,
  };
}
