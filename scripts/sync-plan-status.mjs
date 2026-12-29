#!/usr/bin/env node
/**
 * Syncs status ("completed" | "pending") in data/seo-plan.json based on authored JSON files on disk.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
let completed = 0;
let pending = 0;

for (const item of plan) {
  const exists = fs.existsSync(path.join(ARTICLES_DIR, `${item.slug}.json`));
  item.status = exists ? "completed" : "pending";
  if (exists) completed++;
  else pending++;
}

const compact = "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
fs.writeFileSync(PLAN_PATH, compact, "utf8");
console.log(`Synced data/seo-plan.json: ${completed} completed, ${pending} pending (total ${plan.length}).`);
