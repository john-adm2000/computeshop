"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";
import { useRouter } from "next/navigation";

export type PdpProduct = {
  id: string;
  slug: string;
  name: string;
  brand?: string | null;
  price: number;
  compareAtPrice?: number | null;
  image?: string | null;
  stock: number;
};

export function PdpActions({ product }: { product: PdpProduct }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 10;

  function cartPayload() {
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand ?? null,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? null,
      image: product.image ?? null,
      stock: product.stock,
    };
  }

  function handleAdd() {
    addItem(cartPayload(), qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  function handleBuy() {
    addItem(cartPayload(), qty);
    router.push("/checkout");
  }

  return (
    <div>
      {/* Qty selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Qty:</span>
        <div className="flex items-center rounded-lg border border-gray-300 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-lg font-bold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-semibold">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            disabled={qty >= product.stock}
            className="px-3 py-2 text-lg font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        {lowStock && (
          <span className="text-sm font-semibold text-red-600">Only {product.stock} left!</span>
        )}
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className={`flex-1 rounded-lg px-6 py-3.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            added ? "bg-green-600 text-white" : "bg-brand-600 text-white hover:bg-brand-700"
          }`}
        >
          {outOfStock ? "Out of Stock" : added ? "✓ Added to Cart" : "Add to Cart"}
        </button>
        <button
          type="button"
          onClick={handleBuy}
          disabled={outOfStock}
          className="flex-1 rounded-lg border-2 border-brand-600 px-6 py-3.5 text-sm font-bold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-800"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
