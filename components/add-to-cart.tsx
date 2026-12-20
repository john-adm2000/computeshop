"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./cart-provider";
import type { ProductCard } from "@/lib/data";

export function AddToCartButton({
  product,
  qty = 1,
  className = "",
  label = "Add to Cart",
}: {
  product: ProductCard;
  qty?: number;
  className?: string;
  label?: string;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand?.name ?? null,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        image: product.images[0]?.url ?? null,
        stock: product.stock,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={outOfStock}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        added
          ? "bg-green-600 text-white"
          : "bg-brand-600 text-white hover:bg-brand-700"
      } ${className}`}
    >
      {outOfStock ? (
        "Out of Stock"
      ) : added ? (
        <>
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          Added
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function BuyNowButton({
  product,
  qty = 1,
  className = "",
}: {
  product: ProductCard;
  qty?: number;
  className?: string;
}) {
  const { addItem } = useCart();
  const router = useRouter();

  function handleBuy() {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand?.name ?? null,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        image: product.images[0]?.url ?? null,
        stock: product.stock,
      },
      qty
    );
    router.push("/checkout");
  }

  return (
    <button
      type="button"
      onClick={handleBuy}
      disabled={product.stock <= 0}
      className={`inline-flex items-center justify-center rounded-lg border-2 border-brand-600 px-4 py-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-800 ${className}`}
    >
      Buy Now
    </button>
  );
}
