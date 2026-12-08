#!/usr/bin/env node
/**
 * Encodes the transmissions into web assets and a media manifest.
 *
 * Reads sources from `_media/` (gitignored), matches them by slug, and writes:
 *   public/media/<slug>/poster.webp
 *   public/media/<slug>/<slug>-1080.mp4   H.264, 1080p, faststart, no autoplay
 *   src/data/media.json                   manifest used by /transmissions/
 *
 *   npm run encode
 *   npm run encode -- --only glassworks
 *
 * Requires ffmpeg (with libx264) on PATH. Nothing is fabricated: a
 * transmission only gets a player once its encode and poster exist.
 */
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname, join, relative, resolve, sep } from "node:path";

const MEDIA_SRC = "_media";
const MEDIA_OUT = "public/media";
const MANIFEST = "src/data/media.json";
const VIDEO_EXT = new Set([".mp4", ".mov", ".mkv", ".webm", ".m4v"]);

const onlyIndex = process.argv.indexOf("--only");
const only = onlyIndex > -1 ? process.argv[onlyIndex + 1] : null;

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function run(bin, args) {
  const result = spawnSync(bin, args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${bin} ${args.join(" ")}\n${result.stderr ?? ""}`.trim());
  }
  return result.stdout;
}

function probe(file) {
  const json = run("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,duration:format=duration",
    "-of",
    "json",
    file,
  ]);
  const data = JSON.parse(json);
  const stream = data.streams?.[0] ?? {};
  const duration = Number(stream.duration ?? data.format?.duration ?? 0);
  return {
    width: Number(stream.width ?? 0),
    height: Number(stream.height ?? 0),
    duration,
  };
}

async function findSources() {
  if (!existsSync(MEDIA_SRC)) return [];
  const found = [];
  for (const entry of await readdir(MEDIA_SRC, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (!VIDEO_EXT.has(extname(entry.name).toLowerCase())) continue;
    found.push(join(MEDIA_SRC, entry.name));
  }
  return found;
}

const transmissions = JSON.parse(
  await readFile("src/data/transmissions.json", "utf8"),
);
const sources = await findSources();

const bySlug = new Map();
for (const file of sources) {
  const key = normalize(file.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, ""));
  bySlug.set(key, file);
}

let manifest = {};
if (existsSync(MANIFEST)) {
  manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
}

let encoded = 0;
const missing = [];

for (const tx of transmissions) {
  if (only && tx.slug !== only) continue;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tx.slug)) {
    throw new Error(`Invalid transmission slug: ${tx.slug}`);
  }

  const source = bySlug.get(normalize(tx.slug));
  if (!source) {
    missing.push(tx.slug);
    continue;
  }

  const mediaRoot = resolve(MEDIA_OUT);
  const dir = resolve(MEDIA_OUT, tx.slug);
  if (!dir.startsWith(mediaRoot + sep)) {
    throw new Error(`Transmission slug escapes ${MEDIA_OUT}: ${tx.slug}`);
  }
  const posterFile = join(dir, "poster.webp");
  const videoFile = join(dir, `${tx.slug}-1080.mp4`);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  const sourceMeta = probe(source);
  const { duration } = sourceMeta;
  const posterAt = Math.min(Math.max(duration * 0.15, 1), 20);

  // 1080p H.264. Portrait edits are pillarboxed in a landscape frame;
  // crop to the real 9:16 content, then cap the long edge at 1080.
  const filters = [];
  if (tx.panel === "9:16") {
    const cropWidth = Math.min(
      sourceMeta.width,
      Math.round((sourceMeta.height * 9) / 16 / 2) * 2,
    );
    const cropX = Math.round((sourceMeta.width - cropWidth) / 2);
    filters.push(`crop=${cropWidth}:${sourceMeta.height}:${cropX}:0`);
    filters.push("scale=1080:-2");
  } else {
    filters.push(
      "scale=w='if(gte(iw,ih),-2,1080)':h='if(gte(iw,ih),1080,-2)'",
    );
  }

  run("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-i",
    source,
    "-map",
    "0:v:0",
    "-map",
    "0:a?",
    "-vf",
    filters.join(","),
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "23",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-movflags",
    "+faststart",
    "-map_metadata",
    "-1",
    videoFile,
  ]);

  const videoMeta = probe(videoFile);

  // Poster frame from the web encode, so it matches the crop.
  const frameFile = join(dir, "poster.png");
  run("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-ss",
    posterAt.toFixed(2),
    "-i",
    videoFile,
    "-frames:v",
    "1",
    "-update",
    "1",
    "-vf",
    "scale='min(960,iw)':-2",
    frameFile,
  ]);

  const sharp = (await import("sharp")).default;
  await sharp(frameFile).webp({ quality: 82 }).toFile(posterFile);
  await rm(frameFile, { force: true });

  const videoStat = await stat(videoFile);

  // Public URLs, independent of the machine that ran the encode.
  const assetUrl = (file) =>
    `/${relative(process.cwd(), file).replace(/\\/g, "/").replace(/^public\//, "")}`;

  manifest[tx.slug] = {
    poster: assetUrl(posterFile),
    video: assetUrl(videoFile),
    width: videoMeta.width,
    height: videoMeta.height,
    bytes: videoStat.size,
  };

  console.log(
    `${tx.slug}: ${videoMeta.width}x${videoMeta.height} · ${(videoStat.size / 1024 / 1024).toFixed(1)} MB`,
  );
  encoded += 1;
}

const sorted = Object.fromEntries(
  Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
);
await writeFile(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);

if (encoded === 0) {
  console.warn(
    `No sources encoded. Put the originals in ${MEDIA_SRC}/ with names matching the slugs.`,
  );
}
if (missing.length) {
  console.warn(`Missing sources: ${missing.join(", ")}`);
}
