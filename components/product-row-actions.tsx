"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleProductField, deleteProduct } from "@/lib/admin-actions";
import { adminUrl } from "@/lib/admin-path";

export function ProductRowActions({
  productId,
  active,
  featured,
  compact = false,
}: {
  productId: string;
  active: boolean;
  featured: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle(field: "active" | "featured") {
    startTransition(async () => {
      await toggleProductField(productId, field);
      router.refresh();
    });
  }

  function remove() {
    if (!confirm("Delete this product? Order history is preserved.")) return;
    startTransition(async () => {
      const res = await deleteProduct(productId);
      if (res.ok) router.push(adminUrl("/products"));
      else alert(res.error ?? "Delete failed");
    });
  }

  const btn = compact
    ? "rounded px-1.5 py-0.5 text-[10px] font-semibold"
    : "rounded px-2 py-1 text-xs font-semibold";

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-busy={pending}>
      <button
        onClick={() => toggle("active")}
        disabled={pending}
        className={`${btn} ${active ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300"}`}
        title={active ? "Active — click to deactivate" : "Inactive — click to activate"}
      >
        {active ? "Active" : "Hidden"}
      </button>
      <button
        onClick={() => toggle("featured")}
        disabled={pending}
        className={`${btn} ${featured ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" : "bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300"}`}
        title={featured ? "Featured — click to unfeature" : "Not featured — click to feature"}
      >
        {featured ? "Featured" : "Feature"}
      </button>
      {!compact && (
        <button
          onClick={remove}
          disabled={pending}
          className={`${btn} bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-300 dark:hover:bg-red-900/60`}
        >
          Delete
        </button>
      )}
    </div>
  );
}
