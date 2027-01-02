export const chapters = [
  { n: "01", label: "Deck", href: "/#deck" },
  { n: "02", label: "Canon", href: "/#canon" },
  { n: "03", label: "Queue", href: "/#queue" },
  { n: "04", label: "Listening", href: "/#listening" },
  { n: "05", label: "Save File", href: "/#save-file" },
  { n: "06", label: "Shelf", href: "/#shelf" },
  { n: "07", label: "Starred", href: "/#starred" },
  { n: "08", label: "Signal Path", href: "/#signal-path" },
  { n: "09", label: "Transmissions", href: "/#transmissions" },
  { n: "10", label: "Observer", href: "/#observer" },
];

export const elsewhere = [
  { label: "GitHub", href: "https://github.com/Crvzs" },
  { label: "Letterboxd", href: "https://letterboxd.com/crvzs/" },
  { label: "Musicboard", href: "https://musicboard.app/crvzs/reviews" },
  { label: "Backloggd", href: "https://backloggd.com/u/Crvzs/" },
  { label: "Email", href: "mailto:bb@crvzs.xyz" },
];

export const archive = [
  { label: "Film", href: "/films/" },
  { label: "Music", href: "/music/" },
  { label: "Books", href: "/books/" },
  { label: "Games", href: "/games/" },
  { label: "Transmissions", href: "/transmissions/" },
  { label: "Signal Path", href: "/gear/" },
  { label: "Observer", href: "/about/" },
];

export const routeLabels: Record<string, string> = {
  "/": "01 / DECK",
  "/films/": "ARCHIVE / FILM",
  "/music/": "ARCHIVE / MUSIC",
  "/books/": "ARCHIVE / BOOKS",
  "/games/": "ARCHIVE / GAMES",
  "/transmissions/": "ARCHIVE / TRANSMISSIONS",
  "/gear/": "ARCHIVE / SIGNAL PATH",
  "/about/": "ARCHIVE / OBSERVER",
  "/colophon/": "SYSTEM / COLOPHON",
  "/legal/": "SYSTEM / LEGAL",
};
