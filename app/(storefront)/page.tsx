import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getTopCategories, getDealProducts, getFeaturedProducts, getNewArrivals } from "@/lib/data";
import { ProductCardView } from "@/components/product-card";
import { HeroCarousel, type HeroSlide } from "@/components/hero-carousel";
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

const HERO_SLIDES: HeroSlide[] = [
  {
    image: "/images/products/laptops/2.jpg",
    alt: "Laptops on sale",
    title: "Laptops & Desktops",
    subtitle: "Big Tech Days — Up to 40% OFF",
    cta: "Shop Now",
    href: "/category/laptops",
  },
  {
    image: "/images/products/graphics-cards/0.jpg",
    alt: "Graphics cards and PC components",
    title: "Build Your Dream PC",
    subtitle: "Components from top brands",
    cta: "Explore Components",
    href: "/category/components",
  },
  {
    image: "/images/products/monitors/0.jpg",
    alt: "Monitors and peripherals",
    title: "Monitors & Peripherals",
    subtitle: "Upgrade your setup",
    cta: "Shop Accessories",
    href: "/category/monitors",
  },
];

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

function SectionHeader({ title, href, linkLabel = "View All" }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
        <span className="h-5 w-1 rounded-sm bg-acc-500" />
        {title}
      </h2>
      {href && (
        <Link href={href} className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [categories, deals, featured, newArrivals] = await Promise.all([
    getTopCategories(),
    getDealProducts(10),
    getFeaturedProducts(10),
    getNewArrivals(10),
  ]);

  return (
    <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
      {/* Hero banner carousel */}
      <HeroCarousel slides={HERO_SLIDES} />

      {/* Category tiles — Flipkart style quick links */}
      <section className="mt-5">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-10">
          {categories.slice(0, 10).map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex flex-col items-center rounded-md border border-gray-200 bg-white px-2 py-3 text-center transition hover:border-brand-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="relative h-14 w-14">
                <Image
                  src={PARENT_IMAGES[cat.slug] ?? `/images/categories/${cat.slug}.svg`}
                  alt={cat.name}
                  fill
                  sizes="56px"
                  className="rounded-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs font-medium leading-tight text-gray-800 group-hover:text-brand-600 dark:text-gray-200 dark:group-hover:text-brand-400">
                {cat.name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Deals of the Day */}
      {deals.length > 0 && (
        <section className="mt-8">
          <SectionHeader title="Deals of the Day" href="/search" linkLabel="View All" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {deals.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mt-10">
          <SectionHeader title="Best of Computers" href="/category/laptops" linkLabel="View All" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {featured.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="mt-10">
          <SectionHeader title="New Arrivals" href="/search?sort=newest" linkLabel="View All" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {newArrivals.map((p) => (
              <ProductCardView key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Trust strip */}
      <section className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4" id="shipping">
        {TRUST_ITEMS.map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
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

      {/* Payments note */}
      <section id="emi" className="mt-10 rounded-md border border-brand-200 bg-brand-50 p-5 dark:border-brand-900 dark:bg-brand-950/40">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Flexible Payments Coming Soon
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              UPI, credit/debit cards, net banking and no-cost EMI will be
              available shortly. For now, pay securely with Cash on Delivery.
            </p>
          </div>
          <Link
            href="/category/laptops"
            className="shrink-0 rounded-sm bg-acc-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-acc-600"
          >
            Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
}
