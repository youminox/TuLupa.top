#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json from src/content/articles/*.json
 * Syncs wordCount, readTime, and image paths so server-only lookups stay fast.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const OUT_PATH = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");

function countWords(a) {
  const parts = [];
  if (a.title) parts.push(a.title);
  if (a.directAnswer) parts.push(a.directAnswer);
  if (a.comparisonTable) {
    parts.push(...(a.comparisonTable.headers || []));
    for (const r of a.comparisonTable.rows || []) parts.push(...r);
  }
  for (const p of a.products || []) {
    parts.push(
      p.name,
      p.bestFor,
      p.analysis,
      ...(p.keySpecs || []),
      ...(p.pros || []),
      ...(p.cons || [])
    );
  }
  for (const s of a.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table) {
      parts.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  if (a.buyersGuide) parts.push(a.buyersGuide.heading, ...(a.buyersGuide.paragraphs || []));
  for (const f of a.faqs || []) parts.push(f.question, f.answer);
  const txt = parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  return txt ? txt.split(" ").length : 0;
}

const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const index = [];
for (const file of files) {
  const fp = path.join(ARTICLES_DIR, file);
  const art = JSON.parse(fs.readFileSync(fp, "utf8"));
  const words = countWords(art);
  const readTime = `${Math.max(4, Math.ceil(words / 210))} min de lectura`;
  const expectedImg = `/images/articles/${art.slug}.webp`;
  const hasImg =
    art.type === "transactional" &&
    art.requiresImage === true &&
    fs.existsSync(path.join(PUBLIC_DIR, expectedImg.replace(/^\/+/, "")));

  let changed = false;
  if (art.wordCount !== words) {
    art.wordCount = words;
    changed = true;
  }
  if (art.readTime !== readTime) {
    art.readTime = readTime;
    changed = true;
  }
  if (hasImg && art.image !== expectedImg) {
    art.image = expectedImg;
    art.imageWidth = 840;
    art.imageHeight = 560;
    changed = true;
  } else if (!hasImg && art.image !== null) {
    art.image = null;
    art.imageWidth = null;
    art.imageHeight = null;
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
  }

  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.transactionalSubtype ?? null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: words,
    requiresImage: Boolean(art.requiresImage && hasImg),
    image: hasImg ? expectedImg : null,
    imageWidth: hasImg ? art.imageWidth || 840 : null,
    imageHeight: hasImg ? art.imageHeight || 560 : null,
    imageAlt: hasImg ? art.imageAlt || art.title : null,
    readTime,
    seoStatus: art.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt: art.releaseAt,
    publishedAt: art.publishedAt || art.releaseAt,
    updatedAt: art.updatedAt || art.releaseAt,
  });
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
