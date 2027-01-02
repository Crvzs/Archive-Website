# Crvzs — Observer OS

A personal archive of film, sound, literature, games, and the machines that
hold them. Static, nocturnal, no cookies, no analytics, no accounts.

Live domain: [crvzs.xyz](https://crvzs.xyz)

## Stack

- [Astro 7](https://astro.build) static output, no framework runtime
- Vanilla CSS with custom properties and cascade layers
- Self-hosted variable fonts: Fraunces, Archivo, Departure Mono
- Zod schemas validating every JSON data file at build time
- Deployed on Vercel Hobby

## Requirements

- Node.js `>=24 <27` (Vercel pinned to 24.x)
- npm

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is
restricted.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local dev server at `localhost:4321` |
| `npm run build` | Static build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run check` | Astro and TypeScript checks |
| `npm run sync:musicboard` | Refresh the Musicboard snapshot and covers |
| `npm run sync:stars` | Refresh the starred repositories snapshot |
| `npm run textures` | Regenerate grain and paper tiles |
| `npm run signal` | Regenerate the 88×31 reliquary GIF |
| `npm run toys` | Regenerate the seven animated GIF toys |
| `npm run encode` | Encode transmissions from `_media/` into `public/media/` |

## Data

All data is local JSON in `src/data/` and is validated by `src/lib/schema.ts`.

| File | Source | Update |
| --- | --- | --- |
| `musicboard.json` | Musicboard API | Automated daily via GitHub Actions, or `npm run sync:musicboard` |
| `films.json` | Letterboxd | Manual: canon, queue, and the full liked ledger |
| `books.json` | Local shelf | Manual |
| `games.json` | Backloggd | Manual: four featured games, profile link only |
| `stars.json` | GitHub stars API | Automated weekly via GitHub Actions, or `npm run sync:stars` |
| `gear.json` | HiFi rack | Manual |
| `transmissions.json` | DaVinci edits | Manual metadata, no video committed |
| `media.json` | `npm run encode` | Generated manifest: poster, MP4, dimensions |
| `now.json` | Hand-written snapshot | Manual |

The site never calls a third party at runtime. Musicboard freshness is snapshotted
at build time; if the snapshot is older than the configured window, the homepage
says so.

### Musicboard automation

`.github/workflows/sync-musicboard.yml` runs daily at 03:17 UTC and can be started
manually. It commits `src/data/musicboard.json` and `public/covers/` only when
they change. Vercel's Git integration deploys the commit. An optional
`VERCEL_DEPLOY_HOOK` repository secret can trigger a deploy hook as well.

### GitHub stars automation

`.github/workflows/sync-stars.yml` runs weekly on Mondays at 04:41 UTC and can be
started manually. It reads the public starred list with the workflow's built-in
`GITHUB_TOKEN` (no extra secret) and commits `src/data/stars.json` only when it
changes. The push triggers Vercel, with the same optional `VERCEL_DEPLOY_HOOK`
as the music sync.

### Transmission encodes

Originals live in `_media/` (gitignored) with names matching the slugs:
`Glassworks.mp4`, `Heroes.mp4`, `Ocean_man.mp4`. Run `npm run encode` with
ffmpeg on PATH. For each match it writes a poster frame and a 1080p H.264 MP4
with faststart, then records them in `src/data/media.json`. Files whose encodes
are missing stay as typographic title cards — the page never promises a player
it cannot back. Nothing autoplays: the player waits for a click and preloads
only its poster.

Large encodes can move to Vercel Blob or R2 by changing the `poster` and
`video` URLs in `src/data/media.json`; the page does not care where they live.

## Updating

The repository is the site: no database, no CMS, no runtime. Every push to
`main` triggers a Vercel build, and that build replaces the live pages. No
dashboard click, redeploy button, or DNS change is needed after initial setup.

### Where each thing lives

| What | File | Written by | Appears on |
| --- | --- | --- | --- |
| Music reviews | `musicboard.json`, `covers/` | Automatic, daily | `/music/`, homepage Listening Room |
| Now: listening, building, status | `now.json` | Hand | Homepage Observer, `/about/`, `/music/` |
| Films: canon, queue, liked | `films.json` | Hand, from Letterboxd | `/films/` |
| Books | `books.json` | Hand | `/books/` |
| Games | `games.json` | Hand | `/games/` |
| Starred repos | `stars.json` | Automatic, weekly | Homepage Stars |
| Audio chain | `gear.json` | Hand | `/gear/` |
| Video pieces | `transmissions.json`, `media.json` | `npm run encode` | `/transmissions/` |

Counts are derived, never typed. Adding a film, star, or transmission moves the
hero deck, the section headings, and the "Observations" total on its own.

### Music: automatic

`.github/workflows/sync-musicboard.yml` runs daily at 03:17 UTC, commits
`src/data/musicboard.json` and `public/covers/`, and the push triggers Vercel.
Write the review on Musicboard and it lands here within a day. Trigger it early
from **Actions → Sync Musicboard → Run workflow**, or locally:

```powershell
npm.cmd run sync:musicboard
git add src/data/musicboard.json public/covers
git commit -m "chore: musicboard snapshot"
git push
```

Never edit `musicboard.json` or `public/covers/` by hand: the next sync
overwrites them. A failed sync commits nothing, so the last good snapshot stays
live. Past `staleAfterHours`, the page labels the snapshot as stale.

### Now

The smallest file and the one that changes most often:

```json
{
  "updated": "2026-12-18",
  "listening": {
    "title": "Sex Type Thing",
    "artist": "Stone Temple Pilots",
    "url": "https://open.qobuz.com/album/0603497866885"
  },
  "building": "ObserverDL",
  "status": "Shipped v0.2.0, taking a break for now"
}
```

`listening.url` is optional (any `https://` link such as Qobuz or Bandcamp);
when present, clicking the track opens it in a new tab. One edit updates the
Rail mini-deck, the Yamaha RX-V379 VFD readout, the homepage Observer block,
`/about/`, and the on-rotation card on `/music/`. Move `updated` to the day you
change it — that is the date shown as "last updated".

### Films

`films.json` holds three arrays, each with its own rules:

- `canon` — exactly **4**. Each entry needs `slug`, `title`, `year`, `director`,
  `note`.
- `queue` — any length, **including zero**. Needs only `title` and `year`; the
  heading adapts ("17 promises." / "One promise." / "No promises.").
- `liked` — the full Letterboxd ledger, alphabetised at render time. Needs only
  `slug`, `title`, `year`.

There is no Letterboxd sync by design: copy entries over by hand. That is the
price of no API keys and no runtime third-party calls.

### Books and games

Both are locked: **5 books, 4 games**. Swap an entry out rather than adding one.
Each book needs a `goodreads` URL and each game a `backloggd` URL; the schema
rejects links off those two hosts, and the title becomes the outbound link. The
schema refuses the build if a count is wrong, and its message names the copy,
grid, and spine styling that have to change in the same commit.

### Stars

`stars.json` mirrors every repository starred on the `Crvzs` GitHub account,
most recently starred first: `name`, `url`, `description`, `language`, `stars`,
and `topics`. Never edit it by hand — the next sync overwrites it. Star the repo
on GitHub and it lands here within a week. Trigger the sync early from
**Actions → Sync Stars → Run workflow**, or locally:

```powershell
npm.cmd run sync:stars
git add src/data/stars.json
git commit -m "chore: sync stars snapshot"
git push
```

A failed sync commits nothing, so the last good snapshot stays live.

### Transmissions

Drop the original in `_media/<slug>/`, run `npm run encode`, then add the
metadata to `transmissions.json`. Details in
[Transmission encodes](#transmission-encodes). No encode, no player. Add a
`warning` string when a cut contains flashing or strobing light; it renders as a
banner above the player and is included in the video's accessible name.

### Local loop

```powershell
git pull --ff-only # after editing from a phone
npm.cmd run dev    # localhost:4321
npm.cmd run check  # schemas and types
git add -A
git commit -m "films: add The Turin Horse"
git push
```

`npm run check` catches a bad slug, a wrong count, a non-`github.com` star URL,
or malformed JSON before it reaches Vercel. If something still slips through, the
build fails and the previous deployment stays live, so the public site never
breaks.

From a phone, edit the JSON directly on GitHub and commit to `main` — same
result, minus the local check.

Run `npm.cmd install` after pulling if `package.json` changed. Dependabot opens
dependency PRs weekly.

### What never needs touching

The Cloudflare DNS zone, Vercel domain and Node settings, the optional deploy
hook, headers and CSP in `vercel.json`, and `robots.txt`. The music and stars
syncs run themselves. The only recurring chore is merging Dependabot PRs, and
those are one-line version bumps.

### Cadence

- **Daily, automatic** — Musicboard sync, commit, and deploy.
- **Weekly, automatic** — GitHub stars sync, commit, and deploy.
- **When the listening or status changes** — `now.json`.
- **When a film, book, or game is finished** — the matching JSON file.
- **Weekly, occasional** — glance at Dependabot PRs.

## Structure

```
src/
  components/     Homepage sections and shell
  data/           Validated content snapshots
  layouts/        Base document shell
  lib/            Schemas, typed data access, navigation
  pages/          Homepage, seven archive pages, 404, legal, colophon
  styles/         Tokens and base layers
public/
  covers/         Musicboard cover snapshots
  fonts/          Self-hosted WOFF2 and license texts
  media/          Encoded transmission posters and MP4s
  textures/       Grain, paper, and the signal GIF
scripts/          Sync, encode, and texture tooling
```

## Design notes

- Nocturnal only. Paper is a physical insert, not a light theme.
- One accent in the chrome: sodium marks the active chapter, focus, and the
  primary action.
- Early-web colour, a scrolling ticker, and seven generated GIF toys appear only
  at the edges, never as a full-page costume.
- Motion is minimal and disabled under `prefers-reduced-motion`, including every
  GIF, which falls back to a still frame.
- Images have intrinsic dimensions, links have visible underlines and focus
  rings, and every page keeps a single `h1`.

## Security posture

- Static output only: no server runtime, database, authentication, forms, or
  API endpoints to protect.
- No cookies, analytics, accounts, or runtime third-party subresources.
- Response headers in `vercel.json`: `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`,
  `Permissions-Policy`, and `Strict-Transport-Security: max-age=63072000`.
  `includeSubDomains` and `preload` are intentionally deferred until every
  subdomain is verified HTTPS-only.
- Astro emits a hashed `content-security-policy` meta for bundled scripts and
  inline styles. Inline `style` attributes are allowed through
  `style-src-attr 'unsafe-inline'` because per-item accents and pointer
  positions require them; `script-src` stays hash-only.
- Zod rejects non-`github.com` star URLs, non-`musicboard.app` review URLs,
  external cover/media paths, and unsafe slugs.
- Musicboard sync: cover downloads are HTTPS-only, revalidated through at most
  three redirects against a two-host allowlist, capped at 5 MB, checked by magic
  bytes, and decoded with `sharp` pixel limits.
- Stars sync: reads only the public GitHub starred endpoint, keeps only
  `github.com` URLs and bounded text fields, and commits only
  `src/data/stars.json`.
- Dependabot checks npm weekly and GitHub Actions monthly.
- `npm audit` reported 0 vulnerabilities at hardening time.

## Legal

Private, non-commercial archive. No cookies, analytics, tracking pixels, or
accounts. Vercel processes standard request logs to serve the site. Film, album,
game, and book covers belong to their rights holders and appear for
identification and commentary. See `/legal`.

Fonts are distributed under the SIL Open Font License (Fraunces, Archivo) and
the MIT License (Departure Mono). License texts are in `public/fonts/`.
