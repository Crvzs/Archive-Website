# Observer OS 2.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `crvzs.xyz` into **Observer OS 2.0** — a timeless, zero-animation-slop nocturnal hardware archive with intentional early-2000s weird GIF charms and a portable design system documented for `ObserverDL` and `Audio-Music-Converter`.

**Architecture:** Preserve the static Astro 7 + vanilla CSS cascade-layer foundation (`@layer tokens, reset, base, components, utilities`) with zero new runtime dependencies. Upgrade shared tokens and shell chrome first (bevel surfaces, crisp `10–12px` Departure Mono scale, live scrollspy Rail + compact Now Playing mini-deck, desktop Bottom OS Status Bar, and `<dialog closedby="any">` Quick-Jump Command Deck), then upgrade homepage sections into medium-specific tactile artifacts and align all subpages + `/colophon/`.

**Tech Stack:** Astro 7 (static output), TypeScript, Vanilla CSS (custom properties, cascade layers, `@property`, scroll-driven mask fades), Node.js 24 built-in test runner (`node --test`), `sharp` + `ffmpeg` (existing dev tooling for GIFs and OG card).

**Spec:** `docs/superpowers/specs/2027-01-02-observer-os-v2-design.md`

## Global Constraints

- Backup branch `backup/v1-original` at commit `c57e893` must remain untouched.
- Astro 7 static output (`output: "static"`), vanilla CSS only, zero new npm dependencies.
- Strict CSP (`astro.config.mjs`): `script-src` hash-only (bundled `<script>` tags only, no inline `onclick=` attributes), `img-src 'self'`, `font-src 'self'`, `media-src 'self'`, `connect-src 'self'`.
- Zero cookies, zero analytics, **zero `localStorage` or `sessionStorage`** — interactive toggles (CRT mode, bookshelf tab) stay strictly in-memory per page view.
- Zero animation slop: buttons/controls use instant or `<= 120ms` color/border/background transitions only (no scale/bounce/firework effects). Every animation and GIF halts or swaps to `*-still.png` under `prefers-reduced-motion: reduce`.
- `Departure Mono` floor: **no `font-size: 8px` or `font-size: 9px`** anywhere in `src/` (minimum `10px`, standard `11px`, primary data `12px`).
- `Fraunces` reserved for editorial/human titles (films, books, albums, games, section headlines, pull quotes); `Archivo` + `Departure Mono` for HiFi gear models, technical readouts, and controls.
- Immutable `/textures/` cache (`vercel.json`): new GIFs must use new filenames (`toy-heart`, `toy-skeleton`, `toy-observer`) with matching `*-still.png` fallbacks.
- Existing Zod schemas (`src/lib/schema.ts`: 4 canon films, 4 games, 5 books) and auto-synced JSON snapshots (`musicboard.json`, `stars.json`) remain untouched.
- Run Astro commands with `ASTRO_TELEMETRY_DISABLED=1` on Windows/sandbox (`$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check`).

## Review Focus

1. **Typing `/` inside an input (`CommandDeck` search or `/films/` ledger filter) must never hijack typing or reopen the palette** — pinned by unit + source assertions in Task 3.
2. **A transmission without an entry in `media.json` must render a clean typographic fallback (never a broken `<img>`)** — pinned by markup/fallback test in Task 6.
3. **`hidden="until-found"` tabpanels in `ShelfSection` must keep padding/border/background on an inner wrapper and render book 1 selected in initial HTML** — pinned by DOM/CSS tests in Task 5.
4. **Zero client storage (`localStorage`/`sessionStorage`), single `<h1>` per page, and valid CSP/local assets across all 10 routes** — pinned by build verification tests in Tasks 1 & 7.
5. **No `8px`/`9px` Departure Mono regressions, clickable `mailto:bb@crvzs.xyz` wrapping every `toy-mail`, and direct per-game `game.backloggd` links on homepage Save File** — pinned in Tasks 4, 5, 6, 7.

---

## File Map

- **Create:**
  - `tests/verify-site.test.mjs` — Node built-in (`node:test`) verification suite checking static build output, CSS rules, accessibility contracts, privacy constraints, and asset integrity.
  - `tests/search.test.mjs` — Unit tests for pure quick-jump search filtering (`src/lib/search.ts`).
  - `scripts/make-og.mjs` — Reproducible `sharp` SVG→PNG script generating `public/og.png` (`1200×630`).
  - `src/lib/search.ts` — Build-time index builder (`buildSearchIndex()`) and pure filter (`filterSearchItems(items, query)`).
  - `src/components/StatusBar.astro` — Desktop-only (`>= 960px`) `28px` fixed bottom OS status bar with live section readout, in-memory `[CRT]` toggle, and `[ / ] JUMP` button.
  - `src/components/CommandDeck.astro` — Native `<dialog closedby="any">` quick-jump modal with `/` and `Ctrl/Cmd+K` shortcuts, arrow navigation, and Safari light-dismiss fallback.
- **Modify:**
  - `package.json` — Add `"og"` and `"test"` scripts.
  - `scripts/make-webtoys.mjs` — Add `makeHeart()`, `makeSkeleton()`, `makeObserverButton()`.
  - `src/styles/tokens.css` — Add surface bevel tokens, `--status-bar-h`, `--mono-xs/sm/md` tokens.
  - `src/styles/base.css` — Add `.panel`, `.well`, `.crt-overlay`, `@property --fade-start/--fade-end`, `dialog:modal` + `dialog::backdrop` scroll containment, remove `8px`/`9px` font sizes.
  - `src/lib/nav.ts` — Export route metadata map for StatusBar page labels.
  - `src/layouts/Base.astro` — Mount `StatusBar`, `CommandDeck`, `.crt-overlay`, and desktop `padding-bottom: var(--status-bar-h)`.
  - `src/components/Rail.astro` — Add live `IntersectionObserver` scrollspy, compact Now Playing mini-deck, `[ / ] Jump` trigger, `10–11px` mono.
  - `src/components/Topbar.astro` — Add mobile `Jump` button, `closedby="any"` + fallback on `#site-index`, `10–11px` mono.
  - `src/components/Hero.astro`, `Ticker.astro`, `PageHeader.astro`, `CanonSection.astro`, `QueueSection.astro`.
  - `src/components/ListeningSection.astro`, `SaveFileSection.astro`, `ShelfSection.astro`.
  - `src/components/StarredSection.astro`, `SignalPathSection.astro`, `TransmissionsSection.astro`, `Reliquary.astro`, `ObserverSection.astro`, `Footer.astro`.
  - `src/pages/films.astro`, `music.astro`, `transmissions.astro`, `gear.astro`, `books.astro`, `games.astro`, `about.astro`, `colophon.astro`, `legal.astro`, `404.astro`.

---

### Task 1: Observer OS 2.0 Tokens, Surface Bevels & Verification Harness

**Files:**
- Modify: `package.json`
- Modify: `src/styles/tokens.css`
- Modify: `src/styles/base.css`
- Create: `tests/verify-site.test.mjs`

**Interfaces:**
- Produces CSS tokens in `tokens.css`: `--bevel-panel`, `--bevel-well`, `--bevel-raised`, `--status-bar-h: 28px`, `--mono-xs: 10px`, `--mono-sm: 11px`, `--mono-md: 12px`.
- Produces utility/component classes in `base.css`: `.panel` (hardware panel bevel), `.well` (recessed well), `.crt-overlay` (enabled via `html[data-crt="on"]`), `@property --fade-start` and `@property --fade-end` (unscoped `<length>`, initial `0px`), and `dialog:modal` / `dialog::backdrop` scroll containment.
- Produces test harness `tests/verify-site.test.mjs` runnable via `npm.cmd test`.

- [ ] **Step 1: Add `"test": "node --test tests/*.test.mjs"` to `package.json` and create `tests/verify-site.test.mjs`**

Write initial failing assertions in `tests/verify-site.test.mjs` (using `node:test`, `node:assert/strict`, `node:fs/promises`):
- `tokens.css` defines `--bevel-panel`, `--bevel-well`, `--status-bar-h`, `--mono-xs`, `--mono-sm`, `--mono-md`.
- `base.css` defines `.panel`, `.well`, `html[data-crt="on"]`, `@property --fade-start`, `@property --fade-end`, `dialog:modal` with `overscroll-behavior: contain`, `dialog::backdrop` with `overflow: hidden`, and contains zero `font-size: 8px` or `font-size: 9px`.
- Zero occurrences of `localStorage` or `sessionStorage` across `src/`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL (missing tokens/classes and `font-size: 8px` in `base.css`).

- [ ] **Step 3: Update `src/styles/tokens.css` and `src/styles/base.css`**

In `src/styles/tokens.css` inside `@layer tokens`:
- Add `--bevel-panel: inset 0 1px 0 rgb(233 227 211 / 0.06), inset 0 -1px 0 rgb(0 0 0 / 0.45);`
- Add `--bevel-well: inset 0 1px 0 rgb(0 0 0 / 0.55), inset 0 -1px 0 rgb(233 227 211 / 0.05);`
- Add `--bevel-raised: inset 0 1px 0 rgb(233 227 211 / 0.09), inset 0 -1px 0 rgb(0 0 0 / 0.5);`
- Add `--status-bar-h: 28px;`
- Add `--mono-xs: 0.625rem;` (`10px`), `--mono-sm: 0.6875rem;` (`11px`), `--mono-md: 0.75rem;` (`12px`).

In `src/styles/base.css`:
- Register `@property --fade-start` and `@property --fade-end` (`syntax: "<length>"`, `inherits: false`, `initial-value: 0px`) top-level outside `@layer` (per Modern Web Guidance).
- Add `.panel` (`background: var(--ink-800); border: 1px solid var(--line); box-shadow: var(--bevel-panel);`) and `.well` (`background: var(--ink-950); border: 1px solid var(--line-strong); box-shadow: var(--bevel-well);`) in `@layer components`, and update `.terminal` to use `var(--bevel-well)`.
- Add `dialog:modal { overscroll-behavior: contain; }` and `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }` in `@layer base` (do not set `display` on `dialog` unconditionally).
- Add `.crt-overlay` (fixed full-viewport `z-index: 95; pointer-events: none; opacity: 0;` revealing subtle static 1px/3px scanlines at `opacity: 0.18` when `html[data-crt="on"]` is set; stays static and subtle even under reduced motion).
- Update `.page-meta dt` from `font-size: 8px` to `var(--mono-xs)` (`10px`).

- [ ] **Step 4: Run checks, build, and tests**

Run: `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check; npm.cmd test`
Expected: `astro check` 0 errors, `node --test` PASS.

- [ ] **Step 5: Commit**

Run: `git add package.json src/styles/tokens.css src/styles/base.css tests/verify-site.test.mjs && git commit -m "feat(tokens): add Observer OS 2.0 surface bevels, mono scale, and CRT overlay"`

---

### Task 2: Custom Weird GIF Toys & OG Image Generator

**Files:**
- Modify: `scripts/make-webtoys.mjs`
- Create: `scripts/make-og.mjs`
- Modify: `package.json` (add `"og": "node scripts/make-og.mjs"`)
- Generate: `public/textures/toys/toy-heart.gif`, `toy-heart-still.png`, `toy-skeleton.gif`, `toy-skeleton-still.png`, `toy-observer.gif`, `toy-observer-still.png`, `public/og.png`
- Modify: `tests/verify-site.test.mjs`

**Interfaces:**
- Produces WebToy names consumable by `<WebToy name="..." />`: `"toy-heart"` (`48×48`), `"toy-skeleton"` (`48×64`), `"toy-observer"` (`88×31`), each with matching `-still.png`.
- Produces refreshed `public/og.png` (`1200×630`).

- [ ] **Step 1: Add failing asset verification tests in `tests/verify-site.test.mjs`**

Assert that `public/textures/toys/toy-heart.gif`, `toy-heart-still.png`, `toy-skeleton.gif`, `toy-skeleton-still.png`, `toy-observer.gif`, `toy-observer-still.png` exist with valid GIF (`GIF89a`) / PNG (`\x89PNG`) headers, and `public/og.png` exists with `1200×630` dimensions (read PNG IHDR width/height bytes 16–24).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL on missing new GIFs/stills.

- [ ] **Step 3: Add `makeHeart()`, `makeSkeleton()`, and `makeObserverButton()` to `scripts/make-webtoys.mjs` and create `scripts/make-og.mjs`**

In `scripts/make-webtoys.mjs`:
- `makeHeart()`: 12 frames (`48×48`), rotating faceted/wireframe 3D heart in `#D46A5E` / `#FF5BD1` with sodium/bone specular edge glint on `#080A08`.
- `makeSkeleton()`: 8 frames (`48×64`), crisp pixel-grid skeleton (cranium, jaw, ribcage, arms gently bobbing/nodding) in `#E9E3D3` / `#948C7A` with blinking sodium eye sockets on `#080A08`.
- `makeObserverButton()`: 8 frames (`88×31`), `CRVZS // OBSERVER OS` 88×31 badge with `#080A08` ground, `#E3A34B` frame highlight, blinking `#6F8F7C` status LED, and 2px rainbow bottom stripe.
- Register all three in `jobs` without modifying existing filenames' dimensions or contracts.

Create `scripts/make-og.mjs`:
- Uses `sharp` to render a `1200×630` SVG into `public/og.png` matching Observer OS 2.0: dark `#080A08` ground with subtle sodium/verdigris lighting, left rail preview (`Crvzs / OBSERVER OS`), headline `"I keep what hums."`, updated lead (*"Film, sound, literature, and the machines that hold them. Kept in a rain-streaked room."* — no stale Hungary/Budapest copy), and Observation Deck readout derived dynamically from `src/data/` JSON counts! Add `"og": "node scripts/make-og.mjs"` to `package.json`.

- [ ] **Step 4: Run generators and verify tests pass**

Run: `npm.cmd run toys; npm.cmd run og; npm.cmd test`
Expected: All GIFs + stills + `public/og.png` generated cleanly; `npm.cmd test` PASS. Visually inspect `toy-heart-still.png`, `toy-skeleton-still.png`, `toy-observer-still.png`, and `public/og.png` with `read_file` to verify crisp pixel art and typography.

- [ ] **Step 5: Commit**

Run: `git add package.json scripts/make-webtoys.mjs scripts/make-og.mjs public/textures/toys public/og.png tests/verify-site.test.mjs && git commit -m "feat(assets): generate heart, skeleton, observer GIF charms and update OG card"`

---

### Task 3: Search Index & Observer OS 2.0 Shell (`Rail`, `StatusBar`, `CommandDeck`, `Topbar`, `Base`)

**Files:**
- Create: `src/lib/search.ts`
- Create: `src/components/StatusBar.astro`
- Create: `src/components/CommandDeck.astro`
- Modify: `src/lib/nav.ts`
- Modify: `src/components/Rail.astro`
- Modify: `src/components/Topbar.astro`
- Modify: `src/layouts/Base.astro`
- Create: `tests/search.test.mjs`
- Modify: `tests/verify-site.test.mjs`

**Interfaces:**
- `src/lib/search.ts` exports:
  - `export interface SearchItem { id: string; group: string; label: string; meta: string; href: string; external?: boolean; }`
  - `export function buildSearchIndex(): SearchItem[]`
  - `export function filterSearchItems(items: SearchItem[], query: string): SearchItem[]`
- `src/lib/nav.ts` exports `routeLabels: Record<string, string>` mapping normalized paths (`/`, `/films/`, `/music/`, `/books/`, `/games/`, `/transmissions/`, `/gear/`, `/about/`, `/colophon/`, `/legal/`) to concise uppercase status labels (e.g., `"01 / DECK"`, `"ARCHIVE / FILM"`).
- Custom browser events (in-memory coordination, zero storage):
  - `window.dispatchEvent(new CustomEvent("observer:open-deck"))` opens `#command-deck`.
  - `window.dispatchEvent(new CustomEvent("observer:chapter", { detail: { n: string, label: string } }))` updates `StatusBar` active chapter label from `Rail` scrollspy.
  - `window.dispatchEvent(new CustomEvent("observer:toggle-crt"))` toggles `document.documentElement.dataset.crt` (`"on"` / deleted) and broadcasts `"observer:crt-change"` with `{ detail: { on: boolean } }` so `StatusBar` and `Reliquary` buttons stay in sync (`aria-pressed`).

- [ ] **Step 1: Write unit tests in `tests/search.test.mjs` and shell tests in `tests/verify-site.test.mjs`**

In `tests/search.test.mjs`:
- Test `filterSearchItems(items, "")` returns all items.
- Test case-insensitive matching against `label`, `meta`, and `group` (e.g. `"satantango"` matches Books, `"smsl"` matches Signal Path, `"training"` matches Canon).
- Test multi-token query (`"kubrick 1999"`) matches items containing all tokens across fields, and unmatched query returns `[]`.

In `tests/verify-site.test.mjs`:
- Assert built `dist/index.html` contains `#command-deck` with `closedby="any"` (and no `role="dialog"` or `aria-modal` attributes), contains `.statusbar`, contains the Rail Now Playing mini-deck linking to `/music/#rotation`, and `CommandDeck.astro` guards keyboard shortcuts against `INPUT`/`TEXTAREA`/`SELECT`/`isContentEditable` (Review Focus #1).
- Assert `#site-index` in `Topbar.astro` includes `closedby="any"`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL (`src/lib/search.ts` missing, shell elements absent).

- [ ] **Step 3: Implement `src/lib/search.ts`, `src/lib/nav.ts`, `StatusBar.astro`, `CommandDeck.astro`, `Rail.astro`, `Topbar.astro`, and `Base.astro`**

- `src/lib/search.ts`: `buildSearchIndex()` collects chapters (`01–10`), archive/utility pages, canon films, books, games, transmissions (linking to `/transmissions/#tx-${slug}`), gear units (`/gear/`), music reviews (external Musicboard links), and starred repos (external GitHub links). `filterSearchItems(items, query)` splits trimmed lowercase tokens and requires every token to appear in `${item.label} ${item.meta} ${item.group}`.
- `Rail.astro`:
  - Keep brand header, Sections (`01–10`), and Archive links (`10–11px` Departure Mono).
  - Add **Compact Now Playing Mini-Deck** (`.well` recessed box above `.rail__status`): `36×36px` spinning iridescent CD (`.mini-deck__disc`, halted under `prefers-reduced-motion`), `--verdigris-500` LED + `NOW` + `now.updated`, clickable link to `/music/#rotation` showing `"${now.listening.title}"` and `now.listening.artist`, plus a compact hairline row `BUILD: ${now.building}`.
  - Add `[ / ] Jump` button dispatching `observer:open-deck`.
  - Add lightweight `IntersectionObserver` script active when `window.location.pathname === "/"` that updates `aria-current="location"` on the active chapter link and dispatches `observer:chapter`.
- `StatusBar.astro`:
  - Desktop-only (`display: none` under `960px`), fixed bottom `left: var(--rail); right: 0; height: var(--status-bar-h);` on `--ink-950` with top hairline `var(--line)`.
  - Shows `● OBSERVER OS`, active location (`[data-status-location]`, initialized from `routeLabels[path]`, updated on `observer:chapter`), `CATALOG ${archiveCount}`, `NO COOKIES`, `[CRT: OFF]` toggle button (`aria-pressed="false"`, dispatches `observer:toggle-crt`), and `[ / ] JUMP` button (dispatches `observer:open-deck`).
- `CommandDeck.astro`:
  - Native `<dialog id="command-deck" class="deck well" closedby="any" aria-labelledby="deck-title">`.
  - Header with `<h2 id="deck-title">` (matching `Topbar.astro` and preserving the site's single-`<h1>` rule across all pages), search `<input type="search" autofocus>` filtering pre-rendered `<li data-search-text="...">` items, visible `Close` button (`<button type="button" data-close-deck>`), keyboard `ArrowDown`/`ArrowUp`/`Enter` selection, and global `keydown` listener for `/` and `(Ctrl|Meta)+K` that exits immediately if `target` is inside `INPUT`, `TEXTAREA`, `SELECT`, or `isContentEditable`.
  - Include feature-detected Safari `closedby` fallback (`if (!('closedBy' in HTMLDialogElement.prototype))` with `pointerdown`/`pointerup` bounds check).
  - Manage the single `observer:toggle-crt` / `observer:crt-change` handler cleanly in `Base.astro` (or `StatusBar.astro`) so toggling works on every route with zero storage.
- `Topbar.astro`: Add `Jump` button beside `Index` dispatching `observer:open-deck`, add `closedby="any"` + bounds fallback on `#site-index`, update all `8px`/`9px` font sizes to `var(--mono-xs)` / `var(--mono-sm)`.
- `Base.astro`: Render `<StatusBar />`, `<CommandDeck />`, and `<div class="crt-overlay" aria-hidden="true"></div>`. Add `padding-bottom: var(--status-bar-h)` to `.shell` at `@media (min-width: 960px)`.

- [ ] **Step 4: Run typecheck, build, and tests**

Run: `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check; npm.cmd run build; npm.cmd test`
Expected: 0 errors, build succeeds, all tests PASS.

- [ ] **Step 5: Commit**

Run: `git add src/lib/search.ts src/lib/nav.ts src/components/Rail.astro src/components/StatusBar.astro src/components/CommandDeck.astro src/components/Topbar.astro src/layouts/Base.astro tests/search.test.mjs tests/verify-site.test.mjs && git commit -m "feat(shell): add Observer OS 2.0 Rail mini-deck, scrollspy, StatusBar, and CommandDeck"`

---

### Task 4: Hero, Dynamic Snapshot Ticker, Canon Contact Sheet & Queue Filmstrip

**Files:**
- Modify: `src/components/Hero.astro`
- Modify: `src/components/Ticker.astro`
- Modify: `src/components/PageHeader.astro`
- Modify: `src/components/CanonSection.astro`
- Modify: `src/components/QueueSection.astro`
- Modify: `tests/verify-site.test.mjs`

**Interfaces:**
- `PageHeader.astro` removes `<Ticker />` and renders a clean `2px` static spectrum hairline `.spectrum-rule` so subpages stay calm while the homepage keeps the live-snapshot scrolling ticker.
- `Hero.astro` consumes `toy-heart` from Task 2 and `.well` from Task 1.
- `QueueSection.astro` consumes `@property --fade-start/--fade-end` from Task 1.

- [ ] **Step 1: Add failing tests in `tests/verify-site.test.mjs`**

Assert against built `dist/index.html` and `dist/films/index.html`:
- In `dist/index.html`, Hero wraps `toy-mail` inside `<a href="mailto:bb@crvzs.xyz"` and includes `toy-heart`.
- In `dist/index.html`, `.ticker` includes dynamic snapshot values from `now.json` (`Stone Temple Pilots`) and `latestReview.album`.
- In `dist/films/index.html`, `.ticker` is absent (replaced by `.spectrum-rule`).
- In `dist/index.html`, Queue frames link to `/films/#queue`.
- Zero `font-size: 8px` or `font-size: 9px` in `Hero.astro`, `Ticker.astro`, `PageHeader.astro`, `CanonSection.astro`, `QueueSection.astro`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implement upgrades across the 5 components**

- `Hero.astro`:
  - Add subtle nocturnal radial lighting (`rgb(227 163 75 / 0.08)` top-left + `rgb(111 143 124 / 0.06)` right) + subtle hairline grid texture at `0.025` opacity on `.hero` (stays subtle, never competes with text).
  - Upgrade `.signal` (Observation Deck) to `.well` with `SYS.001 // OBSERVATION DECK` header and a 16-segment hardware distribution bar at the bottom of the readout (colored segments reflecting catalog breakdown).
  - Wrap `toy-mail` in `<a class="hero__toy-link" href="mailto:bb@crvzs.xyz" aria-label="Email bb@crvzs.xyz">`, include `toy-globe` (`64×64`) and `toy-heart` (`48×48`), and snap all mono text to `var(--mono-xs)`/`var(--mono-sm)`.
- `Ticker.astro`:
  - Pull `now`, `latestReview`, `archiveCount`, `ratingLabel` from `../lib/data` to build dynamic snapshot items (`OBSERVER OS`, `NOW: "${now.listening.title}" — ${now.listening.artist}`, `LATEST: ${latestReview.album} (${ratingLabel(latestReview.rating)})`, `${archiveCount} OBSERVATIONS`, `NO COOKIES · NO ANALYTICS`, `BEST VIEWED AT 800×600`, `PRESS PLAY, NEVER AUTOPLAY`).
  - Pause track on `.ticker:hover .ticker__track, .ticker:focus-within .ticker__track { animation-play-state: paused; }`. Bump font-size to `var(--mono-xs)` (`10px`).
- `PageHeader.astro`: Replace `<Ticker />` + `<div class="rainbow-rule">` with a crisp static `2px` `.spectrum-rule` (`linear-gradient(90deg, var(--sodium-500), var(--verdigris-500), var(--web-cyan), var(--web-magenta), var(--web-yellow))`).
- `CanonSection.astro`: Style `.canon__item` as framed contact-sheet cells with a subtle top film-frame bar (`35MM · 01` + year + corner sprockets/ticks), subtle accent top rule on hover (`--sodium-500`), crisp `10px` mono metadata, and clean `<= 120ms` border/color transitions.
- `QueueSection.astro`: Add `FR-01`.. numbering, link each frame cleanly to `/films/#queue`, apply scroll-driven horizontal edge fade mask using `--fade-start` / `--fade-end` + `scroll-padding-inline: 2.5rem` (per Modern Web Guidance, keeping thin visible scrollbar as fallback), and snap mono text to `10px`.

- [ ] **Step 4: Run typecheck, build, and tests**

Run: `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check; npm.cmd run build; npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add src/components/Hero.astro src/components/Ticker.astro src/components/PageHeader.astro src/components/CanonSection.astro src/components/QueueSection.astro tests/verify-site.test.mjs && git commit -m "feat(home): upgrade Hero atmosphere, live Ticker, Canon frames, and Queue filmstrip"`

---

### Task 5: Mid-Page Paper Listening Room, Memory-Card Save File & Interactive Bookshelf

**Files:**
- Modify: `src/components/ListeningSection.astro`
- Modify: `src/components/SaveFileSection.astro`
- Modify: `src/components/ShelfSection.astro`
- Modify: `tests/verify-site.test.mjs`

**Interfaces:**
- `ListeningSection.astro` wraps the featured review in `.paper` (mid-page physical archival slip) + peeking `.feature__disc` spinning CD.
- `SaveFileSection.astro` links directly to `game.backloggd` per card.
- `ShelfSection.astro` implements accessible tabs (`role="tablist"`, `role="tab"`, `role="tabpanel"` with `hidden="until-found"` on panels 1..4 and inner `.book-slip__inner` styling wrapper, `beforematch` sync, and keyboard arrow navigation).

- [ ] **Step 1: Add failing tests in `tests/verify-site.test.mjs`**

Assert against built `dist/index.html` and component source:
- `ListeningSection` renders an `<article class="feature paper"` containing `.feature__disc` and `LISTENING SLIP`.
- `SaveFileSection` renders direct links to all 4 `game.backloggd` URLs (including `backloggd.com/games/red-dead-redemption-2/` and `backloggd.com/games/hotline-miami/`), not the generic `/u/Crvzs/` profile link on cards, and displays `MEM-01`..`MEM-04`.
- `ShelfSection` renders `role="tablist"`, 5 `role="tab"` `<button type="button">` elements with book 0 having `aria-selected="true"`, 5 `role="tabpanel"` elements with panels 1..4 having `hidden="until-found"`, direct `goodreads.com/book/show/` outbound links inside panels, and keeps padding/border on `.book-slip__inner` rather than `[role="tabpanel"]` (Review Focus #3).
- Zero `font-size: 8px` or `font-size: 9px` in these 3 files.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implement `ListeningSection.astro`, `SaveFileSection.astro`, and `ShelfSection.astro`**

- `ListeningSection.astro`:
  - Wrap `.feature` in `.paper` with crisp archival header bar (`LISTENING SLIP // OBSERVED {reviewed}` + `musicboardIsStale` badge), dark ink `--paper-ink`, `--sodium-700` accent for score/links, and `.rating__seg` styled with crisp dark/sodium-700 contrast on paper.
  - Place a peeking `conic-gradient` iridescent spinning CD (`.feature__disc`, `aria-hidden="true"`, stops under `prefers-reduced-motion`) emerging cleanly behind the right edge of the album sleeve.
  - Below the paper insert, keep earlier reviews on dark `--ink-900` ground with `10–11px` mono, and upgrade `.descent` into a clean connected signal-tree (horizontal connector lines between `Nirvana` → `Black Sabbath` → `Electric Wizard`, plus an orthogonal `└─` branch rail for `Alice in Chains — Facelift, Dirt`).
- `SaveFileSection.astro`:
  - Style `.game` as `.panel` PS1/PS2 memory-card save slots: recessed top slot bar showing `MEM-01`..`MEM-04`, 4 tiny hardware block squares (`▪▪▪▫`), and `FINISHED` tag; 4px colored spine bar; Fraunces title + studio/year + note; link both title and bottom link directly to `game.backloggd`.
- `ShelfSection.astro`:
  - Two-column desktop layout (`auto minmax(0, 1fr)`): left is a horizontal row of 5 variable-height/width tactile book spines resting on a beveled wooden/metal shelf rail (`.shelf__ledge`), right is the Library Slip container holding 5 `role="tabpanel"` panels stacked in the same grid cell (no `gap` between hidden panels!).
  - Define per-book spine dimensions (`width`: `68px`, `82px`, `62px`, `66px`, `92px`; `height`: `236px`, `258px`, `216px`, `224px`, `272px`) with book 5 (*Satantango*) in `.paper`. Each spine is a `<button type="button" role="tab" id={`book-tab-${book.slug}`} aria-selected={index === 0 ? "true" : "false"} tabindex={index === 0 ? 0 : -1}>` with a non-color bottom/top selection indicator border (`::after`) so selected state never relies on color alone.
  - Each `role="tabpanel"` wraps an inner `<div class="book-slip__inner panel">` (carrying all padding, border, and background — never on `[role="tabpanel"]` itself!) displaying index `01 / 05`, Fraunces title, original title with `lang` (`ja` for `no-longer-human`, `hu` for `satantango`, `fr` for Camus), author · year, note, and `<a href={book.goodreads}>On Goodreads ↗</a>`.
  - Add minimal script handling click, `ArrowLeft`/`ArrowRight`/`Home`/`End` selection-follows-focus, and `beforematch` on panels so browser find-in-page automatically activates the matching book spine.

- [ ] **Step 4: Run typecheck, build, and tests**

Run: `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check; npm.cmd run build; npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add src/components/ListeningSection.astro src/components/SaveFileSection.astro src/components/ShelfSection.astro tests/verify-site.test.mjs && git commit -m "feat(home): add paper listening slip, memory-card save slots, and interactive bookshelf"`

---

### Task 6: Starred, Signal Path Rack, Transmission Poster Monitors, Weird Reliquary & Footer

**Files:**
- Modify: `src/components/StarredSection.astro`
- Modify: `src/components/SignalPathSection.astro`
- Modify: `src/components/TransmissionsSection.astro`
- Modify: `src/components/Reliquary.astro`
- Modify: `src/components/ObserverSection.astro`
- Modify: `src/components/Footer.astro`
- Modify: `tests/verify-site.test.mjs`

**Interfaces:**
- `TransmissionsSection.astro` links each card to `/transmissions/#tx-${tx.slug}` (anchors added in Task 7) and renders `media[tx.slug]?.poster` with clean fallback when undefined.
- `Reliquary.astro` consumes `toy-heart`, `toy-skeleton`, `toy-observer` from Task 2 and syncs its `[CRT]` button with `observer:toggle-crt` / `observer:crt-change` from Task 3.

- [ ] **Step 1: Add failing tests in `tests/verify-site.test.mjs`**

Assert against built `dist/index.html` and component source:
- `SignalPathSection.astro` styles `.rack__model` with `var(--font-ui)` (not `var(--font-display)`).
- `TransmissionsSection` renders `<img` tags referencing `/media/glassworks/poster.webp`, `/media/heroes/poster.webp`, `/media/ocean-man/poster.webp`, links to `/transmissions/#tx-glassworks`, renders a warning badge for `Glassworks`, and includes a graceful fallback branch when `media[tx.slug]` is absent (Review Focus #2).
- `Reliquary` includes `toy-heart`, `toy-skeleton`, `toy-observer`, a copyable 88×31 snippet (`crvzs.xyz`), and a `[CRT]` toggle button (`data-crt-toggle`).
- `Footer` wraps `toy-mail` inside `<a href="mailto:bb@crvzs.xyz"`.
- Zero `font-size: 8px` or `font-size: 9px` in these 6 files.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL.

- [ ] **Step 3: Implement upgrades across the 6 components**

- `StarredSection.astro`: Apply `.panel` bevel framing on `.lab` cards, set `.lab__title` to `Archivo` (`--font-ui`, weight `500`) or clean technical styling while keeping crisp `10–11px` Departure Mono metadata and flat instant button states.
- `SignalPathSection.astro`: Rebuild `.rack` as a connected HiFi patchbay schematic — `.rack__stage` cards with stage junction LEDs (`--sodium-500`), inline signal-path connector tags between stages (`OPTICAL` → `LINE` → `POWER` → `ROOM`), `.panel` faceplate units for each component, and `.rack__model` set in crisp `var(--font-ui)` (`font-weight: 500`) + `var(--font-data)` unit kind badge.
- `TransmissionsSection.astro`: Import `media` from `../lib/data`. Inside each `.tx` card, render a `.tx__monitor.well.terminal--scan` viewport displaying `<img src={media[tx.slug].poster} alt={`Still from ${tx.title}`} width={media[tx.slug].width} height={media[tx.slug].height} loading="lazy" decoding="async" />` (centered cleanly for `9:16` portrait cuts inside a dark pillarboxed monitor frame, full-bleed `16:9` for landscape) when `media[tx.slug]` exists, or a typographic title-card fallback when absent. Show a compact `--blood-400` `FLASHING LIGHT` pill when `tx.warning` is set. Link the monitor & title to `/transmissions/#tx-${tx.slug}`.
- `Reliquary.astro`:
  - Add `toy-heart` (`48×48`), `toy-skeleton` (`48×64`), and `toy-observer` (`88×31`) to `toys`.
  - Add a **Link Back / 88×31** recessed `.well` bar showing `toy-observer`, a readonly `<code>` snippet (`<a href="https://crvzs.xyz"><img src="https://crvzs.xyz/textures/toys/toy-observer.gif" alt="Crvzs — Observer OS" width="88" height="31"></a>`), and an instant `Copy` button (`navigator.clipboard.writeText` with text swap `Copy` → `Copied`, zero animation slop).
  - Add a `Monitor / CRT Scanlines` toggle button (`data-crt-toggle`, `aria-pressed="false"`) dispatching `observer:toggle-crt` and listening to `observer:crt-change`.
  - Keep existing badges, sparkle pointer trail (disabled under reduced motion), and rainbow footer bar; bump all `8px`/`9px` mono to `10–11px`.
- `ObserverSection.astro` & `Footer.astro`: Upgrade `.now` to `.well`, wrap footer `toy-mail` in `<a href="mailto:bb@crvzs.xyz">`, bump all `8px`/`9px` mono to `10–11px`.

- [ ] **Step 4: Run typecheck, build, and tests**

Run: `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check; npm.cmd run build; npm.cmd test`
Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add src/components/StarredSection.astro src/components/SignalPathSection.astro src/components/TransmissionsSection.astro src/components/Reliquary.astro src/components/ObserverSection.astro src/components/Footer.astro tests/verify-site.test.mjs && git commit -m "feat(home): add transmission poster monitors, rack schematic, and expanded Reliquary"`

---

### Task 7: Subpages, Searchable Film Ledger & Observer OS 2.0 Colophon

**Files:**
- Modify: `src/pages/films.astro`
- Modify: `src/pages/music.astro`
- Modify: `src/pages/transmissions.astro`
- Modify: `src/pages/gear.astro`
- Modify: `src/pages/books.astro`
- Modify: `src/pages/games.astro`
- Modify: `src/pages/about.astro`
- Modify: `src/pages/colophon.astro`
- Modify: `src/pages/legal.astro`
- Modify: `src/pages/404.astro`
- Modify: `tests/verify-site.test.mjs`

**Interfaces:**
- `src/pages/music.astro` exposes `#rotation` anchor (consumed by `Rail.astro` mini-deck).
- `src/pages/transmissions.astro` exposes `#tx-${tx.slug}` anchors (consumed by `TransmissionsSection.astro` and `CommandDeck.astro`).
- `src/pages/films.astro` adds client-side ledger filter input inside `<details class="ledger">`.
- `src/pages/colophon.astro` documents Observer OS 2.0 for both web and desktop apps (`ObserverDL`, `Audio-Music-Converter`).

- [ ] **Step 1: Add final whole-site verification tests in `tests/verify-site.test.mjs`**

Assert across all 10 built pages in `dist/`:
- Every page (`index`, `films`, `music`, `books`, `games`, `transmissions`, `gear`, `about`, `colophon`, `legal`, `404`) has exactly one `<h1>`, has zero `localStorage`/`sessionStorage`, and has zero inline `onclick=` attributes.
- Zero `font-size: 8px` or `font-size: 9px` declarations remain anywhere in `src/`!
- `dist/films/index.html` contains the ledger filter `<input type="search"` and live status counter.
- `dist/music/index.html` contains `id="rotation"`.
- `dist/transmissions/index.html` contains `id="tx-glassworks"`, `id="tx-heroes"`, `id="tx-ocean-man"`.
- `dist/gear/index.html` uses `var(--font-ui)` for `.unit__model`.
- `dist/colophon/index.html` documents Observer OS 2.0 surface tiers, hardware bevels, zero-slop interaction rules, and desktop-app portability (`ObserverDL`, `Audio-Music-Converter`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm.cmd test`
Expected: FAIL on subpage anchors, ledger filter, colophon content, and remaining `8px`/`9px` sizes in `src/pages/`.

- [ ] **Step 3: Implement updates across all 10 subpages**

- `films.astro`: Add `<div class="ledger__filter">` inside `.ledger__body` containing `<label class="sr-only" for="ledger-search">Filter liked films</label>`, `<input id="ledger-search" type="search" placeholder="Filter by title or year…" autocomplete="off" />`, and `<p class="ledger__matches" aria-live="polite">`. Add lightweight script filtering `.ledger__list li` via `data-title`/`data-year`, updating match count and toggling an empty-state note. Bump all `8px`/`9px` mono to `10–11px`.
- `music.astro`: Add `id="rotation"` to the Rotation `<section>`, apply `.panel`/`.well` bevels, bump `8px`/`9px` mono to `10–11px`.
- `transmissions.astro`: Add `id={`tx-${tx.slug}`}` to each `.tx` `<article>` (with `scroll-margin-top: 24px`), apply `.well` bezel on `.tx__frame`, bump `8px`/`9px` mono to `10–11px`.
- `gear.astro`: Switch `.unit__model` to `var(--font-ui)` (`font-weight: 500`), apply `.panel` bevel on `.signal` overview bar, bump `8px`/`9px` mono to `10–11px`.
- `books.astro`, `games.astro`, `about.astro`, `legal.astro`, `404.astro`: Apply `.panel`/`.well` bevel consistency and bump all `8px`/`9px` mono to `10–11px` (and add `toy-heart` or `toy-skeleton` cleanly on `404.astro` alongside the existing lost-signal toys).
- `colophon.astro`: Update to **Observer OS 2.0** specification — document the 5 surface tiers (Ground, Recessed Well, Hardware Panel, Raised Unit, Physical Paper Insert) with live visual swatches, the strict Fraunces vs. Archivo/Mono role split, the `10–12px` pixel-grid Departure Mono floor, the zero-slop interaction contract, the new weird GIF charms, and a dedicated **App Density / Desktop Portability** block referencing `ObserverDL` and `Audio-Music-Converter`.

- [ ] **Step 4: Full verification (typecheck + build + automated test suite + live preview check)**

Run: `$env:ASTRO_TELEMETRY_DISABLED="1"; npm.cmd run check; npm.cmd run build; npm.cmd test`
Expected: `astro check` 0 errors/warnings, `astro build` builds all 11 static pages cleanly, `npm.cmd test` 100% PASS.
Also start `astro preview` and probe key routes (`/`, `/films/`, `/music/`, `/transmissions/`, `/colophon/`, `/textures/toys/toy-heart.gif`, `/og.png`) in the same command to confirm HTTP 200 and clean responses before stopping the server.

- [ ] **Step 5: Commit**

Run: `git add src/pages tests/verify-site.test.mjs && git commit -m "feat(pages): add film ledger filter, transmission anchors, and Observer OS 2.0 colophon"`

---

## Self-Review Check

- **Spec coverage:** Every requirement from `docs/superpowers/specs/2027-01-02-observer-os-v2-design.md` maps directly to Tasks 1–7 (tokens/bevels/CRT/scroll containment → T1; new GIF charms + OG → T2; Rail mini-deck + scrollspy + StatusBar + CommandDeck + Topbar → T3; Hero + dynamic Ticker + PageHeader + Canon + Queue → T4; paper Listening Room + Memory-Card Save File + interactive Bookshelf → T5; Starred + Signal Path rack + Transmission posters + Reliquary + Observer + Footer → T6; Subpages + Film Ledger filter + Observer OS 2.0 Colophon → T7).
- **Review Focus coverage:** All 5 edge cases pinned to explicit tests in Tasks 1, 3, 4, 5, 6, 7.
- **Type & event consistency:** `SearchItem`, `buildSearchIndex`, `filterSearchItems`, `routeLabels`, `observer:open-deck`, `observer:chapter`, `observer:toggle-crt`, `observer:crt-change`, `toy-heart`, `toy-skeleton`, `toy-observer`, `#rotation`, and `#tx-${tx.slug}` match identically across every producing and consuming task.
