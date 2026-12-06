import { z } from "zod";

export const filmSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int(),
});

export const canonFilmSchema = filmSchema.extend({
  director: z.string().min(1),
  note: z.string().min(1),
});

export const queuedFilmSchema = z.object({
  title: z.string().min(1),
  year: z.number().int(),
});

export const filmsSchema = z.object({
  canon: z.array(canonFilmSchema).min(1),
  queue: z.array(queuedFilmSchema).min(1),
  liked: z.array(filmSchema).min(1),
});

export const gameSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int(),
  studio: z.string().min(1),
  note: z.string().min(1),
});

export const bookSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  originalTitle: z.string().optional(),
  author: z.string().min(1),
  year: z.number().int(),
  note: z.string().min(1),
});

export const starSchema = z.object({
  name: z.string().min(1),
  url: z.string().url(),
  description: z.string().min(1),
  language: z.string().nullable(),
  stars: z.number().int().nonnegative(),
  topics: z.array(z.string()),
});

export const gearSchema = z.object({
  model: z.string().min(1),
  kind: z.string().min(1),
  note: z.string().min(1),
  stage: z.number().int().positive(),
});

export const transmissionSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int(),
  seconds: z.number().int().positive(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive(),
  panel: z.enum(["16:9", "9:16"]),
  note: z.string().min(1),
});

export const reviewSchema = z.object({
  id: z.string().min(1),
  album: z.string().min(1),
  artist: z.string().min(1),
  year: z.number().int().nullable(),
  rating: z.number().min(0).max(10).nullable(),
  reviewTitle: z.string().nullable(),
  review: z.string().nullable(),
  createdAt: z.string().min(1),
  url: z.string().url(),
  cover: z.string().nullable(),
});

export const musicboardSchema = z.object({
  source: z.literal("musicboard"),
  sourceUrl: z.string().url(),
  fetchedAt: z.string().min(1),
  staleAfterHours: z.number().positive(),
  items: z.array(reviewSchema).min(1),
});

export const nowSchema = z.object({
  updated: z.string().min(1),
  listening: z.object({
    title: z.string().min(1),
    artist: z.string().min(1),
  }),
  building: z.string().min(1),
  status: z.string().min(1),
});

export const mediaEntrySchema = z.object({
  poster: z.string().min(1),
  video: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().nonnegative(),
});

export const mediaSchema = z.record(z.string(), mediaEntrySchema);
