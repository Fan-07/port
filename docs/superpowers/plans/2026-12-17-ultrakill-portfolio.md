# ULTRAKILL Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current portfolio with a laid-back ULTRAKILL-themed single page (plus `/admin`) that has Rafie's feature set minus games and friends.

**Architecture:** Vite multi-page app, vanilla ES modules, no framework. Pure logic lives in small modules under `src/lib/` and is unit-tested with Vitest; DOM wiring lives in `src/ui/` and is checked in the browser. All editable content is `public/data.json`; `/admin` commits it back via the GitHub Contents API with a token kept in the owner's localStorage.

**Tech Stack:** Vite 6, Vitest, vanilla JS, CSS, Google Fonts (VT323 + Oswald), GitHub Pages via Actions.

**Spec:** `docs/superpowers/specs/2026-12-17-ultrakill-portfolio-design.md`

## Global Constraints

- Email: `kuikelprabhav@gmail.com`. GitHub user/repo: `Fan-07` / `Fan-07/port`. Discord ID: `915972726634729503`.
- Guestbook issue label: `testament`.
- Palette start: `#000`, red `#e0000b`, white `#f2f2f2`, steel `#8a8f98`.
- Style ranks in order: `D, C, B, A, S, SS, SSS, ULTRAKILL`.
- Tone: laid back, lowercase casual copy, no screen shake, no constant flashing; all motion off under `prefers-reduced-motion`.
- No ULTRAKILL logo/art/music. Mascot is original pixel art (lower angel / Virtue-inspired).
- Music: player lists tracks from `data.json` (`music: [{src, label}]`) pointing at `public/music/`; repo ships no audio. Player starts paused.
- No EmailJS anywhere. No games or friends sections.
- Vite `base: '/port/'`.

## Review Focus

- Visitor with no mail app: SEND TRANSMISSION does nothing visible → COPY and GMAIL fallbacks must be right next to it (Task 2 tests the Gmail URL).
- GitHub API rate-limited (403) or offline: guestbook shows themed error, page still works (Task 4 test).
- Lanyard returns `success:false` (not in Lanyard server): status panel shows "offline // no signal" (Task 4 test).
- `data.json` missing a field or `music` empty: page renders, player hides (Task 3 test).
- Admin save with wrong/expired token: shows the GitHub error, does not clear the form (Task 6 test).

---

### Task 1: Scaffold Vite project, remove old site

**Files:**
- Delete: `index.html`, `script.js`, `style.css` (old site; `assets/cat6.png`, `assets/catshadow.jpg` move to `public/img/`)
- Create: `package.json`, `vite.config.js`, `index.html`, `admin/index.html`, `src/main.js`, `src/admin.js`, `src/styles/base.css`, `public/data.json`, `.gitignore`
- Modify: `.github/workflows/static.yml` (add `npm ci && npm run build`, upload `dist`)

- [ ] **Step 1:** `npm init -y`, `npm i -D vite vitest`; scripts `dev`, `build`, `preview`, `test: vitest run`.
- [ ] **Step 2:** `vite.config.js`: `base: '/port/'`, `build.rollupOptions.input = { main: 'index.html', admin: 'admin/index.html' }`.
- [ ] **Step 3:** `public/data.json` seeded from the old site: `about` (bio strings), `skills` (3 groups), `projects` (6, same repos/text), `videos` (2 YouTube IDs `A1Eqcgrdcv4`, `9GL4vlxHhEY`), `links` (github, linkedin, email), `music: []`.
- [ ] **Step 4:** Run `npm run build` → Expected: `dist/index.html` and `dist/admin/index.html` exist.
- [ ] **Step 5:** Commit `scaffold vite site, drop emailjs site`.

### Task 2: Pure logic — style meter and contact links

**Files:** Create `src/lib/style.js`, `src/lib/contact.js`; Test `tests/style.test.js`, `tests/contact.test.js`

**Interfaces — Produces:**
- `RANKS: string[]`
- `createMeter({ decayPerSec = 8 } = {}) → { add(points: number, label: string): void, tick(dtSec: number): void, rank(): string, points(): number, best(): string }` — each rank spans 100 points; `points` clamps to `[0, 799]`.
- `mailtoUrl(email: string) → string`, `gmailUrl(email: string) → string`

- [ ] **Step 1: Failing tests**
```js
test('rank thresholds', () => { const m = createMeter(); expect(m.rank()).toBe('D'); m.add(100,'x'); expect(m.rank()).toBe('C'); m.add(1000,'x'); expect(m.rank()).toBe('ULTRAKILL'); expect(m.points()).toBe(799) })
test('decay never below 0', () => { const m = createMeter({decayPerSec:10}); m.add(15,'x'); m.tick(5); expect(m.points()).toBe(0) })
test('best rank sticks', () => { const m = createMeter(); m.add(450,'x'); m.tick(100); expect(m.best()).toBe('S') })
test('gmail url', () => expect(gmailUrl('kuikelprabhav@gmail.com')).toBe('https://mail.google.com/mail/?view=cm&fs=1&to=kuikelprabhav%40gmail.com'))
test('mailto', () => expect(mailtoUrl('kuikelprabhav@gmail.com')).toBe('mailto:kuikelprabhav@gmail.com'))
```
- [ ] **Step 2:** `npm test` → FAIL (modules missing).
- [ ] **Step 3:** Implement both modules.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `style meter and contact link helpers`.

### Task 3: Content rendering + theme

**Files:** Create `src/lib/content.js`, `src/ui/sections.js`, `src/styles/theme.css`; Test `tests/content.test.js`

**Interfaces — Produces:** `normalizeContent(raw: unknown) → { about: string[], skills: {name, items[]}[], projects: {name, url, desc, tags[]}[], videos: {id, title}[], links: {github, linkedin, email}, music: {src, label}[] }` (missing fields → empty defaults). `renderSections(root: HTMLElement, content)`.

- [ ] **Step 1: Failing tests:** `normalizeContent({})` returns all arrays empty and `links.email === 'kuikelprabhav@gmail.com'`; `normalizeContent({projects:[{name:'a'}]}).projects[0].tags` equals `[]`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `normalizeContent`; then `renderSections` building: hero ("prabhav kuikel", "building stuff, one at a time.", status line "v1 // online"), `0-1: about`, `0-2: weapons` (skills as numbered weapon slots), `1-1: projects`, `1-2: footage`, `2-1: testaments` (container only), `p-1: contact` (SEND TRANSMISSION, COPY ADDRESS, OPEN IN GMAIL using Task 2), footer results card (time / clicks / style / secrets). Theme: black, red accents, VT323 body, Oswald display, CRT scanline + grain overlay, slow red ember canvas.
- [ ] **Step 4:** `npm test` → PASS; `npm run dev` and check every section renders from `data.json`.
- [ ] **Step 5:** Commit `render content as levels, ultrakill theme`.

### Task 4: Live data — guestbook, Discord status, contributions

**Files:** Create `src/lib/feeds.js`, `src/ui/feeds.js`; Test `tests/feeds.test.js`

**Interfaces — Produces (all take an injectable `fetchFn`):**
- `loadTestaments(fetchFn) → Promise<{ ok: true, entries: {name, body, date}[] } | { ok: false, message: string }>` — GET `https://api.github.com/repos/Fan-07/port/issues?labels=testament&state=open&sort=created&direction=asc&per_page=30`.
- `newTestamentUrl() → string` — `https://github.com/Fan-07/port/issues/new?labels=testament&title=...&body=...`.
- `loadPresence(fetchFn, id) → Promise<{ online: boolean, status: string, activity: string|null }>` — `https://api.lanyard.rest/v1/users/{id}`.
- `loadContributions(fetchFn, user) → Promise<{date, level}[]>` — `https://github-contributions-api.jogruber.de/v4/{user}?y=last`.

- [ ] **Step 1: Failing tests:** 403 → `{ok:false, message:'rate limited, try again in a bit.'}`; network throw → `{ok:false}`; issue `{title:'sam', body:'hi', created_at}` → entry `{name:'sam', body:'hi'}`; Lanyard `{success:false}` → `{online:false, status:'offline // no signal'}`; Lanyard `discord_status:'dnd'` → `online:true, status:'dnd'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement; UI: SPACE (not in input/button/link) scrolls to testaments with click beep; status panel polls every 30s; contribution grid in red shades. Bodies rendered with `textContent` only.
- [ ] **Step 4:** `npm test` → PASS; dev server shows real issues (or empty state) and presence.
- [ ] **Step 5:** Commit `guestbook, discord presence, contributions`.

### Task 5: Fun layer — sounds, music, style meter HUD, angel mascot

**Files:** Create `src/ui/sound.js`, `src/ui/music.js`, `src/ui/hud.js`, `src/ui/angel.js`, `public/img/angel.svg`

**Interfaces:** Consumes `createMeter` (Task 2), `content.music` (Task 3). Produces `sfx.{hover,click,back,error,confirm}()` and `setMuted(bool)` persisted at `localStorage['uk-muted']`.

- [ ] **Step 1:** `sound.js`: WebAudio oscillator beeps (square/saw, short, quiet), no sound before first user gesture.
- [ ] **Step 2:** `music.js`: bottom-left player (play/pause, next, volume), hidden when `music` is empty; track and volume saved to localStorage; starts paused.
- [ ] **Step 3:** `hud.js`: right-edge meter; clicks +10 "+ click", section reached +25 "+ scrollshot", angel click +50 "+ parry"; decay 8/s; best rank saved `localStorage['uk-best']`; feeds footer results card.
- [ ] **Step 4:** `angel.js` + `angel.svg`: original pixel-style figure (gold/white body, halo ring, two wing pairs), slow hover bob; click → "the angel ascended..." beams up and fades, returns after ~3s with "...it returned."
- [ ] **Step 5:** Dev server check: meter climbs and decays, mute persists across reload, angel loop works, reduced-motion disables bob/embers.
- [ ] **Step 6:** Commit `sounds, music player, style meter, angel mascot`.

### Task 6: `/admin` editor

**Files:** Create `src/lib/github.js`, `src/admin.js` (fill), `admin/index.html` (fill); Test `tests/github.test.js`

**Interfaces — Produces:** `saveData(fetchFn, token, json: object) → Promise<{ok:true} | {ok:false, message:string}>` — GET `https://api.github.com/repos/Fan-07/port/contents/public/data.json` for `sha`, then PUT with base64 (UTF-8 safe) content, message `update data.json from /admin`.

- [ ] **Step 1: Failing tests:** PUT body `content` decodes to the JSON incl. a non-ASCII char ("नेपाल"); PUT carries fetched `sha`; 401 → `{ok:false, message}` containing "token".
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement; admin page: token field (saved to `localStorage['uk-admin-token']`, "forget token" button), forms for about / skills / projects / videos / music, save button, form kept on error.
- [ ] **Step 4:** `npm test` → PASS; dev server: forms load current `data.json`.
- [ ] **Step 5:** Commit `admin editor that commits data.json`.

### Task 7: Deploy readiness

- [ ] **Step 1:** `npm run build && npm run preview`; walk the whole page in the browser at `/port/`.
- [ ] **Step 2:** Note for Prabhav: enable Pages (Settings → Pages → Source: GitHub Actions), create the `testament` label, join the Lanyard Discord, drop OMORI files into `public/music/` and list them via `/admin`.
- [ ] **Step 3:** Commit `deploy workflow builds vite site`.

## Changes after plan review (2026-12-17)

- Hosting is Vercel, not GitHub Pages: Vite `base: '/'`, GitHub Pages workflow removed; Vercel builds on push (`npm run build`, output `dist`).
- Music player replaced by a single very subtle looping ambience track (Heaven Pierce Her — "The Fire Is Gone"), file supplied by Prabhav at `public/audio/ambience.mp3`; volume 0.08, fades in after first interaction, mute toggle. `data.json` has `ambience: { src, label }` instead of `music`.
- Executed natively by Claude, no subagent review (usage budget).
