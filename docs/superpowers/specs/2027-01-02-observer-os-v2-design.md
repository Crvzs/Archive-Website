# Observer OS 2.0 — Personal Archive & Shared Design Language

**Date:** 2027-01-02  
**Project:** `crvzs.xyz` (Astro 7 static personal archive) + shared design specification for `ObserverDL` and `Audio-Music-Converter`  
**Backup Reference:** Git branch `backup/v1-original` at commit `c57e893`

---

## 1. Intent & Why

`crvzs.xyz` already has a distinctive voice (*"I keep what hums"*, *"a witness with a shelf"*) and disciplined engineering, while its two sibling desktop utilities (`ObserverDL` and `Audio-Music-Converter`) already share its dark nocturnal palette (`Sodium & Soil`). However, the current website sits in an awkward middle ground:

- Visually, 90% of the site reads as a quiet, flat modern editorial template (large empty black areas, repeated hairline text boxes), while the early-2000s elements (GIFs, rainbow rule, ticker, Reliquary) feel quarantined or pasted on.
- Key visual assets that already exist in the repository — transmission video posters (`public/media/*/poster.webp`), the spinning iridescent CD in `/music/`, per-game Backloggd links, and the physical `.paper` surface — are hidden, broken, or underused on the homepage.
- The site is called **Observer OS**, yet lacks basic OS feedback (no active scrollspy in the rail, no status bar, no quick jump, no filter on the 90-film ledger).

The goal of **Observer OS 2.0** is to elevate `crvzs.xyz` from "tasteful dark template" to an unmistakable, timeless personal archive — and simultaneously codify a clean, hardware-inspired design language that `ObserverDL` and `Audio-Music-Converter` can inherit when redesigned.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Timeless, honest utility:** Interfaces that feel neither dated nor trend-chasing. Buttons and controls respond cleanly and immediately without visual theatrics.
- **Unified Observer OS 2.0 design language:** Crisp 1px hardware-bevel surfaces, recessed readouts, disciplined typography roles, segmented meters, and a persistent desktop bottom status bar that map 1:1 to desktop apps.
- **Charming, intentional early-web weirdness:** Custom-generated weird GIF charms (3D rotating heart, skeleton, wireframe globe, flame, 88×31 buttons) woven naturally into the archive and Reliquary — confident and human, never apologetic.
- **Tactile variety across chapters:** Replace repeated dark text boxes with medium-specific artifacts: transmission poster monitors, variable-size interactive book spines, PS1/PS2 memory-card save slots, a mid-page physical `.paper` listening slip, and a HiFi rack signal schematic.
- **Quiet OS ergonomics:** Active chapter scrollspy in the rail, a compact "Now Playing" mini-deck in the sidebar, an instant `/` (`Ctrl+K`) quick-jump palette, and instant filtering on the film ledger.

### Non-Goals
- Adding a backend, CMS, database, accounts, comments/dynamic guestbook server, or third-party runtime API calls.
- Changing the Zod data contracts (`canon` locked at 4, `games` locked at 4, `books` locked at 5) or hand-editing auto-synced `musicboard.json` / `stars.json`.
- Implementing the redesigns inside the separate `ObserverDL` and `Audio-Music-Converter` repositories (this project produces the live website and updates `/colophon/` as the portable spec).

### Anti-Goals (Hard Failures Even If Technically Working)
- **Zero modern animation slop:** No springy/bouncy button animations, no hover scale-ups or multi-stage micro-animation fireworks on clicks, no scroll-jacking, no parallax gimmicks, no frosted-glass/neumorphism trend chasing.
- **No full-blown GeoCities costume:** No tiled neon page backgrounds, no chaotic font clashes, no unreadable contrast, no "deliberately broken/ugly" retro parody.
- **Zero tracking or client storage:** No cookies, no analytics, and **no `localStorage` or `sessionStorage`** (any interactive view toggles such as CRT scanline mode live strictly in-memory for the current page view, keeping the `/legal/` privacy promise airtight).

---

## 3. Technical Constraints

- **Stack:** Astro 7 static output (`output: "static"`), vanilla CSS using `@layer tokens, reset, base, components, utilities`, zero frontend framework runtime, zero new npm dependencies.
- **Strict CSP (`astro.config.mjs`):** `script-src` is hash-only (handled automatically by Astro `<script>` bundling), `img-src 'self'`, `font-src 'self'`, `media-src 'self'`, `connect-src 'self'`. Every GIF and image must be local under `public/`.
- **Asset Generation & Caching (`vercel.json`):** `public/textures/` is served with `Cache-Control: public, max-age=31536000, immutable`. New GIFs generated via `scripts/make-webtoys.mjs` (`sharp` + `ffmpeg`, both verified available locally) **must use new filenames** (e.g., `toy-heart.gif`, `toy-skeleton.gif`, `toy-observer.gif`) and ship matching `*-still.png` files for `<picture>` reduced-motion fallback.
- **Accessibility & Reduced Motion:** Every animation and GIF must halt or swap to its static still frame under `prefers-reduced-motion: reduce`. Single `<h1>` per page, visible `:focus-visible` sodium focus rings, intrinsic image dimensions, keyboard-accessible interactive controls.
- **Data Integrity:** `npm run check` (`ASTRO_TELEMETRY_DISABLED=1`) and `npm run build` must pass with zero warnings/errors against all existing JSON snapshots and `src/lib/schema.ts`.

---

## 4. Approaches Considered

| Approach | Summary | Tradeoffs |
| --- | --- | --- |
| **A. Hardware Instrument + Living Cabinet** | Matte-black hi-fi equipment + late-90s/2000s utility software chrome (crisp 1px bevels, recessed wells, bottom OS status bar, tactile artifacts per medium, weird GIF charms). | Best balance of timeless craft + personal soul; translates 1:1 to `ObserverDL` and `Audio-Music-Converter`. Slightly more structured than a loose personal shrine. |
| **B. Nocturnal Print Zine + Weird Marginalia** | Ultra-minimal flat hairline grids, multiple `.paper` inserts, weird GIFs placed strictly as quiet margin footnotes. | Zero risk of visual heaviness, effortless print elegance — but feels less like an "OS" and gives desktop apps less structural chrome to inherit. |
| **C. Windowed Personal Deck** | Every homepage section framed as a classic early-2000s OS window with titlebar chrome, beveled borders, and a docked Winamp-style mini-deck in the rail. | Strongest retro-workstation hit — but risks feeling boxed-in or costume-like on long editorial reading pages (`/music/`, `/about/`). |

**Chosen Direction:** **Approach A + the compact "Now Playing" mini-deck from Approach C.**  
This delivers a timeless, zero-slop hardware/OS shell that scales cleanly to desktop apps, gives the rail living presence on every page via the compact Now Playing mini-deck, and lets weird early-web GIFs shine naturally without boxing the entire site into retro windows.

---

## 5. Observer OS 2.0 Design Language (Web + Desktop App Portable Spec)

This section defines the reusable system shared between `crvzs.xyz`, `ObserverDL`, and `Audio-Music-Converter`, and will be documented on `/colophon/`.

### 5.1 Palette & Surface Tiers (`src/styles/tokens.css`)
Keep the existing **Sodium & Soil** palette (`--ink-950` through `--ink-500`, `--bone-100` through `--bone-700`, `--sodium-500/600/700`, `--verdigris-500`, `--rain-500`, `--blood-400`, `--paper-100/200/300`, and `--web-*` relics), organized into **five explicit surface tiers**:

1. **Ground (`--ink-900` `#080a08`):** Primary page/app canvas.
2. **Recessed Well (`--ink-950` `#050605`):** Data readouts, terminal panels, status bar, active drawer wells, monitor bezels. Styled with an inset top shadow (`inset 0 1px 0 rgb(0 0 0 / 0.55)`) and faint bottom catchlight (`inset 0 -1px 0 rgb(233 227 211 / 0.05)`).
3. **Hardware Panel (`--ink-800` `#0e110e`):** Interactive modules, save slots, rack units, cards. Styled with a crisp 1px hardware bevel (`border: 1px solid var(--line)`, `box-shadow: inset 0 1px 0 rgb(233 227 211 / 0.06), inset 0 -1px 0 rgb(0 0 0 / 0.45)`).
4. **Raised Unit (`--ink-700` `#151915`):** Active/hovered hardware panels and keycaps/buttons.
5. **Physical Paper Insert (`.paper`, `--paper-100` `#e7dfc9`):** Not a light theme. Reserved strictly for tipped-in archival objects (one mid-page listening slip on `/`, one book spine, and the colophon/footer sheet).

### 5.2 Typography & Pixel-Grid Discipline
- **Departure Mono (`--font-data`) floor:** Eliminate all `8px` and `9px` usages across the codebase. Snap metadata, labels, badges, and status bar readouts to a crisp pixel-grid scale (`10px` minimum for micro-tags/indices, `11px` standard UI/nav/status labels, `12px` primary data readouts). This eliminates subpixel blurring and gives desktop-grade sharpness.
- **Role separation between Fraunces & Archivo/Mono:**
  - **Fraunces (`--font-display`):** Reserved strictly for human/editorial expression — page/section titles, film titles, book titles, album/review titles, game titles, and the Observer pull quote.
  - **Archivo (`--font-ui`) + Departure Mono (`--font-data`):** Used for **technical/hardware/software entities** — HiFi component models (`SMSL D1`, `Yamaha RX-V379`), software product titles in system contexts, repo names, specs, status readouts, and controls. This stops Fraunces from feeling overused and sharpens the human-vs-machine contrast central to Observer OS.

### 5.3 Zero-Slop Interaction & Motion Contract
- Buttons and links use **instant or crisp (`<= 120ms`) color/border/background transitions only**. Never apply `transform: scale()`, bouncy cubic-beziers, glow explosions, or multi-stage click animations to buttons or controls.
- Panels, dialogs, and tabs switch cleanly and immediately.
- Motion is limited strictly to **diegetic/ambient artifacts** (spinning CD disc, blinking cursor, ticker scroll, weird GIF frames, Reliquary sparkle trail) — and **100% of them halt or fall back to still frames under `prefers-reduced-motion: reduce`**.

---

## 6. Shell & Chrome Architecture

### 6.1 Left Rail (`src/components/Rail.astro`, desktop `>= 960px`, width `248px`)
Top-to-bottom structure:
1. **Brand Header:** `Monogram` (`BB`) + `Crvzs` / `OBSERVER OS` (unchanged identity, crisper `10px` subtitle).
2. **Sections Nav (`01–10`):** On `/`, driven by a lightweight `IntersectionObserver` **live scrollspy** that sets `aria-current="location"` on the currently visible chapter, illuminating its left border, number, and label in `--sodium-500`. Clicking jumps cleanly to the section.
3. **Archive Pages Nav:** `Film`, `Music`, `Books`, `Games`, `Transmissions`, `Signal Path`, `Observer` (keeps `aria-current="page"` on subpages).
4. **Compact "Now Playing" Mini-Deck:** A recessed hardware module (`--ink-950`, 1px bevel) docked above the status footer on every page:
   - Mini `36×36px` spinning iridescent CD disc (reusing the conic-gradient disc aesthetic from `/music/`, stops under reduced motion) beside a live-style `NOW` indicator dot (`--verdigris-500`) and date from `now.json`.
   - Track title and artist from `now.json` (`"Sex Type Thing" — Stone Temple Pilots`), clickable straight to `/music/#rotation`.
   - Subtle hairline row showing current `Building` value (`ObserverDL`).
5. **Rail Footer:** Quick `[ / ] Jump` trigger button + build date + `/legal/` link (`10px` Departure Mono).

### 6.2 Persistent Bottom OS Status Bar (New: `src/components/StatusBar.astro`, desktop `>= 960px`)
Directly mirrors the bottom chrome of `ObserverDL` (`height: 28px`, fixed bottom, spanning from `var(--rail)` to `right: 0`, `--ink-950` ground, `1px solid var(--line)` top border, `z-index: 45`; `.shell` gets `padding-bottom: 28px` on desktop so nothing is ever obscured):
- **Left cluster:** `●` (`--verdigris-500` LED) `OBSERVER OS` · Live current location readout (updates via scrollspy on `/`, e.g., `04 / LISTENING`; shows current route label on subpages, e.g., `ARCHIVE / FILMS`).
- **Center/Right cluster:** `CATALOG {archiveCount}` · `NO COOKIES` · `[CRT: OFF/ON]` button (toggles subtle full-viewport CRT scanline overlay in-memory, `aria-pressed`, hidden/disabled gracefully if `prefers-reduced-motion` is not affected — scanlines are static 1px lines with `pointer-events: none` and low opacity `0.18` so readability stays high) · `[ / ] JUMP` button.
- Desktop-only (`display: none` below `960px`) to keep mobile clean and unobstructed.

### 6.3 Quick-Jump Command Deck (New: `src/components/CommandDeck.astro`)
A zero-slop native `<dialog>` modal triggered by pressing `/` (when not focused in an input), `Ctrl+K` / `Cmd+K`, or clicking `[ / ] JUMP` in the Rail, Status Bar, or Mobile Topbar:
- Contains a pre-rendered static index of all **10 homepage sections**, **all archive/utility routes**, **4 canon films**, **5 books**, **4 games**, **3 transmissions**, **5 gear units**, **recent music reviews**, and **starred repos** (generated at build time from `src/lib/data.ts` — zero runtime fetches).
- Instant client-side substring filtering as you type, arrow-key (`↑`/`↓`) selection, `Enter` to navigate (external links clearly marked `↗`), `Escape` or backdrop click to close.
- Styled as a crisp recessed hardware terminal panel (`--ink-950`, `1px` bevel, sodium focus indicator) with zero bounce/scale animations.

### 6.4 Mobile Topbar (`src/components/Topbar.astro`, `< 960px`)
Keeps the existing `56px` fixed header and native `<dialog>` index drawer, adding a compact `Jump` button next to `Index` to open the Command Deck on mobile, and updates micro-type to `10–11px`.

---

## 7. Homepage & Subpage Section Design

### 7.1 Hero (`src/components/Hero.astro`)
- **Nocturnal Room Atmosphere:** Subtle layered radial lighting (soft sodium wash top-left + faint verdigris tint right, plus a barely-there subtle grid/vignette depth) so the hero feels like a lit dark desk in a rain-streaked room rather than flat `#080a08` emptiness.
- **Observation Deck Readout:** Upgraded to the Observer OS 2.0 recessed hardware bezel with a crisp header bar (`SYS.001 // OBSERVATION DECK`), blinking sodium block cursor, tabular counters, and a subtle segmented capacity/catalog bar (visually echoing `ObserverDL`'s segment map and `Audio-Music-Converter`'s readout).
- **Functional & Weird Badges:**
  - Wrap `toy-mail` in `<a href="mailto:bb@crvzs.xyz">` so clicking the blinking "MAIL ME" envelope actually opens mail.
  - Pair `toy-mail`, `toy-globe`, and the new **`toy-heart`** (3D rotating wireframe/dithered heart) cleanly beside the `"Hand-coded. No framework. No exit."` note.

### 7.2 Dynamic Snapshot Ticker (`src/components/Ticker.astro`)
- Instead of repeating 8 identical static slogans on every page, make the homepage ticker pull **real build-time snapshot data** alongside signature lines: e.g., `OBSERVER OS` · `NOW: "Sex Type Thing" — Stone Temple Pilots` · `LATEST: {latestReview.album} ({latestReview.rating}/10)` · `{archiveCount} OBSERVATIONS` · `NO COOKIES · NO ANALYTICS` · `BEST VIEWED AT 800×600` · `PRESS PLAY, NEVER AUTOPLAY`.
- Pause scrolling cleanly on `:hover` / `:focus-within`.
- **Homepage only** (keep `Ticker` + `.rainbow-rule` under the Hero; on subpages in `PageHeader.astro`, replace the redundant full scrolling ticker with a crisp `2px` static spectrum hairline rule so subpages feel calmer and more distinct).

### 7.3 Canon (`src/components/CanonSection.astro`)
- Upgrade the 4 plain columns into **film contact-sheet frames**: each card gets a crisp hardware top strip (`35MM · 01` + year), a subtle recessed monochrome/accented aspect-ratio frame bar (`2.39:1` / film perforation tick detail or director slate), Fraunces title, note, and direct Letterboxd link. Distinct subtle top-border accent tones per film or crisp sodium hover state.

### 7.4 Queue (`src/components/QueueSection.astro`)
- Keep the horizontal `.perf` filmstrip metaphor (it's already one of the best ideas on the site), enhance with:
  - Crisp `FR-01`..`FR-17` frame codes and `10px` mono metadata.
  - Subtle right-edge scroll fade indicator so visitors immediately see the strip continues horizontally.
  - Make each frame link cleanly to `/films/#queue` (with the frame title clickable) so no card feels like a dead end.

### 7.5 Listening Room (`src/components/ListeningSection.astro`) — Mid-Page Paper Insert
- **Physical `.paper` Insert:** Wrap the Featured Latest Review inside a framed `.paper` archival listening slip (with subtle perforated/notched archival header `LISTENING SLIP // OBSERVED {date}`, dark ink `--paper-ink`, sodium-700 accent, and hairline rules). This creates one unforgettable mid-page material shift that honors the colophon's *"Paper is a physical insert, not a light theme"* rule.
- **Spinning Disc Presence:** Pair the album cover with a partially peeking **iridescent spinning CD** behind the right edge of the sleeve (static under `prefers-reduced-motion`) — bringing `/music/`'s standout tactile motif directly onto the homepage.
- **Earlier Reviews & The Descent:** Remain on the dark `--ink-900` ground below the paper insert. Upgrade "The Descent" lineage into a cleaner connected schematic (horizontal signal trace with labeled nodes `Nirvana → Black Sabbath → Electric Wizard` and a visually forked orthogonal branch underneath for `Alice in Chains — Facelift, Dirt`).

### 7.6 Save File (`src/components/SaveFileSection.astro`)
- Reframe the 4 cards as **PS1/PS2 Memory Card Save Slots**:
  - Hardware-beveled recessed slot header with `MEM-01`..`04`, tiny segmented block-usage indicator (`▪▪▪▫`), and `FINISHED` tag.
  - Crisp vertical colored spine bar (`--sodium-500`, `--verdigris-500`, `--blood-400`, `--rain-500`).
  - **Fix existing link bug:** Link each game directly to `game.backloggd` (matching `games.astro`) instead of the generic profile root.

### 7.7 Shelf (`src/components/ShelfSection.astro`) — Interactive Physical Bookshelf
- Replace the 5 identical `76×232px` rectangles + duplicated titles with a **real tactile bookshelf + library slip inspector**:
  - **Left/Top:** All 5 books stand side-by-side on a horizontal beveled shelf ledge, with **distinct heights and spine widths** (e.g., *Satantango* tallest/thickest in `.paper`, *The Stranger* slimmer, *American Psycho* tall dark cloth, etc.), crisp top accent bands, and vertical Fraunces spine titles.
  - **Right/Beside:** A hardware-framed **Library Slip / Annotation Panel** displaying the currently selected book's full details (index `01/05`, Fraunces title, original title in native script with `lang`, author & year, full note, and direct `On Goodreads ↗` link — fixing the homepage missing outbound book links!).
  - **Interaction:** Implemented as an accessible tablist (`role="tablist"`, `role="tab"`, `role="tabpanel"`, keyboard arrow navigation, book 1 selected by default). Clicking or arrow-keying a spine immediately shifts the active spine slightly upward (`-6px` clean 120ms shift, instant under reduced motion) and swaps the annotation slip. No JavaScript failure mode: all 5 slips remain accessible or cleanly switched via progressive enhancement (if JS is disabled, render all 5 cleanly stacked).

### 7.8 Starred & Shipped (`src/components/StarredSection.astro`)
- Refine the GitHub stars ledger with crisp `10–11px` mono alignment and subtle row highlight.
- Refine the `Audio-Music-Converter` and `ObserverDL` cards with Observer OS 2.0 hardware bevel framing, clean `Archivo` + `Departure Mono` technical typography for app specs/metadata, and crisp flat-swap buttons (zero animation slop).

### 7.9 Signal Path (`src/components/SignalPathSection.astro`)
- Upgrade into a **HiFi Rack & Patchbay Schematic**:
  - Four stage modules (`01 SOURCE`, `02 CONVERSION`, `03 AMPLIFICATION`, `04 AIR`) connected by a vertical signal bus with stage junction dots (`--sodium-500`) and inline signal-type tags (`OPTICAL` → `LINE` → `POWER` → `ROOM`).
  - Hardware model names (`DVD player`, `SMSL D1`, `Yamaha RX-V379`, `Wharfedale Diamond 8.2`, `Yamaha YST-SW012`) set in crisp medium-weight **Archivo** + **Departure Mono** unit tags instead of soft Fraunces — making the rack read like real brushed-anodized audio gear.

### 7.10 Transmissions (`src/components/TransmissionsSection.astro`)
- Import `media` from `src/lib/data.ts` and render the **actual encoded poster stills** (`public/media/*/poster.webp`) inside crisp CRT/monitor frames (`terminal--scan` bezel with corner timecode `TX-01`, duration badge, and `16:9` / `9:16` framing so portrait cuts like `Heroes` and `Ocean_man` are cleanly letterboxed/pillarboxed without distortion).
- Display a compact `--blood-400` `FLASH WARNING` indicator on any cut with `tx.warning` (e.g., `Glassworks`).
- Wrap each card's action/title to link directly to `/transmissions/#tx-{slug}` (and add matching `id={`tx-${tx.slug}`}` anchors in `src/pages/transmissions.astro`). Keep the graceful typographic title card fallback if `media[tx.slug]` is absent.

### 7.11 Reliquary (`src/components/Reliquary.astro`) — Weird Web Cabinet
- **New Custom Weird GIFs** (generated via `scripts/make-webtoys.mjs` from pure SVG frames → `sharp` → `ffmpeg`, with matching `*-still.png` reduced-motion fallbacks):
  1. `toy-heart.gif` (`48×48`): Rotating 3D faceted/wireframe pixel heart in `--blood-400` / `--web-magenta` with subtle specular glint.
  2. `toy-skeleton.gif` (`48×64`): Charming bobbing/nodding pixel skeleton in `--bone-100` / `--bone-500` on `#080a08` (classic early-web spooky charm).
  3. `toy-observer.gif` (`88×31`): Official `CRVZS // OBSERVER OS` 88×31 site button with blinking sodium LED + mini rainbow strip.
- Keep all existing toys (`signal`, `toy-new`, `toy-construction`, `toy-mail`, `toy-800`, `toy-globe`, `toy-flame`, `toy-stars`) intact.
- **Link-Back 88×31 Snippet:** Include a compact recessed code box beside the `toy-observer` button with the copyable HTML snippet (`<a href="https://crvzs.xyz">...</a>`) and an instant `Copy` button (text flips cleanly to `Copied` for 2s — zero animation slop).
- **CRT Scanline Mode Toggle:** Also accessible here (synced in-memory with the Status Bar `[CRT]` toggle) framed as *"Let the monitor bleed"* — clicking toggles the subtle viewport scanline overlay cleanly.

### 7.12 Observer, Footer & Subpages
- **Observer (`ObserverSection.astro`) & Footer (`Footer.astro`):** Apply `10–11px` Departure Mono floor, hardware bevel on the `Now` terminal card, and wrap `toy-mail` in the footer in `<a href="mailto:bb@crvzs.xyz">` as well.
- **Film Ledger Filter (`src/pages/films.astro`):** Inside `<details class="ledger">`, add a clean instant filter input (`Filter 90 titles by name or year...`) with live match count (`Showing 12 of 90`) and zero-result state. Works purely client-side over the already-rendered static `<li>` items (gracefully hidden or no-op if JS is disabled).
- **Music (`src/pages/music.astro`):** Add `id="rotation"` to the Rotation section so the Rail's compact "Now Playing" mini-deck links directly to it. Apply consistent bevel and `10–11px` mono polish.
- **Books, Games, Gear, About, Legal, 404:** Inherit the upgraded shell (`Rail` + `StatusBar` + `CommandDeck`), crisp `10–11px` Departure Mono, hardware panel bevels, and `Archivo` hardware headings on `/gear/`.
- **Colophon (`src/pages/colophon.astro`):** Update to formally document **Observer OS 2.0** — including the 5 surface tiers, hardware bevel tokens, typography role split, pixel-grid mono scale, zero-slop interaction rules, and desktop-app portability notes — so it acts as the canonical spec for redesigning `ObserverDL` and `Audio-Music-Converter`.
- **OG Card (`public/og.png`):** Update `public/og.png` (via a reproducible Node/`sharp` SVG script `scripts/make-og.mjs`) so social previews match the live Observer OS 2.0 Hero copy and visual design instead of the outdated `Budapest · 06 Dec 2026` draft.

---

## 8. What's Left to the Builder

- Exact CSS custom property names for bevel highlights/shadows and CRT overlay opacity tuning (within the constraints above).
- Exact SVG frame geometry and color dithering details for `toy-heart.gif`, `toy-skeleton.gif`, and `toy-observer.gif` inside `scripts/make-webtoys.mjs`, as well as `scripts/make-og.mjs`.
- Exact ARIA attributes, focus management, and keyboard shortcut listeners for `CommandDeck.astro` (`<dialog>`), `ShelfSection.astro` (tablist), `Rail.astro` (scrollspy), and `films.astro` (ledger filter).
- Responsive breakpoint refinement (`960px`, `820px`, `560px`) ensuring mobile never feels cramped and desktop `padding-bottom` accounts for the `28px` status bar.
- Running `npm run toys`, `npm run check`, `npm run build`, and visually inspecting the rendered site across desktop and mobile viewports before declaring completion.
