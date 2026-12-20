import Link from "next/link";
import { SITE } from "@/lib/constants";

const year = new Date().getFullYear();

const SHOP_LINKS = [
  { label: "Laptops", href: "/category/laptops" },
  { label: "Desktops", href: "/category/desktops" },
  { label: "PC Components", href: "/category/components" },
  { label: "Graphics Cards", href: "/category/graphics-cards" },
  { label: "Monitors", href: "/category/monitors" },
  { label: "Peripherals", href: "/category/peripherals" },
];

const SUPPORT_LINKS = [
  { label: "Track Your Order", href: "/order-success" },
  { label: "Shipping & Delivery", href: "/#shipping" },
  { label: "Returns & Warranty", href: "/#returns" },
  { label: "EMI Options", href: "/#emi" },
  { label: "Contact Us", href: `mailto:${SITE.email}` },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
      <div className="grid w-full gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg font-black text-white">
              T
            </span>
            <span className="text-xl font-extrabold text-gray-900 dark:text-white">
              {SITE.name}
            </span>
          </div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            {SITE.tagline}. Genuine products, best prices and pan-India delivery.
          </p>
          <div className="mt-4 space-y-1 text-sm text-gray-600 dark:text-gray-400">
            <p>{SITE.email}</p>
            <p>{SITE.phone}</p>
            <p>{SITE.address}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white">
            Shop
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {SHOP_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-gray-600 hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white">
            Support
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {SUPPORT_LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="text-gray-600 hover:text-brand-600 dark:text-gray-400 dark:hover:text-brand-400">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 dark:text-white">
            We Accept
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {["UPI", "Credit / Debit Cards", "Net Banking", "Cash on Delivery", "EMI"].map((p) => (
              <span
                key={p}
                className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
              >
                {p}
              </span>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-500 dark:text-gray-500">
            Online payments (UPI, cards, net banking) are coming soon. Cash on
            Delivery is available on all orders.
          </p>
        </div>
      </div>

      <div className="border-t border-gray-200 py-4 dark:border-gray-800">
        <div className="flex w-full flex-col items-center justify-between gap-2 px-4 text-xs text-gray-500 dark:text-gray-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <p>
            Prices include all taxes. Free shipping over ₹999.
          </p>
        </div>
      </div>
    </footer>
  );
}
