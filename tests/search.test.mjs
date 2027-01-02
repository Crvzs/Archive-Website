import test from "node:test";
import assert from "node:assert/strict";
import { filterSearchItems } from "../src/lib/search-filter.mjs";

const sample = [
  { id: "c1", group: "Canon", label: "Eyes Wide Shut", meta: "Stanley Kubrick · 1999", href: "/films/" },
  { id: "b1", group: "Books", label: "Satantango", meta: "László Krasznahorkai · 1985", href: "/books/" },
  { id: "g1", group: "Signal Path", label: "SMSL D1", meta: "DAC · Conversion", href: "/gear/" },
  { id: "s1", group: "Starred", label: "yt-dlp", meta: "Python · downloader", href: "https://github.com/yt-dlp/yt-dlp", external: true },
];

test("filterSearchItems returns all items for empty or whitespace query", () => {
  assert.equal(filterSearchItems(sample, "").length, 4);
  assert.equal(filterSearchItems(sample, "   ").length, 4);
});

test("filterSearchItems matches label, meta, and group case-insensitively", () => {
  assert.deepEqual(
    filterSearchItems(sample, "satantango").map((i) => i.id),
    ["b1"],
  );
  assert.deepEqual(
    filterSearchItems(sample, "smsl").map((i) => i.id),
    ["g1"],
  );
  assert.deepEqual(
    filterSearchItems(sample, "starred").map((i) => i.id),
    ["s1"],
  );
});

test("filterSearchItems supports multi-token queries across fields and returns empty on miss", () => {
  assert.deepEqual(
    filterSearchItems(sample, "kubrick 1999").map((i) => i.id),
    ["c1"],
  );
  assert.deepEqual(filterSearchItems(sample, "kubrick 2025"), []);
});
