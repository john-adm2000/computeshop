// Downloads product photos from Wikimedia Commons *categories* (much more
// relevant than full-text search) into public/images/products/<slug>/.
// Usage: node scripts/fetch-images-commons.mjs

import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "images", "products");
const PER_CATEGORY = 4;

// slug -> candidate Commons category names (tried in order, merged)
const CATEGORIES = {
  laptops: ["Laptops", "Laptop computers"],
  desktops: ["Desktop computers", "Computer towers"],
  processors: ["Microprocessors", "Central processing units"],
  motherboards: ["Computer motherboards", "Motherboards"],
  "graphics-cards": ["Graphics cards", "Graphics processing units"],
  "memory-ram": ["Random-access memory", "Memory (computing)"],
  storage: ["Solid-state drives", "Hard disk drives"],
  "power-supplies": ["Power supply units", "Computer power supplies"],
  "pc-cases": ["Computer cases", "PC cases", "Computer chassis"],
  cooling: ["Computer cooling", "CPU coolers", "Computer fans"],
  monitors: ["Computer monitors", "Computer displays"],
  keyboards: ["Computer keyboards"],
  mice: ["Computer mice"],
  headsets: ["Headphones", "Headsets (audio)"],
  webcams: ["Webcams"],
  speakers: ["Computer speakers", "Loudspeakers"],
  "laptop-bags": ["Laptop bags", "Laptop backpacks", "Backpacks"],
  "chargers-adapters": ["Power adapters", "Laptop chargers"],
};

const API =
  "https://commons.wikimedia.org/w/api.php?action=query&format=json" +
  "&generator=categorymembers&gcmtype=file&gcmlimit=60" +
  "&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata&iiurlwidth=1400";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function categoryFiles(cat) {
  const url = `${API}&gcmtitle=${encodeURIComponent("Category:" + cat)}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": "TechBazaar/1.0 (dev)" } });
    if (res.status === 429) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    if (!res.ok) return [];
    const data = await res.json();
    return Object.values(data.query?.pages ?? {});
  }
  return [];
}

function toCandidate(page) {
  const ii = page.imageinfo?.[0];
  if (!ii || ii.mime !== "image/jpeg") return null;
  if ((ii.width ?? 0) < 900) return null;
  // Skip obvious non-product shots: diagrams, logos, screenshots, maps
  const t = (page.title ?? "").toLowerCase();
  if (/logo|icon|diagram|map|screenshot|flag|coat.of.arms|poster|schema|graph/.test(t))
    return null;
  return {
    thumb: ii.thumburl ?? ii.url,
    title: page.title?.replace(/^File:/, ""),
    artist: ii.extmetadata?.Artist?.value?.replace(/<[^>]+>/g, "").slice(0, 80),
    license: ii.extmetadata?.LicenseShortName?.value,
    source: ii.descriptionurl,
  };
}

async function download(url, dest) {
  const res = await fetch(url, { headers: { "User-Agent": "TechBazaar/1.0 (dev)" } });
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 20000 || buf.length > 10_000_000) throw new Error(`bad size ${buf.length}`);
  await writeFile(dest, buf);
}

const credits = {};

for (const [slug, cats] of Object.entries(CATEGORIES)) {
  const dir = path.join(OUT_DIR, slug);
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  const seen = new Set();
  const candidates = [];
  for (const cat of cats) {
    const pages = await categoryFiles(cat);
    for (const p of pages) {
      const c = toCandidate(p);
      if (c && !seen.has(c.title)) {
        seen.add(c.title);
        candidates.push(c);
      }
    }
    if (candidates.length >= PER_CATEGORY * 3) break;
    await sleep(400);
  }

  // Evenly spaced picks for variety
  candidates.sort((a, b) => a.title.localeCompare(b.title));
  const picks = [];
  for (let i = 0; i < PER_CATEGORY && candidates.length; i++) {
    const idx = Math.floor((i * candidates.length) / PER_CATEGORY);
    picks.push(candidates[idx]);
  }

  credits[slug] = [];
  let saved = 0;
  for (const c of picks) {
    try {
      await download(c.thumb, path.join(dir, `${saved}.jpg`));
      credits[slug].push({ file: `${saved}.jpg`, ...c });
      console.log(`ok ${slug}/${saved}.jpg  <- ${c.title?.slice(0, 55)}`);
      saved++;
    } catch (e) {
      console.log(`fail ${slug}: ${e.message}`);
    }
    await sleep(400);
  }
  if (saved === 0) console.error(`NO IMAGES for ${slug} (tried ${cats.join(", ")})`);
  await sleep(500);
}

await writeFile(path.join(OUT_DIR, "credits.json"), JSON.stringify(credits, null, 2));
console.log("done");
