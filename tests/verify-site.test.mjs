import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd();

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walk(full)));
    } else {
      out.push(full);
    }
  }
  return out;
}

test("Task 1: tokens.css defines Observer OS 2.0 bevel, status bar, and mono scale tokens", async () => {
  const css = await readFile(join(ROOT, "src/styles/tokens.css"), "utf8");
  for (const token of [
    "--bevel-panel:",
    "--bevel-well:",
    "--bevel-raised:",
    "--status-bar-h:",
    "--mono-xs:",
    "--mono-sm:",
    "--mono-md:",
  ]) {
    assert.ok(css.includes(token), `Missing token ${token} in tokens.css`);
  }
});

test("Task 1: base.css defines .panel, .well, CRT overlay, fade @property, and modal scroll containment", async () => {
  const css = await readFile(join(ROOT, "src/styles/base.css"), "utf8");
  assert.ok(css.includes("@property --fade-start"), "Missing @property --fade-start");
  assert.ok(css.includes("@property --fade-end"), "Missing @property --fade-end");
  assert.ok(css.includes(".panel"), "Missing .panel surface class");
  assert.ok(css.includes(".well"), "Missing .well surface class");
  assert.ok(css.includes('html[data-crt="on"]'), "Missing html[data-crt=\"on\"] selector");
  assert.ok(css.includes("dialog:modal"), "Missing dialog:modal scroll containment");
  assert.ok(css.includes("dialog::backdrop"), "Missing dialog::backdrop scroll containment");
  assert.doesNotMatch(css, /font-size:\s*[89]px/, "base.css must not use 8px or 9px font-size");
});

test("Privacy contract: zero localStorage or sessionStorage references across src/", async () => {
  const files = await walk(join(ROOT, "src"));
  for (const file of files) {
    const content = await readFile(file, "utf8");
    assert.doesNotMatch(
      content,
      /\b(localStorage|sessionStorage)\b/,
      `Client storage forbidden in ${file}`,
    );
  }
});

test("Task 2: new weird GIF toys and reduced-motion stills exist with valid headers", async () => {
  const toys = ["toy-heart", "toy-skeleton", "toy-observer"];
  for (const name of toys) {
    const gif = await readFile(join(ROOT, "public/textures/toys", `${name}.gif`));
    assert.equal(gif.subarray(0, 6).toString("ascii"), "GIF89a", `${name}.gif must be GIF89a`);

    const still = await readFile(join(ROOT, "public/textures/toys", `${name}-still.png`));
    assert.deepEqual(
      [...still.subarray(0, 8)],
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
      `${name}-still.png must be a valid PNG`,
    );
  }
});

test("Task 2: scripts/make-og.mjs exists and public/og.png is a valid 1200x630 PNG", async () => {
  const script = await readFile(join(ROOT, "scripts/make-og.mjs"), "utf8");
  assert.ok(script.includes("I keep") && script.includes("what hums."), "OG script must include headline");
  assert.ok(!script.includes("Hungary"), "OG script must not contain stale location copy");

  const png = await readFile(join(ROOT, "public/og.png"));
  assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});

test("Task 3: OS shell includes Rail mini-deck, StatusBar, CommandDeck dialog, and input shortcut guard", async () => {
  const commandDeckSrc = await readFile(join(ROOT, "src/components/CommandDeck.astro"), "utf8");
  assert.ok(commandDeckSrc.includes('closedby="any"'), "CommandDeck must use closedby=\"any\"");
  assert.ok(!commandDeckSrc.includes('role="dialog"'), "Native dialog must not set role=\"dialog\"");
  assert.ok(!commandDeckSrc.includes("aria-modal"), "Native dialog must not set aria-modal");
  assert.ok(
    commandDeckSrc.includes("INPUT") && commandDeckSrc.includes("isContentEditable"),
    "CommandDeck shortcut handler must ignore text inputs and editable elements",
  );

  const topbarSrc = await readFile(join(ROOT, "src/components/Topbar.astro"), "utf8");
  assert.ok(topbarSrc.includes('closedby="any"'), "Topbar index dialog must use closedby=\"any\"");
  assert.doesNotMatch(topbarSrc, /font-size:\s*[89]px/, "Topbar must not use 8px/9px font-size");

  const railSrc = await readFile(join(ROOT, "src/components/Rail.astro"), "utf8");
  assert.ok(railSrc.includes("/music/#rotation"), "Rail Now Playing mini-deck must link to /music/#rotation");
  assert.ok(railSrc.includes("IntersectionObserver"), "Rail must include scrollspy IntersectionObserver");
  assert.doesNotMatch(railSrc, /font-size:\s*[89]px/, "Rail must not use 8px/9px font-size");

  const html = await readFile(join(ROOT, "dist/index.html"), "utf8");
  assert.ok(html.includes('id="command-deck"'), "Built index.html must include #command-deck");
  assert.ok(html.includes('class="statusbar'), "Built index.html must include StatusBar");
  assert.ok(html.includes('class="crt-overlay'), "Built index.html must include .crt-overlay");
});

test("Task 4: Hero atmosphere, clickable mail toy, heart charm, live Ticker, subpage rule, Canon & Queue", async () => {
  const indexHtml = await readFile(join(ROOT, "dist/index.html"), "utf8");
  const filmsHtml = await readFile(join(ROOT, "dist/films/index.html"), "utf8");

  assert.match(
    indexHtml,
    /<a[^>]+href="mailto:bb@crvzs\.xyz"[^>]*>[\s\S]*?toy-mail\.gif/,
    "Hero must wrap toy-mail in mailto:bb@crvzs.xyz",
  );
  assert.ok(indexHtml.includes("toy-heart.gif"), "Hero must include toy-heart charm");
  assert.ok(indexHtml.includes("Stone Temple Pilots"), "Ticker must include live snapshot artist from now.json");
  assert.ok(!filmsHtml.includes('class="ticker'), "Subpages must not repeat the scrolling ticker");
  assert.ok(filmsHtml.includes("spectrum-rule"), "Subpage PageHeader must render static .spectrum-rule");
  assert.ok(indexHtml.includes("FR-01"), "Queue frames must render FR-01 frame numbering");
  assert.match(
    indexHtml,
    /class="queue__link"[^>]+href="\/films\/#queue"/,
    "Queue frames must link to /films/#queue",
  );

  for (const file of [
    "src/components/Hero.astro",
    "src/components/Ticker.astro",
    "src/components/PageHeader.astro",
    "src/components/CanonSection.astro",
    "src/components/QueueSection.astro",
  ]) {
    const src = await readFile(join(ROOT, file), "utf8");
    assert.doesNotMatch(src, /font-size:\s*[89]px/, `${file} must not use 8px or 9px font-size`);
  }
});

test("Task 5: mid-page paper Listening slip + spinning disc, per-game Save File slots, interactive Shelf tabs", async () => {
  const indexHtml = await readFile(join(ROOT, "dist/index.html"), "utf8");

  assert.match(indexHtml, /<article class="feature paper/, "Latest review must be a mid-page .paper insert");
  assert.ok(indexHtml.includes("feature__disc"), "Listening Room must include peeking spinning CD");
  assert.ok(indexHtml.includes("Listening slip"), "Listening paper insert must have archival header");

  assert.ok(indexHtml.includes("MEM-01") && indexHtml.includes("MEM-04"), "Save File must show MEM-01..04 slots");
  assert.ok(
    indexHtml.includes("https://backloggd.com/games/red-dead-redemption-2/"),
    "Save File must link directly to game.backloggd",
  );
  assert.ok(
    indexHtml.includes("https://backloggd.com/games/hotline-miami/"),
    "Save File must link directly to each game's Backloggd page",
  );

  assert.ok(indexHtml.includes('role="tablist"'), "Shelf must expose accessible tablist");
  assert.ok(indexHtml.includes('role="tab"'), "Shelf spines must use role=\"tab\"");
  assert.ok(indexHtml.includes('aria-selected="true"'), "Initial HTML must mark book 1 selected");
  assert.ok(indexHtml.includes('hidden="until-found"'), "Inactive book panels must use hidden=\"until-found\"");
  assert.ok(indexHtml.includes("https://www.goodreads.com/book/show/"), "Shelf panel must link to Goodreads");

  const shelfSrc = await readFile(join(ROOT, "src/components/ShelfSection.astro"), "utf8");
  assert.ok(shelfSrc.includes("beforematch"), "ShelfSection must sync selection on beforematch");
  assert.ok(shelfSrc.includes(".book-slip__inner"), "ShelfSection must style inner wrapper, not [role=tabpanel]");

  for (const file of [
    "src/components/ListeningSection.astro",
    "src/components/SaveFileSection.astro",
    "src/components/ShelfSection.astro",
  ]) {
    const src = await readFile(join(ROOT, file), "utf8");
    assert.doesNotMatch(src, /font-size:\s*[89]px/, `${file} must not use 8px or 9px font-size`);
  }
});

test("Task 6: Signal Path Archivo rack, Transmission poster monitors, Reliquary weird toys + copy/CRT, Footer mail link", async () => {
  const indexHtml = await readFile(join(ROOT, "dist/index.html"), "utf8");

  const signalSrc = await readFile(join(ROOT, "src/components/SignalPathSection.astro"), "utf8");
  assert.match(signalSrc, /\.rack__model[\s\S]*?font-family:\s*var\(--font-ui\)/, "Rack models must use Archivo (--font-ui)");

  const txSrc = await readFile(join(ROOT, "src/components/TransmissionsSection.astro"), "utf8");
  assert.ok(txSrc.includes("media[tx.slug]"), "TransmissionsSection must check media[tx.slug] with fallback");
  assert.ok(indexHtml.includes("/media/glassworks/poster.webp"), "Homepage must show Glassworks poster");
  assert.ok(indexHtml.includes("/media/heroes/poster.webp"), "Homepage must show Heroes poster");
  assert.ok(indexHtml.includes("/media/ocean-man/poster.webp"), "Homepage must show Ocean_man poster");
  assert.ok(indexHtml.includes("/transmissions/#tx-glassworks"), "Transmissions cards must link to /transmissions/#tx-slug");
  assert.ok(indexHtml.includes("Flashing light"), "Glassworks card must render flashing light warning badge");

  assert.ok(indexHtml.includes("toy-skeleton.gif"), "Reliquary must include toy-skeleton");
  assert.ok(indexHtml.includes("toy-observer.gif"), "Reliquary must include toy-observer 88x31 button");
  assert.ok(indexHtml.includes("data-copy-badge"), "Reliquary must include copyable 88x31 snippet button");

  const relSrc = await readFile(join(ROOT, "src/components/Reliquary.astro"), "utf8");
  assert.ok(relSrc.includes("data-crt-toggle"), "Reliquary must include synced CRT scanline toggle");

  const footerSrc = await readFile(join(ROOT, "src/components/Footer.astro"), "utf8");
  assert.match(
    footerSrc,
    /<a[^>]+href="mailto:bb@crvzs\.xyz"[^>]*>[\s\S]*?toy-mail/,
    "Footer must wrap toy-mail in mailto:bb@crvzs.xyz",
  );

  for (const file of [
    "src/components/StarredSection.astro",
    "src/components/SignalPathSection.astro",
    "src/components/TransmissionsSection.astro",
    "src/components/Reliquary.astro",
    "src/components/ObserverSection.astro",
    "src/components/Footer.astro",
  ]) {
    const src = await readFile(join(ROOT, file), "utf8");
    assert.doesNotMatch(src, /font-size:\s*[89]px/, `${file} must not use 8px or 9px font-size`);
  }
});

test("Task 7: all 11 built pages obey single-h1, zero storage, zero inline onclick, and zero 8px/9px mono", async () => {
  const pages = [
    "dist/index.html",
    "dist/films/index.html",
    "dist/music/index.html",
    "dist/books/index.html",
    "dist/games/index.html",
    "dist/transmissions/index.html",
    "dist/gear/index.html",
    "dist/about/index.html",
    "dist/colophon/index.html",
    "dist/legal/index.html",
    "dist/404.html",
  ];

  for (const page of pages) {
    const html = await readFile(join(ROOT, page), "utf8");
    const h1Matches = html.match(/<h1\b/g) ?? [];
    assert.equal(h1Matches.length, 1, `${page} must have exactly one <h1>, found ${h1Matches.length}`);
    assert.doesNotMatch(html, /\b(localStorage|sessionStorage)\b/, `${page} must not use client storage`);
    assert.doesNotMatch(html, /\bonclick=/i, `${page} must not use inline onclick (CSP)`);
  }

  const srcFiles = await walk(join(ROOT, "src"));
  for (const file of srcFiles) {
    if (!file.endsWith(".astro") && !file.endsWith(".css")) continue;
    const content = await readFile(file, "utf8");
    assert.doesNotMatch(content, /font-size:\s*[89]px/, `${file} must not use 8px or 9px font-size`);
  }
});

test("Task 7: Film ledger filter, Music #rotation anchor, Transmissions #tx anchors, Gear Archivo, Colophon v2.0", async () => {
  const filmsHtml = await readFile(join(ROOT, "dist/films/index.html"), "utf8");
  assert.ok(filmsHtml.includes('id="ledger-search"'), "Films ledger must include #ledger-search input");
  assert.ok(filmsHtml.includes("data-ledger-count"), "Films ledger must include live match counter");

  const musicHtml = await readFile(join(ROOT, "dist/music/index.html"), "utf8");
  assert.ok(musicHtml.includes('id="rotation"'), "Music page must expose #rotation anchor");

  const txHtml = await readFile(join(ROOT, "dist/transmissions/index.html"), "utf8");
  assert.ok(txHtml.includes('id="tx-glassworks"'), "Transmissions must expose #tx-glassworks");
  assert.ok(txHtml.includes('id="tx-heroes"'), "Transmissions must expose #tx-heroes");
  assert.ok(txHtml.includes('id="tx-ocean-man"'), "Transmissions must expose #tx-ocean-man");

  const gearSrc = await readFile(join(ROOT, "src/pages/gear.astro"), "utf8");
  assert.match(gearSrc, /\.unit__model[\s\S]*?font-family:\s*var\(--font-ui\)/, "Gear unit models must use Archivo (--font-ui)");

  const colophonHtml = await readFile(join(ROOT, "dist/colophon/index.html"), "utf8");
  assert.ok(colophonHtml.includes("Observer OS 2.0"), "Colophon must document Observer OS 2.0");
  assert.ok(colophonHtml.includes("ObserverDL"), "Colophon must document desktop portability for ObserverDL");
  assert.ok(colophonHtml.includes("Audio-Music-Converter"), "Colophon must document desktop portability for Audio-Music-Converter");
});

test("Final review fixes: Reliquary mail link & global sparkle, search focus-within, valid CommandDeck list, Shelf noscript, Rail Set scrollspy", async () => {
  const relSrc = await readFile(join(ROOT, "src/components/Reliquary.astro"), "utf8");
  assert.match(
    relSrc,
    /<a[^>]+href="mailto:bb@crvzs\.xyz"[^>]*>[\s\S]*?toy-mail/,
    "Reliquary must wrap toy-mail in mailto:bb@crvzs.xyz",
  );
  assert.ok(
    relSrc.includes(":global(.reliquary__sparkle)"),
    "Reliquary sparkle styles must use :global(.reliquary__sparkle) for JS-created nodes",
  );

  const deckSrc = await readFile(join(ROOT, "src/components/CommandDeck.astro"), "utf8");
  assert.ok(deckSrc.includes(".deck__search:focus-within"), "CommandDeck search wrapper must show :focus-within");
  assert.ok(!deckSrc.includes('role="listbox"'), "CommandDeck list of <a> links must not use invalid role=\"listbox\"");

  const filmsSrc = await readFile(join(ROOT, "src/pages/films.astro"), "utf8");
  assert.ok(filmsSrc.includes(".ledger__filter:focus-within"), "Films ledger filter wrapper must show :focus-within");

  const shelfSrc = await readFile(join(ROOT, "src/components/ShelfSection.astro"), "utf8");
  assert.ok(shelfSrc.includes("<noscript>"), "ShelfSection must provide an explicit no-JS fallback");

  const railSrc = await readFile(join(ROOT, "src/components/Rail.astro"), "utf8");
  assert.ok(railSrc.includes("new Set"), "Rail scrollspy must track currently intersecting sections in a Set");
});

test("Iteration 2: Canon/Save File poster dropdowns, Queue reel posters, no Descent, Stars boxes+dropdown, SignalRig on home & /gear/, archive parity & minors", async () => {
  const indexHtml = await readFile(join(ROOT, "dist/index.html"), "utf8");
  const filmsHtml = await readFile(join(ROOT, "dist/films/index.html"), "utf8");
  const musicHtml = await readFile(join(ROOT, "dist/music/index.html"), "utf8");
  const booksHtml = await readFile(join(ROOT, "dist/books/index.html"), "utf8");
  const gamesHtml = await readFile(join(ROOT, "dist/games/index.html"), "utf8");
  const gearHtml = await readFile(join(ROOT, "dist/gear/index.html"), "utf8");
  const legalHtml = await readFile(join(ROOT, "dist/legal/index.html"), "utf8");

  // 1. Canon & Queue posters
  assert.ok(indexHtml.includes('class="canon__drawer'), "Canon must use poster <details> dropdown");
  assert.ok(indexHtml.includes("/posters/films/training-day.webp"), "Canon must include local film poster");
  assert.ok(indexHtml.includes("/posters/films/stalker.webp"), "Queue reel must include local film posters");
  assert.ok(filmsHtml.includes("/posters/films/eyes-wide-shut.webp"), "/films/ Canon must include poster dropdowns");
  assert.ok(filmsHtml.includes("/posters/films/the-lighthouse.webp"), "/films/ Queue must include reel posters");

  // 2. Listening Room: Descent removed + /music/ paper slip parity
  assert.ok(!indexHtml.includes("The Descent"), "Listening Room must not include The Descent");
  assert.match(musicHtml, /<article class="feature paper/, "/music/ must use physical .paper Listening slip");
  assert.ok(musicHtml.includes("feature__disc"), "/music/ must include peeking spinning CD");

  // 3. Save File: cover dropdowns, no mysterious decorative block squares
  assert.ok(!indexHtml.includes("game__blocks"), "Save File must not show unexplained decorative boxes");
  assert.ok(indexHtml.includes("/posters/games/hotline-miami.webp"), "Save File must include local game cover dropdowns");
  assert.ok(gamesHtml.includes("/posters/games/cyberpunk-2077.webp"), "/games/ must include local game cover dropdowns");

  // 4. GitHub Stars: compact boxes + dropdown
  assert.ok(indexHtml.includes("stars-grid"), "Starred repos must render as compact grid boxes");
  assert.ok(indexHtml.includes("stars-more"), "Overflow starred repos must collapse into a <details> dropdown");

  // 5. Interactive SignalRig on both homepage and /gear/
  assert.ok(indexHtml.includes("data-signal-rig"), "Homepage Signal Path must mount interactive SignalRig");
  assert.ok(gearHtml.includes("data-signal-rig"), "/gear/ must mount interactive SignalRig");
  assert.ok(indexHtml.includes('data-rig-unit="yamaha-rx-v379"'), "SignalRig must include clickable Yamaha RX-V379");
  assert.ok(indexHtml.includes('data-rig-unit="smsl-d1"'), "SignalRig must include clickable SMSL D1");
  assert.ok(indexHtml.includes('data-rig-unit="wharfedale-diamond-8-2"'), "SignalRig must include clickable Wharfedale Diamond 8.2");
  assert.ok(indexHtml.includes('data-rig-unit="yamaha-yst-sw012"'), "SignalRig must include clickable Yamaha YST-SW012");
  assert.ok(indexHtml.includes('data-rig-unit="dvd-player"'), "SignalRig must include clickable generic DVD player");

  // 6. Archive /books/ tactile spine cards + paper Satantango
  assert.ok(booksHtml.includes("book-card__spine"), "/books/ must include tactile book spine cards");
  assert.ok(booksHtml.includes("book-card--paper"), "/books/ must render Satantango on .paper");

  // 7. Folded minors
  assert.ok(legalHtml.includes("© 2027 Crvzs"), "legal.astro copyright year must match 2027");
  assert.ok(filmsHtml.includes("of 90 titles") || filmsHtml.includes("titles"), "films ledger live count must include 'titles'");
  const deckSrc = await readFile(join(ROOT, "src/components/CommandDeck.astro"), "utf8");
  assert.ok(deckSrc.includes("event.isComposing"), "CommandDeck must guard against IME composition");
  assert.ok(deckSrc.includes('aria-label="Close quick jump"'), "CommandDeck close button must have descriptive aria-label");
});

test("Iteration 3: silver CD discs, clickable now.listening.url, and SignalRig VFD track+band scrolling marquee", async () => {
  const indexHtml = await readFile(join(ROOT, "dist/index.html"), "utf8");
  const musicHtml = await readFile(join(ROOT, "dist/music/index.html"), "utf8");
  const aboutHtml = await readFile(join(ROOT, "dist/about/index.html"), "utf8");
  const railSrc = await readFile(join(ROOT, "src/components/Rail.astro"), "utf8");
  const rigSrc = await readFile(join(ROOT, "src/components/SignalRig.astro"), "utf8");

  // Silver CD styling (no giant black inset hiding the disc)
  assert.ok(!railSrc.includes("inset 0 0 0 10px var(--ink-950)"), "Rail CD must not be masked solid black");
  assert.ok(railSrc.includes("#d8dde2") && railSrc.includes("mini-deck__hub"), "Rail must render silver metallic CD");

  // Clickable now.listening.url across Rail, Observer, /music/, /about/
  assert.ok(indexHtml.includes("https://open.qobuz.com/album/0603497866885"), "Homepage must link Now Playing to now.listening.url");
  assert.ok(musicHtml.includes("https://open.qobuz.com/album/0603497866885"), "/music/ rotation must link to now.listening.url");
  assert.ok(aboutHtml.includes("https://open.qobuz.com/album/0603497866885"), "/about/ Now must link to now.listening.url");

  // SignalRig Yamaha RX-V379 VFD scrolling marquee with both track and band
  assert.ok(indexHtml.includes("SEX TYPE THING — STONE TEMPLE PILOTS"), "VFD must display both track and band");
  assert.ok(rigSrc.includes("rig-vfd-scroll") && rigSrc.includes("rig-vfd-clip"), "SignalRig VFD must scroll left and loop cleanly inside clipPath");
});

test("SignalRig SVG focus: crisp solid white per-unit highlight, clears on deselect, and suppresses native <g> bbox outline", async () => {
  const rigSrc = await readFile(join(ROOT, "src/components/SignalRig.astro"), "utf8");
  assert.match(
    rigSrc,
    /\.rig__unit:focus,\s*\.rig__unit:focus-visible\s*\{\s*outline:\s*none;/,
    "SignalRig must suppress native SVG <g> :focus outline in favor of per-unit .rig__focus rects",
  );
  assert.ok(rigSrc.includes("stroke: var(--bone-100);"), "Selected highlight must use clean solid white (--bone-100)");
  assert.ok(!rigSrc.includes(".rig__unit:focus .rig__focus"), "Mouse :focus must not leave outline stuck after deselect");
  assert.ok(rigSrc.includes("document.activeElement.blur()"), "Deselecting a unit must blur SVG focus cleanly");
  const speakerFocusRects = rigSrc.match(/class="rig__focus" x="(106|660)"/g) ?? [];
  assert.equal(speakerFocusRects.length, 2, "Speakers must have two separate .rig__focus highlight boxes");
});
