#!/usr/bin/env node
/**
 * Syncs Crvzs' public Musicboard reviews into a local snapshot.
 * No token required. Output is committed, so the site never calls Musicboard at runtime.
 *
 *   npm run sync:musicboard
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const USERNAME = "crvzs";
const API = "https://api.musicboard.app/v2";
const COVERS_DIR = "public/covers";
const OUT_FILE = "src/data/musicboard.json";

const RELEASE_YEARS = {
  Bleach: 1989,
  Incesticide: 1992,
  "In Utero": 1993,
  Nevermind: 1991,
  Paranoid: 1970,
  Dopethrone: 2000,
  Dirt: 1992,
  Facelift: 1990,
};

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

async function getJson(url) {
  const res = await fetch(url, {
    headers: { "user-agent": "crvzs.xyz sync (+https://crvzs.xyz)" },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${url}`);
  return res.json();
}

async function main() {
  const users = await getJson(`${API}/users/?username=${USERNAME}`);
  const user = users?.results?.[0];
  if (!user) throw new Error(`Musicboard user not found: ${USERNAME}`);
  const uid = user.uid ?? user.id;

  const reviews = await getJson(`${API}/reviews/?creator=${uid}&limit=50`);
  const items = reviews?.results ?? [];

  await mkdir(COVERS_DIR, { recursive: true });

  const normalized = [];
  for (const item of items) {
    const content = item?.rating?.content;
    if (!content || !item?.rating) continue;

    const album = content.type === "album" ? content.title : content.album?.title;
    const artist = content.type === "artist" ? content.name : content.artist?.name;
    if (!album || !artist) continue;

    const coverUrl =
      content.cover_large ??
      content.cover_medium ??
      content.cover ??
      content.album?.cover_large ??
      content.album?.cover_medium;
    const coverFile = `${slugify(album)}.webp`;
    if (coverUrl) {
      try {
        const img = await fetch(coverUrl);
        if (img.ok) {
          const buf = Buffer.from(await img.arrayBuffer());
          await sharp(buf)
            .resize(700, 700, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 82 })
            .toFile(join(COVERS_DIR, coverFile));
        }
      } catch (err) {
        console.warn(`cover failed for ${album}: ${err.message}`);
      }
    }

    normalized.push({
      id: String(item.id),
      album,
      artist,
      year: RELEASE_YEARS[album] ?? null,
      rating: typeof item.rating.rating === "number" ? item.rating.rating : null,
      reviewTitle: item.title?.trim() || null,
      review: item.description?.trim() || null,
      createdAt: item.created_at,
      url: `https://musicboard.app${item.url_slug ?? item.rating.review_url_slug ?? ""}`,
      cover: coverUrl ? `/covers/${coverFile}` : null,
    });
  }

  normalized.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const snapshot = {
    source: "musicboard",
    sourceUrl: `https://musicboard.app/${USERNAME}/reviews`,
    fetchedAt: new Date().toISOString(),
    staleAfterHours: 36,
    items: normalized,
  };

  await writeFile(OUT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  console.log(`Musicboard: ${normalized.length} reviews -> ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
