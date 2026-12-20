import Image from "next/image";
import Link from "next/link";
import { formatINR, discountPercent } from "@/lib/format";
import type { ProductCard } from "@/lib/data";
import { Stars } from "./stars";
import { AddToCartButton } from "./add-to-cart";

export function ProductCardView({ product }: { product: ProductCard }) {
  const image = product.images[0]?.url ?? "/images/products/monitors/0.jpg";
  const discount = discountPercent(product.price, product.compareAtPrice);
  const outOfStock = product.stock <= 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-md border border-gray-200 bg-white transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square bg-white"
      >
        <Image
          src={image}
          alt={product.images[0]?.alt ?? product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover p-3 transition-transform group-hover:scale-105"
        />
        {outOfStock && (
          <span className="absolute right-2 top-2 rounded-sm bg-gray-700 px-2 py-0.5 text-[11px] font-semibold text-white">
            Sold Out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 px-3 pb-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
          {product.brand?.name ?? product.category.name}
        </p>
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 min-h-10 text-sm text-gray-800 hover:text-brand-600 dark:text-gray-200 dark:hover:text-brand-400"
        >
          {product.name}
        </Link>
        <Stars rating={product.rating} count={product.ratingCount} />
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice != null && product.compareAtPrice > product.price && (
            <>
              <span className="text-xs text-gray-400 line-through dark:text-gray-500">
                {formatINR(product.compareAtPrice)}
              </span>
              {discount > 0 && (
                <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                  {discount}% off
                </span>
              )}
            </>
          )}
        </div>
        <AddToCartButton
          product={product}
          label={outOfStock ? "Out of Stock" : "ADD"}
          className="mt-2 w-full !rounded-sm !px-3 !py-2 !text-xs !font-bold uppercase tracking-wide"
        />
      </div>
    </div>
  );
}
