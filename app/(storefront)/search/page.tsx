import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getProducts } from "@/lib/data";
import { ProductCardView } from "@/components/product-card";
import { Pagination } from "@/components/pagination";
import { SearchForm } from "@/components/site-header";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Search Products",
  description: `Search laptops, PC components, monitors, peripherals and accessories at ${SITE.name}.`,
  robots: { index: false, follow: true },
};

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = typeof sp.page === "string" ? Math.max(1, Number(sp.page) || 1) : 1;

  if (!q) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-gray-700">
        <p className="text-lg font-semibold text-gray-900 dark:text-white">
          Search our catalogue
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Enter a product name, brand or category above.
        </p>
        <div className="mx-auto mt-6 max-w-md">
          <SearchForm />
        </div>
      </div>
    );
  }

  const result = await getProducts({ q, page });
  const baseQuery = `q=${encodeURIComponent(q)}`;

  return (
    <div>
      <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
        <span className="font-semibold text-gray-900 dark:text-white">{result.total}</span>{" "}
        results for &ldquo;{q}&rdquo;
      </p>
      {result.products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-gray-700">
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            No results found for &ldquo;{q}&rdquo;
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Try a different keyword or browse our categories.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Continue Shopping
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
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Search" }]} />
      <h1 className="mb-6 text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
        Search
      </h1>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800"
              />
            ))}
          </div>
        }
      >
        <SearchResults searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
