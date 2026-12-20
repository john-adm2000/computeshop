import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductBySlug, getRelatedProducts } from "@/lib/data";
import { formatINR, discountPercent } from "@/lib/format";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Stars } from "@/components/stars";
import { ProductCardView } from "@/components/product-card";
import { PdpActions } from "@/components/pdp-actions";
import { PdpGallery } from "@/components/pdp-gallery";
import { DeliveryCheck } from "@/components/delivery-check";
import { SITE, FREE_SHIPPING_THRESHOLD } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  const title = `${product.name} — Best Price in India`;
  const description =
    product.shortDesc ??
    `${product.name} at best price in India. Buy online at ${SITE.name} with free shipping and cash on delivery.`;
  const image = product.images[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${title} | ${SITE.name}`,
      description,
      type: "website",
      url: `/product/${product.slug}`,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.id, product.categoryId, 4);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const image = product.images[0]?.url ?? "/images/products/monitors/0.jpg";
  const discount = discountPercent(product.price, product.compareAtPrice);
  const inStock = product.stock > 0;

  const crumbs = [
    ...(product.category.parent
      ? [{ label: product.category.parent.name, href: `/category/${product.category.parent.slug}` }]
      : []),
    { label: product.category.name, href: `/category/${product.category.slug}` },
    { label: product.name },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.shortDesc ?? product.description?.slice(0, 300) ?? undefined,
        sku: product.sku ?? undefined,
        image: `${siteUrl}${image}`,
        brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
        category: product.category.name,
        offers: {
          "@type": "Offer",
          url: `${siteUrl}/product/${product.slug}`,
          priceCurrency: "INR",
          price: product.price,
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: SITE.name },
        },
        ...(product.ratingCount > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: product.rating,
                reviewCount: product.ratingCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          ...crumbs.map((c, i) => ({
            "@type": "ListItem",
            position: i + 2,
            name: c.label,
            ...(c.href ? { item: `${siteUrl}${c.href}` } : {}),
          })),
        ],
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image gallery */}
        <PdpGallery
          images={product.images.map((img) => ({ url: img.url, alt: img.alt }))}
          productName={product.name}
        />

        {/* Info */}
        <div>
          {product.brand && (
            <Link
              href={`/search?q=${encodeURIComponent(product.brand.name)}`}
              className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              {product.brand.name}
            </Link>
          )}
          <h1 className="mt-1 text-xl font-bold leading-snug text-gray-900 dark:text-white sm:text-2xl">
            {product.name}
          </h1>
          <div className="mt-2">
            <Stars rating={product.rating} count={product.ratingCount} />
          </div>

          {/* Price block — Flipkart style */}
          <div className="mt-4 border-b border-gray-200 pb-4 dark:border-gray-800">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice != null && product.compareAtPrice > product.price && (
                <span className="text-base text-gray-400 line-through dark:text-gray-500">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="text-base font-bold text-green-600 dark:text-green-400">
                  {discount}% off
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {product.compareAtPrice != null && product.compareAtPrice > product.price
                ? `You save ${formatINR(product.compareAtPrice - product.price)} · `
                : ""}
              Inclusive of all taxes
            </p>
          </div>

          <p
            className={`mt-3 text-sm font-semibold ${inStock ? "text-green-600" : "text-red-600"}`}
          >
            {inStock
              ? product.stock <= 10
                ? `Only ${product.stock} left in stock`
                : "In Stock — Ready to ship"
              : "Out of Stock"}
          </p>

          {/* Offers */}
          <div className="mt-4 rounded-md border border-gray-200 p-4 dark:border-gray-800">
            <p className="text-sm font-bold text-gray-900 dark:text-white">Available offers</p>
            <ul className="mt-2 space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
              <li className="flex gap-2">
                <span className="font-bold text-brand-600">•</span>
                Bank Offer — 10% instant discount up to ₹1,000 on select debit/credit cards
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-brand-600">•</span>
                Free shipping on orders over ₹{FREE_SHIPPING_THRESHOLD.toLocaleString("en-IN")}
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-brand-600">•</span>
                No-cost EMI available on orders above ₹5,000
              </li>
            </ul>
          </div>

          {product.shortDesc && (
            <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {product.shortDesc}
            </p>
          )}

          <div className="mt-5">
            <PdpActions
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                brand: product.brand?.name ?? null,
                price: product.price,
                compareAtPrice: product.compareAtPrice,
                image: product.images[0]?.url ?? null,
                stock: product.stock,
              }}
            />
          </div>

          <DeliveryCheck />

          {/* Highlights */}
          <div className="mt-5 space-y-2 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm dark:border-gray-800 dark:bg-gray-900">
            {[
              `Free shipping on orders over ₹999`,
              `Cash on Delivery available`,
              `1-year brand warranty`,
              `Easy 7-day returns`,
            ].map((t) => (
              <p key={t} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <svg className="h-4 w-4 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                {t}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Specs */}
      {product.specs.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            Specifications
          </h2>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-sm">
              <tbody>
                {product.specs.map((spec, i) => (
                  <tr
                    key={spec.id}
                    className={i % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800/50"}
                  >
                    <td className="w-1/3 px-4 py-3 font-medium text-gray-700 dark:text-gray-300">
                      {spec.key}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Description */}
      {product.description && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
            About this product
          </h2>
          <div className="prose prose-sm max-w-none text-gray-600 dark:text-gray-400">
            {product.description.split("\n").map((para, i) => (
              <p key={i} className="mb-3 leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-xl font-bold text-gray-900 dark:text-white">
            Related Products
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {related.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-2xl bg-gray-100 dark:bg-gray-800" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
              <div className="h-10 w-1/3 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
              <div className="h-24 animate-pulse rounded bg-gray-100 dark:bg-gray-800" />
            </div>
          </div>
        }
      >
        <ProductContent params={props.params} />
      </Suspense>
    </div>
  );
}
