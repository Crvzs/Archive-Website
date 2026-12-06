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

- Node.js `>=22.23.4`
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
| `stars.json` | GitHub stars | Manual snapshot |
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

Deploys are push-driven. Edit data, commit, push to `main`; Vercel rebuilds and
publishes. No dashboard changes and no DNS work after the initial setup.

### Musicboard

Automatic. `.github/workflows/sync-musicboard.yml` runs daily at 03:17 UTC,
commits `src/data/musicboard.json` and `public/covers/`, and the push triggers
Vercel. Trigger it early from **Actions → Sync Musicboard → Run workflow**, or
locally:

```powershell
npm.cmd run sync:musicboard
git add src/data/musicboard.json public/covers
git commit -m "chore: musicboard snapshot"
git push
```

A failed sync commits nothing, so the last good snapshot stays live. Past
`staleAfterHours`, the homepage labels the snapshot as stale.

### Hand-edited data

`films.json`, `books.json`, `games.json`, `stars.json`, `gear.json`,
`transmissions.json`, and `now.json` are edited by hand — see [Data](#data).
Slugs stay lowercase and hyphenated, and URLs stay on `github.com` or
`musicboard.app`; `npm run check` catches violations before they ship.

Canon, games, and books are locked at four, four, and five in
`src/lib/schema.ts`; changing one of those counts means changing its copy and
layout in the same commit. The queue may be empty — the sections say so.

From a phone, edit the JSON directly on GitHub and commit to `main`. An invalid
build fails and Vercel keeps the previous deployment live.

### Local loop

```powershell
npm.cmd run dev      # localhost:4321
npm.cmd run check    # schemas and types
git add -A
git commit -m "films: add The Turin Horse"
git push
```

Run `npm.cmd install` after pulling if `package.json` changed. Dependabot opens
dependency PRs weekly.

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
- Dependabot checks npm weekly and GitHub Actions monthly.
- `npm audit` reported 0 vulnerabilities at hardening time.

## Legal

Private, non-commercial archive. No cookies, analytics, tracking pixels, or
accounts. Vercel processes standard request logs to serve the site. Film, album,
game, and book covers belong to their rights holders and appear for
identification and commentary. See `/legal`.

Fonts are distributed under the SIL Open Font License (Fraunces, Archivo) and
the MIT License (Departure Mono). License texts are in `public/fonts/`.
