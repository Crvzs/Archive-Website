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

const COVER_HOSTS = new Set([
  "cdn.musicboard.app",
  "musicboard.fra1.digitaloceanspaces.com",
]);
const MAX_COVER_BYTES = 5 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 15_000;

function allowedCoverUrl(value, base) {
  try {
    const url = new URL(value, base);
    if (url.protocol !== "https:" || !COVER_HOSTS.has(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

/** The Musicboard CDN serves some covers as application/octet-stream. */
function looksLikeImage(buf) {
  if (buf.length < 12) return false;
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp =
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP";
  const avif = buf.subarray(4, 8).toString("ascii") === "ftyp";
  return jpeg || png || webp || avif;
}

/** Follows at most three redirects, re-validating every hop against the allowlist. */
async function fetchAllowedImage(value) {
  let url = allowedCoverUrl(value);
  for (let hop = 0; hop < 3 && url; hop += 1) {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { "user-agent": "crvzs.xyz sync (+https://crvzs.xyz)" },
    });
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      url = location ? allowedCoverUrl(location, url) : null;
      continue;
    }
    return res.ok ? res : null;
  }
  return null;
}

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
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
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
    let cover = null;

    if (coverUrl && coverFile !== ".webp") {
      try {
        const img = await fetchAllowedImage(coverUrl);
        if (img) {
          const type = img.headers.get("content-type") ?? "";
          const declaredLength = Number(img.headers.get("content-length") ?? 0);
          if (!type.startsWith("image/") && type !== "application/octet-stream") {
            throw new Error(`unexpected content-type ${type || "(none)"}`);
          }
          if (declaredLength > MAX_COVER_BYTES) {
            throw new Error(`declared size ${declaredLength} exceeds limit`);
          }

          const buf = Buffer.from(await img.arrayBuffer());
          if (buf.byteLength > MAX_COVER_BYTES) {
            throw new Error(`downloaded size ${buf.byteLength} exceeds limit`);
          }
          if (!looksLikeImage(buf)) {
            throw new Error("response is not a supported image");
          }

          await sharp(buf, { limitInputPixels: 40_000_000 })
            .resize(700, 700, { fit: "inside", withoutEnlargement: true })
            .webp({ quality: 82 })
            .toFile(join(COVERS_DIR, coverFile));
          cover = `/covers/${coverFile}`;
        } else {
          console.warn(`cover skipped for ${album}: host or response not allowed`);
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
      cover,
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
