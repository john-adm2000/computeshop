import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatINR } from "@/lib/format";
import { requireCustomer } from "@/lib/customer-auth";
import { getCustomerOrder } from "@/lib/customer-data";
import { ORDER_STATUS_STYLES, PAYMENT_STATUS_STYLES, statusLabel } from "@/lib/admin-ui";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "Order details" };
export const instant = false;

const STATUS_STEPS = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

export default async function CustomerOrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const customer = await requireCustomer();
  const { orderNumber } = await params;
  const order = await getCustomerOrder(customer.id, orderNumber.toUpperCase());
  if (!order) notFound();

  const stepIndex = order.status === "CANCELLED" ? -1 : STATUS_STEPS.indexOf(order.status as never);

  return (
    <div>
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Placed {order.createdAt.toLocaleString("en-IN", { dateStyle: "medium" })}
          </p>
        </div>
        <div className="flex gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.status]}`}>
            {statusLabel(order.status)}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${PAYMENT_STATUS_STYLES[order.paymentStatus]}`}>
            {order.paymentMethod === "COD" ? "COD" : "Online"} · {statusLabel(order.paymentStatus)}
          </span>
        </div>
      </div>

      {/* Progress tracker */}
      {order.status !== "CANCELLED" && (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center">
            {STATUS_STEPS.map((s, i) => (
              <div key={s} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      i <= stepIndex
                        ? "bg-brand-600 text-white"
                        : "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`mt-1.5 text-[10px] font-semibold uppercase tracking-wide ${i <= stepIndex ? "text-brand-600 dark:text-brand-400" : "text-gray-400"}`}>
                    {statusLabel(s)}
                  </span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`mx-2 mb-5 h-0.5 flex-1 rounded ${i < stepIndex ? "bg-brand-600" : "bg-gray-200 dark:bg-gray-700"}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {order.status === "CANCELLED" && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          This order was cancelled.
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
          <h2 className="border-b border-gray-200 px-5 py-4 font-semibold text-gray-900 dark:border-gray-800 dark:text-white">
            Items
          </h2>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 px-5 py-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                  {item.image && (
                    <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  {item.productId ? (
                    <Link
                      href={`/product/${item.product?.slug ?? ""}`}
                      className="block truncate text-sm font-medium text-gray-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{item.name}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    {formatINR(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-200 px-5 py-4 dark:border-gray-800">
            <dl className="ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <dt>Subtotal</dt>
                <dd>{formatINR(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <dt>Shipping</dt>
                <dd>{order.shippingCharge === 0 ? "Free" : formatINR(order.shippingCharge)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <dt>Discount</dt>
                  <dd>-{formatINR(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900 dark:border-gray-800 dark:text-white">
                <dt>Total</dt>
                <dd>{formatINR(order.total)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Delivery address</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-gray-600 dark:text-gray-400">
            {order.customerName}
            <br />
            {order.phone}
            {order.addressLine1 && (
              <>
                <br />
                {order.addressLine1}
                {order.addressLine2 ? `, ${order.addressLine2}` : ""}
              </>
            )}
            <br />
            {order.city}, {order.state} — {order.pincode}
          </address>
          {order.notes && (
            <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
              <span className="font-semibold">Your note:</span> {order.notes}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
