import { z } from "zod";

/** Lowercase hyphenated identifiers, safe for URLs and filesystem paths. */
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const githubUrl = z.url({
  protocol: /^https?$/,
  hostname: /^(www\.)?github\.com$/,
});
const musicboardUrl = z.url({
  protocol: /^https?$/,
  hostname: /^(www\.)?musicboard\.app$/,
});
const goodreadsUrl = z.url({
  protocol: /^https$/,
  hostname: /^(www\.)?goodreads\.com$/,
});
const backloggdUrl = z.url({
  protocol: /^https$/,
  hostname: /^(www\.)?backloggd\.com$/,
});

const coverPath = z.string().regex(/^\/covers\/[a-z0-9-]+\.webp$/);
const mediaPosterPath = z.string().regex(/^\/media\/[a-z0-9-]+\/poster\.webp$/);
const mediaVideoPath = z
  .string()
  .regex(/^\/media\/[a-z0-9-]+\/[a-z0-9-]+-1080\.mp4$/);
const filmPosterPath = z.string().regex(/^\/posters\/films\/[a-z0-9-]+\.webp$/);
const gamePosterPath = z.string().regex(/^\/posters\/games\/[a-z0-9-]+\.webp$/);

export const filmSchema = z.object({
  slug,
  title: z.string().min(1).max(300),
  year: z.number().int(),
});

export const canonFilmSchema = filmSchema.extend({
  director: z.string().min(1).max(200),
  note: z.string().min(1).max(1000),
});

export const queuedFilmSchema = z.object({
  title: z.string().min(1).max(300),
  year: z.number().int(),
});

export const filmsSchema = z.object({
  canon: z
    .array(canonFilmSchema)
    .length(
      4,
      "The canon is locked at four. Update the copy, the four-column grid, and this schema together.",
    ),
  queue: z.array(queuedFilmSchema),
  liked: z.array(filmSchema).min(1),
});

export const gameSchema = z.object({
  slug,
  title: z.string().min(1).max(300),
  year: z.number().int(),
  studio: z.string().min(1).max(200),
  note: z.string().min(1).max(1000),
  backloggd: backloggdUrl,
});

export const gamesSchema = z
  .array(gameSchema)
  .length(
    4,
    "The save file holds exactly four. Update the copy, the grid, and this schema together.",
  );

export const bookSchema = z.object({
  slug,
  title: z.string().min(1).max(300),
  originalTitle: z.string().max(300).optional(),
  author: z.string().min(1).max(200),
  year: z.number().int(),
  note: z.string().min(1).max(1000),
  goodreads: goodreadsUrl,
});

export const booksSchema = z
  .array(bookSchema)
  .length(
    5,
    "The shelf holds exactly five. Update the copy, the spine styling, and this schema together.",
  );

export const starSchema = z.object({
  name: z.string().min(1).max(200),
  url: githubUrl,
  description: z.string().min(1).max(500),
  language: z.string().max(50).nullable(),
  stars: z.number().int().nonnegative(),
  topics: z.array(z.string().max(50)),
});

export const gearSchema = z.object({
  model: z.string().min(1).max(200),
  kind: z.string().min(1).max(100),
  note: z.string().min(1).max(1000),
  stage: z.number().int().positive(),
});

export const transmissionSchema = z.object({
  slug,
  title: z.string().min(1).max(300),
  year: z.number().int(),
  seconds: z.number().int().positive(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive(),
  panel: z.enum(["16:9", "9:16"]),
  note: z.string().min(1).max(1000),
  warning: z.string().min(1).max(500).optional(),
});

export const reviewSchema = z.object({
  id: z.string().min(1).max(100),
  album: z.string().min(1).max(300),
  artist: z.string().min(1).max(300),
  year: z.number().int().nullable(),
  rating: z.number().min(0).max(10).nullable(),
  reviewTitle: z.string().max(300).nullable(),
  review: z.string().max(20000).nullable(),
  createdAt: z.string().min(1).max(50),
  url: musicboardUrl,
  cover: coverPath.nullable(),
});

export const musicboardSchema = z.object({
  source: z.literal("musicboard"),
  sourceUrl: musicboardUrl,
  fetchedAt: z.string().min(1).max(50),
  staleAfterHours: z.number().positive(),
  items: z.array(reviewSchema).min(1).max(100),
});

export const nowSchema = z.object({
  updated: z.string().min(1).max(50),
  listening: z.object({
    title: z.string().min(1).max(300),
    artist: z.string().min(1).max(300),
    url: z.url({ protocol: /^https$/ }).optional(),
  }),
  building: z.string().min(1).max(300),
  status: z.string().min(1).max(300),
});

export const mediaEntrySchema = z.object({
  poster: mediaPosterPath,
  video: mediaVideoPath,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().nonnegative(),
});

export const mediaSchema = z.record(z.string(), mediaEntrySchema);

export const postersSchema = z.object({
  films: z.record(z.string(), filmPosterPath),
  games: z.record(z.string(), gamePosterPath),
});
