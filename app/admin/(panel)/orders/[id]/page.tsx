import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { formatINR } from "@/lib/format";
import { getAdminOrder } from "@/lib/admin-data";
import { ORDER_STATUS_STYLES, PAYMENT_STATUS_STYLES, statusLabel } from "@/lib/admin-ui";
import { OrderAdminControls } from "@/components/order-admin-controls";
import { adminUrl } from "@/lib/admin-path";
import { ArrowLeft, Phone, Mail, MapPin } from "lucide-react";

export const metadata = { title: "Order details" };
export const instant = false;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();

  const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href={adminUrl("/orders")}
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Placed {order.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
        <div className="flex gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.status]}`}>
            {statusLabel(order.status)}
          </span>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${PAYMENT_STATUS_STYLES[order.paymentStatus]}`}>
            {order.paymentMethod} · {statusLabel(order.paymentStatus)}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Items + totals */}
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
          <h2 className="border-b border-gray-200 px-5 py-4 font-semibold text-gray-900 dark:border-gray-800 dark:text-white">
            Items ({itemCount})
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
                      href={adminUrl(`/products/${item.productId}/edit`)}
                      className="block truncate text-sm font-medium text-gray-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{item.name}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    {item.sku && <>{item.sku} · </>}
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
                  <dt>Discount {order.couponCode ? `(${order.couponCode})` : ""}</dt>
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

        {/* Customer + controls */}
        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="font-semibold text-gray-900 dark:text-white">Customer</h2>
            <p className="mt-3 text-sm font-medium text-gray-900 dark:text-white">{order.customerName}</p>
            <div className="mt-2 space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" /> {order.phone}
              </p>
              {order.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5" /> {order.email}
                </p>
              )}
            </div>
            <div className="mt-3 flex gap-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <p>
                {order.addressLine1}
                {order.addressLine2 ? `, ${order.addressLine2}` : ""}
                <br />
                {order.city}, {order.state} — {order.pincode}
                <br />
                {order.country}
              </p>
            </div>
            {order.notes && (
              <p className="mt-3 rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                Note: {order.notes}
              </p>
            )}
          </div>

          <OrderAdminControls
            orderId={order.id}
            status={order.status}
            paymentStatus={order.paymentStatus}
          />
        </div>
      </div>
    </div>
  );
}
