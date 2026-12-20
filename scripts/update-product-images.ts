import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { productImageUrls } from "../lib/product-images";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const products = await prisma.product.findMany({
    select: { id: true, slug: true, name: true, category: { select: { slug: true } } },
  });

  let updated = 0;
  let skipped = 0;
  for (const p of products) {
    const urls = productImageUrls(p.category.slug, p.slug);
    if (urls.length === 0) {
      skipped++;
      continue;
    }
    await prisma.productImage.deleteMany({ where: { productId: p.id } });
    await prisma.productImage.createMany({
      data: urls.map((url, i) => ({ productId: p.id, url, alt: p.name, sortOrder: i })),
    });
    updated++;
  }
  console.log(`Updated ${updated} products, skipped ${skipped}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
