import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { slugify } from "../lib/format";
import { productImageUrls } from "../lib/product-images";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

type Spec = { key: string; value: string };
type ProductSeed = {
  name: string;
  slug?: string;
  sku: string;
  shortDesc: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  featured?: boolean;
  category: string;
  brand: string;
  rating: number;
  ratingCount: number;
  specs: Spec[];
};

const CATEGORIES: { name: string; slug: string; parent?: string; sortOrder: number }[] = [
  { name: "Computers", slug: "computers", sortOrder: 1 },
  { name: "Laptops", slug: "laptops", parent: "computers", sortOrder: 1 },
  { name: "Desktops", slug: "desktops", parent: "computers", sortOrder: 2 },
  { name: "PC Components", slug: "components", sortOrder: 2 },
  { name: "Processors", slug: "processors", parent: "components", sortOrder: 1 },
  { name: "Motherboards", slug: "motherboards", parent: "components", sortOrder: 2 },
  { name: "Graphics Cards", slug: "graphics-cards", parent: "components", sortOrder: 3 },
  { name: "Memory (RAM)", slug: "memory-ram", parent: "components", sortOrder: 4 },
  { name: "Storage", slug: "storage", parent: "components", sortOrder: 5 },
  { name: "Power Supplies", slug: "power-supplies", parent: "components", sortOrder: 6 },
  { name: "PC Cases", slug: "pc-cases", parent: "components", sortOrder: 7 },
  { name: "Cooling", slug: "cooling", parent: "components", sortOrder: 8 },
  { name: "Monitors", slug: "monitors", sortOrder: 3 },
  { name: "Peripherals", slug: "peripherals", sortOrder: 4 },
  { name: "Keyboards", slug: "keyboards", parent: "peripherals", sortOrder: 1 },
  { name: "Mice", slug: "mice", parent: "peripherals", sortOrder: 2 },
  { name: "Headsets", slug: "headsets", parent: "peripherals", sortOrder: 3 },
  { name: "Webcams", slug: "webcams", parent: "peripherals", sortOrder: 4 },
  { name: "Speakers", slug: "speakers", parent: "peripherals", sortOrder: 5 },
  { name: "Accessories", slug: "accessories", sortOrder: 5 },
  { name: "Laptop Bags", slug: "laptop-bags", parent: "accessories", sortOrder: 1 },
  { name: "Chargers & Adapters", slug: "chargers-adapters", parent: "accessories", sortOrder: 2 },
];

const BRANDS = [
  "HP", "Dell", "Lenovo", "ASUS", "Acer", "Apple", "MSI", "Gigabyte",
  "Corsair", "Kingston", "Samsung", "Western Digital", "Seagate",
  "Logitech", "Zebronics", "Portronics", "HyperX", "Cooler Master",
  "NZXT", "Intel", "AMD", "NVIDIA", "ASRock", "Razer", "boAt",
  "Creative", "LG", "BenQ", "Keychron", "Lapcare", "UGREEN", "EMEET",
];

const PRODUCTS: ProductSeed[] = [
  // ---- Laptops ----
  {
    name: "HP Pavilion 15-eg2043TU Laptop", sku: "HP-PAV15-001", category: "laptops", brand: "HP",
    shortDesc: "15.6\" FHD laptop with Intel Core i5-12500H, 16GB RAM and 512GB SSD.",
    description: "The HP Pavilion 15 is a reliable everyday laptop for work, study and entertainment. Powered by a 12th Gen Intel Core i5 processor with 16GB dual-channel memory and a fast 512GB PCIe NVMe SSD, it handles multitasking smoothly. The 15.6-inch Full HD micro-edge display delivers vivid colours, while dual speakers with B&O tuning enhance your audio experience. Long battery life and a comfortable keyboard make it ideal for students and professionals alike.",
    price: 62990, compareAtPrice: 74990, stock: 14, featured: true, rating: 4.3, ratingCount: 1284,
    specs: [
      { key: "Processor", value: "Intel Core i5-12500H (12 cores, up to 4.5 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200 (2x8GB)" },
      { key: "Storage", value: "512 GB PCIe NVMe SSD" },
      { key: "Display", value: "15.6\" FHD (1920x1080) IPS, 250 nits" },
      { key: "Graphics", value: "Intel Iris Xe Graphics" },
      { key: "Battery", value: "41 Wh Li-ion, up to 8 hours" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: "1.69 kg" },
    ],
  },
  {
    name: "Dell Inspiron 15 3530 Laptop", sku: "DL-INSP15-002", category: "laptops", brand: "Dell",
    shortDesc: "15.6\" FHD laptop with Intel Core i5-1334U, 16GB RAM, 512GB SSD and Windows 11.",
    description: "The Dell Inspiron 15 3530 combines a sleek design with dependable performance. The 13th Gen Intel Core i5-1334U processor with 16GB DDR4 memory and 512GB SSD storage ensures smooth performance for office work, browsing and light creative tasks. The narrow-bezel FHD display offers an immersive viewing experience, and the comfortable keyboard with numeric keypad boosts productivity.",
    price: 58990, compareAtPrice: 67990, stock: 11, rating: 4.2, ratingCount: 986,
    specs: [
      { key: "Processor", value: "Intel Core i5-1334U (10 cores, up to 4.6 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200" },
      { key: "Storage", value: "512 GB M.2 PCIe NVMe SSD" },
      { key: "Display", value: "15.6\" FHD (1920x1080), anti-glare" },
      { key: "Graphics", value: "Intel UHD Graphics" },
      { key: "Battery", value: "54 Wh, up to 10 hours" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: "1.62 kg" },
    ],
  },
  {
    name: "Lenovo IdeaPad Slim 3 14IAH8 Laptop", sku: "LN-IDEA14-003", category: "laptops", brand: "Lenovo",
    shortDesc: "14\" FHD laptop with Intel Core i5-12450H, 16GB RAM and 512GB SSD — slim and light.",
    description: "The Lenovo IdeaPad Slim 3 is a compact 14-inch laptop built for mobility without compromising performance. An Intel Core i5-12450H processor, 16GB RAM and 512GB SSD deliver fast, efficient performance for everyday computing. The 90Hz refresh-rate display makes scrolling and video noticeably smoother, and the slim aluminium-inspired design looks premium at an affordable price.",
    price: 64990, compareAtPrice: 72990, stock: 9, featured: true, rating: 4.4, ratingCount: 743,
    specs: [
      { key: "Processor", value: "Intel Core i5-12450H (8 cores, up to 4.4 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200" },
      { key: "Storage", value: "512 GB PCIe NVMe SSD" },
      { key: "Display", value: "14\" FHD (1920x1080), 90Hz, 300 nits" },
      { key: "Graphics", value: "Intel UHD Graphics" },
      { key: "Battery", value: "47 Wh, up to 9 hours" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: "1.37 kg" },
    ],
  },
  {
    name: "ASUS VivoBook 15 X1504VA Laptop", sku: "AS-VIVO15-004", category: "laptops", brand: "ASUS",
    shortDesc: "15.6\" FHD laptop with Intel Core i5-1335U, 8GB RAM and 512GB SSD.",
    description: "The ASUS VivoBook 15 offers great value with a 13th Gen Intel Core i5-1335U processor, 8GB memory and 512GB SSD storage. Its sleek silver finish, fingerprint sensor and NumberPad (embedded in the touchpad) make it a practical choice for students and home users. The large FHD display and dual-speaker system provide an enjoyable media experience.",
    price: 54990, compareAtPrice: 63990, stock: 18, rating: 4.1, ratingCount: 612,
    specs: [
      { key: "Processor", value: "Intel Core i5-1335U (10 cores, up to 4.6 GHz)" },
      { key: "Memory", value: "8 GB DDR4-3200" },
      { key: "Storage", value: "512 GB PCIe NVMe SSD" },
      { key: "Display", value: "15.6\" FHD (1920x1080), anti-glare" },
      { key: "Graphics", value: "Intel Iris Xe Graphics" },
      { key: "Battery", value: "42 Wh" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: "1.7 kg" },
    ],
  },
  {
    name: "Acer Aspire 5 A515-57 Laptop", sku: "AC-ASP5-005", category: "laptops", brand: "Acer",
    shortDesc: "15.6\" FHD laptop with Intel Core i5-12450H, 16GB RAM, 512GB SSD and backlit keyboard.",
    description: "The Acer Aspire 5 strikes a balance between performance and affordability. An Intel Core i5-12450H processor with 16GB RAM and 512GB SSD handles everyday tasks with ease, while the FHD IPS display and silver finish give it a premium look. A backlit keyboard and fingerprint reader add convenience for work on the go.",
    price: 59990, compareAtPrice: 68990, stock: 12, rating: 4.2, ratingCount: 834,
    specs: [
      { key: "Processor", value: "Intel Core i5-12450H (8 cores, up to 4.4 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200" },
      { key: "Storage", value: "512 GB PCIe NVMe SSD" },
      { key: "Display", value: "15.6\" FHD IPS, 250 nits" },
      { key: "Graphics", value: "Intel UHD Graphics" },
      { key: "Battery", value: "53.5 Wh" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: "1.76 kg" },
    ],
  },
  {
    name: "Apple MacBook Air 13\" M3 Chip Laptop", sku: "AP-MBA13-006", category: "laptops", brand: "Apple",
    shortDesc: "13.6\" Liquid Retina display, Apple M3 chip, 8GB unified memory, 256GB SSD.",
    description: "The MacBook Air with Apple M3 is whisper-quiet, fanless and incredibly efficient. The 8-core CPU and 10-core GPU handle demanding creative workloads effortlessly, while the stunning 13.6-inch Liquid Retina display renders over a billion colours. With up to 18 hours of battery life and instant wake, it's the ultimate portable companion for work and play.",
    price: 96900, compareAtPrice: 114900, stock: 7, featured: true, rating: 4.8, ratingCount: 2105,
    specs: [
      { key: "Processor", value: "Apple M3 (8-core CPU, 10-core GPU)" },
      { key: "Memory", value: "8 GB Unified Memory" },
      { key: "Storage", value: "256 GB SSD" },
      { key: "Display", value: "13.6\" Liquid Retina, 500 nits, P3 wide colour" },
      { key: "Graphics", value: "10-core integrated GPU" },
      { key: "Battery", value: "Up to 18 hours" },
      { key: "OS", value: "macOS Sonoma" },
      { key: "Weight", value: "1.24 kg" },
    ],
  },
  {
    name: "Lenovo Legion 5 16ARX8 Gaming Laptop", sku: "LN-LEGION5-007", category: "laptops", brand: "Lenovo",
    shortDesc: "16\" QHD 165Hz gaming laptop — Ryzen 7 7840HS, RTX 4060, 16GB RAM, 1TB SSD.",
    description: "The Lenovo Legion 5 is built for serious gaming and content creation. A Ryzen 7 7840HS processor paired with an NVIDIA GeForce RTX 4060 graphics card delivers high frame rates in the latest AAA titles at high settings. The 16-inch QHD 165Hz display with G-Sync provides smooth, tear-free gameplay, while Coldfront hyper cooling keeps temperatures in check during marathon sessions.",
    price: 134990, compareAtPrice: 154990, stock: 5, featured: true, rating: 4.6, ratingCount: 542,
    specs: [
      { key: "Processor", value: "AMD Ryzen 7 7840HS (8 cores, up to 5.1 GHz)" },
      { key: "Memory", value: "16 GB DDR5-5200 (upgradeable to 32GB)" },
      { key: "Storage", value: "1 TB PCIe Gen4 NVMe SSD" },
      { key: "Display", value: "16\" QHD (2560x1600), 165Hz, G-Sync" },
      { key: "Graphics", value: "NVIDIA GeForce RTX 4060 8GB GDDR6" },
      { key: "Battery", value: "80 Wh Rapid Charge" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Weight", value: "2.4 kg" },
    ],
  },

  // ---- Desktops ----
  {
    name: "HP M01-F4030in Desktop PC", sku: "HP-M01-101", category: "desktops", brand: "HP",
    shortDesc: "Compact desktop with Intel Core i3-12100, 8GB RAM and 512GB SSD.",
    description: "The HP M01 is a space-saving desktop perfect for home and office use. An Intel Core i3-12100 processor with 8GB RAM and 512GB SSD handles everyday computing, video calls and streaming with ease. Its small footprint fits anywhere, and tool-less access makes upgrades simple.",
    price: 32990, compareAtPrice: 38990, stock: 16, rating: 4.1, ratingCount: 1103,
    specs: [
      { key: "Processor", value: "Intel Core i3-12100 (4 cores, up to 4.3 GHz)" },
      { key: "Memory", value: "8 GB DDR4-3200" },
      { key: "Storage", value: "512 GB PCIe NVMe SSD" },
      { key: "Graphics", value: "Intel UHD 730 Graphics" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Form Factor", value: "SFF (Small Form Factor)" },
      { key: "Warranty", value: "1 Year Onsite" },
    ],
  },
  {
    name: "Dell Vostro 3888 Desktop", sku: "DL-VOST3888-102", category: "desktops", brand: "Dell",
    shortDesc: "Business desktop with Intel Core i5-12400, 16GB RAM and 1TB SSD.",
    description: "The Dell Vostro 3888 is a dependable business desktop built for productivity. An Intel Core i5-12400 processor, 16GB RAM and 1TB SSD provide ample performance for office applications, multitasking and video conferencing. Quiet operation and a small footprint suit any workspace.",
    price: 54990, compareAtPrice: 62990, stock: 8, rating: 4.3, ratingCount: 467,
    specs: [
      { key: "Processor", value: "Intel Core i5-12400 (6 cores, up to 4.4 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200" },
      { key: "Storage", value: "1 TB PCIe NVMe SSD" },
      { key: "Graphics", value: "Intel UHD 730 Graphics" },
      { key: "OS", value: "Windows 11 Pro" },
      { key: "Form Factor", value: "SFF" },
      { key: "Warranty", value: "1 Year Onsite" },
    ],
  },
  {
    name: "Lenovo IdeaCentre 3 Desktop", sku: "LN-IDC3-103", category: "desktops", brand: "Lenovo",
    shortDesc: "AMD Ryzen 5 5600G desktop with 16GB RAM and 512GB SSD.",
    description: "The Lenovo IdeaCentre 3 packs an AMD Ryzen 5 5600G APU with Radeon graphics — enough for light gaming and smooth everyday performance. 16GB RAM and 512GB SSD storage keep things fast, while the compact design blends into any room.",
    price: 44990, compareAtPrice: 51990, stock: 10, rating: 4.2, ratingCount: 389,
    specs: [
      { key: "Processor", value: "AMD Ryzen 5 5600G (6 cores, up to 4.4 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200" },
      { key: "Storage", value: "512 GB PCIe NVMe SSD" },
      { key: "Graphics", value: "AMD Radeon Graphics" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Form Factor", value: "Tower" },
      { key: "Warranty", value: "1 Year Onsite" },
    ],
  },
  {
    name: "ASUS ROG Strix GA15DK Gaming Desktop", sku: "AS-ROG-GA15-104", category: "desktops", brand: "ASUS",
    shortDesc: "Gaming desktop — Ryzen 7 5700X, RTX 4060, 16GB DDR4, 1TB SSD.",
    description: "The ASUS ROG Strix GA15DK is a no-compromise gaming desktop. A Ryzen 7 5700X CPU and NVIDIA GeForce RTX 4060 GPU deliver excellent 1080p gaming performance, while Aura Sync RGB lighting and a tempered glass panel showcase the internals. 16GB DDR4 memory and 1TB NVMe SSD round out a balanced, upgrade-friendly build.",
    price: 114990, compareAtPrice: 129990, stock: 4, featured: true, rating: 4.7, ratingCount: 218,
    specs: [
      { key: "Processor", value: "AMD Ryzen 7 5700X (8 cores, up to 4.6 GHz)" },
      { key: "Memory", value: "16 GB DDR4-3200" },
      { key: "Storage", value: "1 TB PCIe NVMe SSD" },
      { key: "Graphics", value: "NVIDIA GeForce RTX 4060 8GB" },
      { key: "OS", value: "Windows 11 Home" },
      { key: "Power Supply", value: "650W 80+ Gold" },
      { key: "Warranty", value: "1 Year" },
    ],
  },

  // ---- Processors ----
  {
    name: "Intel Core i5-13400F Processor", sku: "IN-i513400F", category: "processors", brand: "Intel",
    shortDesc: "10-core LGA1700 desktop CPU — up to 4.6 GHz, 20MB cache.",
    description: "The Intel Core i5-13400F is a value-packed 10-core processor (6P+4E cores) for gaming and productivity builds. With speeds up to 4.6 GHz and 20MB Intel Smart Cache, it outperforms last-gen flagships in most workloads. The 'F' suffix means no integrated graphics — pair it with a discrete GPU for best value.",
    price: 17990, compareAtPrice: 21990, stock: 22, rating: 4.6, ratingCount: 1892,
    specs: [
      { key: "Cores / Threads", value: "10 cores (6P+4E) / 16 threads" },
      { key: "Base / Boost Clock", value: "2.5 GHz / 4.6 GHz" },
      { key: "Cache", value: "20 MB Intel Smart Cache" },
      { key: "Socket", value: "LGA1700" },
      { key: "TDP", value: "65W" },
      { key: "Memory Support", value: "DDR4-3200 / DDR5-4800, dual channel" },
      { key: "Integrated Graphics", value: "None (F series)" },
    ],
  },
  {
    name: "Intel Core i7-13700F Processor", sku: "IN-i713700F", category: "processors", brand: "Intel",
    shortDesc: "16-core LGA1700 CPU — up to 5.2 GHz for gaming and content creation.",
    description: "The Intel Core i7-13700F is a 16-core beast (8P+8E cores) that chews through gaming, streaming and rendering workloads. Boost clocks reach 5.2 GHz with 30MB Smart Cache. Like other F-series chips it lacks integrated graphics, making it ideal for dedicated GPU builds.",
    price: 29990, compareAtPrice: 34990, stock: 13, featured: true, rating: 4.7, ratingCount: 1244,
    specs: [
      { key: "Cores / Threads", value: "16 cores (8P+8E) / 24 threads" },
      { key: "Base / Boost Clock", value: "2.1 GHz / 5.2 GHz" },
      { key: "Cache", value: "30 MB Intel Smart Cache" },
      { key: "Socket", value: "LGA1700" },
      { key: "TDP", value: "65W base / 219W max" },
      { key: "Memory Support", value: "DDR4-3200 / DDR5-4800, dual channel" },
      { key: "Integrated Graphics", value: "None (F series)" },
    ],
  },
  {
    name: "AMD Ryzen 5 7600 Processor", sku: "AMD-R55600", category: "processors", brand: "AMD",
    shortDesc: "6-core AM5 CPU with integrated Radeon graphics — DDR5 native.",
    description: "The AMD Ryzen 5 7600 brings Zen 4 architecture to the mainstream. Six cores boost up to 5.1 GHz, and unlike Intel's F-series it includes Radeon 2-core graphics — handy for troubleshooting or light use without a GPU. Requires an AM5 motherboard and DDR5 memory.",
    price: 21990, compareAtPrice: 25990, stock: 15, rating: 4.5, ratingCount: 876,
    specs: [
      { key: "Cores / Threads", value: "6 cores / 12 threads" },
      { key: "Base / Boost Clock", value: "3.8 GHz / 5.1 GHz" },
      { key: "Cache", value: "38 MB (6MB L2 + 32MB L3)" },
      { key: "Socket", value: "AM5" },
      { key: "TDP", value: "65W" },
      { key: "Memory Support", value: "DDR5-5200, dual channel" },
      { key: "Integrated Graphics", value: "AMD Radeon Graphics (2 CU)" },
    ],
  },
  {
    name: "AMD Ryzen 7 7700X Processor", sku: "AMD-R57700X", category: "processors", brand: "AMD",
    shortDesc: "8-core AM5 CPU — up to 5.4 GHz, ideal for gaming and streaming.",
    description: "The Ryzen 7 7700X is AMD's gaming-focused Zen 4 chip. Eight cores reach 5.4 GHz boost clocks with excellent efficiency, and it includes basic Radeon graphics for display output. A favourite among enthusiasts for pairing with high-refresh-rate GPUs.",
    price: 31990, compareAtPrice: 36990, stock: 9, rating: 4.6, ratingCount: 654,
    specs: [
      { key: "Cores / Threads", value: "8 cores / 16 threads" },
      { key: "Base / Boost Clock", value: "4.5 GHz / 5.4 GHz" },
      { key: "Cache", value: "40 MB (8MB L2 + 32MB L3)" },
      { key: "Socket", value: "AM5" },
      { key: "TDP", value: "105W" },
      { key: "Memory Support", value: "DDR5-5200, dual channel" },
      { key: "Integrated Graphics", value: "AMD Radeon Graphics (2 CU)" },
    ],
  },

  // ---- Motherboards ----
  {
    name: "MSI B760M PRO WiFi DDR4 Motherboard", sku: "MSI-B760MPRO", category: "motherboards", brand: "MSI",
    shortDesc: "mATX LGA1700 board — DDR4, Wi-Fi 6E, 2.5G LAN, PCIe 4.0.",
    description: "The MSI B760M PRO WiFi DDR4 is a solid micro-ATX foundation for 12th/13th/14th Gen Intel builds. It supports DDR4 memory, Wi-Fi 6E, 2.5G LAN and PCIe 4.0 M.2 storage. Core Boost and Memory Boost give you easy overclocking headroom.",
    price: 12990, compareAtPrice: 14990, stock: 19, rating: 4.4, ratingCount: 723,
    specs: [
      { key: "Socket", value: "LGA1700 (Intel 12th–14th Gen)" },
      { key: "Chipset", value: "Intel B760" },
      { key: "Memory", value: "4x DDR4 DIMM, up to 128GB, 5333 MHz (OC)" },
      { key: "Expansion", value: "1x PCIe 4.0 x16, 1x PCIe 3.0 x1" },
      { key: "Storage", value: "2x M.2 (PCIe 4.0 x4), 4x SATA 6Gb/s" },
      { key: "Network", value: "Realtek 2.5G LAN, Wi-Fi 6E, Bluetooth 5.3" },
      { key: "Form Factor", value: "micro-ATX" },
    ],
  },
  {
    name: "Gigabyte B760M DS3H DDR4 Motherboard", sku: "GB-B760MDS3H", category: "motherboards", brand: "Gigabyte",
    shortDesc: "Budget mATX LGA1700 board — DDR4, USB 3.2, 6x SATA.",
    description: "The Gigabyte B760M DS3H DDR4 is one of the most affordable ways to build on LGA1700. It covers the essentials: 4 DIMM slots, dual M.2 slots, 2.5G LAN and a clean BIOS. Perfect for budget builds that still want modern connectivity.",
    price: 11990, compareAtPrice: 13990, stock: 24, rating: 4.2, ratingCount: 1045,
    specs: [
      { key: "Socket", value: "LGA1700 (Intel 12th–14th Gen)" },
      { key: "Chipset", value: "Intel B760" },
      { key: "Memory", value: "4x DDR4 DIMM, up to 128GB, 5333 MHz (OC)" },
      { key: "Expansion", value: "1x PCIe 4.0 x16, 1x PCIe 3.0 x1" },
      { key: "Storage", value: "2x M.2, 6x SATA 6Gb/s" },
      { key: "Network", value: "Realtek 2.5G LAN" },
      { key: "Form Factor", value: "micro-ATX" },
    ],
  },
  {
    name: "ASUS TUF Gaming B650-Plus WiFi Motherboard", sku: "AS-TUF-B650P", category: "motherboards", brand: "ASUS",
    shortDesc: "AM5 ATX board — DDR5, PCIe 5.0, Wi-Fi 6E, 2.5G LAN.",
    description: "The ASUS TUF Gaming B650-Plus WiFi is built for AMD Ryzen 7000/8000/9000 processors. It features PCIe 5.0 x16 for next-gen GPUs, DDR5 memory support, Wi-Fi 6E and military-grade components. Robust VRM heatsinks and AI Overclocking make it a gamer favourite.",
    price: 19990, compareAtPrice: 23990, stock: 11, featured: true, rating: 4.7, ratingCount: 587,
    specs: [
      { key: "Socket", value: "AM5 (AMD Ryzen 7000/8000/9000)" },
      { key: "Chipset", value: "AMD B650" },
      { key: "Memory", value: "4x DDR5 DIMM, up to 128GB, 6400 MHz (OC)" },
      { key: "Expansion", value: "1x PCIe 5.0 x16, 1x PCIe 4.0 x16 (x4 mode)" },
      { key: "Storage", value: "3x M.2 (incl. PCIe 4.0 x4), 4x SATA 6Gb/s" },
      { key: "Network", value: "Realtek 2.5G LAN, Wi-Fi 6E, Bluetooth 5.3" },
      { key: "Form Factor", value: "ATX" },
    ],
  },
  {
    name: "MSI PRO B760M-A DDR4 Motherboard", sku: "MSI-B760MA", category: "motherboards", brand: "MSI",
    shortDesc: "Entry mATX LGA1700 board — DDR4, HDMI+DP, 2.5G LAN.",
    description: "The MSI PRO B760M-A DDR4 is a no-frills mATX board for basic builds and office PCs. It supports 12th–14th Gen Intel CPUs, DDR4 memory and dual M.2 storage. Display outputs include HDMI and DisplayPort for flexible monitor setups.",
    price: 10990, compareAtPrice: 12490, stock: 28, rating: 4.0, ratingCount: 932,
    specs: [
      { key: "Socket", value: "LGA1700 (Intel 12th–14th Gen)" },
      { key: "Chipset", value: "Intel B760" },
      { key: "Memory", value: "4x DDR4 DIMM, up to 128GB, 5333 MHz (OC)" },
      { key: "Expansion", value: "1x PCIe 4.0 x16" },
      { key: "Storage", value: "2x M.2, 4x SATA 6Gb/s" },
      { key: "Network", value: "Realtek 2.5G LAN" },
      { key: "Form Factor", value: "micro-ATX" },
    ],
  },

  // ---- Graphics Cards ----
  {
    name: "ASUS Dual GeForce RTX 4060 8GB GDDR6 Graphics Card", sku: "AS-RTX4060-201", category: "graphics-cards", brand: "ASUS",
    shortDesc: "8GB GDDR6, DLSS 3, dual-fan cooler — 1080p gaming champion.",
    description: "The ASUS Dual RTX 4060 is the sweet spot for 1080p high-refresh gaming. NVIDIA's Ada Lovelace architecture brings DLSS 3 frame generation, ray tracing and AV1 encoding. The dual-fan cooler keeps noise low, and a compact 2.5-slot design fits most cases.",
    price: 34990, compareAtPrice: 39990, stock: 8, featured: true, rating: 4.7, ratingCount: 1567,
    specs: [
      { key: "GPU", value: "NVIDIA GeForce RTX 4060" },
      { key: "VRAM", value: "8 GB GDDR6" },
      { key: "CUDA Cores", value: "3072" },
      { key: "Boost Clock", value: "2460 MHz" },
      { key: "Memory Bus", value: "128-bit" },
      { key: "Outputs", value: "3x DisplayPort 1.4a, 1x HDMI 2.1a" },
      { key: "Power", value: "1x 8-pin (115W TDP)" },
      { key: "Features", value: "DLSS 3, Ray Tracing, AV1 Encode" },
    ],
  },
  {
    name: "Gigabyte GeForce RTX 4060 Ti 16GB Graphics Card", sku: "GB-RTX4060TI-202", category: "graphics-cards", brand: "Gigabyte",
    shortDesc: "16GB GDDR6 — excellent for 1440p gaming and creative work.",
    description: "The Gigabyte RTX 4060 Ti 16GB steps up to 1440p gaming with double the VRAM of the standard 4060. 16GB of GDDR6 handles texture-heavy games and creative applications comfortably. Windforce cooling keeps thermals and acoustics in check.",
    price: 54990, compareAtPrice: 62490, stock: 6, rating: 4.6, ratingCount: 743,
    specs: [
      { key: "GPU", value: "NVIDIA GeForce RTX 4060 Ti" },
      { key: "VRAM", value: "16 GB GDDR6" },
      { key: "CUDA Cores", value: "4352" },
      { key: "Boost Clock", value: "2580 MHz" },
      { key: "Memory Bus", value: "128-bit" },
      { key: "Outputs", value: "3x DisplayPort 1.4a, 2x HDMI 2.1a" },
      { key: "Power", value: "1x 8-pin (160W TDP)" },
      { key: "Features", value: "DLSS 3, Ray Tracing, AV1 Encode" },
    ],
  },
  {
    name: "MSI GeForce RTX 4070 SUPER 12GB Graphics Card", sku: "MSI-RTX4070S-203", category: "graphics-cards", brand: "MSI",
    shortDesc: "12GB GDDR6X — 1440p ultra settings with DLSS 3.",
    description: "The MSI RTX 4070 SUPER is a high-end 1440p gaming card with 12GB of fast GDDR6X memory. Triple-fan TORX Fan 4.0 cooling and a metal backplate ensure cool, quiet operation even under load. Perfect for esports titles at high refresh rates and AAA games with ray tracing.",
    price: 74990, compareAtPrice: 84990, stock: 4, rating: 4.8, ratingCount: 412,
    specs: [
      { key: "GPU", value: "NVIDIA GeForce RTX 4070 SUPER" },
      { key: "VRAM", value: "12 GB GDDR6X" },
      { key: "CUDA Cores", value: "7168" },
      { key: "Boost Clock", value: "2475 MHz" },
      { key: "Memory Bus", value: "192-bit" },
      { key: "Outputs", value: "3x DisplayPort 1.4a, 1x HDMI 2.1a" },
      { key: "Power", value: "1x 16-pin (220W TDP)" },
      { key: "Features", value: "DLSS 3, Ray Tracing, AV1 Encode" },
    ],
  },
  {
    name: "ASRock Intel Arc A750 8GB Graphics Card", sku: "AR-A750-204", category: "graphics-cards", brand: "ASRock",
    shortDesc: "8GB GDDR6, ray tracing support — best-value 1080p GPU.",
    description: "The Intel Arc A750 is a budget-friendly graphics card that rivals last-gen mid-range GPUs. 8GB GDDR6 memory, hardware ray tracing and AV1 decode make it a compelling choice for 1080p gaming and media playback at a fraction of NVIDIA prices.",
    price: 22990, compareAtPrice: 27990, stock: 13, rating: 4.0, ratingCount: 358,
    specs: [
      { key: "GPU", value: "Intel Arc A750" },
      { key: "VRAM", value: "8 GB GDDR6" },
      { key: "Xe Cores", value: "3584" },
      { key: "Boost Clock", value: "2050 MHz" },
      { key: "Memory Bus", value: "256-bit" },
      { key: "Outputs", value: "3x DisplayPort 1.4, 1x HDMI 2.1" },
      { key: "Power", value: "1x 8-pin (225W TDP)" },
      { key: "Features", value: "Ray Tracing, AV1 Encode/Decode, XeSS" },
    ],
  },

  // ---- Memory ----
  {
    name: "Corsair Vengeance LPX 16GB (2x8GB) DDR4 3200MHz RAM", sku: "CS-LPX16-301", category: "memory-ram", brand: "Corsair",
    shortDesc: "16GB dual-channel DDR4 kit — low-profile heat spreader.",
    description: "The Corsair Vengeance LPX 16GB kit (2x8GB) runs at DDR4-3200 in dual-channel for smooth gaming and multitasking. The low-profile aluminium heat spreader fits under most CPU coolers, and XMP 2.0 support makes setup one click in BIOS.",
    price: 3499, compareAtPrice: 4299, stock: 45, featured: true, rating: 4.6, ratingCount: 3204,
    specs: [
      { key: "Capacity", value: "16 GB (2 x 8 GB)" },
      { key: "Type", value: "DDR4 DIMM" },
      { key: "Speed", value: "3200 MHz (PC4-25600)" },
      { key: "Timings", value: "16-20-20-38" },
      { key: "Voltage", value: "1.35V" },
      { key: "Profile", value: "Intel XMP 2.0" },
      { key: "Use", value: "Desktop" },
    ],
  },
  {
    name: "Kingston Fury Beast 32GB (2x16GB) DDR5 5600MHz RAM", sku: "KN-FURY32-302", category: "memory-ram", brand: "Kingston",
    shortDesc: "32GB dual-channel DDR5 kit — future-proof for AM5/LGA1700.",
    description: "The Kingston Fury Beast 32GB DDR5-5600 kit delivers next-gen bandwidth for AM5 and LGA1700 platforms. Plug-and-Play operation requires no BIOS tweaking, and the low-profile heat spreader keeps cool under load.",
    price: 11999, compareAtPrice: 14999, stock: 21, rating: 4.5, ratingCount: 876,
    specs: [
      { key: "Capacity", value: "32 GB (2 x 16 GB)" },
      { key: "Type", value: "DDR5 DIMM" },
      { key: "Speed", value: "5600 MHz (PC5-44800)" },
      { key: "Timings", value: "36-39-39-80" },
      { key: "Voltage", value: "1.1V" },
      { key: "Profile", value: "Intel XMP 3.0 / AMD EXPO" },
      { key: "Use", value: "Desktop" },
    ],
  },
  {
    name: "Crucial Pro 16GB DDR5 5600MHz RAM", sku: "CR-PRO16-303", category: "memory-ram", brand: "Crucial",
    shortDesc: "16GB single-module DDR5 — reliable plug-and-play performance.",
    description: "Crucial Pro DDR5-5600 memory offers reliable, certified performance for modern Intel and AMD platforms. On-die ECC and power management features improve stability, while the single-module design leaves slots free for future upgrades.",
    price: 7499, compareAtPrice: 8999, stock: 30, rating: 4.4, ratingCount: 654,
    specs: [
      { key: "Capacity", value: "16 GB (1 x 16 GB)" },
      { key: "Type", value: "DDR5 DIMM" },
      { key: "Speed", value: "5600 MHz (PC5-44800)" },
      { key: "Timings", value: "46-45-45-77" },
      { key: "Voltage", value: "1.1V" },
      { key: "Profile", value: "Intel XMP 3.0 / AMD EXPO" },
      { key: "Use", value: "Desktop" },
    ],
  },
  {
    name: "HyperX Fury 8GB DDR4 3200MHz RAM", sku: "HX-FURY8-304", category: "memory-ram", brand: "HyperX",
    shortDesc: "8GB DDR4-3200 single stick — budget-friendly upgrade.",
    description: "The HyperX Fury 8GB DDR4-3200 module is an affordable way to boost an older system or add capacity to a secondary PC. Plug-and-Play compatibility means it works at rated speeds without manual tuning.",
    price: 1899, compareAtPrice: 2399, stock: 60, rating: 4.3, ratingCount: 1432,
    specs: [
      { key: "Capacity", value: "8 GB (1 x 8 GB)" },
      { key: "Type", value: "DDR4 DIMM" },
      { key: "Speed", value: "3200 MHz (PC4-25600)" },
      { key: "Timings", value: "16-18-18-38" },
      { key: "Voltage", value: "1.35V" },
      { key: "Profile", value: "Intel XMP" },
      { key: "Use", value: "Desktop / Laptop (SO-DIMM variant available)" },
    ],
  },

  // ---- Storage ----
  {
    name: "Samsung 990 EVO Plus 1TB NVMe SSD", sku: "SM-990EVO-401", category: "storage", brand: "Samsung",
    shortDesc: "PCIe 4.0 NVMe — up to 7250 MB/s reads, ideal for OS and games.",
    description: "The Samsung 990 EVO Plus is a top-tier PCIe 4.0 NVMe SSD with sequential reads up to 7250 MB/s. The upgraded Pascal controller and LPDDR4X cache make it excellent for OS installation, game libraries and heavy workloads. Samsung Magician software enables performance tuning and firmware updates.",
    price: 8999, compareAtPrice: 10999, stock: 26, featured: true, rating: 4.8, ratingCount: 2876,
    specs: [
      { key: "Capacity", value: "1 TB" },
      { key: "Interface", value: "PCIe 4.0 x4 NVMe M.2 2280" },
      { key: "Sequential Read", value: "Up to 7250 MB/s" },
      { key: "Sequential Write", value: "Up to 6300 MB/s" },
      { key: "Random Read/Write", value: "Up to 1400K / 1550K IOPS" },
      { key: "Endurance", value: "600 TBW" },
      { key: "Warranty", value: "5 Years" },
    ],
  },
  {
    name: "WD Black SN770 1TB NVMe SSD", sku: "WD-SN770-402", category: "storage", brand: "Western Digital",
    shortDesc: "DRAM-less PCIe 4.0 SSD — fast, cool, great for gaming.",
    description: "The WD Black SN770 delivers PCIe 4.0 speeds up to 5150 MB/s without a DRAM cache, keeping costs down. WD's in-house controller and firmware are tuned for gaming and content creation, and the compact M.2 2280 form factor fits any modern build.",
    price: 7999, compareAtPrice: 9499, stock: 33, rating: 4.6, ratingCount: 1923,
    specs: [
      { key: "Capacity", value: "1 TB" },
      { key: "Interface", value: "PCIe 4.0 x4 NVMe M.2 2280" },
      { key: "Sequential Read", value: "Up to 5150 MB/s" },
      { key: "Sequential Write", value: "Up to 4900 MB/s" },
      { key: "Random Read/Write", value: "Up to 460K / 800K IOPS" },
      { key: "Endurance", value: "600 TBW" },
      { key: "Warranty", value: "5 Years" },
    ],
  },
  {
    name: "Seagate Barracuda 2TB 7200RPM HDD", sku: "SG-BARRA2T-403", category: "storage", brand: "Seagate",
    shortDesc: "2TB 7200RPM desktop hard drive — budget bulk storage.",
    description: "The Seagate BarraCuda 2TB is a reliable 7200RPM hard drive for bulk storage, backups and media libraries. Its multi-tier caching technology delivers consistent performance for everyday use, and Seagate's Rescue Data Recovery Services add peace of mind.",
    price: 5499, compareAtPrice: 6499, stock: 20, rating: 4.2, ratingCount: 1567,
    specs: [
      { key: "Capacity", value: "2 TB" },
      { key: "Interface", value: "SATA 6Gb/s" },
      { key: "Form Factor", value: "3.5\"" },
      { key: "Spindle Speed", value: "7200 RPM" },
      { key: "Cache", value: "256 MB" },
      { key: "Endurance", value: "Workload Rate 55TB/year" },
      { key: "Warranty", value: "2 Years" },
    ],
  },
  {
    name: "Kingston NV3 500GB NVMe SSD", sku: "KN-NV3-500-404", category: "storage", brand: "Kingston",
    shortDesc: "Budget PCIe 4.0 NVMe — 500GB for OS and essentials.",
    description: "The Kingston NV3 is a cost-effective PCIe 4.0 NVMe SSD perfect for budget builds and laptops. With reads up to 6000 MB/s, it dramatically improves boot and load times over SATA drives. Available in capacities up to 4TB for flexible storage needs.",
    price: 3299, compareAtPrice: 3999, stock: 40, rating: 4.1, ratingCount: 1109,
    specs: [
      { key: "Capacity", value: "500 GB" },
      { key: "Interface", value: "PCIe 4.0 x4 NVMe M.2 2280" },
      { key: "Sequential Read", value: "Up to 6000 MB/s" },
      { key: "Sequential Write", value: "Up to 4000 MB/s" },
      { key: "Random Read/Write", value: "Up to 500K / 600K IOPS" },
      { key: "Endurance", value: "160 TBW" },
      { key: "Warranty", value: "3 Years" },
    ],
  },

  // ---- Power Supplies ----
  {
    name: "Corsair CV650 650W 80+ Bronze PSU", sku: "CS-CV650-501", category: "power-supplies", brand: "Corsair",
    shortDesc: "650W 80+ Bronze — reliable power for mid-range builds.",
    description: "The Corsair CV650 is a dependable 650W power supply with 80+ Bronze efficiency. A 120mm FDB fan keeps it quiet, and a generous cable set covers most builds. Perfect for systems with mid-range CPUs and GPUs like the RTX 4060.",
    price: 5999, compareAtPrice: 6999, stock: 17, rating: 4.5, ratingCount: 1234,
    specs: [
      { key: "Wattage", value: "650W" },
      { key: "Efficiency", value: "80+ Bronze" },
      { key: "Modular", value: "Non-modular" },
      { key: "Fan", value: "120mm FDB" },
      { key: "Protection", value: "OVP, OPP, SCP, UVP, OTP" },
      { key: "ATX Version", value: "ATX 3.0" },
      { key: "Warranty", value: "3 Years" },
    ],
  },
  {
    name: "Cooler Master MWE Gold 750W V2 PSU", sku: "CM-MWE750-502", category: "power-supplies", brand: "Cooler Master",
    shortDesc: "750W 80+ Gold fully modular — headroom for upgrades.",
    description: "The Cooler Master MWE Gold V2 750W is a fully modular 80+ Gold power supply built for performance builds. Japanese capacitors ensure longevity, and the flat ribbon cables simplify cable management. Plenty of headroom for high-end GPUs.",
    price: 8499, compareAtPrice: 9999, stock: 12, rating: 4.6, ratingCount: 689,
    specs: [
      { key: "Wattage", value: "750W" },
      { key: "Efficiency", value: "80+ Gold" },
      { key: "Modular", value: "Fully modular" },
      { key: "Fan", value: "120mm HDB (fluid dynamic bearing)" },
      { key: "Protection", value: "OVP, OPP, SCP, UVP, OTP, OCP" },
      { key: "ATX Version", value: "ATX 3.0" },
      { key: "Warranty", value: "5 Years" },
    ],
  },
  {
    name: "Zebronics 550W SMPS Power Supply", sku: "ZB-550W-503", category: "power-supplies", brand: "Zebronics",
    shortDesc: "550W budget PSU — basic protection, 3-year warranty.",
    description: "The Zebronics 550W SMPS is a budget power supply for basic office and home PCs. It provides stable power for i3/Ryzen 3 builds with integrated graphics, with essential protections and a 3-year warranty.",
    price: 2299, compareAtPrice: 2799, stock: 35, rating: 3.9, ratingCount: 876,
    specs: [
      { key: "Wattage", value: "550W" },
      { key: "Efficiency", value: "80+" },
      { key: "Modular", value: "Non-modular" },
      { key: "Fan", value: "120mm" },
      { key: "Protection", value: "OVP, OPP, SCP" },
      { key: "ATX Version", value: "ATX 2.3" },
      { key: "Warranty", value: "3 Years" },
    ],
  },

  // ---- PC Cases ----
  {
    name: "Deepcool CC560 ARGB Mid-Tower Case", sku: "DC-CC560-601", category: "pc-cases", brand: "Deepcool",
    shortDesc: "ARGB mesh front panel, 4x 120mm fans included, tempered glass.",
    description: "The Deepcool CC560 ARGB is a great-value mid-tower with a mesh front panel and four pre-installed ARGB fans. A tempered glass side panel showcases your build, and tool-free panels make assembly quick.",
    price: 4499, compareAtPrice: 5499, stock: 18, rating: 4.5, ratingCount: 654,
    specs: [
      { key: "Type", value: "Mid-tower ATX" },
      { key: "Motherboard Support", value: "ATX / mATX / Mini-ITX" },
      { key: "Front Panel", value: "Mesh with ARGB" },
      { key: "Fans Included", value: "4x 120mm ARGB" },
      { key: "Radiator Support", value: "Up to 360mm front, 240mm top" },
      { key: "Side Panel", value: "Tempered glass" },
      { key: "GPU Clearance", value: "Up to 380mm" },
    ],
  },
  {
    name: "NZXT H5 Flow RGB Mid-Tower Case", sku: "NZ-H5FLOW-602", category: "pc-cases", brand: "NZXT",
    shortDesc: "Premium airflow-focused case with 2x 120mm RGB fans.",
    description: "The NZXT H5 Flow is designed around airflow, featuring a perforated front panel and a cable-bar channel that cleans up the build interior. Two pre-installed 120mm RGB fans and tool-free tempered glass side panel make it a showcase piece.",
    price: 12999, compareAtPrice: 14999, stock: 7, rating: 4.7, ratingCount: 312,
    specs: [
      { key: "Type", value: "Mid-tower ATX" },
      { key: "Motherboard Support", value: "ATX / mATX / Mini-ITX" },
      { key: "Front Panel", value: "Perforated steel" },
      { key: "Fans Included", value: "2x 120mm RGB" },
      { key: "Radiator Support", value: "Up to 360mm front / 280mm top" },
      { key: "Side Panel", value: "Tempered glass" },
      { key: "GPU Clearance", value: "Up to 365mm" },
    ],
  },
  {
    name: "Cooler Master MasterBox Q300L Case", sku: "CM-Q300L-603", category: "pc-cases", brand: "Cooler Master",
    shortDesc: "Compact mATX case — perforated front, magnetic dust filter.",
    description: "The Cooler Master MasterBox Q300L is a compact mATX case that fits builds into smaller spaces. A perforated front panel maximises airflow, while a magnetic front dust filter keeps internals clean. Supports up to 280mm radiators.",
    price: 3499, compareAtPrice: 4199, stock: 22, rating: 4.3, ratingCount: 489,
    specs: [
      { key: "Type", value: "Micro-tower mATX" },
      { key: "Motherboard Support", value: "mATX / Mini-ITX" },
      { key: "Front Panel", value: "Perforated" },
      { key: "Fans Included", value: "2x 120mm" },
      { key: "Radiator Support", value: "Up to 280mm front" },
      { key: "Side Panel", value: "Tempered glass" },
      { key: "GPU Clearance", value: "Up to 295mm" },
    ],
  },

  // ---- Cooling ----
  {
    name: "Deepcool AK400 CPU Air Cooler", sku: "DC-AK400-701", category: "cooling", brand: "Deepcool",
    shortDesc: "Single-tower air cooler — quiet 120mm fan, AM5/LGA1700 ready.",
    description: "The Deepcool AK400 is a compact single-tower CPU cooler that tames heat from mainstream processors. Its asymmetrical aluminium fins and a quiet 120mm FDB fan keep temperatures low without the bulk of dual-tower coolers. Supports Intel LGA1700 and AMD AM5 out of the box.",
    price: 3299, compareAtPrice: 3999, stock: 25, rating: 4.6, ratingCount: 1123,
    specs: [
      { key: "Type", value: "Single-tower air cooler" },
      { key: "Sockets", value: "Intel LGA1700/1200/115x, AMD AM5/AM4" },
      { key: "Fan", value: "1x 120mm FDB (up to 1850 RPM)" },
      { key: "Noise", value: "Up to 28 dBA" },
      { key: "TDP Rating", value: "Up to 220W" },
      { key: "Height", value: "155mm" },
    ],
  },
  {
    name: "Cooler Master Hyper 212 EVO V2 Cooler", sku: "CM-H212EVO-702", category: "cooling", brand: "Cooler Master",
    shortDesc: "Legendary budget air cooler — direct-touch heatpipes.",
    description: "The Hyper 212 EVO V2 is the cooler that proved a budget heatsink can outperform stock coolers many times its price. Four direct-touch heatpipes, a quiet 120mm fan and broad socket support make it the go-to choice for budget gaming builds.",
    price: 2199, compareAtPrice: 2799, stock: 31, rating: 4.5, ratingCount: 2109,
    specs: [
      { key: "Type", value: "Single-tower air cooler" },
      { key: "Sockets", value: "Intel LGA1700/1200/115x, AMD AM5/AM4" },
      { key: "Fan", value: "1x 120mm (up to 2000 RPM)" },
      { key: "Noise", value: "Up to 26 dBA" },
      { key: "TDP Rating", value: "Up to 180W" },
      { key: "Height", value: "159mm" },
    ],
  },
  {
    name: "Corsair iCUE H100i RGB 240mm AIO Cooler", sku: "CS-H100I-703", category: "cooling", brand: "Corsair",
    shortDesc: "240mm liquid cooler with iCUE RGB and Commander Core controller.",
    description: "The Corsair iCUE H100i RGB combines a 240mm radiator with a high-performance cold plate and magnetic levitation RGB fans. The Commander Core controller handles fan and pump curves while syncing lighting with iCUE software — ideal for clean builds that want liquid cooling looks.",
    price: 10499, compareAtPrice: 12499, stock: 9, rating: 4.7, ratingCount: 567,
    specs: [
      { key: "Type", value: "240mm all-in-one liquid cooler" },
      { key: "Sockets", value: "Intel LGA1700/1200/115x, AMD AM5/AM4" },
      { key: "Fans", value: "2x 120mm RGB (up to 2400 RPM)" },
      { key: "Pump", value: "Magnetic levitation, up to 2400 RPM" },
      { key: "Noise", value: "Up to 31 dBA" },
      { key: "Radiator", value: "240mm, 27mm thick" },
      { key: "Software", value: "Corsair iCUE" },
    ],
  },

  // ---- Monitors ----
  {
    name: "LG 24MP400 24\" FHD IPS Monitor", sku: "LG-24MP400-801", category: "monitors", brand: "LG",
    shortDesc: "24\" Full HD IPS — 100Hz, HDR10, HDMI + VGA.",
    description: "The LG 24MP400 is a popular 24-inch Full HD IPS monitor with a 100Hz refresh rate and HDR10 support. Its three-side virtually borderless design looks sleek on any desk, and HDMI + VGA connectivity covers all your devices.",
    price: 11999, compareAtPrice: 13999, stock: 15, featured: true, rating: 4.4, ratingCount: 2341,
    specs: [
      { key: "Panel", value: "23.8\" IPS, Full HD (1920x1080)" },
      { key: "Refresh Rate", value: "100 Hz" },
      { key: "Brightness", value: "250 nits (typ), HDR10" },
      { key: "Response Time", value: "5ms (GTG)" },
      { key: "Ports", value: "1x HDMI, 1x VGA, 1x Audio out" },
      { key: "Stand", value: "Height & tilt adjustable" },
      { key: "VESA", value: "100x100mm" },
    ],
  },
  {
    name: "Dell P2422H 24\" FHD Monitor", sku: "DL-P2422H-802", category: "monitors", brand: "Dell",
    shortDesc: "24\" IPS Full HD — ComfortView Plus, HDMI + DP.",
    description: "The Dell P2422H is a dependable 24-inch FHD IPS monitor with Dell's ComfortView Plus blue-light reduction. Slim bezels, height-adjustable stand and dual inputs (HDMI + DisplayPort) make it a great office and home choice.",
    price: 10499, compareAtPrice: 12499, stock: 19, rating: 4.3, ratingCount: 1654,
    specs: [
      { key: "Panel", value: "23.8\" IPS, Full HD (1920x1080)" },
      { key: "Refresh Rate", value: "75 Hz" },
      { key: "Brightness", value: "250 nits" },
      { key: "Response Time", value: "5ms (GTG)" },
      { key: "Ports", value: "1x HDMI, 1x DisplayPort, VGA" },
      { key: "Stand", value: "Height, tilt, swivel adjustable" },
      { key: "VESA", value: "100x100mm" },
    ],
  },
  {
    name: "Samsung Odyssey G5 27\" 165Hz Curved Gaming Monitor", sku: "SM-ODG5-803", category: "monitors", brand: "Samsung",
    shortDesc: "27\" 1000R curved VA — 165Hz, 1ms, FreeSync Premium.",
    description: "The Samsung Odyssey G5 wraps you in a 1000R curved VA panel with a 165Hz refresh rate and 1ms response time. Quantum Dot colour and HDR10 support produce rich, vibrant images, while FreeSync Premium eliminates tearing for smooth competitive gameplay.",
    price: 21999, compareAtPrice: 26999, stock: 10, featured: true, rating: 4.6, ratingCount: 987,
    specs: [
      { key: "Panel", value: "27\" VA, Full HD (1920x1080), 1000R curved" },
      { key: "Refresh Rate", value: "165 Hz" },
      { key: "Brightness", value: "250 nits, HDR10" },
      { key: "Response Time", value: "1ms (MPRT)" },
      { key: "Ports", value: "2x HDMI, 1x DisplayPort" },
      { key: "Adaptive Sync", value: "FreeSync Premium" },
      { key: "Stand", value: "Height & tilt adjustable" },
    ],
  },
  {
    name: "ASUS TUF Gaming VG27AQ3A 27\" QHD Monitor", sku: "AS-VG27AQ3A-804", category: "monitors", brand: "ASUS",
    shortDesc: "27\" QHD Fast IPS — 180Hz, 1ms, ELMB sync.",
    description: "The ASUS TUF VG27AQ3A is a 27-inch QHD Fast IPS gaming monitor with a blistering 180Hz refresh rate (overclockable to 210Hz). Fast IPS technology delivers 1ms response times and wide viewing angles, while ELMB sync minimises motion blur. A superb 1440p esports and AAA gaming display.",
    price: 24999, compareAtPrice: 29999, stock: 8, rating: 4.7, ratingCount: 743,
    specs: [
      { key: "Panel", value: "27\" Fast IPS, QHD (2560x1440)" },
      { key: "Refresh Rate", value: "180 Hz (210 Hz OC)" },
      { key: "Brightness", value: "350 nits, DisplayHDR 400" },
      { key: "Response Time", value: "1ms (GTG)" },
      { key: "Ports", value: "2x HDMI 2.0, 1x DisplayPort 1.4, headphone jack" },
      { key: "Adaptive Sync", value: "G-Sync Compatible, FreeSync Premium" },
      { key: "Stand", value: "Height, tilt, swivel, pivot" },
    ],
  },
  {
    name: "BenQ GW2780 27\" FHD IPS Monitor", sku: "BQ-GW2780-805", category: "monitors", brand: "BenQ",
    shortDesc: "27\" IPS Full HD — eye-care tech, HDMI + DP + VGA.",
    description: "The BenQ GW2780 is a 27-inch FHD IPS monitor built around eye comfort. Brightness Intelligence Plus auto-adjusts to ambient light, while Low Blue Light and flicker-free technology reduce eye strain during long work sessions. Great for office and home use.",
    price: 14999, compareAtPrice: 16999, stock: 14, rating: 4.4, ratingCount: 876,
    specs: [
      { key: "Panel", value: "27\" IPS, Full HD (1920x1080)" },
      { key: "Refresh Rate", value: "60 Hz" },
      { key: "Brightness", value: "250 nits, Brightness Intelligence" },
      { key: "Response Time", value: "5ms (GTG)" },
      { key: "Ports", value: "HDMI, DisplayPort, VGA, headphone jack" },
      { key: "Eye Care", value: "Low Blue Light, Flicker-free, B.I.+" },
      { key: "Stand", value: "Height & tilt adjustable" },
    ],
  },

  // ---- Keyboards ----
  {
    name: "Logitech K120 Wired Keyboard", sku: "LG-K120-901", category: "keyboards", brand: "Logitech",
    shortDesc: "Spill-resistant membrane keyboard — plug and play USB.",
    description: "The Logitech K120 is a dependable wired keyboard with spill-resistant design and quiet, comfortable keys. Plug-and-play USB connectivity makes it ideal for offices, schools and home PCs.",
    price: 599, compareAtPrice: 799, stock: 80, rating: 4.2, ratingCount: 5674,
    specs: [
      { key: "Type", value: "Membrane" },
      { key: "Connection", value: "Wired USB" },
      { key: "Layout", value: "Full-size 104 keys" },
      { key: "Spill Resistant", value: "Yes" },
      { key: "Backlight", value: "No" },
      { key: "Compatibility", value: "Windows, macOS" },
    ],
  },
  {
    name: "Logitech MX Keys Wireless Keyboard", sku: "LG-MXKEYS-902", category: "keyboards", brand: "Logitech",
    shortDesc: "Low-profile wireless keyboard with backlight and multi-device pairing.",
    description: "The Logitech MX Keys is a premium low-profile wireless keyboard with spherically-dished keys, intelligent backlighting and Easy-Switch multi-device pairing. It works across Windows, macOS, iPad and Linux, and charges via USB-C.",
    price: 14999, compareAtPrice: 16999, stock: 11, featured: true, rating: 4.8, ratingCount: 1987,
    specs: [
      { key: "Type", value: "Low-profile scissor switch" },
      { key: "Connection", value: "Bluetooth / Logi Bolt, USB-C charging" },
      { key: "Layout", value: "Full-size" },
      { key: "Backlight", value: "White smart backlight" },
      { key: "Battery", value: "10 days (backlight on), 5 months (off)" },
      { key: "Multi-device", value: "3 devices (Easy-Switch)" },
    ],
  },
  {
    name: "Portronics Hydra 300 Gaming Keyboard", sku: "PT-HYDRA300-903", category: "keyboards", brand: "Portronics",
    shortDesc: "Rainbow LED backlit membrane gaming keyboard with multimedia keys.",
    description: "The Portronics Hydra 300 is a budget gaming keyboard with rainbow LED backlighting, 19 multimedia keys and spill-resistant design. Wired USB connectivity and anti-ghosting make it a solid entry point for gamers.",
    price: 999, compareAtPrice: 1299, stock: 42, rating: 4.0, ratingCount: 2134,
    specs: [
      { key: "Type", value: "Membrane gaming" },
      { key: "Connection", value: "Wired USB" },
      { key: "Layout", value: "Full-size 104 keys + multimedia" },
      { key: "Backlight", value: "Rainbow LED" },
      { key: "Anti-ghosting", value: "19 keys" },
      { key: "Compatibility", value: "Windows" },
    ],
  },
  {
    name: "Zebronics MAX80 Mechanical Keyboard", sku: "ZB-MAX80-904", category: "keyboards", brand: "Zebronics",
    shortDesc: "Hot-swappable mechanical keyboard with RGB and aluminium top.",
    description: "The Zebronics MAX80 is an 80% layout mechanical keyboard with hot-swappable switches, RGB backlighting and a premium aluminium top plate. Its compact size frees up desk space while delivering a satisfying typing experience.",
    price: 2499, compareAtPrice: 3199, stock: 25, rating: 4.3, ratingCount: 876,
    specs: [
      { key: "Type", value: "Mechanical, hot-swappable" },
      { key: "Connection", value: "Wired USB / Bluetooth" },
      { key: "Layout", value: "80% (TKL)" },
      { key: "Backlight", value: "RGB per-key" },
      { key: "Switches", value: "Linear (replaceable)" },
      { key: "Build", value: "Aluminium top plate, ABS bottom" },
    ],
  },

  // ---- Mice ----
  {
    name: "Logitech M90 Wired Mouse", sku: "LG-M90-1001", category: "mice", brand: "Logitech",
    shortDesc: "Ambidextrous optical mouse — 1000 DPI, plug and play.",
    description: "The Logitech M90 is a simple, reliable wired optical mouse with 1000 DPI tracking and ambidextrous shape. Its comfortable symmetric design suits both left and right-handed users.",
    price: 649, compareAtPrice: 899, stock: 90, rating: 4.2, ratingCount: 6234,
    specs: [
      { key: "Sensor", value: "Optical, 1000 DPI" },
      { key: "Connection", value: "Wired USB" },
      { key: "Buttons", value: "3 (left, right, middle)" },
      { key: "Grip", value: "Ambidextrous" },
      { key: "Compatibility", value: "Windows, macOS" },
    ],
  },
  {
    name: "Logitech M185 Wireless Mouse", sku: "LG-M185-1002", category: "mice", brand: "Logitech",
    shortDesc: "Compact wireless mouse — 12-month battery, 1000 DPI.",
    description: "The Logitech M185 is a compact wireless mouse that runs up to 12 months on a single AA battery. Its small footprint suits laptops and travel, while 1000 DPI optical tracking handles everyday tasks precisely.",
    price: 899, compareAtPrice: 1199, stock: 65, rating: 4.3, ratingCount: 3456,
    specs: [
      { key: "Sensor", value: "Optical, 1000 DPI" },
      { key: "Connection", value: "Wireless 2.4GHz (USB nano receiver)" },
      { key: "Battery", value: "1x AA, up to 12 months" },
      { key: "Buttons", value: "3" },
      { key: "Grip", value: "Right-handed" },
    ],
  },
  {
    name: "Razer DeathAdder V3 Gaming Mouse", sku: "RZ-DA-V3-1003", category: "mice", brand: "Razer",
    shortDesc: "63g esports mouse — Focus Pro 30K sensor, 90h battery, HyperSpeed.",
    description: "The Razer DeathAdder V3 is a tournament-grade esports mouse weighing just 63 grams. The Focus Pro 30K optical sensor tracks with zero smoothing or acceleration, while HyperSpeed wireless delivers a 1000Hz polling rate with up to 90 hours of battery life.",
    price: 7999, compareAtPrice: 9999, stock: 14, featured: true, rating: 4.8, ratingCount: 876,
    specs: [
      { key: "Sensor", value: "Razer Focus Pro 30K Optical" },
      { key: "Max DPI", value: "30,000" },
      { key: "Polling Rate", value: "1000 Hz (HyperPolling 8000Hz supported)" },
      { key: "Weight", value: "63 g" },
      { key: "Connection", value: "HyperSpeed Wireless + USB-C wired" },
      { key: "Battery", value: "Up to 90 hours" },
      { key: "Switches", value: "Razer Optical (90M clicks)" },
    ],
  },
  {
    name: "Zebronics M60 Wireless Mouse", sku: "ZB-M60-1004", category: "mice", brand: "Zebronics",
    shortDesc: "2.4GHz wireless mouse with 1600 DPI and 18-month battery.",
    description: "The Zebronics M60 is an affordable wireless mouse with 1600 DPI sensor and up to 18 months of battery life. Plug-and-forget 2.4GHz connectivity keeps it ready whenever you are.",
    price: 549, compareAtPrice: 699, stock: 55, rating: 3.9, ratingCount: 1234,
    specs: [
      { key: "Sensor", value: "Optical, 1600 DPI" },
      { key: "Connection", value: "2.4GHz wireless" },
      { key: "Battery", value: "1x AA, up to 18 months" },
      { key: "Buttons", value: "3 + scroll" },
      { key: "Grip", value: "Ambidextrous" },
    ],
  },

  // ---- Headsets ----
  {
    name: "HyperX Cloud Stinger 2 Wired Headset", sku: "HX-STINGER2-1101", category: "headsets", brand: "HyperX",
    shortDesc: "Lightweight 90° rotating ear cups, 50mm drivers — great for gaming.",
    description: "The HyperX Cloud Stinger 2 is a lightweight wired gaming headset with 50mm drivers, 90-degree rotating ear cups and a convenient flip-to-mute mic. DTS Headphone:X support delivers virtual surround sound for positional audio in games.",
    price: 3499, compareAtPrice: 4299, stock: 27, rating: 4.5, ratingCount: 2109,
    specs: [
      { key: "Driver", value: "50mm neodymium" },
      { key: "Impedance", value: "32 Ω" },
      { key: "Frequency Response", value: "20Hz – 20kHz" },
      { key: "Microphone", value: "Noise-cancelling, flip-to-mute" },
      { key: "Connection", value: "3.5mm + USB audio extender" },
      { key: "Weight", value: "275 g" },
      { key: "Surround", value: "DTS Headphone:X virtual 7.1" },
    ],
  },
  {
    name: "Logitech H390 Wired Headset", sku: "LG-H390-1102", category: "headsets", brand: "Logitech",
    shortDesc: "Noise-cancelling mic, comfortable leatherette pads — calls and music.",
    description: "The Logitech H390 is an affordable wired headset with a noise-cancelling boom mic and soft leatherette ear pads. Rotating earcups and in-line controls make it comfortable for long calls and casual listening.",
    price: 2799, compareAtPrice: 3299, stock: 33, rating: 4.3, ratingCount: 1543,
    specs: [
      { key: "Driver", value: "30mm" },
      { key: "Frequency Response", value: "20Hz – 20kHz" },
      { key: "Microphone", value: "Noise-cancelling boom, in-line mute" },
      { key: "Connection", value: "3.5mm (4-pole)" },
      { key: "Comfort", value: "Rotating earcups, leatherette pads" },
      { key: "Compatibility", value: "PC, mobile, consoles" },
    ],
  },
  {
    name: "boAt Rockerz 550 Bluetooth Headset", sku: "BT-RZ550-1103", category: "headsets", brand: "boAt",
    shortDesc: "On-ear wireless headset — 70h playback, dual pairing.",
    description: "The boAt Rockerz 550 is a wireless on-ear headset with an impressive 70-hour battery life. Bluetooth v5.3, dual pairing and 32mm drivers deliver solid sound for music and calls. ASAP charge gives 10 hours of playback in 10 minutes.",
    price: 1499, compareAtPrice: 1999, stock: 48, rating: 4.1, ratingCount: 8921,
    specs: [
      { key: "Type", value: "On-ear wireless" },
      { key: "Driver", value: "32mm" },
      { key: "Battery", value: "Up to 70 hours" },
      { key: "Charging", value: "Type-C, ASAP fast charge" },
      { key: "Bluetooth", value: "v5.3, dual pairing" },
      { key: "Microphone", value: "Yes, CVC noise cancellation" },
    ],
  },
  {
    name: "Sony WH-CH720N Wireless ANC Headphones", sku: "SY-CH720N-1104", category: "headsets", brand: "Sony",
    shortDesc: "Wireless ANC over-ear — 33h battery, multipoint, crystal clear calls.",
    description: "The Sony WH-CH720N offers premium wireless ANC at a mid-range price. Dual noise sensors and AI processing cut distractions, while 33 hours of battery life and multipoint connection keep you immersed all day. Comfortable fit makes them ideal for travel and work.",
    price: 14990, compareAtPrice: 19990, stock: 12, featured: true, rating: 4.7, ratingCount: 1234,
    specs: [
      { key: "Type", value: "Over-ear wireless" },
      { key: "ANC", value: "Dual noise sensor, AI-assisted" },
      { key: "Driver", value: "30mm" },
      { key: "Battery", value: "Up to 33 hours (ANC on)" },
      { key: "Bluetooth", value: "v5.2, multipoint" },
      { key: "Charging", value: "USB-C, quick charge 3min = 3h" },
      { key: "Weight", value: "192 g" },
    ],
  },

  // ---- Webcams ----
  {
    name: "Logitech C270 HD Webcam", sku: "LG-C270-1201", category: "webcams", brand: "Logitech",
    shortDesc: "720p HD webcam with auto light correction and noise reduction.",
    description: "The Logitech C270 is the world's best-selling webcam for a reason — reliable 720p HD video, automatic light correction and RightSound noise reduction. Works plug-and-play with every major video platform.",
    price: 2999, compareAtPrice: 3699, stock: 22, rating: 4.4, ratingCount: 6789,
    specs: [
      { key: "Resolution", value: "720p HD (1280x720)" },
      { key: "Frame Rate", value: "30 fps" },
      { key: "Field of View", value: "60°" },
      { key: "Features", value: "Auto light correction, RightSound mic" },
      { key: "Connection", value: "USB 2.0" },
      { key: "Mount", value: "Clip + tripod thread" },
      { key: "Compatibility", value: "Windows, macOS, ChromeOS" },
    ],
  },
  {
    name: "Lenovo 3000F 2K Webcam", sku: "LN-3000F-1202", category: "webcams", brand: "Lenovo",
    shortDesc: "2K QHD webcam with dual noise-cancelling mics and privacy shutter.",
    description: "The Lenovo 3000F captures crisp 2K QHD video with dual noise-cancelling microphones and AI-powered tracking. A physical privacy shutter gives you peace of mind when the camera is off.",
    price: 3999, compareAtPrice: 4999, stock: 16, rating: 4.2, ratingCount: 456,
    specs: [
      { key: "Resolution", value: "2K QHD (2560x1440)" },
      { key: "Frame Rate", value: "30 fps" },
      { key: "Field of View", value: "90°" },
      { key: "Features", value: "AI tracking, dual noise-cancelling mics" },
      { key: "Privacy", value: "Physical shutter" },
      { key: "Connection", value: "USB-C" },
    ],
  },
  {
    name: "EMEET C960 4K Webcam", sku: "EM-C960-1203", category: "webcams", brand: "EMEET",
    shortDesc: "4K ultra HD webcam — Sony sensor, autofocus, AI tracking.",
    description: "The EMEET C960 is a premium 4K webcam with a Sony STARVIS sensor for exceptional low-light performance. AI-powered auto-framing keeps you centred, and dual noise-cancelling mics deliver broadcast-quality audio for streaming and meetings.",
    price: 8999, compareAtPrice: 10999, stock: 8, rating: 4.6, ratingCount: 312,
    specs: [
      { key: "Resolution", value: "4K UHD (3840x2160)" },
      { key: "Frame Rate", value: "30 fps (4K), 60 fps (1080p)" },
      { key: "Field of View", value: "70°" },
      { key: "Features", value: "Sony STARVIS sensor, AI tracking, autofocus" },
      { key: "Microphone", value: "Dual omnidirectional, noise-cancelling" },
      { key: "Connection", value: "USB-C" },
    ],
  },

  // ---- Speakers ----
  {
    name: "Creative Pebble V3 2.0 Speakers", sku: "CR-PEBBLE3-1301", category: "speakers", brand: "Creative",
    shortDesc: "Compact 2.1 desktop speakers — USB-C audio, vivid bass.",
    description: "The Creative Pebble V3 is a pair of compact USB-C powered desktop speakers with surprisingly rich sound. Built-in bass radiators deliver punchy low-end, and RGB accents add flair to your setup. Plug and play on any device with USB-C audio.",
    price: 4499, compareAtPrice: 5499, stock: 19, rating: 4.5, ratingCount: 1678,
    specs: [
      { key: "Type", value: "2.0 desktop speakers" },
      { key: "Total RMS", value: "4W (2x2W)" },
      { key: "Inputs", value: "USB-C, Bluetooth 5.3, 3.5mm AUX" },
      { key: "Features", value: "Bass radiator, RGB accents" },
      { key: "Power", value: "USB-C powered" },
      { key: "Compatibility", value: "PC, laptop, phone, tablet" },
    ],
  },
  {
    name: "Logitech Z313 2.1 Speaker System", sku: "LG-Z313-1302", category: "speakers", brand: "Logitech",
    shortDesc: "2.1 speakers with wireless remote and 25W peak power.",
    description: "The Logitech Z313 2.1 system pairs two satellite speakers with a downward-firing subwoofer for a fuller soundstage. A wireless remote controls volume and bass, while RCA + 3.5mm inputs connect to TVs and PCs.",
    price: 3999, compareAtPrice: 4799, stock: 23, rating: 4.3, ratingCount: 2134,
    specs: [
      { key: "Type", value: "2.1 speaker system" },
      { key: "Total RMS", value: "25W peak (10W satellites + 15W sub)" },
      { key: "Inputs", value: "RCA, 3.5mm" },
      { key: "Remote", value: "Wireless volume + bass control" },
      { key: "Power", value: "AC adapter" },
      { key: "Compatibility", value: "PC, TV, consoles" },
    ],
  },
  {
    name: "boAt Stone 722 Bluetooth Speaker", sku: "BT-STONE722-1303", category: "speakers", brand: "boAt",
    shortDesc: "Portable Bluetooth speaker — 15h playtime, IPX5 water resistant.",
    description: "The boAt Stone 722 is a compact portable Bluetooth speaker with 15 hours of playtime and IPX5 water resistance. Its cylindrical design and strap make it easy to carry, while boAt's signature bass-heavy tuning delivers fun sound for outdoor use.",
    price: 1999, compareAtPrice: 2499, stock: 40, rating: 4.0, ratingCount: 6543,
    specs: [
      { key: "Type", value: "Portable Bluetooth speaker" },
      { key: "Output", value: "5W" },
      { key: "Battery", value: "Up to 15 hours" },
      { key: "Bluetooth", value: "v5.3" },
      { key: "Rating", value: "IPX5 water resistant" },
      { key: "Charging", value: "USB-C" },
    ],
  },

  // ---- Laptop Bags ----
  {
    name: "American Tourister Laptop Backpack 15.6\"", sku: "AT-BP15-1401", category: "laptop-bags", brand: "American Tourister",
    shortDesc: "Water-resistant 15.6\" laptop backpack with organizer compartments.",
    description: "The American Tourister 15.6\" laptop backpack offers padded protection for your laptop plus dedicated compartments for accessories, a tablet sleeve and water bottle. Water-resistant fabric and ergonomic shoulder straps make it ideal for daily commute and travel.",
    price: 1499, compareAtPrice: 1999, stock: 35, rating: 4.3, ratingCount: 3421,
    specs: [
      { key: "Laptop Size", value: "Fits up to 15.6\"" },
      { key: "Material", value: "Polyester, water-resistant" },
      { key: "Compartments", value: "Laptop, tablet, accessories, bottle" },
      { key: "Padding", value: "Padded laptop sleeve" },
      { key: "Dimensions", value: "48 x 31 x 18 cm" },
      { key: "Weight", value: "0.9 kg" },
    ],
  },
  {
    name: "Portronics Laptronics 15.6\" Laptop Bag", sku: "PT-LAP15-1402", category: "laptop-bags", brand: "Portronics",
    shortDesc: "Slim laptop messenger bag with shoulder strap and pockets.",
    description: "The Portronics Laptronics is a slim messenger-style laptop bag for 15.6-inch laptops. A padded compartment protects your device, while front and side pockets hold chargers and accessories. The adjustable shoulder strap makes carrying comfortable.",
    price: 1299, compareAtPrice: 1599, stock: 28, rating: 4.1, ratingCount: 876,
    specs: [
      { key: "Laptop Size", value: "Fits up to 15.6\"" },
      { key: "Material", value: "Polyester" },
      { key: "Style", value: "Messenger / sling" },
      { key: "Pockets", value: "Front organizer, side mesh" },
      { key: "Strap", value: "Adjustable padded shoulder strap" },
    ],
  },
  {
    name: "Lapcare Essential Laptop Sleeve 15.6\"", sku: "LP-ESS15-1403", category: "laptop-bags", brand: "Lapcare",
    shortDesc: "Slim neoprene sleeve — lightweight protection for 15.6\" laptops.",
    description: "The Lapcare Essential sleeve is a slim neoprene cover that protects your 15.6-inch laptop from scratches and light bumps. It slips easily into any bag and adds minimal bulk.",
    price: 1199, compareAtPrice: 1499, stock: 42, rating: 4.2, ratingCount: 1543,
    specs: [
      { key: "Laptop Size", value: "Fits up to 15.6\"" },
      { key: "Material", value: "Neoprene" },
      { key: "Style", value: "Zip-around sleeve" },
      { key: "Protection", value: "Scratch and bump resistant" },
      { key: "Weight", value: "0.25 kg" },
    ],
  },

  // ---- Chargers & Adapters ----
  {
    name: "HP 65W Blue USB-C Laptop Charger", sku: "HP-65WUC-1501", category: "chargers-adapters", brand: "HP",
    shortDesc: "Genuine HP 65W USB-C fast charger with detachable cable.",
    description: "This genuine HP 65W USB-C charger powers modern HP laptops, tablets and phones with fast charging. The detachable USB-C cable and compact design make it perfect for travel.",
    price: 1299, compareAtPrice: 1699, stock: 31, rating: 4.5, ratingCount: 2109,
    specs: [
      { key: "Output", value: "65W USB-C PD" },
      { key: "Input", value: "100-240V AC" },
      { key: "Cable", value: "Detachable USB-C, 1.8m" },
      { key: "Compatible", value: "HP laptops with USB-C charging" },
      { key: "Safety", value: "Over-current, over-voltage, short-circuit" },
    ],
  },
  {
    name: "Dell 65W Slim Laptop Adapter", sku: "DL-65W-1502", category: "chargers-adapters", brand: "Dell",
    shortDesc: "Dell 65W USB-C adapter — compact travel-friendly design.",
    description: "The Dell 65W USB-C adapter is a slim, travel-friendly charger for Dell laptops and USB-C devices. It supports USB Power Delivery for fast charging and folds flat for packing.",
    price: 1599, compareAtPrice: 1999, stock: 26, rating: 4.4, ratingCount: 1345,
    specs: [
      { key: "Output", value: "65W USB-C PD" },
      { key: "Input", value: "100-240V AC" },
      { key: "Design", value: "Slim, detachable cable" },
      { key: "Compatible", value: "Dell laptops with USB-C charging" },
      { key: "Safety", value: "Full protection suite" },
    ],
  },
  {
    name: "UGREEN 100W GaN 3-Port Charger", sku: "UG-100W-1503", category: "chargers-adapters", brand: "UGREEN",
    shortDesc: "100W GaN charger — 2x USB-C + 1x USB-A for laptop and phone.",
    description: "The UGREEN 100W GaN charger is a compact multi-port powerhouse. Its gallium nitride tech delivers 100W across two USB-C ports and 22.5W on USB-A — enough to fast-charge a laptop, phone and earbuds simultaneously.",
    price: 3999, compareAtPrice: 4999, stock: 18, rating: 4.7, ratingCount: 2341,
    specs: [
      { key: "Output", value: "100W total: 2x USB-C (65W+30W), 1x USB-A (22.5W)" },
      { key: "Technology", value: "GaN (gallium nitride)" },
      { key: "Input", value: "100-240V AC" },
      { key: "Ports", value: "2x USB-C, 1x USB-A" },
      { key: "Size", value: "Compact — smaller than standard 100W chargers" },
      { key: "Protocols", value: "PD 3.0, PPS, QC, SCP, AFC" },
    ],
  },
];

async function main() {
  console.log("Seeding database...");

  // Clean existing data (order matters due to relations)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productSpec.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();

  // Categories
  const categoryIdBySlug = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const parent = cat.parent ? categoryIdBySlug.get(cat.parent) : null;
    const created = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        parentId: parent ?? null,
        sortOrder: cat.sortOrder,
      },
    });
    categoryIdBySlug.set(cat.slug, created.id);
  }
  console.log(`Created ${CATEGORIES.length} categories`);

  // Brands
  const brandIdByName = new Map<string, string>();
  for (const name of BRANDS) {
    const brand = await prisma.brand.create({
      data: { name, slug: slugify(name) },
    });
    brandIdByName.set(name, brand.id);
  }
  console.log(`Created ${BRANDS.length} brands`);

  // Products
  for (const p of PRODUCTS) {
    const slug = p.slug ?? slugify(p.name);
    const categoryId = categoryIdBySlug.get(p.category)!;
    const brandId = brandIdByName.get(p.brand);
    const imageUrls = productImageUrls(p.category, slug);
    if (imageUrls.length === 0) imageUrls.push(`/images/categories/${p.category}.svg`);

    await prisma.product.create({
      data: {
        name: p.name,
        slug,
        sku: p.sku,
        shortDesc: p.shortDesc,
        description: p.description,
        price: p.price,
        compareAtPrice: p.compareAtPrice ?? null,
        stock: p.stock,
        featured: p.featured ?? false,
        active: true,
        rating: p.rating,
        ratingCount: p.ratingCount,
        categoryId,
        brandId: brandId ?? null,
        images: {
          create: imageUrls.map((url, i) => ({ url, alt: p.name, sortOrder: i })),
        },
        specs: {
          create: p.specs.map((s, i) => ({ ...s, sortOrder: i })),
        },
      },
    });
  }
  console.log(`Created ${PRODUCTS.length} products`);

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
