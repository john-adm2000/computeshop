import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Checkout" }]} />
      <h1 className="mb-6 text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
        Checkout
      </h1>
      <CheckoutForm />
    </div>
  );
}
