#!/usr/bin/env node
/**
 * Generates public/og.png (1200x630) matching Observer OS 2.0 using live JSON counts.
 *
 *   npm run og
 */
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));

const [films, books, games, stars, gear, transmissions, musicboard, now] = await Promise.all([
  readJson("src/data/films.json"),
  readJson("src/data/books.json"),
  readJson("src/data/games.json"),
  readJson("src/data/stars.json"),
  readJson("src/data/gear.json"),
  readJson("src/data/transmissions.json"),
  readJson("src/data/musicboard.json"),
  readJson("src/data/now.json"),
]);

const uniqueFilms = new Set([
  ...films.canon.map((f) => f.slug),
  ...films.liked.map((f) => f.slug),
  ...films.queue.map((f) => `queue:${f.title}:${f.year}`),
]);

const counts = {
  films: uniqueFilms.size,
  queue: films.queue.length,
  albums: musicboard.items.length,
  books: books.length,
  games: games.length,
  stars: stars.length,
  edits: transmissions.length,
  gear: gear.length,
};

const total =
  counts.films +
  counts.albums +
  counts.books +
  counts.games +
  counts.stars +
  counts.edits +
  counts.gear;

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const truncate = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

const rows = [
  ["CATALOG", String(total)],
  ["FILMS", String(counts.films)],
  ["QUEUE", String(counts.queue)],
  ["ALBUMS", String(counts.albums)],
  ["BOOKS", String(counts.books)],
  ["GAMES", String(counts.games)],
  ["STARS", String(counts.stars)],
  ["EDITS", String(counts.edits)],
];

const rowsSvg = rows
  .map(
    ([label, val], idx) => `
    <text x="862" y="${252 + idx * 32}" font-family="Consolas, 'Courier New', monospace" font-size="13" letter-spacing="2" fill="#948C7A">${label}</text>
    <text x="1116" y="${252 + idx * 32}" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="14" fill="#E9E3D3">${val}</text>
    <line x1="862" y1="${262 + idx * 32}" x2="1116" y2="${262 + idx * 32}" stroke="#E9E3D3" stroke-opacity="0.08" stroke-dasharray="3 3"/>
  `,
  )
  .join("");

const chapters = [
  "01  DECK",
  "02  CANON",
  "03  QUEUE",
  "04  LISTENING",
  "05  SAVE FILE",
  "06  SHELF",
  "07  STARRED",
  "08  SIGNAL PATH",
  "09  TRANSMISSIONS",
  "10  OBSERVER",
];

const railSvg = chapters
  .map(
    (label, idx) => `
    <rect x="24" y="${124 + idx * 32}" width="2" height="18" fill="${idx === 0 ? "#E3A34B" : "transparent"}"/>
    <text x="36" y="${137 + idx * 32}" font-family="Consolas, 'Courier New', monospace" font-size="12" letter-spacing="1.6" fill="${idx === 0 ? "#E9E3D3" : "#8A8270"}">${label}</text>
  `,
  )
  .join("");

const spectrum = ["#B7FF3C", "#FFE45C", "#FF5A4E", "#FF5BD1", "#5B7CFF", "#57E8E8"]
  .map((c, idx) => `<rect x="${224 + idx * 163}" y="596" width="163" height="3" fill="${c}" fill-opacity="0.85"/>`)
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="sodiumGlow" cx="28%" cy="18%" r="55%">
      <stop offset="0%" stop-color="#E3A34B" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#080A08" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="verdigrisGlow" cx="85%" cy="15%" r="48%">
      <stop offset="0%" stop-color="#6F8F7C" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="#080A08" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1200" height="630" fill="#080A08"/>
  <rect x="224" y="0" width="976" height="630" fill="url(#sodiumGlow)"/>
  <rect x="224" y="0" width="976" height="630" fill="url(#verdigrisGlow)"/>

  <!-- Left Rail -->
  <rect x="0" y="0" width="224" height="630" fill="#0B0D0B"/>
  <line x1="224" y1="0" x2="224" y2="630" stroke="#E9E3D3" stroke-opacity="0.14"/>

  <!-- Monogram -->
  <rect x="24" y="28" width="44" height="44" fill="#080A08" stroke="#E9E3D3" stroke-opacity="0.28"/>
  <rect x="28" y="32" width="36" height="36" fill="none" stroke="#E9E3D3" stroke-opacity="0.08"/>
  <text x="41" y="57" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#E9E3D3">B</text>
  <text x="53" y="57" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#E3A34B">B</text>
  <text x="82" y="49" font-family="Georgia, serif" font-size="22" fill="#E9E3D3">Crvzs</text>
  <text x="82" y="65" font-family="Consolas, 'Courier New', monospace" font-size="10" letter-spacing="2.2" fill="#948C7A">OBSERVER OS</text>

  ${railSvg}

  <!-- Mini Now Playing Deck in Rail -->
  <rect x="20" y="476" width="184" height="82" rx="4" fill="#050605" stroke="#E9E3D3" stroke-opacity="0.22"/>
  <circle cx="44" cy="517" r="15" fill="#C6CDD4" stroke="#E9E3D3" stroke-opacity="0.6" stroke-width="1"/>
  <circle cx="44" cy="517" r="6" fill="#2A302A" stroke="#E9E3D3" stroke-opacity="0.5" stroke-width="1"/>
  <circle cx="44" cy="517" r="2.8" fill="#050605"/>
  <circle cx="70" cy="496" r="3" fill="#6F8F7C"/>
  <text x="79" y="500" font-family="Consolas, 'Courier New', monospace" font-size="10" letter-spacing="1.6" fill="#6F8F7C">NOW PLAYING</text>
  <text x="68" y="520" font-family="Georgia, serif" font-size="13" fill="#E9E3D3">${esc(truncate(now.listening.title, 18))}</text>
  <text x="68" y="537" font-family="Consolas, 'Courier New', monospace" font-size="10" fill="#948C7A">${esc(truncate(now.listening.artist, 20))}</text>

  <!-- Top meta line -->
  <text x="272" y="44" font-family="Consolas, 'Courier New', monospace" font-size="12" letter-spacing="2" fill="#948C7A">OBSERVER OS / V2.0</text>
  <text x="1144" y="44" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="12" letter-spacing="2" fill="#948C7A">CRVZS.XYZ</text>
  <line x1="272" y1="62" x2="1144" y2="62" stroke="#E9E3D3" stroke-opacity="0.14"/>

  <!-- Hero Copy -->
  <text x="272" y="168" font-family="Consolas, 'Courier New', monospace" font-size="13" letter-spacing="2.4" fill="#E3A34B">A PERSONAL ARCHIVE</text>
  <text x="272" y="254" font-family="Georgia, serif" font-size="88" letter-spacing="-3" fill="#E9E3D3">I keep</text>
  <text x="272" y="336" font-family="Georgia, serif" font-size="88" letter-spacing="-3" fill="#E9E3D3">what hums.</text>

  <text x="272" y="388" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="#C9C1AE">Film, sound, literature, and the machines that hold them.</text>
  <text x="272" y="416" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="#C9C1AE">Kept in a rain-streaked room, updated when something</text>
  <text x="272" y="444" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="#C9C1AE">earns its place.</text>

  <!-- Primary CTA -->
  <rect x="272" y="482" width="212" height="44" fill="none" stroke="#E3A34B" stroke-width="1.5"/>
  <text x="378" y="509" text-anchor="middle" font-family="Consolas, 'Courier New', monospace" font-size="12" letter-spacing="2" fill="#E3A34B">ENTER THE ARCHIVE</text>

  <!-- Observation Deck Well -->
  <rect x="836" y="164" width="308" height="366" rx="4" fill="#050605" stroke="#E9E3D3" stroke-opacity="0.24"/>
  <text x="862" y="198" font-family="Consolas, 'Courier New', monospace" font-size="12" letter-spacing="2" fill="#E3A34B">SYS.001 // DECK</text>
  <rect x="1104" y="186" width="10" height="14" fill="#E3A34B"/>
  <line x1="862" y1="216" x2="1116" y2="216" stroke="#E9E3D3" stroke-opacity="0.14"/>
  ${rowsSvg}
  <text x="862" y="510" font-family="Consolas, 'Courier New', monospace" font-size="11" letter-spacing="1.4" fill="#8A8270">NO COOKIES · NO ANALYTICS</text>

  <!-- Bottom OS Status Bar -->
  <rect x="224" y="599" width="976" height="31" fill="#050605"/>
  ${spectrum}
  <circle cx="246" cy="615" r="3.5" fill="#6F8F7C"/>
  <text x="258" y="619" font-family="Consolas, 'Courier New', monospace" font-size="11" letter-spacing="1.6" fill="#C9C1AE">OBSERVER OS · 01 / DECK</text>
  <text x="1144" y="619" text-anchor="end" font-family="Consolas, 'Courier New', monospace" font-size="11" letter-spacing="1.6" fill="#948C7A">CATALOG ${total} · NO COOKIES</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile("public/og.png");
console.log("Generated public/og.png (1200x630)");
