import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getTopCategories, getDealProducts, getFeaturedProducts, getNewArrivals } from "@/lib/data";
import { ProductCardView } from "@/components/product-card";
import { SITE, FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} — ${SITE.tagline}` },
  description: SITE.description,
  alternates: { canonical: "/" },
};

const PARENT_IMAGES: Record<string, string> = {
  computers: "/images/products/laptops/2.jpg",
  components: "/images/products/graphics-cards/0.jpg",
  monitors: "/images/products/monitors/0.jpg",
  peripherals: "/images/products/keyboards/0.jpg",
  accessories: "/images/products/laptop-bags/1.jpg",
};

const TRUST_ITEMS = [
  {
    title: "Free Shipping",
    desc: `On orders over ${formatINR(FREE_SHIPPING_THRESHOLD)}`,
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    ),
  },
  {
    title: "Cash on Delivery",
    desc: "Pay when your order arrives",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
    ),
  },
  {
    title: "Brand Warranty",
    desc: "1-year warranty on major products",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
    ),
  },
  {
    title: "Easy Returns",
    desc: "7-day easy return policy",
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
    ),
  },
];

export default async function HomePage() {
  const [categories, deals, featured, newArrivals] = await Promise.all([
    getTopCategories(),
    getDealProducts(8),
    getFeaturedProducts(8),
    getNewArrivals(8),
  ]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-600 text-white">
        <div className="grid items-center gap-8 px-6 py-12 sm:px-12 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">
              Big Tech. Small Prices.
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              Computers & Accessories, Delivered Across India
            </h1>
            <p className="mt-4 max-w-lg text-brand-100">
              Shop genuine laptops, desktops, PC components, monitors and
              peripherals from top brands — with free shipping, easy EMI and
              cash on delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/category/laptops"
                className="rounded-lg bg-white px-6 py-3 text-sm font-bold text-brand-700 transition hover:bg-brand-50"
              >
                Shop Laptops
              </Link>
              <Link
                href="/category/components"
                className="rounded-lg border-2 border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Build a PC
              </Link>
            </div>
          </div>
          <div className="relative hidden h-64 items-center justify-center lg:flex">
            <div className="relative h-56 w-56">
              <Image
                src="/images/products/laptops/2.jpg"
                alt="Laptops and computers"
                fill
                className="rounded-3xl object-cover shadow-2xl"
              />
            </div>
            <div className="absolute -right-4 top-4 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
              Up to 40% OFF
            </div>
            <div className="absolute -left-6 bottom-6 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur">
              Free Shipping ₹999+
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Shop by Category
          </h2>
          <Link href="/search" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
            View all products →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-brand-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={PARENT_IMAGES[cat.slug] ?? `/images/categories/${cat.slug}.svg`}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <div className="p-3 text-center">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {cat.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {cat.children.length} subcategories
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Deals */}
      {deals.length > 0 && (
        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Deals & Discounts
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Limited-time offers on top brands
              </p>
            </div>
            <Link href="/category/components" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
              Shop more →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {deals.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mt-12">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Featured Products
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {featured.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="mt-12">
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              New Arrivals
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {newArrivals.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Trust strip */}
      <section className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4" id="shipping">
        {TRUST_ITEMS.map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                {item.icon}
              </svg>
            </span>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">{item.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* EMI / payments note */}
      <section id="emi" className="mt-10 rounded-2xl border border-brand-200 bg-brand-50 p-6 dark:border-brand-900 dark:bg-brand-950/40">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Flexible Payments Coming Soon
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              UPI, credit/debit cards, net banking and no-cost EMI will be
              available shortly. For now, pay securely with Cash on Delivery.
            </p>
          </div>
          <Link
            href="/category/laptops"
            className="shrink-0 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
          >
            Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
}
