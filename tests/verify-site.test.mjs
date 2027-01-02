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
