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
| `now.json` | Hand-written snapshot | Manual |

The site never calls a third party at runtime. Musicboard freshness is snapshotted
at build time; if the snapshot is older than the configured window, the homepage
says so.

### Musicboard automation

`.github/workflows/sync-musicboard.yml` runs daily at 03:17 UTC and can be started
manually. It commits `src/data/musicboard.json` and `public/covers/` only when
they change. Vercel's Git integration deploys the commit. An optional
`VERCEL_DEPLOY_HOOK` repository secret can trigger a deploy hook as well.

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
  textures/       Grain, paper, and the signal GIF
scripts/          Sync, texture, and screenshot tooling
```

## Design notes

- Nocturnal only. Paper is a physical insert, not a light theme.
- One accent in the chrome: sodium marks the active chapter, focus, and the
  primary action.
- Early-web colour and one animated GIF appear only in the Reliquary, never as
  a full-page costume.
- Motion is minimal and disabled under `prefers-reduced-motion`, including the
  GIF, which falls back to a still frame.
- Images have intrinsic dimensions, links have visible underlines and focus
  rings, and every page keeps a single `h1`.

## Legal

Private, non-commercial archive. No cookies, analytics, tracking pixels, or
accounts. Vercel processes standard request logs to serve the site. Film, album,
game, and book covers belong to their rights holders and appear for
identification and commentary. See `/legal`.

Fonts are distributed under the SIL Open Font License (Fraunces, Archivo) and
the MIT License (Departure Mono). License texts are in `public/fonts/`.
