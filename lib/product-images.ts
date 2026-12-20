import { readdirSync } from "node:fs";
import path from "node:path";

const PRODUCTS_IMG_DIR = path.join(process.cwd(), "public", "images", "products");

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Deterministically picks up to 2 product photos for a product based on its
 * category image pool in public/images/products/<categorySlug>/.
 * Server-side only (uses fs).
 */
export function productImageUrls(
  categorySlug: string,
  productSlug: string
): string[] {
  let files: string[] = [];
  try {
    files = readdirSync(path.join(PRODUCTS_IMG_DIR, categorySlug))
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort();
  } catch {
    return [];
  }
  if (files.length === 0) return [];

  const start = hash(productSlug) % files.length;
  const urls = [`/images/products/${categorySlug}/${files[start]}`];
  if (files.length > 1) {
    urls.push(`/images/products/${categorySlug}/${files[(start + 1) % files.length]}`);
  }
  return urls;
}
