// Fallback: full-text search on Wikimedia Commons with title keyword
// scoring. Fills categories that Openverse couldn't provide.
// Usage: node scripts/fetch-images-commons-search.mjs

import { mkdir, writeFile, readdir } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.join(process.cwd(), "public", "images", "products");
const PER_CATEGORY = 4;

const QUERIES = {
  "memory-ram": { q: "RAM computer DDR", req: /ram|ddr|sdram|memory/i },
  storage: { q: "solid state drive SSD", req: /ssd|solid.state|hard.drive|hard.disk/i },
  "power-supplies": { q: "computer power supply unit PSU", req: /power.?supply|psu/i },
  "pc-cases": { q: "computer case PC chassis", req: /case|chassis|tower/i },
  cooling: { q: "CPU cooler heatsink fan", req: /cool|fan|heatsink/i },
  monitors: { q: "computer monitor display", req: /monitor|display/i },
  keyboards: { q: "computer keyboard", req: /keyboard|keypad/i },
  mice: { q: "computer mouse", req: /mouse/i },
  headsets: { q: "headphones headset", req: /headphone|headset|earphone/i },
  webcams: { q: "webcam", req: /webcam|camera/i },
  speakers: { q: "computer speakers", req: /speaker/i },
  "laptop-bags": { q: "laptop bag", req: /laptop|bag|backpack|satchel/i },
  "chargers-adapters": { q: "AC adapter power supply charger", req: /charg|adapter|power.?supply|AC.?adapter/i },
};

const API =
  "https://commons.wikimedia.org/w/api.php?action=query&format=json" +
  "&generator=search&gsrnamespace=6&gsrlimit=50" +
  "&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cextmetadata&iiurlwidth=1400";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query, attempt = 0) {
  const url = `${API}&gsrsearch=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { "User-Agent": "TechBazaar/1.0 (dev)" } });
  if (res.status === 429 && attempt < 3) {
    await sleep(5000 * (attempt + 1));
    return search(query, attempt + 1);
  }
  if (!res.ok) throw new Error(`Commons ${res.status} for "${query}"`);
  const data = await res.json();
  return Object.values(data.query?.pages ?? {});
}

function toCandidate(page) {
  const ii = page.imageinfo?.[0];
  if (!ii || ii.mime !== "image/jpeg") return null;
  if ((ii.width ?? 0) < 800) return null;
  const title = page.title ?? "";
  const tl = title.toLowerCase();
  if (/logo|icon|diagram|map |flag|poster|schema|graph|screenshot|commons-logo/.test(tl))
    return null;
  return {
    thumb: ii.thumburl ?? ii.url,
    title: title.replace(/^File:/, ""),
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

const creditsPath = path.join(OUT_DIR, "credits.json");
const credits = JSON.parse(await (await import("node:fs/promises")).readFile(creditsPath, "utf8").catch(() => "{}"));

const only = process.argv.slice(2);

for (const [slug, { q, req }] of Object.entries(QUERIES)) {
  if (only.length && !only.includes(slug)) continue;
  const dir = path.join(OUT_DIR, slug);
  const existing = (await readdir(dir).catch(() => [])).filter((f) => /\.(jpe?g|png)$/.test(f));
  if (existing.length >= PER_CATEGORY) {
    console.log(`skip ${slug} (already has ${existing.length})`);
    continue;
  }
  await mkdir(dir, { recursive: true });

  let pages;
  try {
    pages = await search(q);
  } catch (e) {
    console.error(`search failed for ${slug}: ${e.message}`);
    continue;
  }

  const scored = pages
    .map((p) => {
      const c = toCandidate(p);
      if (!c) return null;
      const m = c.title.match(new RegExp(req.source, "gi"))?.length ?? 0;
      if (m === 0) return null;
      return { c, score: m + ((p.imageinfo?.[0]?.width ?? 0) >= 1600 ? 1 : 0) };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
  console.log(`${slug}: ${pages.length} pages, ${scored.length} scored`);

  // dedupe near-identical titles, take top PER_CATEGORY
  const seen = new Set();
  const picks = [];
  for (const { c } of scored) {
    const key = c.title.slice(0, 30).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picks.push(c);
    if (picks.length >= PER_CATEGORY) break;
  }

  credits[slug] = [];
  let saved = 0;
  for (const c of picks) {
    try {
      await download(c.thumb, path.join(dir, `${saved}.jpg`));
      credits[slug].push({ file: `${saved}.jpg`, ...c });
      console.log(`ok ${slug}/${saved}.jpg  <- ${c.title.slice(0, 55)}`);
      saved++;
    } catch (e) {
      console.log(`fail ${slug}: ${e.message}`);
    }
    await sleep(600);
  }
  if (saved === 0) console.error(`NO IMAGES for ${slug}`);
  await sleep(1000);
}

await writeFile(creditsPath, JSON.stringify(credits, null, 2));
console.log("done");
