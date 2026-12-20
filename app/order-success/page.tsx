import type { Metadata } from "next";
import { OrderLookupForm } from "@/components/order-lookup";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Track Your Order",
  robots: { index: false, follow: false },
};

export default function OrderLookupPage() {
  return (
    <div className="w-full px-4 py-16 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Track Order" }]} />
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Enter the order number you received after placing your order.
        </p>
        <OrderLookupForm />
      </div>
    </div>
  );
}
