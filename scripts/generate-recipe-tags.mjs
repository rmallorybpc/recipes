#!/usr/bin/env node
// Builds data/recipe-tags.json: cooking-method and occasion tags for each recipe,
// read from the recipe markdown files (title and full text). Used by the filter
// chips on the Planner page. Usage: node ./scripts/generate-recipe-tags.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { tagsFor } from "./recipe-tag-rules.mjs";
import { weatherTagsFor } from "./weather-tag-rules.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const RECIPES_DIR = path.join(ROOT, "recipes");
const DATASET = path.join(ROOT, "data", "recipes-with-ingredients.json");
const OUTPUT = path.join(ROOT, "data", "recipe-tags.json");

async function listMarkdown(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listMarkdown(full)));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

const keyOf = (meal, style, title) =>
  `${meal}|${style}|${String(title).replace(/^(mealdb|suggested)\s*-\s*/i, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}`;

async function main() {
  const dataset = JSON.parse(await fs.readFile(DATASET, "utf8")).recipes || [];
  const idByKey = new Map(dataset.map((r) => [keyOf(r.meal, r.style, r.title), r.id]));
  const tags = {};
  const counts = {};
  let unmatched = 0;

  for (const file of await listMarkdown(RECIPES_DIR)) {
    const text = await fs.readFile(file, "utf8");
    const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) continue;
    const front = match[1];
    const field = (name) => ((front.match(new RegExp(`^${name}:\\s*"?(.*?)"?\\s*(#.*)?$`, "m")) || [])[1] || "").trim();
    const title = field("title");
    if (!title) continue;
    const id = idByKey.get(keyOf(field("meal"), field("style"), title));
    if (!id) {
      unmatched += 1;
      continue;
    }
    const found = [...tagsFor(title, match[2]), ...weatherTagsFor(title, match[2])];
    if (!found.length) continue;
    tags[id] = found;
    found.forEach((tag) => { counts[tag] = (counts[tag] || 0) + 1; });
  }

  const output = { generated_at: new Date().toISOString(), counts, unmatched_files: unmatched, tags };
  await fs.writeFile(OUTPUT, `${JSON.stringify(output, null, 2)}\n`);
  console.log(JSON.stringify({ counts, unmatched_files: unmatched, tagged: Object.keys(tags).length }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
