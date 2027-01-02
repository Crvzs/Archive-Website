#!/usr/bin/env node
/**
 * Fetches official movie posters (Canon + Queue) and game box art (Save File)
 * and stores local 2:3 WebP snapshots under public/posters/ so the site makes
 * zero third-party requests at runtime (strict CSP img-src 'self').
 *
 *   npm run sync:posters
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const FILMS_DIR = "public/posters/films";
const GAMES_DIR = "public/posters/games";
const OUT_FILE = "src/data/posters.json";
const TIMEOUT_MS = 15_000;
const MAX_BYTES = 8 * 1024 * 1024;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) crvzs.xyz poster sync";

export const slugify = (value) =>
  String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Explicit Letterboxd slugs where title slug alone is ambiguous. */
const QUEUE_LB_SLUGS = {
  "hundreds-of-beavers": "hundreds-of-beavers",
  "black-swan": "black-swan",
  "son-of-the-white-mare": "son-of-the-white-mare",
  "johnny-corncob": "johnny-corncob",
  "schindlers-list": "schindlers-list",
  "the-shawshank-redemption": "the-shawshank-redemption",
  "city-of-god": "city-of-god",
  "the-northman": "the-northman",
  "children-of-men": "children-of-men",
  "pans-labyrinth": "pans-labyrinth",
  "stalker": "stalker",
  "evil-bong-2": "evil-bong-2-king-bong",
  "project-hail-mary": "project-hail-mary",
  "twelve-monkeys": "twelve-monkeys",
  "the-turin-horse": "the-turin-horse",
  "the-lighthouse": "the-lighthouse-2019",
  "the-devils-advocate": "the-devils-advocate",
};

const STEAM_APP_IDS = {
  "red-dead-redemption-2": 1174180,
  "doom-the-dark-ages": 3017860,
  "hotline-miami": 219150,
  "cyberpunk-2077": 1091500,
};

function looksLikeImage(buf) {
  if (buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp =
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP";
  return jpeg || png || webp;
}

async function fetchBuffer(url) {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > MAX_BYTES || !looksLikeImage(buf)) return null;
    return buf;
  } catch {
    return null;
  }
}

async function fetchLetterboxdPoster(slug) {
  try {
    const res = await fetch(`https://letterboxd.com/film/${slug}/`, {
      headers: { "user-agent": UA, accept: "text/html" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (ldMatch) {
      const cleaned = ldMatch[1].replace(/\/\*[\s\S]*?\*\//g, "").trim();
      const data = JSON.parse(cleaned);
      if (typeof data.image === "string" && data.image.startsWith("https://")) {
        return fetchBuffer(data.image);
      }
    }
  } catch {
    // fall through
  }
  return null;
}

async function fetchItunesPoster(title, year) {
  try {
    const q = encodeURIComponent(title);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${q}&media=movie&entity=movie&limit=8`,
      { headers: { "user-agent": UA }, signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    if (!res.ok) return null;
    const json = await res.json();
    const results = json?.results ?? [];
    const exact =
      results.find((r) => {
        const y = r.releaseDate ? Number(r.releaseDate.slice(0, 4)) : null;
        return y && Math.abs(y - year) <= 1;
      }) ?? results[0];
    const art = exact?.artworkUrl100;
    if (!art) return null;
    const hiRes = art.replace(/100x100bb/i, "600x900bb");
    return (await fetchBuffer(hiRes)) ?? (await fetchBuffer(art.replace(/100x100bb/i, "400x600bb")));
  } catch {
    return null;
  }
}

async function fetchBackloggdCover(url) {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, accept: "text/html" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const og = html.match(/<meta[^>]+property="og:image"[^>]+content="(https:\/\/[^"]+)"/i);
    if (og?.[1]) return fetchBuffer(og[1]);
  } catch {
    // fall through
  }
  return null;
}

async function fetchSteamCover(appId) {
  if (!appId) return null;
  for (const url of [
    `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900_2x.jpg`,
    `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900.jpg`,
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,
  ]) {
    const buf = await fetchBuffer(url);
    if (buf) return buf;
  }
  return null;
}

async function savePoster(buf, dest) {
  await sharp(buf, { limitInputPixels: 40_000_000 })
    .resize(360, 540, { fit: "cover", position: "center" })
    .webp({ quality: 82 })
    .toFile(dest);
}

async function main() {
  const films = JSON.parse(await readFile("src/data/films.json", "utf8"));
  const games = JSON.parse(await readFile("src/data/games.json", "utf8"));

  await mkdir(FILMS_DIR, { recursive: true });
  await mkdir(GAMES_DIR, { recursive: true });

  const manifest = { films: {}, games: {} };

  const filmTargets = [
    ...films.canon.map((f) => ({ key: f.slug, lbSlug: f.slug, title: f.title, year: f.year })),
    ...films.queue.map((f) => {
      const key = slugify(f.title);
      return { key, lbSlug: QUEUE_LB_SLUGS[key] ?? key, title: f.title, year: f.year };
    }),
  ];

  for (const item of filmTargets) {
    const buf =
      (await fetchLetterboxdPoster(item.lbSlug)) ??
      (await fetchItunesPoster(item.title, item.year));
    if (buf) {
      const dest = join(FILMS_DIR, `${item.key}.webp`);
      await savePoster(buf, dest);
      manifest.films[item.key] = `/posters/films/${item.key}.webp`;
      console.log(`film OK   ${item.key}`);
    } else {
      console.warn(`film MISS ${item.key} (${item.title}, ${item.year})`);
    }
  }

  for (const game of games) {
    const buf =
      (await fetchSteamCover(STEAM_APP_IDS[game.slug])) ??
      (await fetchBackloggdCover(game.backloggd));
    if (buf) {
      const dest = join(GAMES_DIR, `${game.slug}.webp`);
      await savePoster(buf, dest);
      manifest.games[game.slug] = `/posters/games/${game.slug}.webp`;
      console.log(`game OK   ${game.slug}`);
    } else {
      console.warn(`game MISS ${game.slug}`);
    }
  }

  await writeFile(OUT_FILE, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(
    `Saved ${Object.keys(manifest.films).length} film posters and ${Object.keys(manifest.games).length} game covers -> ${OUT_FILE}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
