#!/usr/bin/env node
/**
 * Generates the two texture tiles used by the design system.
 * Run once (or when the palette changes): npm run textures
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const OUT = "public/textures";

function noise(size, base, spread, alpha = 255) {
  const buf = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    const n = Math.floor((Math.random() - 0.5) * spread);
    const o = i * 4;
    buf[o] = Math.max(0, Math.min(255, base[0] + n));
    buf[o + 1] = Math.max(0, Math.min(255, base[1] + n));
    buf[o + 2] = Math.max(0, Math.min(255, base[2] + n));
    buf[o + 3] = alpha;
  }
  return buf;
}

async function main() {
  await mkdir(OUT, { recursive: true });

  const size = 256;
  await sharp(noise(size, [128, 128, 128], 96), {
    raw: { width: size, height: size, channels: 4 },
  })
    .webp({ quality: 68 })
    .toFile(`${OUT}/grain.webp`);

  const paperSize = 512;
  const paper = noise(paperSize, [231, 223, 201], 14);
  for (let i = 0; i < 260; i += 1) {
    const x = Math.floor(Math.random() * paperSize);
    const y = Math.floor(Math.random() * paperSize);
    const len = 2 + Math.floor(Math.random() * 7);
    const dark = Math.random() > 0.55;
    for (let j = 0; j < len; j += 1) {
      const o = ((y * paperSize) + ((x + j) % paperSize)) * 4;
      const shift = dark ? -7 : 6;
      paper[o] = Math.max(0, Math.min(255, paper[o] + shift));
      paper[o + 1] = Math.max(0, Math.min(255, paper[o + 1] + shift));
      paper[o + 2] = Math.max(0, Math.min(255, paper[o + 2] + shift));
    }
  }

  await sharp(paper, {
    raw: { width: paperSize, height: paperSize, channels: 4 },
  })
    .webp({ quality: 74 })
    .toFile(`${OUT}/paper.webp`);

  console.log("Textures written to public/textures");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
