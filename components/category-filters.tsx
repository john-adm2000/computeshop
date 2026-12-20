"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";

export type FilterBrand = { id: string; name: string; slug: string; count: number };

const PRICE_RANGES = [
  { label: "Under ₹10,000", min: undefined, max: 10000 },
  { label: "₹10,000 – ₹25,000", min: 10000, max: 25000 },
  { label: "₹25,000 – ₹50,000", min: 25000, max: 50000 },
  { label: "₹50,000 – ₹1,00,000", min: 50000, max: 100000 },
  { label: "Above ₹1,00,000", min: 100000, max: undefined },
] as const;

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest First" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
];

export function CategoryFilters({
  brands,
  resultCount,
}: {
  brands: FilterBrand[];
  resultCount: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [brandDraft, setBrandDraft] = useState<string[]>(
    searchParams.getAll("brand")
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("min") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "featured");

  const pushParams = useCallback(
    (updates: Record<string, string | string[] | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        params.delete(key);
        if (value == null) continue;
        if (Array.isArray(value)) {
          for (const v of value) params.append(key, v);
        } else if (value !== "") {
          params.set(key, value);
        }
      }
      params.delete("page");
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `?${qs}` : "?", { scroll: false });
      });
    },
    [router, searchParams]
  );

  function toggleBrand(slug: string) {
    const next = brandDraft.includes(slug)
      ? brandDraft.filter((b) => b !== slug)
      : [...brandDraft, slug];
    setBrandDraft(next);
    pushParams({ brand: next.length ? next : null });
  }

  function clearAll() {
    setBrandDraft([]);
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
    startTransition(() => router.push("?", { scroll: false }));
  }

  return (
    <div className={isPending ? "opacity-60 transition-opacity" : "transition-opacity"}>
      {/* Sort + count */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          <span className="font-semibold text-gray-900 dark:text-white">{resultCount}</span>{" "}
          products found
        </p>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-gray-500 dark:text-gray-400">Sort by</span>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              pushParams({ sort: e.target.value === "featured" ? null : e.target.value });
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Brand filters */}
      {brands.length > 0 && (
        <fieldset className="mb-5">
          <legend className="mb-2 text-sm font-bold text-gray-900 dark:text-white">
            Brand
          </legend>
          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {brands.map((b) => (
              <label
                key={b.id}
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
              >
                <input
                  type="checkbox"
                  checked={brandDraft.includes(b.slug)}
                  onChange={() => toggleBrand(b.slug)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="flex-1">{b.name}</span>
                <span className="text-xs text-gray-400">({b.count})</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* Price filters */}
      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-bold text-gray-900 dark:text-white">
          Price
        </legend>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((r) => {
            const selected =
              (r.min == null ? minPrice === "" : Number(minPrice) === r.min) &&
              (r.max == null ? maxPrice === "" : Number(maxPrice) === r.max);
            return (
              <label
                key={r.label}
                className="flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300"
              >
                <input
                  type="radio"
                  name="price-range"
                  checked={selected}
                  onChange={() => {
                    setMinPrice(r.min?.toString() ?? "");
                    setMaxPrice(r.max?.toString() ?? "");
                    pushParams({
                      min: r.min?.toString() ?? null,
                      max: r.max?.toString() ?? null,
                    });
                  }}
                  className="h-4 w-4 border-gray-300 text-brand-600 focus:ring-brand-500"
                />
                {r.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {(brandDraft.length > 0 || minPrice || maxPrice || sort !== "featured") && (
        <button
          type="button"
          onClick={clearAll}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
