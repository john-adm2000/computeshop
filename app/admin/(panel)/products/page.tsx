import Link from "next/link";
import Image from "next/image";
import { formatINR, discountPercent } from "@/lib/format";
import { getAdminProducts } from "@/lib/admin-data";
import { ProductRowActions } from "@/components/product-row-actions";
import { adminUrl } from "@/lib/admin-path";
import { Plus } from "lucide-react";

export const metadata = { title: "Products" };
export const instant = false;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const { products, total, page, totalPages } = await getAdminProducts({
    q: sp.q,
    page: sp.page ? Number(sp.page) : 1,
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Products <span className="text-base font-normal text-gray-500">({total})</span>
        </h1>
        <div className="flex items-center gap-2">
          <form action={adminUrl("/products")} method="get" className="flex gap-2">
            <input
              type="search"
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder="Search name or SKU…"
              className="w-56 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
            <button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200">
              Search
            </button>
          </form>
          <Link
            href={adminUrl("/products/new")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" /> Add product
          </Link>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <th className="px-5 py-3">Product</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Price</th>
              <th className="px-5 py-3">Stock</th>
              <th className="px-5 py-3">Sold</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const discount = discountPercent(p.price, p.compareAtPrice);
              return (
                <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                        {p.images[0] && (
                          <Image src={p.images[0].url} alt={p.name} fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link href={adminUrl(`/products/${p.id}/edit`)} className="block max-w-[220px] truncate font-medium text-gray-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400">
                          {p.name}
                        </Link>
                        <p className="text-xs text-gray-500">{p.sku ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{p.category.name}</td>
                  <td className="px-5 py-3">
                    <span className="font-medium text-gray-900 dark:text-white">{formatINR(p.price)}</span>
                    {discount > 0 && (
                      <span className="ml-1.5 text-xs text-red-600 dark:text-red-400">-{discount}%</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold ${p.stock === 0 ? "text-red-600 dark:text-red-400" : p.stock <= 5 ? "text-yellow-600 dark:text-yellow-400" : "text-gray-900 dark:text-white"}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-500">{p._count.orderItems}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col gap-1">
                      <ProductRowActions productId={p.id} active={p.active} featured={p.featured} compact />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/product/${p.slug}`}
                        target="_blank"
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        View
                      </Link>
                      <Link
                        href={adminUrl(`/products/${p.id}/edit`)}
                        className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`${adminUrl("/products")}?page=${page - 1}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}`}
                className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                ← Prev
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`${adminUrl("/products")}?page=${page + 1}${sp.q ? `&q=${encodeURIComponent(sp.q)}` : ""}`}
                className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
