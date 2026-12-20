import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOrderByNumber } from "@/lib/orders";
import { formatINR } from "@/lib/format";
import { Breadcrumbs } from "@/components/breadcrumbs";

export const metadata: Metadata = {
  title: "Order Confirmed",
  robots: { index: false, follow: false },
};

const statusLabel: Record<string, string> = {
  PENDING: "Order Received",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

async function OrderContent({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber.toUpperCase());
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center dark:border-green-900 dark:bg-green-950/40">
        <svg className="mx-auto h-14 w-14 text-green-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <h1 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">
          Order Placed Successfully!
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Thank you, {order.customerName}. Your order{" "}
          <span className="font-bold text-gray-900 dark:text-white">{order.orderNumber}</span>{" "}
          has been received.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-white px-3 py-1 text-gray-700 ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700">
            Order: {statusLabel[order.status] ?? order.status}
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-gray-700 ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700">
            Payment: Cash on Delivery
          </span>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">Order Items</h2>
        <ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-800">
                {item.image && (
                  <Image src={item.image} alt={item.name} fill sizes="56px" className="object-contain p-1" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                {item.product?.slug ? (
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="line-clamp-2 text-sm font-medium text-gray-900 hover:text-brand-600 dark:text-gray-100 dark:hover:text-brand-400"
                  >
                    {item.name}
                  </Link>
                ) : (
                  <p className="line-clamp-2 text-sm font-medium text-gray-900 dark:text-gray-100">
                    {item.name}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Qty: {item.quantity} × {formatINR(item.price)}
                </p>
              </div>
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                {formatINR(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm dark:border-gray-800">
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Subtotal</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{formatINR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Shipping</dt>
            <dd className="font-medium text-gray-900 dark:text-white">
              {order.shippingCharge === 0 ? "FREE" : formatINR(order.shippingCharge)}
            </dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-gray-500 dark:text-gray-400">Discount</dt>
              <dd className="font-medium text-green-600">−{formatINR(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-gray-200 pt-2 dark:border-gray-800">
            <dt className="font-bold text-gray-900 dark:text-white">Total Paid on Delivery</dt>
            <dd className="text-lg font-extrabold text-gray-900 dark:text-white">
              {formatINR(order.total)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">Delivery Address</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-gray-600 dark:text-gray-400">
            <span className="block font-semibold text-gray-900 dark:text-white">{order.customerName}</span>
            <span className="block">{order.phone}</span>
            {order.email && <span className="block">{order.email}</span>}
            <span className="block">{order.addressLine1}</span>
            {order.addressLine2 && <span className="block">{order.addressLine2}</span>}
            <span className="block">
              {order.city}, {order.state} — {order.pincode}
            </span>
            <span className="block">{order.country}</span>
          </address>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">What happens next?</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-gray-600 dark:text-gray-400">
            <li>Our team will call you to confirm your order.</li>
            <li>We will pack and dispatch your items within 24–48 hours.</li>
            <li>Pay by cash or UPI when the order arrives.</li>
          </ol>
          {order.notes && (
            <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              <span className="font-semibold">Your note:</span> {order.notes}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
        >
          Continue Shopping
        </Link>
        <Link
          href="/search"
          className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Browse All Products
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage(props: PageProps<"/order-success/[orderNumber]">) {
  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Order Success" }]} />
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="h-40 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
            <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          </div>
        }
      >
        <OrderContent params={props.params} />
      </Suspense>
    </div>
  );
}
