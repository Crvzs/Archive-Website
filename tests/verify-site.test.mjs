import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.cwd();

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walk(full)));
    } else {
      out.push(full);
    }
  }
  return out;
}

test("Task 1: tokens.css defines Observer OS 2.0 bevel, status bar, and mono scale tokens", async () => {
  const css = await readFile(join(ROOT, "src/styles/tokens.css"), "utf8");
  for (const token of [
    "--bevel-panel:",
    "--bevel-well:",
    "--bevel-raised:",
    "--status-bar-h:",
    "--mono-xs:",
    "--mono-sm:",
    "--mono-md:",
  ]) {
    assert.ok(css.includes(token), `Missing token ${token} in tokens.css`);
  }
});

test("Task 1: base.css defines .panel, .well, CRT overlay, fade @property, and modal scroll containment", async () => {
  const css = await readFile(join(ROOT, "src/styles/base.css"), "utf8");
  assert.ok(css.includes("@property --fade-start"), "Missing @property --fade-start");
  assert.ok(css.includes("@property --fade-end"), "Missing @property --fade-end");
  assert.ok(css.includes(".panel"), "Missing .panel surface class");
  assert.ok(css.includes(".well"), "Missing .well surface class");
  assert.ok(css.includes('html[data-crt="on"]'), "Missing html[data-crt=\"on\"] selector");
  assert.ok(css.includes("dialog:modal"), "Missing dialog:modal scroll containment");
  assert.ok(css.includes("dialog::backdrop"), "Missing dialog::backdrop scroll containment");
  assert.doesNotMatch(css, /font-size:\s*[89]px/, "base.css must not use 8px or 9px font-size");
});

test("Privacy contract: zero localStorage or sessionStorage references across src/", async () => {
  const files = await walk(join(ROOT, "src"));
  for (const file of files) {
    const content = await readFile(file, "utf8");
    assert.doesNotMatch(
      content,
      /\b(localStorage|sessionStorage)\b/,
      `Client storage forbidden in ${file}`,
    );
  }
});
