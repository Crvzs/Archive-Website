#!/usr/bin/env node
/**
 * Syncs Crvzs' GitHub starred repositories into a local snapshot.
 * Reads only the public starred endpoint. An optional GITHUB_TOKEN raises the
 * rate limit in Actions; none is needed locally for a single page walk.
 * Output is committed, so the site never calls GitHub at runtime.
 *
 *   npm run sync:stars
 */
import { writeFile } from "node:fs/promises";

const USERNAME = "Crvzs";
const OUT_FILE = "src/data/stars.json";
const API = "https://api.github.com";
const PAGE_SIZE = 100;
const MAX_PAGES = 20;
const REQUEST_TIMEOUT_MS = 15_000;
const REPO_URL = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

const token = process.env.GITHUB_TOKEN?.trim();

async function getJson(url) {
  const headers = {
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": "crvzs.xyz sync (+https://crvzs.xyz)",
  };
  if (token) headers.authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} - ${url}`);
  return res.json();
}

const cleanText = (value, max) => {
  const text =
    typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

async function main() {
  const repos = [];
  const seen = new Set();

  // Default starred order is most recently starred first (sort=created, desc).
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url =
      `${API}/users/${USERNAME}/starred` +
      `?per_page=${PAGE_SIZE}&page=${page}&sort=created&direction=desc`;
    const batch = await getJson(url);
    if (!Array.isArray(batch)) throw new Error(`Unexpected response from ${url}`);

    for (const repo of batch) {
      if (!repo || typeof repo.full_name !== "string") continue;
      if (typeof repo.html_url !== "string" || !REPO_URL.test(repo.html_url)) {
        continue;
      }
      if (seen.has(repo.html_url)) continue;
      seen.add(repo.html_url);

      repos.push({
        name: repo.full_name.slice(0, 200),
        url: repo.html_url,
        description:
          cleanText(repo.description, 500) || "No description provided.",
        language: cleanText(repo.language, 50) || null,
        stars:
          Number.isInteger(repo.stargazers_count) && repo.stargazers_count >= 0
            ? repo.stargazers_count
            : 0,
        topics: Array.isArray(repo.topics)
          ? repo.topics
              .map((topic) => cleanText(topic, 50))
              .filter((topic) => topic.length > 0)
              .slice(0, 20)
          : [],
      });
    }

    if (batch.length < PAGE_SIZE) break;
  }

  if (repos.length === 0) {
    throw new Error(`No starred repositories returned for ${USERNAME}`);
  }

  await writeFile(OUT_FILE, `${JSON.stringify(repos, null, 2)}\n`, "utf8");
  console.log(`GitHub stars: ${repos.length} repositories -> ${OUT_FILE}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
