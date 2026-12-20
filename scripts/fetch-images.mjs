// Downloads product photos from Openverse (api.openverse.org) into
// public/images/products/<category-slug>/ and writes credits.json.
// Results are keyword-scored against each category so irrelevant photos
// (the API returns loosely-tagged Flickr/Commons images) get filtered out.
// Usage: node scripts/fetch-images.mjs

import { mkdir, writeFile, rm, readdir } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "images", "products");
const PER_CATEGORY = 4;

// slug -> { q: search query, req: RegExp the title/tags must match }
const QUERIES = {
  laptops: { q: "laptop computer", req: /laptop/i },
  desktops: { q: "desktop computer tower", req: /desktop|computer tower|pc tower/i },
  processors: { q: "cpu processor chip", req: /cpu|processor|microchip|\bchip\b/i },
  motherboards: { q: "motherboard circuit board", req: /motherboard|mainboard|circuit board/i },
  "graphics-cards": { q: "graphics card gpu", req: /graphics.?card|\bgpu\b|radeon|geforce/i },
  "memory-ram": { q: "computer ram memory module", req: /\bram\b|memory module|ddr[345]/i },
  storage: { q: "ssd hard drive storage", req: /\bssd\b|solid.state|hard.?drive|hard.?disk|storage/i },
  "power-supplies": { q: "computer power supply unit", req: /power.?supply|\bpsu\b/i },
  "pc-cases": { q: "computer pc case chassis", req: /computer.?case|pc.?case|chassis|computer tower/i },
  cooling: { q: "cpu cooler fan heatsink", req: /cooler|cooling|heatsink|computer fan/i },
  monitors: { q: "computer monitor display", req: /monitor|display/i },
  keyboards: { q: "computer keyboard", req: /keyboard/i },
  mice: { q: "computer mouse", req: /mouse|mice/i },
  headsets: { q: "gaming headset headphones", req: /headset|headphone|earphone/i },
  webcams: { q: "webcam camera", req: /webcam|web camera/i },
  speakers: { q: "computer speakers", req: /speaker|loudspeaker/i },
  "laptop-bags": { q: "laptop bag backpack", req: /laptop|backpack|satchel/i },
  "chargers-adapters": { q: "laptop charger power adapter", req: /charg|adapter|power.?supply|ac.?adapter/i },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query, attempt = 0) {
  const url =
    "https://api.openverse.org/v1/images/?" +
    new URLSearchParams({ q: query, page_size: "20", license: "by,by-sa,cc0,pdm" });
  const res = await fetch(url, { headers: { "User-Agent": "TechBazaar/1.0" } });
  if (res.status === 429 && attempt < 3) {
    await sleep(8000 * (attempt + 1));
    return search(query, attempt + 1);
  }
  if (!res.ok) throw new Error(`Openverse ${res.status} for "${query}"`);
  const data = await res.json();
  return data.results ?? [];
}

async function download(url, dest) {
  const res = await fetch(url, { headers: { "User-Agent": "TechBazaar/1.0" } });
  if (!res.ok) throw new Error(`download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 15000 || buf.length > 8_000_000) throw new Error(`bad size ${buf.length}`);
  const type = res.headers.get("content-type") ?? "";
  const ext = type.includes("png") ? ".png" : ".jpg";
  await writeFile(dest + ext, buf);
  return ext;
}

const credits = {};

for (const [slug, { q, req }] of Object.entries(QUERIES)) {
  const dir = path.join(OUT_DIR, slug);
  const existing = (await readdir(dir).catch(() => [])).filter((f) =>
    /\.(jpe?g|png)$/.test(f)
  );
  if (existing.length >= PER_CATEGORY) {
    console.log(`skip ${slug} (already has ${existing.length})`);
    continue;
  }
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  let results;
  try {
    results = await search(q);
  } catch (e) {
    console.error(`search failed for ${slug}: ${e.message}`);
    continue;
  }

  // Score: must match the category regex; more keyword hits + bigger = better
  const scored = results
    .map((r) => {
      const text = `${r.title ?? ""} ${(r.tags ?? []).map((t) => t.name).join(" ")}`;
      const matches = text.match(new RegExp(req.source, "gi"))?.length ?? 0;
      if (matches === 0) return null;
      return { r, score: matches + (r.width >= 1200 ? 1 : 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);

  credits[slug] = [];
  let saved = 0;
  const seenTitles = new Set();
  for (const { r } of scored) {
    if (saved >= PER_CATEGORY) break;
    if (!r.url || (r.width && r.width < 500)) continue;
    const key = (r.title ?? r.url).slice(0, 40).toLowerCase();
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    try {
      const ext = await download(r.url, path.join(dir, String(saved)));
      credits[slug].push({
        file: `${saved}${ext}`,
        title: r.title,
        creator: r.creator,
        license: r.license,
        source: r.foreign_landing_url,
      });
      console.log(`ok ${slug}/${saved}${ext}  <- ${(r.title ?? "").slice(0, 55)}`);
      saved++;
    } catch (e) {
      console.log(`fail ${slug}: ${e.message}`);
    }
    await sleep(2000);
  }
  if (saved === 0) console.error(`NO IMAGES for ${slug}`);
  await sleep(9000);
}

await writeFile(path.join(OUT_DIR, "credits.json"), JSON.stringify(credits, null, 2));
console.log("done");
