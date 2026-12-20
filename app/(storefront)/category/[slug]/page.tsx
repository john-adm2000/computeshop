import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getCategoryBySlug,
  getCategoryBrands,
  getProducts,
  type ProductQuery,
} from "@/lib/data";
import { ProductCardView } from "@/components/product-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CategoryFilters } from "@/components/category-filters";
import { Pagination } from "@/components/pagination";
import { SITE } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found" };

  const title = `Buy ${category.name} Online in India — Best Prices`;
  const description =
    category.description ??
    `Shop the latest ${category.name.toLowerCase()} online at ${SITE.name}. Best prices, genuine products, free shipping over ₹999 and cash on delivery across India.`;

  return {
    title,
    description,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      type: "website",
      url: `/category/${category.slug}`,
    },
  };
}

function parseList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function buildBaseQuery(sp: Record<string, string | string[] | undefined>): string {
  const params = new URLSearchParams();
  for (const brand of parseList(sp.brand)) params.append("brand", brand);
  if (typeof sp.min === "string" && sp.min) params.set("min", sp.min);
  if (typeof sp.max === "string" && sp.max) params.set("max", sp.max);
  if (typeof sp.sort === "string" && sp.sort && sp.sort !== "featured")
    params.set("sort", sp.sort);
  return params.toString();
}

async function CategoryContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const query: ProductQuery = {
    categorySlug: slug,
    brands: parseList(sp.brand).length ? parseList(sp.brand) : undefined,
    minPrice: typeof sp.min === "string" && sp.min ? Number(sp.min) : undefined,
    maxPrice: typeof sp.max === "string" && sp.max ? Number(sp.max) : undefined,
    sort:
      typeof sp.sort === "string" &&
      ["featured", "price_asc", "price_desc", "newest", "rating", "discount"].includes(sp.sort)
        ? (sp.sort as ProductQuery["sort"])
        : "featured",
    page: typeof sp.page === "string" ? Number(sp.page) : 1,
  };

  const [brands, result] = await Promise.all([
    getCategoryBrands(slug),
    getProducts(query),
  ]);

  const baseQuery = buildBaseQuery(sp);
  const crumbs = [
    ...(category.parent
      ? [{ label: category.parent.name, href: `/category/${category.parent.slug}` }]
      : []),
    { label: category.name },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/` },
      ...crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: c.label,
        ...(c.href ? { item: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}${c.href}` } : {}),
      })),
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={crumbs} />

      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
          {category.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {category.description ??
            `Shop the best ${category.name.toLowerCase()} online — genuine products, best prices and fast pan-India delivery.`}
        </p>
      </div>

      {category.children.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              href={`/category/${child.slug}`}
              className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-gray-700 hover:border-brand-500 hover:text-brand-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:text-brand-400"
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-60">
          <div className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-40">
            <h2 className="mb-1 text-sm font-bold text-gray-900 dark:text-white">
              Filters
            </h2>
            <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
              {result.total} products
            </p>
            <Suspense>
              <CategoryFilters brands={brands} resultCount={result.total} />
            </Suspense>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {result.products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-gray-700">
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                No products found
              </p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Try removing some filters or check back later.
              </p>
              <Link
                href={`/category/${slug}`}
                className="mt-4 inline-block rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {result.products.map((p) => (
                  <ProductCardView key={p.id} product={p} />
                ))}
              </div>
              <Pagination page={result.page} pageCount={result.pageCount} baseQuery={baseQuery} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800"
              />
            ))}
          </div>
        }
      >
        <CategoryContent params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
