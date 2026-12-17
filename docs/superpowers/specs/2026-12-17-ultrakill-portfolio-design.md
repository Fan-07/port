# ULTRAKILL-themed portfolio — design

Date: 2026-12-17 · Repo: Fan-07/port · Status: approved with changes 2026-12-17

## Intent

Rebuild Prabhav's (Fawn's) portfolio from scratch with the *structure and features* of
Rafie's OMORI-styled portfolio (rafiekunsimp.is-a.dev), re-themed to the look and feel
of ULTRAKILL. Content (bio, skills, projects, videos, links) comes from the existing site.
The EmailJS contact form is removed and replaced by a button that opens the visitor's
mail client with Prabhav's address already filled in.

## Goals

- Feature parity with Rafie's site, every feature, re-skinned:
  | Rafie (OMORI) | Here (ULTRAKILL) |
  |---|---|
  | Sketchbook guestbook on GitHub Issues, opened with SPACE | **TESTAMENTS** guestbook on GitHub Issues (label `testament`), SPACE jumps to it |
  | Live Discord presence (Lanyard) | **V1 STATUS** panel, same Lanyard data |
  | LV / EXP bar | **STYLE METER**: D → C → B → A → S → SS → SSS → ULTRAKILL, with "+ CLICK", "+ SCROLLSHOT", "+ PARRY" pop-ups; rank decays when idle; best rank saved in localStorage |
  | Mewo the cat | **Lower angel** mascot, ULTRAKILL's lowest-ranked angels (the Virtue). Drawn as original pixel art in that spirit (floating gold-and-white body, halo ring, wings), not the game's sprite. Click → "+ ENRAGED" flash, it beams up and away ("the angel ascended..."), then descends back ("...it returned."). |
  | Web-Audio UI beeps | Same technique, harsher square/saw tones (hover, click, back, error, confirm), mute toggle persisted |
  | Music player | Same player, OMORI tracks as on Rafie's site. Plays whatever audio files are listed in `data.json` from `public/music/`; Prabhav supplies the files himself |
  | GitHub contribution graph | Same API (github-contributions-api.jogruber.de), red cells |
      | `/admin` editor | `/admin` editor for about, projects, videos, music list (see Approaches) |
  | Twinkling canvas backdrop | Canvas embers/blood particles + CRT scanlines + grain |
- Sections styled as levels: `0-1: ABOUT`, `0-2: WEAPONS` (skills as weapon slots),
  `1-1: PROJECTS`, `1-2: FOOTAGE` (videos), `2-1: TESTAMENTS`, `P-1: CONTACT`. Footer is a level-results card
  (TIME on page, CLICKS, STYLE rank, SECRETS found).
- Contact: one big **▶ SEND TRANSMISSION** button → `mailto:kuikelprabhav@gmail.com`.
  Beside it **COPY ADDRESS** (clipboard + "+ COPIED" pop-up) and **OPEN IN GMAIL**
  (`https://mail.google.com/mail/?view=cm&to=…`) for visitors with no mail app.

## Non-goals

- No ULTRAKILL logo, game art, sprites, or soundtrack. Style is evoked, not copied.
  Mascot is original art.
- No games shelf, no friends wall (dropped by Prabhav).
- Claude does not download or redistribute the OMORI audio files; the player is built
  for them and Prabhav adds the files.
- No backend server, no database.
- No email sending from the site.

## Tone

Laid back (Prabhav's words). ULTRAKILL's look (black, red, CRT, level labels, style
meter) but relaxed: casual lowercase copy in his existing voice, slow subtle effects,
no screen shake, no constant flashing, no shouty all-caps walls of text.

## Anti-goals

- A site that's unreadable or seizure-y: glitch/flash effects are subtle and disabled
  under `prefers-reduced-motion`; text contrast stays high.
- Sound or music that autoplays loudly: music starts paused; beeps only after first
  user interaction.

## Constraints

- Hosted on GitHub Pages via the existing `.github/workflows/static.yml` (adjusted to
  deploy the build output).
- Public, unauthenticated APIs only from the browser: GitHub REST (60 req/h/IP —
  handle 403 gracefully), Lanyard, contributions API, SteamSpy.

## Approaches

1. **Static site + `data.json`, no admin page** — simplest, but drops `/admin`.
2. **Vite on Vercel + serverless `/admin` that commits with a server-held token** — full
   parity, but adds hosting move, password and secret management.
3. **React rewrite + option 2's backend** — closest to Rafie's internals, most work.

**Chosen (Claude's call, user handed over the how): Vite + vanilla JS, static on
GitHub Pages, with a client-side `/admin`.** All content lives in `public/data.json`.
`/admin` is a page that edits that JSON in a form and saves it by calling the GitHub
Contents API directly from the browser with a fine-grained personal access token that
Prabhav pastes in (scoped to this one repo, contents: write). The token is kept only in
his own browser's localStorage, never in the code. Saving commits `data.json`, which
triggers the Pages deploy. This gives full parity with no server and no hosting move.
Vite (no framework) gives modules and a build without React's weight.

## Decided by the user

- No games or friends sections. Laid-back tone. OMORI music in the player.

- Every Rafie feature, ULTRAKILL-themed.
- Mascot is a lower angel.
- Start over completely; build approach is Claude's call.
- EmailJS removed; contact is a button that opens the visitor's mail with Prabhav's address.

## Builder notes (Claude's calls)

- Vite multi-page: `index.html` and `admin.html` (served as `/admin.html`; `/admin/`
  folder index so `/admin` works on Pages). Vite `base` set to the Pages path
  (`/port/` unless a custom domain is added).
- The `testament` label must exist on Fan-07/port, and Issues must be enabled.
- Lanyard needs a Discord user ID; until one is given, the status panel shows an
  "OFFLINE // NO SIGNAL" state instead of breaking.
- Every external fetch has a themed failure state (e.g. "TESTAMENTS LOST TO THE VOID").

## Left to the builder

- Exact palette (start: `#000`, blood red `#e0000b`, white, steel `#8a8f98`), fonts
  (a free pixel/VCR-style font, e.g. "VT323" + a bold condensed display font).
- Style-meter point values and decay rate.
- Particle effects and pop-up animation details.
- File/module layout.

## Content still needed from Prabhav

- Discord user ID: 915972726634729503 (he must also join the Lanyard Discord server
  for presence to show).
- OMORI audio files placed in `public/music/`.
