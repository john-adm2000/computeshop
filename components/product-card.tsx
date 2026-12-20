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
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-lg dark:border-gray-800 dark:bg-gray-900">
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square bg-gray-50 dark:bg-gray-800"
      >
        <Image
          src={image}
          alt={product.images[0]?.alt ?? product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            {discount}% OFF
          </span>
        )}
        {outOfStock && (
          <span className="absolute right-2 top-2 rounded-md bg-gray-700 px-2 py-0.5 text-xs font-semibold text-white">
            Sold Out
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
          {product.brand?.name ?? product.category.name}
        </p>
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-brand-600 dark:text-gray-100 dark:hover:text-brand-400"
        >
          {product.name}
        </Link>
        <Stars rating={product.rating} count={product.ratingCount} />
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice != null && product.compareAtPrice > product.price && (
            <span className="text-sm text-gray-400 line-through dark:text-gray-500">
              {formatINR(product.compareAtPrice)}
            </span>
          )}
        </div>
        <AddToCartButton
          product={product}
          className="mt-2 w-full !px-3 !py-2 text-xs"
        />
      </div>
    </div>
  );
}
