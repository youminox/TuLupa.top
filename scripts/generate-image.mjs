#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for TuLupa.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `tulupa-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/tulupa-images";
const TOKEN = process.env.TULUPA_IMG_TOKEN || "tulupa-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm three-quarter workbench perspective showing optical column, focus knobs, and illuminated specimen stage",
  "50mm eye-level macro editorial framing highlighting precision glass triplet lens housing and metallic hinge",
  "85mm shallow depth-of-field close-up emphasizing LED ring light reflection over an intricate copper PCB",
  "45-degree elevated studio angle capturing full adjustable arm lamp and optical glass magnifying lens",
  "clean side-profile technical framing emphasizing vertical working distance above a jeweler bench",
  "tight horizontal editorial composition on warm oak desk with coin collection tray and pocket loupe",
  "overhead 60-degree flat-lay on anti-static silicone soldering mat with SMD components and optical tools",
  "low-angle architectural macro framing showing dual binocular eyepieces and metal focus rack",
  "natural lifestyle desk angle with open hardcover botanical book under a bright illuminated reading magnifier",
  "crisp macro lens perspective capturing glass slides, mineral specimen, and stereomicroscope stage clips",
];

const LIGHTINGS = [
  "soft north-facing natural studio window light giving neutral glass reflections and zero harsh glare",
  "warm late-afternoon architectural desk sunlight grazing brushed brass, walnut wood, and optical coatings",
  "crisp laboratory daylight LED illumination highlighting sharp metallic bevels and clean glass clarity",
  "diffused overcast morning studio light ideal for accurate color rendering on jewelry and gemstones",
  "subtle cool ring-light accent balanced with ambient workshop lighting over dark anti-static mat",
  "warm Scandinavian home reading lamp glow blended with soft daylight across cream paper pages",
  "high-key clean neutral optical workbench lighting revealing fine mechanical knurling and optical precision",
];

const SETTINGS = [
  "organized modern electronics microsoldering bench with dark blue anti-static silicone mat and fine tweezers",
  "traditional European jeweler and watchmaker oak workbench with velvet gem tray and brass calipers",
  "bright contemporary university biology classroom bench with glass specimen slides and notebook",
  "minimalist Scandinavian sunlit reading table with hardcover novel, eyeglasses, and linen tablecloth",
  "numismatist study desk with wooden coin display trays, cotton gloves, and vintage silver coins",
  "precision hobbyist miniature-painting desk with fine brushes, cutting mat, and metal clamp lamp",
  "clean German optical laboratory bench with dark slate surface and stainless steel calibration ruler",
  "sunlit botanical conservatory table with dried leaves, quartz crystals, and field magnifying kit",
  "modern bright craft and embroidery corner with birch desk, natural fabric, and articulated swing lamp",
  "contemporary low-vision accessible reading nook with clean maple wood table and warm daylight",
];

const PALETTES = [
  "anodized matte black aluminum, cobalt blue PCB accents, warm copper solder pads, neutral slate mat",
  "brushed stainless steel, deep emerald glass reflections, warm walnut wood, soft cream paper",
  "satin silver optical housing, amber brass watch gears, charcoal velvet tray, crisp white highlights",
  "clean matte white lamp arm, natural light oak desk, soft sage botanical tones, clear optical glass",
  "graphite alloy body, subtle crimson focus ring detail, warm travertine stone surface, cool steel",
  "dark anodized gunmetal, glowing warm white LED halo, soft beige linen background, antique silver",
  "navy blue electronics mat, brushed titanium, crisp daylight white, subtle golden brass details",
  "warm espresso wood, satin chrome barrel, translucent optical crystal, soft neutral ivory",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial photography, authentic real-world optical hardware, zero text, zero brand watermarks, zero distorted letters.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-tulupa-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API error for ${item.slug}: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((x) => x.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp -> ${(meta.bytes / 1024).toFixed(1)} KB (${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();
  const slugFlagIdx = process.argv.indexOf("--slug");
  const allFlag = process.argv.includes("--all-required");

  if (slugFlagIdx >= 0 && process.argv[slugFlagIdx + 1]) {
    const slug = process.argv[slugFlagIdx + 1];
    const idx = requiredItems.findIndex((p) => p.slug === slug);
    if (idx < 0) throw new Error(`Slug "${slug}" is not in the 20 requiresImage transactional list.`);
    await generateOne(requiredItems[idx], idx, usedList);
    return;
  }

  if (allFlag) {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i, usedList);
    }
    console.log(`DONE. Total WebP images on disk: ${countExistingImages()}/${MAX_TOTAL_IMAGES}`);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error("IMAGE PIPELINE ERROR:", err.message);
  process.exit(1);
});
