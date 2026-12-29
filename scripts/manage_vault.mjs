#!/usr/bin/env node
/**
 * Vault ISR CLI Manager for TuLupa.top
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const todayIso = new Date().toISOString().slice(0, 10);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const cmd = process.argv[2] || "status";

if (cmd === "status") {
  const active = plan.filter((p) => p.seoStatus === "indexed" || p.releaseAt <= todayIso);
  const locked = plan.filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso);
  const byMonth = new Map();
  for (const p of plan) {
    const ym = p.releaseAt.slice(0, 7);
    byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
  }
  console.log("=== VAULT STATUS (TuLupa.top) ===");
  console.log(`Today: ${todayIso} | Total: ${plan.length} | Active now: ${active.length} | In Vault: ${locked.length}`);
  console.log("Schedule by month:");
  for (const [ym, count] of Array.from(byMonth.entries()).sort()) {
    console.log(`  ${ym}: ${count} articles`);
  }
  process.exit(0);
}

if (cmd === "release") {
  const idx = process.argv.indexOf("--count");
  const count = idx >= 0 ? Math.max(1, Number.parseInt(process.argv[idx + 1] || "5", 10)) : 5;
  const locked = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const item of locked) {
    item.seoStatus = "indexed";
    item.releaseAt = todayIso;
    const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = todayIso;
      art.publishedAt = todayIso;
      art.updatedAt = todayIso;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }
  const compact = "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n";
  fs.writeFileSync(PLAN_PATH, compact, "utf8");
  console.log(`Released ${locked.length} vault articles to ${todayIso}. Run rebuild-article-index.mjs next.`);
  process.exit(0);
}

console.log("Usage: node scripts/manage_vault.mjs [status | release --count N]");
