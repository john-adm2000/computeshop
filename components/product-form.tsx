"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createProduct, updateProduct, type ProductFormInput } from "@/lib/admin-actions";
import { adminUrl } from "@/lib/admin-path";
import { slugify } from "@/lib/format";
import { Plus, Trash2, ArrowLeft } from "lucide-react";

type CategoryOption = { id: string; name: string; slug: string; parentId: string | null };
type BrandOption = { id: string; name: string };

type Spec = { key: string; value: string };

type Initial = {
  id?: string;
  name?: string;
  slug?: string;
  sku?: string | null;
  categoryId?: string;
  brandId?: string | null;
  price?: number;
  compareAtPrice?: number | null;
  stock?: number;
  shortDesc?: string | null;
  description?: string | null;
  featured?: boolean;
  active?: boolean;
  imageUrl?: string;
  specs?: Spec[];
};

export function ProductForm({
  mode,
  initial,
  categories,
  brands,
}: {
  mode: "create" | "edit";
  initial?: Initial;
  categories: CategoryOption[];
  brands: BrandOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [brandId, setBrandId] = useState(initial?.brandId ?? "");
  const [price, setPrice] = useState(initial?.price?.toString() ?? "");
  const [compareAtPrice, setCompareAtPrice] = useState(
    initial?.compareAtPrice?.toString() ?? ""
  );
  const [stock, setStock] = useState(initial?.stock?.toString() ?? "0");
  const [shortDesc, setShortDesc] = useState(initial?.shortDesc ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [active, setActive] = useState(initial?.active ?? true);
  const [specs, setSpecs] = useState<Spec[]>(initial?.specs?.length ? initial.specs : []);

  // Group categories for the select: parents first, then indented children
  const parents = categories.filter((c) => !c.parentId);
  const childrenOf = (pid: string) => categories.filter((c) => c.parentId === pid);

  function buildInput(): ProductFormInput {
    return {
      name,
      slug: slug.trim() || undefined,
      sku: sku.trim() || undefined,
      categoryId,
      brandId: brandId || undefined,
      price: Number(price),
      compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null,
      stock: Number(stock),
      shortDesc: shortDesc.trim() || undefined,
      description: description.trim() || undefined,
      featured,
      active,
      imageUrl: imageUrl.trim() || undefined,
      specs,
    };
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const input = buildInput();
    startTransition(async () => {
      const res =
        mode === "create"
          ? await createProduct(input)
          : await updateProduct(initial!.id!, input);
      if (res.ok) {
        router.push(adminUrl("/products"));
        router.refresh();
      } else {
        setError(res.error ?? "Save failed");
      }
    });
  }

  const inputCls =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-gray-700 dark:bg-gray-800 dark:text-white";
  const labelCls = "mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400";

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-5 lg:col-span-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Basic info</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelCls}>Product name *</label>
              <input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slug && mode === "create") setSlug("");
                }}
                className={inputCls}
                placeholder="e.g. ASUS Dual GeForce RTX 4060 8GB"
              />
            </div>
            <div>
              <label className={labelCls}>URL slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className={inputCls}
                placeholder={slugify(name) || "auto-generated"}
              />
              <p className="mt-1 text-xs text-gray-400">Leave blank to auto-generate.</p>
            </div>
            <div>
              <label className={labelCls}>SKU</label>
              <input value={sku} onChange={(e) => setSku(e.target.value)} className={inputCls} placeholder="e.g. AS-RTX4060-201" />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
                <option value="">Select category…</option>
                {parents.map((p) => (
                  <optgroup key={p.id} label={p.name}>
                    <option value={p.id}>{p.name}</option>
                    {childrenOf(p.id).map((c) => (
                      <option key={c.id} value={c.id}>
                        {"— "}{c.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Brand</label>
              <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className={inputCls}>
                <option value="">No brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Short description</label>
              <input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className={inputCls} placeholder="One-line summary shown on cards" />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Full description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} className={inputCls} placeholder="Detailed product description…" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Specifications</h2>
          <div className="mt-4 flex flex-col gap-2">
            {specs.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={s.key}
                  onChange={(e) => setSpecs(specs.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))}
                  placeholder="e.g. Memory"
                  className={inputCls}
                />
                <input
                  value={s.value}
                  onChange={(e) => setSpecs(specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                  placeholder="e.g. 16GB DDR5"
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setSpecs(specs.filter((_, j) => j !== i))}
                  className="shrink-0 rounded-lg border border-gray-300 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:hover:bg-red-900/20"
                  aria-label="Remove spec"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setSpecs([...specs, { key: "", value: "" }])}
              className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 hover:border-brand-400 hover:text-brand-600 dark:border-gray-700 dark:text-gray-400"
            >
              <Plus className="h-4 w-4" /> Add spec
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Pricing & stock</h2>
          <div className="mt-4 flex flex-col gap-4">
            <div>
              <label className={labelCls}>Price (₹) *</label>
              <input required type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Compare-at price (₹)</label>
              <input type="number" min="0" step="0.01" value={compareAtPrice} onChange={(e) => setCompareAtPrice(e.target.value)} className={inputCls} placeholder="MRP for discount badge" />
            </div>
            <div>
              <label className={labelCls}>Stock *</label>
              <input required type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} className={inputCls} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Media</h2>
          <div className="mt-4">
            <label className={labelCls}>Primary image URL</label>
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputCls} placeholder="/images/products/laptops/0.jpg" />
            <p className="mt-1 text-xs text-gray-400">Path under /public or a full https URL.</p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Visibility</h2>
          <div className="mt-4 flex flex-col gap-3">
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-600" />
              Active (visible in store)
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-600" />
              Featured (home page)
            </label>
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={pending}
            className="flex-1 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {pending ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
          </button>
          <Link
            href={adminUrl("/products")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <ArrowLeft className="h-4 w-4" /> Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}
