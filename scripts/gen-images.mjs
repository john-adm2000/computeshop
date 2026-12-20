// Generates placeholder category images as SVGs into public/images/categories/
// Run: node scripts/gen-images.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images", "categories");
mkdirSync(outDir, { recursive: true });

// Each entry: [slug, title, gradient [c1,c2], accent, icon function name]
const CATEGORIES = [
  ["laptops", "Laptops", ["#1e3a8a", "#3b82f6"], "#93c5fd", "laptop"],
  ["desktops", "Desktops", ["#0f766e", "#14b8a6"], "#5eead4", "desktop"],
  ["processors", "Processors", ["#7c2d12", "#ea580c"], "#fdba74", "cpu"],
  ["motherboards", "Motherboards", ["#4c1d95", "#8b5cf6"], "#c4b5fd", "board"],
  ["graphics-cards", "Graphics Cards", ["#831843", "#ec4899"], "#f9a8d4", "gpu"],
  ["memory-ram", "Memory (RAM)", ["#713f12", "#ca8a04"], "#fde047", "ram"],
  ["storage", "Storage", ["#134e4a", "#0d9488"], "#99f6e4", "ssd"],
  ["power-supplies", "Power Supplies", ["#7f1d1d", "#dc2626"], "#fca5a5", "psu"],
  ["pc-cases", "PC Cases", ["#1f2937", "#4b5563"], "#9ca3af", "case"],
  ["cooling", "Cooling", ["#0c4a6e", "#0ea5e9"], "#7dd3fc", "cooler"],
  ["monitors", "Monitors", ["#14532d", "#22c55e"], "#86efac", "monitor"],
  ["keyboards", "Keyboards", ["#3b0764", "#a855f7"], "#d8b4fe", "keyboard"],
  ["mice", "Mice", ["#164e63", "#06b6d4"], "#67e8f9", "mouse"],
  ["headsets", "Headsets", ["#701a75", "#d946ef"], "#f0abfc", "headset"],
  ["webcams", "Webcams", ["#9a3412", "#f97316"], "#fed7aa", "webcam"],
  ["speakers", "Speakers", ["#365314", "#84cc16"], "#d9f99d", "speaker"],
  ["laptop-bags", "Laptop Bags", ["#1c1917", "#78716c"], "#d6d3d1", "bag"],
  ["chargers-adapters", "Chargers", ["#422006", "#eab308"], "#fef08a", "charger"],
];

const icons = {
  laptop: `<rect x="170" y="220" width="260" height="170" rx="14" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="185" y="235" width="230" height="140" rx="6" fill="#ffffff22"/>
    <path d="M140 420 h320 l-20 34 a16 16 0 0 1-14 8 H174 a16 16 0 0 1-14-8 z" fill="#fff"/>`,
  desktop: `<rect x="150" y="160" width="300" height="190" rx="12" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="168" y="180" width="180" height="110" rx="6" fill="#ffffff22"/>
    <rect x="380" y="200" width="50" height="14" rx="7" fill="#fff"/><rect x="380" y="228" width="50" height="14" rx="7" fill="#fff"/>
    <rect x="220" y="360" width="160" height="80" rx="10" fill="#fff"/>`,
  cpu: `<rect x="180" y="180" width="240" height="240" rx="20" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="260" y="260" width="80" height="80" rx="8" fill="#fff"/>
    ${Array.from({length:4},(_,i)=>`<rect x="${210+i*60}" y="150" width="30" height="30" fill="#fff"/><rect x="${210+i*60}" y="420" width="30" height="30" fill="#fff"/>`).join("")}
    ${Array.from({length:4},(_,i)=>`<rect x="150" y="${210+i*60}" width="30" height="30" fill="#fff"/><rect x="420" y="${210+i*60}" width="30" height="30" fill="#fff"/>`).join("")}`,
  board: `<rect x="140" y="190" width="320" height="220" rx="10" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="230" y="230" width="140" height="140" rx="8" fill="#ffffff22" stroke="#fff" stroke-width="10"/>
    <rect x="160" y="210" width="60" height="40" rx="6" fill="#fff"/>
    <circle cx="300" cy="300" r="18" fill="#fff"/>
    <path d="M160 380 h100 M340 210 v-20 h60" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`,
  gpu: `<rect x="120" y="230" width="360" height="140" rx="16" fill="none" stroke="#fff" stroke-width="16"/>
    <circle cx="230" cy="300" r="46" fill="none" stroke="#fff" stroke-width="14"/>
    <circle cx="230" cy="300" r="14" fill="#fff"/>
    <circle cx="370" cy="300" r="46" fill="none" stroke="#fff" stroke-width="14"/>
    <circle cx="370" cy="300" r="14" fill="#fff"/>
    <rect x="120" y="390" width="80" height="40" rx="8" fill="#fff"/>`,
  ram: `<rect x="170" y="180" width="260" height="240" rx="16" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="185" y="195" width="230" height="70" rx="8" fill="#ffffff22" stroke="#fff" stroke-width="10"/>
    <rect x="185" y="275" width="230" height="70" rx="8" fill="#ffffff22" stroke="#fff" stroke-width="10"/>
    <rect x="185" y="355" width="230" height="50" rx="8" fill="#fff"/>`,
  ssd: `<rect x="160" y="220" width="280" height="160" rx="14" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="180" y="240" width="240" height="120" rx="8" fill="#ffffff22"/>
    <path d="M210 300 h200 M210 330 h140" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <circle cx="380" cy="290" r="12" fill="#fff"/>`,
  psu: `<rect x="150" y="200" width="300" height="200" rx="16" fill="none" stroke="#fff" stroke-width="16"/>
    <circle cx="240" cy="300" r="56" fill="none" stroke="#fff" stroke-width="14"/>
    <path d="M240 244 v-16 M240 356 v-16 M184 300 h-16 M296 300 h16" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <rect x="310" y="270" width="100" height="60" rx="8" fill="#ffffff22" stroke="#fff" stroke-width="10"/>`,
  case: `<rect x="190" y="140" width="220" height="320" rx="14" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="210" y="160" width="180" height="200" rx="8" fill="#ffffff22" stroke="#fff" stroke-width="10"/>
    <circle cx="270" cy="230" r="24" fill="none" stroke="#fff" stroke-width="10"/>
    <rect x="310" y="200" width="60" height="14" rx="7" fill="#fff"/><rect x="310" y="228" width="60" height="14" rx="7" fill="#fff"/>
    <circle cx="250" cy="400" r="12" fill="#fff"/><circle cx="300" cy="400" r="12" fill="#fff"/><circle cx="350" cy="400" r="12" fill="#fff"/>`,
  cooler: `<rect x="230" y="160" width="140" height="240" rx="14" fill="none" stroke="#fff" stroke-width="16"/>
    ${[0,1,2,3,4].map(i=>`<rect x="250" y="${185+i*42}" width="100" height="22" rx="10" fill="#ffffff33" stroke="#fff" stroke-width="8"/>`).join("")}
    <circle cx="300" cy="410" r="44" fill="none" stroke="#fff" stroke-width="14"/>
    <path d="M300 366 v88 M256 410 h88" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`,
  monitor: `<rect x="150" y="170" width="300" height="190" rx="14" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="170" y="190" width="260" height="150" rx="8" fill="#ffffff22"/>
    <path d="M300 360 v50 M250 430 h100" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`,
  keyboard: `<rect x="120" y="250" width="360" height="140" rx="16" fill="none" stroke="#fff" stroke-width="16"/>
    ${Array.from({length:5},(_,r)=>Array.from({length:12},(_,c)=>`<rect x="${145+c*27}" y="${275+r*22}" width="20" height="16" rx="4" fill="#ffffff44" stroke="#fff" stroke-width="4"/>`).join("")).join("")}`,
  mouse: `<ellipse cx="300" cy="300" rx="90" ry="140" fill="none" stroke="#fff" stroke-width="16"/>
    <path d="M300 160 v280" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <rect x="290" y="230" width="20" height="60" rx="10" fill="#fff"/>`,
  headset: `<path d="M180 340 v-60 a120 120 0 0 1 240 0 v60" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="150" y="320" width="60" height="110" rx="26" fill="none" stroke="#fff" stroke-width="14"/>
    <rect x="390" y="320" width="60" height="110" rx="26" fill="none" stroke="#fff" stroke-width="14"/>
    <path d="M420 430 q30 20 10 50" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`,
  webcam: `<rect x="200" y="220" width="200" height="140" rx="24" fill="none" stroke="#fff" stroke-width="16"/>
    <circle cx="300" cy="290" r="44" fill="none" stroke="#fff" stroke-width="14"/>
    <circle cx="300" cy="290" r="16" fill="#fff"/>
    <rect x="270" y="360" width="60" height="30" rx="8" fill="#fff"/>`,
  speaker: `<rect x="200" y="170" width="200" height="260" rx="20" fill="none" stroke="#fff" stroke-width="16"/>
    <circle cx="300" cy="260" r="50" fill="none" stroke="#fff" stroke-width="14"/>
    <circle cx="300" cy="260" r="18" fill="#fff"/>
    <circle cx="300" cy="370" r="26" fill="none" stroke="#fff" stroke-width="12"/>`,
  bag: `<rect x="160" y="200" width="280" height="220" rx="20" fill="none" stroke="#fff" stroke-width="16"/>
    <path d="M220 200 v-20 a80 80 0 0 1 160 0 v20" fill="none" stroke="#fff" stroke-width="16"/>
    <rect x="180" y="270" width="240" height="110" rx="12" fill="#ffffff22" stroke="#fff" stroke-width="10"/>
    <rect x="270" y="310" width="60" height="24" rx="8" fill="#fff"/>`,
  charger: `<rect x="220" y="160" width="160" height="240" rx="24" fill="none" stroke="#fff" stroke-width="16"/>
    <circle cx="300" cy="270" r="40" fill="none" stroke="#fff" stroke-width="12"/>
    <path d="M300 230 v80 M260 270 h80" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <path d="M300 400 v40 q0 20 20 20 h40" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>
    <circle cx="380" cy="460" r="10" fill="#fff"/>`,
};

function svg(slug, title, [c1, c2], accent, icon) {
  const safeTitle = title.replace(/&/g, "&amp;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.06"/>
    </pattern>
  </defs>
  <rect width="600" height="600" fill="url(#bg)"/>
  <rect width="600" height="600" fill="url(#grid)"/>
  <circle cx="520" cy="80" r="140" fill="#ffffff" fill-opacity="0.07"/>
  <circle cx="60" cy="540" r="100" fill="#ffffff" fill-opacity="0.05"/>
  ${icons[icon]}
  <text x="300" y="530" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#ffffff" text-anchor="middle" letter-spacing="1">${safeTitle}</text>
  <text x="300" y="560" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="${accent}" text-anchor="middle" letter-spacing="3">TECHBAZAAR.IN</text>
</svg>`;
}

for (const [slug, title, colors, accent, icon] of CATEGORIES) {
  const file = join(outDir, `${slug}.svg`);
  writeFileSync(file, svg(slug, title, colors, accent, icon));
  console.log("wrote", file);
}
console.log("Done —", CATEGORIES.length, "images generated");
