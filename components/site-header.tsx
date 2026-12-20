"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCart } from "./cart-provider";
import { AccountLink } from "./account-link";
import { SITE } from "@/lib/constants";

type NavCategory = {
  id: string;
  name: string;
  slug: string;
  children: { id: string; name: string; slug: string }[];
};

export function SearchForm() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-xl" role="search">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search laptops, GPUs, monitors…"
        className="w-full rounded-l-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        aria-label="Search products"
      />
      <button
        type="submit"
        className="rounded-r-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Search
      </button>
    </form>
  );
}

function CartLink() {
  const { itemCount, hydrated } = useCart();
  return (
    <Link
      href="/cart"
      className="relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
    >
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
      </svg>
      <span className="hidden sm:inline">Cart</span>
      {hydrated && itemCount > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
}

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      {/* Announcement bar */}
      <div className="overflow-hidden bg-brand-700 text-white">
        <div className="animate-marquee flex whitespace-nowrap py-1.5 text-xs font-medium">
          {[0, 1].map((copy) => (
            <span key={copy} className="flex shrink-0">
              {[
                "Free shipping on orders over ₹999",
                "Cash on Delivery available across India",
                "No-cost EMI on select products",
                "1-year brand warranty on laptops & desktops",
                "Easy 7-day returns",
              ].map((t) => (
                <span key={t} className="mx-8 inline-flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-white/60" />
                  {t}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Main header */}
      <div className="flex w-full items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg font-black text-white">
            T
          </span>
          <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {SITE.name}
          </span>
        </Link>
        <div className="hidden flex-1 justify-center md:flex">
          <SearchForm />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            href="/search"
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 md:hidden"
            aria-label="Search"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </Link>
          <AccountLink />
          <CartLink />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchForm />
      </div>

      {/* Category nav */}
      <nav className="border-t border-gray-100 dark:border-gray-800" aria-label="Categories">
        <div className="flex w-full items-center gap-1 overflow-x-auto px-4 py-2 text-sm sm:px-6 lg:px-8">
          {categories.map((cat) => (
            <div key={cat.id} className="group relative shrink-0">
              <Link
                href={`/category/${cat.slug}`}
                className="block rounded-md px-3 py-1.5 font-medium text-gray-700 hover:bg-brand-50 hover:text-brand-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-brand-300"
              >
                {cat.name}
              </Link>
              {cat.children.length > 0 && (
                <div className="invisible absolute left-0 top-full z-50 w-52 rounded-lg border border-gray-200 bg-white py-2 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 dark:border-gray-700 dark:bg-gray-900">
                  {cat.children.map((child) => (
                    <Link
                      key={child.id}
                      href={`/category/${child.slug}`}
                      className="block px-4 py-1.5 text-sm text-gray-600 hover:bg-brand-50 hover:text-brand-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    >
                      {child.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <Link
            href="/search"
            className="ml-auto shrink-0 rounded-md px-3 py-1.5 font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-gray-800"
          >
            All Products →
          </Link>
        </div>
      </nav>
    </header>
  );
}
