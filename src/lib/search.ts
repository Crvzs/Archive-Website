import { chapters, archive } from "./nav";
import { canon, books, games, transmissions, gear, reviews, stars } from "./data";
export { filterSearchItems } from "./search-filter.mjs";

export interface SearchItem {
  id: string;
  group: string;
  label: string;
  meta: string;
  href: string;
  external?: boolean;
}

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  for (const ch of chapters) {
    items.push({
      id: `ch-${ch.n}`,
      group: "Sections",
      label: `${ch.n} / ${ch.label}`,
      meta: "Homepage chapter",
      href: ch.href,
    });
  }

  for (const page of archive) {
    items.push({
      id: `page-${page.label.toLowerCase()}`,
      group: "Pages",
      label: page.label,
      meta: page.href,
      href: page.href,
    });
  }

  items.push(
    { id: "page-colophon", group: "Pages", label: "Colophon", meta: "Observer OS 2.0 spec", href: "/colophon/" },
    { id: "page-legal", group: "Pages", label: "Legal", meta: "Privacy, plainly", href: "/legal/" },
  );

  for (const film of canon) {
    items.push({
      id: `film-${film.slug}`,
      group: "Canon",
      label: film.title,
      meta: `${film.director} · ${film.year}`,
      href: `https://letterboxd.com/film/${film.slug}/`,
      external: true,
    });
  }

  for (const review of reviews) {
    items.push({
      id: `album-${review.id}`,
      group: "Music",
      label: review.album,
      meta: `${review.artist}${review.rating !== null ? ` · ${review.rating}/10` : ""}`,
      href: review.url,
      external: true,
    });
  }

  for (const book of books) {
    items.push({
      id: `book-${book.slug}`,
      group: "Books",
      label: book.title,
      meta: `${book.author} · ${book.year}`,
      href: book.goodreads,
      external: true,
    });
  }

  for (const game of games) {
    items.push({
      id: `game-${game.slug}`,
      group: "Games",
      label: game.title,
      meta: `${game.studio} · ${game.year}`,
      href: game.backloggd,
      external: true,
    });
  }

  for (const tx of transmissions) {
    items.push({
      id: `tx-${tx.slug}`,
      group: "Transmissions",
      label: tx.title,
      meta: `${tx.panel} · ${tx.year}`,
      href: `/transmissions/#tx-${tx.slug}`,
    });
  }

  for (const unit of gear) {
    items.push({
      id: `gear-${unit.model.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      group: "Signal Path",
      label: unit.model,
      meta: unit.kind,
      href: "/gear/",
    });
  }

  for (const repo of stars) {
    items.push({
      id: `star-${repo.name.toLowerCase()}`,
      group: "Starred",
      label: repo.name,
      meta: `${repo.language ?? "Docs"} · ${repo.description.slice(0, 64)}`,
      href: repo.url,
      external: true,
    });
  }

  return items;
}
