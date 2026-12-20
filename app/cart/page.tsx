import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Shopping Cart",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Cart" }]} />
      <h1 className="mb-6 text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
        Shopping Cart
      </h1>
      <CartView />
    </div>
  );
}
