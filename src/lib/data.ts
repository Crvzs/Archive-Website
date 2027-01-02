import filmsRaw from "../data/films.json";
import gamesRaw from "../data/games.json";
import booksRaw from "../data/books.json";
import starsRaw from "../data/stars.json";
import gearRaw from "../data/gear.json";
import transmissionsRaw from "../data/transmissions.json";
import musicboardRaw from "../data/musicboard.json";
import nowRaw from "../data/now.json";
import mediaRaw from "../data/media.json";
import postersRaw from "../data/posters.json";

import {
  filmsSchema,
  gamesSchema,
  booksSchema,
  starSchema,
  gearSchema,
  transmissionSchema,
  musicboardSchema,
  nowSchema,
  mediaSchema,
  postersSchema,
} from "./schema";

export const films = filmsSchema.parse(filmsRaw);
export const games = gamesSchema.parse(gamesRaw);
export const books = booksSchema.parse(booksRaw);
export const stars = starSchema.array().parse(starsRaw);
export const gear = gearSchema.array().parse(gearRaw);
export const transmissions = transmissionSchema.array().parse(transmissionsRaw);
export const musicboard = musicboardSchema.parse(musicboardRaw);
export const now = nowSchema.parse(nowRaw);
export const media = mediaSchema.parse(mediaRaw);
export const posters = postersSchema.parse(postersRaw);

export const slugifyTitle = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const filmPoster = (slugOrTitle: string) =>
  posters.films[slugOrTitle] ?? posters.films[slugifyTitle(slugOrTitle)] ?? null;

export const gamePoster = (slug: string) => posters.games[slug] ?? null;

export const canon = films.canon;
export const queue = films.queue;
export const liked = films.liked;
export const reviews = [...musicboard.items].sort(
  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
);
export const latestReview = reviews[0];
export const previousReviews = reviews.slice(1);

const uniqueFilms = new Set([
  ...canon.map((film) => film.slug),
  ...liked.map((film) => film.slug),
  ...queue.map((film) => `queue:${film.title}:${film.year}`),
]);

export const counts = {
  films: uniqueFilms.size,
  reviews: reviews.length,
  books: books.length,
  games: games.length,
  stars: stars.length,
  transmissions: transmissions.length,
  gear: gear.length,
};

export const archiveCount =
  counts.films +
  counts.reviews +
  counts.books +
  counts.games +
  counts.stars +
  counts.transmissions +
  counts.gear;

export const musicboardIsStale =
  Date.now() - new Date(musicboard.fetchedAt).getTime() >
  musicboard.staleAfterHours * 3_600_000;

const numberFormat = new Intl.NumberFormat("en-GB");
const compactFormat = new Intl.NumberFormat("en-GB", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatCompact = (value: number) => compactFormat.format(value);

/** "12 repositories" / "1 repository" — digits, with the noun agreeing. */
export const countLabel = (count: number, one: string, many: string) =>
  `${numberFormat.format(count)} ${count === 1 ? one : many}`;

export const queueLabel =
  queue.length === 0
    ? "No promises."
    : queue.length === 1
      ? "One promise."
      : `${numberFormat.format(queue.length)} promises.`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(iso));

export const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

export const ratingLabel = (rating: number | null) =>
  rating === null ? "Unrated" : `${rating}/10`;

const builtAt = new Date();

export const buildDate = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(builtAt);

export const buildStamp = formatDateTime(builtAt.toISOString());
