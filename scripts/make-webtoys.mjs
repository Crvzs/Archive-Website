#!/usr/bin/env node
/**
 * Draws the small early-web GIF toys for the Reliquary and the site chrome.
 * Everything is generated from SVG frames — no third-party art.
 *
 *   npm run toys
 */
import { mkdir, mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const OUT = "public/textures/toys";
const FPS = 8;

const MONO = "Consolas, 'Courier New', monospace";

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const text = (x, y, size, fill, value, extra = "") =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${fill}" ${extra}>${value}</text>`;

function run(bin, args) {
  const result = spawnSync(bin, args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${bin} failed\n${result.stderr ?? ""}`);
  }
}

async function makeGif(name, frames) {
  const dir = await mkdtemp(join(tmpdir(), `crvzs-${name}-`));
  try {
    for (let i = 0; i < frames.length; i += 1) {
      const { width, height, svg: body } = frames[i];
      await sharp(Buffer.from(body))
        .png()
        .toFile(join(dir, `f${String(i).padStart(2, "0")}.png`));
      if (i === 0) {
        await sharp(Buffer.from(body))
          .png()
          .toFile(join(OUT, `${name}-still.png`));
      }
      if (width !== frames[0].width || height !== frames[0].height) {
        throw new Error(`${name}: frames have inconsistent dimensions`);
      }
    }

    run("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-framerate",
      String(FPS),
      "-i",
      join(dir, "f%02d.png"),
      "-vf",
      "split[a][b];[a]palettegen=max_colors=48:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
      "-loop",
      "0",
      join(OUT, `${name}.gif`),
    ]);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const frames = (count, fn) =>
  Array.from({ length: count }, (_, i) => ({ i, ...fn(i) })).map(({ i, ...rest }) => rest);

/** NEW! — a wobbling rainbow sticker. */
async function makeNew() {
  const colors = ["#B7FF3C", "#FFE45C", "#FF5A4E", "#FF5BD1", "#5B7CFF", "#57E8E8"];
  const count = 12;
  await makeGif(
    "toy-new",
    frames(count, (i) => ({
      width: 88,
      height: 31,
      svg: svg(
        88,
        31,
        `<rect width="88" height="31" fill="#080A08"/>
         <rect x="7" y="5" width="74" height="21" fill="${colors[i % colors.length]}"/>
         <rect x="7" y="5" width="74" height="21" fill="none" stroke="#E9E3D3" stroke-dasharray="2 2"/>
         <g transform="rotate(${[-6, -3, 0, 3, 6, 3, 0, -3][i % 8]} 44 15)">
           ${text(44, 21, 14, "#080A08", "NEW!", 'text-anchor="middle" font-weight="bold"')}
         </g>`,
      ),
    })),
  );
}

/** UNDER CONSTRUCTION — hazard stripes and a black band. */
async function makeConstruction() {
  const count = 12;
  await makeGif(
    "toy-construction",
    frames(count, (i) => {
      const shift = (i * 4) % 16;
      return {
        width: 88,
        height: 31,
        svg: svg(
          88,
          31,
          `<defs>
             <pattern id="hazard" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="translate(${shift} 0) rotate(45)">
               <rect width="16" height="16" fill="#FFE45C"/>
               <rect width="8" height="16" fill="#080A08"/>
             </pattern>
           </defs>
           <rect width="88" height="31" fill="url(#hazard)"/>
           <rect x="2" y="9" width="84" height="13" fill="#080A08"/>
           ${text(44, 19, 6.5, "#FFE45C", "UNDER CONSTRUCTION", 'text-anchor="middle" letter-spacing="0.6"')}`,
        ),
      };
    }),
  );
}

/** MAIL ME — envelope and a blinking @. */
async function makeMail() {
  const count = 8;
  await makeGif(
    "toy-mail",
    frames(count, (i) => ({
      width: 88,
      height: 31,
      svg: svg(
        88,
        31,
        `<rect width="88" height="31" fill="#080A08"/>
         <rect x="0.5" y="0.5" width="87" height="30" fill="none" stroke="#57E8E8" stroke-opacity="0.6"/>
         <rect x="9" y="7" width="28" height="17" fill="#0E110E" stroke="#E9E3D3"/>
         <path d="M9 7 L23 17 L37 7" fill="none" stroke="#E9E3D3"/>
         <rect x="9" y="7" width="28" height="17" fill="none" stroke="#E9E3D3" stroke-dasharray="2 2"/>
         ${text(49, 16, 11, "#E3A34B", "@", i % 8 > 5 ? 'opacity="0.15"' : "")}
         ${text(46, 26, 7, "#E9E3D3", "MAIL ME", 'letter-spacing="0.5"')}
         ${text(73, 9, 5, "#948C7A", String(i + 1).padStart(2, "0"))}`,
      ),
    })),
  );
}

/** WIREFRAME GLOBE — the mandatory spinning globe. */
async function makeGlobe() {
  const count = 12;
  const r = 20;
  await makeGif(
    "toy-globe",
    frames(count, (i) => {
      const phase = (i / count) * Math.PI;
      const meridians = [0, 1, 2, 3].map((k) => {
        const rx = Math.max(2, Math.abs(Math.cos(phase + (k * Math.PI) / 4)) * r);
        const opacity = 0.35 + 0.55 * (1 - rx / r);
        return `<ellipse cx="32" cy="32" rx="${rx.toFixed(1)}" ry="${r}" fill="none" stroke="#57E8E8" stroke-opacity="${opacity.toFixed(2)}"/>`;
      });
      const latitudes = [-12, -4, 4, 12].map((dy) => {
        const ry = Math.sqrt(Math.max(0, r * r - dy * dy)) * 0.32;
        return `<ellipse cx="32" cy="${32 + dy}" rx="${(Math.sqrt(Math.max(0, r * r - dy * dy))).toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="#6F8F7C" stroke-opacity="0.5"/>`;
      });
      const dotX = 32 + Math.cos(phase * 1.4) * r * 0.8;
      const dotY = 32 + Math.sin(phase * 1.4) * r * 0.55;
      return {
        width: 64,
        height: 64,
        svg: svg(
          64,
          64,
          `<rect width="64" height="64" fill="#080A08"/>
           <circle cx="32" cy="32" r="${r}" fill="#0E110E" stroke="#57E8E8" stroke-opacity="0.7"/>
           ${meridians.join("")}
           ${latitudes.join("")}
           <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="1.8" fill="#B7FF3C"/>
           ${text(32, 61, 4, "#948C7A", "WWW", 'text-anchor="middle" letter-spacing="1"')}`,
        ),
      };
    }),
  );
}

/** FIRE — three flickering layers. */
async function makeFlame() {
  const count = 8;
  await makeGif(
    "toy-flame",
    frames(count, (i) => {
      const a = 1 + 0.1 * Math.sin((i / count) * Math.PI * 2);
      const b = 1 + 0.16 * Math.sin((i / count) * Math.PI * 2 + 1.7);
      return {
        width: 48,
        height: 48,
        svg: svg(
          48,
          48,
          `<rect width="48" height="48" fill="#080A08"/>
           <g transform="translate(24 40)">
             <path d="M0 0 C-13 -4 -12 -18 0 -33 C12 -18 13 -4 0 0" fill="#FF5A4E" transform="scale(${a.toFixed(3)} ${b.toFixed(3)})"/>
             <path d="M0 0 C-8 -3 -8 -12 0 -23 C8 -12 8 -3 0 0" fill="#E3A34B" transform="scale(${b.toFixed(3)} ${a.toFixed(3)})"/>
             <path d="M0 0 C-4 -2 -4 -7 0 -13 C4 -7 4 -2 0 0" fill="#FFE45C"/>
           </g>
           <rect x="14" y="40" width="20" height="2" fill="#6F8F7C"/>`,
        ),
      };
    }),
  );
}

/** BEST VIEWED — a blue badge with a blinking cursor. */
async function makeBestViewed() {
  const count = 8;
  await makeGif(
    "toy-800",
    frames(count, (i) => ({
      width: 88,
      height: 31,
      svg: svg(
        88,
        31,
        `<rect width="88" height="31" fill="#5B7CFF"/>
         <rect x="0.5" y="0.5" width="87" height="30" fill="none" stroke="#E9E3D3"/>
         <rect x="6" y="7" width="14" height="10" fill="none" stroke="#E9E3D3"/>
         <rect x="9" y="10" width="8" height="6" fill="${i % 8 > 3 ? "#B7FF3C" : "#E9E3D3"}"/>
         <rect x="11" y="20" width="4" height="4" fill="#E9E3D3"/>
         ${text(25, 13, 7, "#E9E3D3", "BEST VIEWED", 'letter-spacing="0.3"')}
         ${text(25, 22, 7, "#E9E3D3", "AT 800×600", 'letter-spacing="0.3"')}`,
      ),
    })),
  );
}

/** Twinkling star tile for the Reliquary background. */
async function makeStars() {
  const count = 6;
  const stars = [
    [12, 14, 3],
    [38, 8, 2],
    [66, 20, 4],
    [84, 58, 3],
    [22, 44, 2],
    [48, 34, 3],
    [70, 76, 2],
    [12, 76, 4],
    [44, 62, 2],
    [88, 34, 2],
    [30, 88, 3],
    [76, 88, 3],
  ];
  await makeGif(
    "toy-stars",
    frames(count, (i) => {
      const sparkles = stars
        .map(([x, y, s], index) => {
          const phase = Math.sin((i / count) * Math.PI * 2 + index * 1.3);
          const o = 0.18 + 0.5 * (phase * 0.5 + 0.5);
          const size = s + (phase > 0.7 ? 1 : 0);
          return `<path d="M${x} ${y - size} L${x + 1} ${y} L${x} ${y + size} L${x - 1} ${y} Z M${x - size} ${y} L${x} ${y + 1} L${x + size} ${y} L${x} ${y - 1} Z" fill="#E9E3D3" fill-opacity="${o.toFixed(2)}"/>`;
        })
        .join("");
      return {
        width: 96,
        height: 96,
        svg: svg(96, 96, `<rect width="96" height="96" fill="#050605"/>${sparkles}`),
      };
    }),
  );
}

await mkdir(OUT, { recursive: true });

const jobs = [
  ["toy-new", makeNew],
  ["toy-construction", makeConstruction],
  ["toy-mail", makeMail],
  ["toy-globe", makeGlobe],
  ["toy-flame", makeFlame],
  ["toy-800", makeBestViewed],
  ["toy-stars", makeStars],
];

for (const [, job] of jobs) await job();

for (const file of (await readdir(OUT)).sort()) {
  if (!file.startsWith("toy-")) continue;
  console.log(`${file} ${((await stat(join(OUT, file))).size / 1024).toFixed(1)} KB`);
}
