"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./cart-provider";
import { formatINR } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_CHARGE } from "@/lib/constants";

export function CartView() {
  const { items, hydrated, updateQty, removeItem, subtotal } = useCart();

  if (!hydrated) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-gray-700">
        <svg className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
        </svg>
        <p className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
          Your cart is empty
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Browse our catalogue and add something you like.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_CHARGE;
  const mrpSubtotal = items.reduce(
    (s, i) => s + (i.compareAtPrice && i.compareAtPrice > i.price ? i.compareAtPrice : i.price) * i.qty,
    0
  );
  const savings = mrpSubtotal - subtotal;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            <Link
              href={`/product/${item.slug}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-800"
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                  No image
                </div>
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={`/product/${item.slug}`}
                className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-brand-600 dark:text-gray-100 dark:hover:text-brand-400"
              >
                {item.name}
              </Link>
              {item.brand && (
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{item.brand}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center rounded-lg border border-gray-300 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => updateQty(item.productId, item.qty - 1)}
                    className="px-3 py-1.5 text-sm font-bold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.productId, item.qty + 1)}
                    disabled={item.qty >= item.stock}
                    className="px-3 py-1.5 text-sm font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 dark:text-gray-300 dark:hover:bg-gray-800"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-base font-bold text-gray-900 dark:text-white">
                    {formatINR(item.price * item.qty)}
                  </p>
                  {item.compareAtPrice != null && item.compareAtPrice > item.price && (
                    <p className="text-xs text-gray-400 line-through">
                      {formatINR(item.compareAtPrice * item.qty)}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => removeItem(item.productId)}
              className="self-start text-sm text-red-500 hover:text-red-700"
              aria-label={`Remove ${item.name}`}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Price details — Flipkart style */}
      <div className="h-fit rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-40">
        <h2 className="text-base font-bold uppercase tracking-wide text-gray-900 dark:text-white">Price Details</h2>
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-600 dark:text-gray-400">Price ({items.reduce((s, i) => s + i.qty, 0)} items)</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{formatINR(mrpSubtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-600 dark:text-gray-400">Discount</dt>
            <dd className="font-medium text-green-600 dark:text-green-400">
              {savings > 0 ? `-${formatINR(savings)}` : formatINR(0)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-600 dark:text-gray-400">Delivery Charges</dt>
            <dd className="font-medium text-gray-900 dark:text-white">
              {shipping === 0 ? (
                <span className="text-green-600">FREE</span>
              ) : (
                formatINR(shipping)
              )}
            </dd>
          </div>
          {shipping > 0 && (
            <p className="rounded-sm bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
              Add {formatINR(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping
            </p>
          )}
          <div className="flex justify-between border-t border-dashed border-gray-200 pt-3 dark:border-gray-700">
            <dt className="font-bold text-gray-900 dark:text-white">Total Amount</dt>
            <dd className="text-lg font-extrabold text-gray-900 dark:text-white">
              {formatINR(subtotal + shipping)}
            </dd>
          </div>
        </dl>
        <Link
          href="/checkout"
          className="mt-5 block rounded-sm bg-acc-500 py-3.5 text-center text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-acc-600"
        >
          Place Order
        </Link>
        <Link
          href="/"
          className="mt-3 block text-center text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Continue shopping
        </Link>
        <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
          Cash on Delivery available · Secure checkout
        </p>
      </div>
    </div>
  );
}
