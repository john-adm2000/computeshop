import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./prisma";
import type { Prisma } from "@prisma/client";

export type CategoryWithChildren = Prisma.CategoryGetPayload<{
  include: { children: { orderBy: { sortOrder: "asc" } } };
}>;

export type ProductListItem = Prisma.ProductGetPayload<{
  include: { brand: true; images: true; category: true };
}>;

export type ProductDetail = Prisma.ProductGetPayload<{
  include: {
    brand: true;
    images: { orderBy: { sortOrder: "asc" } };
    specs: { orderBy: { sortOrder: "asc" } };
    category: { include: { parent: true } };
  };
}>;

export const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAtPrice: true,
  rating: true,
  ratingCount: true,
  stock: true,
  featured: true,
  brand: { select: { name: true, slug: true } },
  images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" as const }, take: 1 },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type ProductCard = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

const PAGE_SIZE = 24;

export type ProductQuery = {
  categorySlug?: string;
  q?: string;
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: "featured" | "price_asc" | "price_desc" | "newest" | "rating" | "discount";
  page?: number;
};

export async function getCategories(): Promise<CategoryWithChildren[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return prisma.category.findMany({
    include: { children: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getTopCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return prisma.category.findMany({
    where: { parentId: null },
    include: { children: { orderBy: { sortOrder: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });
}

async function getCategorySubtreeIds(slug: string): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  const category = await prisma.category.findUnique({
    where: { slug },
    include: { children: { include: { children: true } } },
  });
  if (!category) return [];
  const ids = [category.id];
  for (const child of category.children) {
    ids.push(child.id);
    for (const grandchild of child.children) ids.push(grandchild.id);
  }
  return ids;
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return prisma.category.findUnique({
    where: { slug },
    include: {
      parent: true,
      children: { orderBy: { sortOrder: "asc" } },
    },
  });
}

function buildWhere(query: ProductQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { active: true };

  if (query.categorySlug) {
    // resolved below via subtree ids
  }
  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { shortDesc: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
      { brand: { name: { contains: query.q, mode: "insensitive" } } },
    ];
  }
  if (query.brands?.length) {
    where.brand = { slug: { in: query.brands } };
  }
  if (query.minPrice != null || query.maxPrice != null) {
    where.price = {};
    if (query.minPrice != null) where.price.gte = query.minPrice;
    if (query.maxPrice != null) where.price.lte = query.maxPrice;
  }
  return where;
}

function buildOrderBy(sort?: ProductQuery["sort"]): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc":
      return [{ price: "asc" }];
    case "price_desc":
      return [{ price: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    case "rating":
      return [{ rating: "desc" }, { ratingCount: "desc" }];
    case "discount":
      return [{ compareAtPrice: { sort: "desc", nulls: "last" } }];
    default:
      return [{ featured: "desc" }, { rating: "desc" }, { createdAt: "desc" }];
  }
}

export async function getProducts(query: ProductQuery = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const where = buildWhere(query);
  if (query.categorySlug) {
    const ids = await getCategorySubtreeIds(query.categorySlug);
    if (ids.length === 0)
      return { products: [] as ProductCard[], total: 0, page: 1, pageCount: 0 };
    where.categoryId = { in: ids };
  }

  const page = Math.max(1, query.page ?? 1);
  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: productCardSelect,
      orderBy: buildOrderBy(query.sort),
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return {
    products,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return prisma.product.findFirst({
    where: { slug, active: true },
    include: {
      brand: true,
      images: { orderBy: { sortOrder: "asc" } },
      specs: { orderBy: { sortOrder: "asc" } },
      category: { include: { parent: true } },
    },
  });
}

export async function getFeaturedProducts(limit = 8): Promise<ProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return prisma.product.findMany({
    where: { active: true, featured: true },
    select: productCardSelect,
    orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getDealProducts(limit = 8): Promise<ProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return prisma.product.findMany({
    where: { active: true, compareAtPrice: { not: null } },
    select: productCardSelect,
    orderBy: [{ rating: "desc" }],
    take: limit,
  });
}

export async function getNewArrivals(limit = 8): Promise<ProductCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return prisma.product.findMany({
    where: { active: true },
    select: productCardSelect,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getRelatedProducts(productId: string, categoryId: string, limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return prisma.product.findMany({
    where: { active: true, categoryId, NOT: { id: productId } },
    select: productCardSelect,
    orderBy: [{ rating: "desc" }],
    take: limit,
  });
}

export async function getCategoryBrands(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const ids = await getCategorySubtreeIds(slug);
  if (ids.length === 0) return [];
  const rows = await prisma.product.groupBy({
    by: ["brandId"],
    where: { active: true, categoryId: { in: ids }, brandId: { not: null } },
    _count: { _all: true },
  });
  const brandIds = rows.map((r) => r.brandId!).filter(Boolean);
  const brands = await prisma.brand.findMany({
    where: { id: { in: brandIds } },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
  const countById = new Map(rows.map((r) => [r.brandId, r._count._all]));
  return brands.map((b) => ({ ...b, count: countById.get(b.id) ?? 0 }));
}

export async function getProductsByIds(ids: string[]) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  if (ids.length === 0) return [];
  return prisma.product.findMany({
    where: { id: { in: ids }, active: true },
    select: productCardSelect,
  });
}

export async function getAllProductSlugsForSitemap() {
  "use cache";
  cacheLife("days");
  cacheTag("products");
  return prisma.product.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
  });
}

export async function getAllCategorySlugsForSitemap() {
  "use cache";
  cacheLife("days");
  cacheTag("categories");
  return prisma.category.findMany({
    select: { slug: true, updatedAt: true },
  });
}
