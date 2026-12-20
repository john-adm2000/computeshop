import Link from "next/link";
import { formatINR } from "@/lib/format";
import { requireCustomer } from "@/lib/customer-auth";
import { getCustomerOrders, getCustomerAddresses } from "@/lib/customer-data";
import { ORDER_STATUS_STYLES, statusLabel } from "@/lib/admin-ui";
import { ProfileForm } from "@/components/profile-form";
import { ChevronRight } from "lucide-react";

export const metadata = { title: "My account" };
export const instant = false;

export default async function AccountOverviewPage() {
  const customer = await requireCustomer();
  const [orders, addresses] = await Promise.all([
    getCustomerOrders(customer.id),
    getCustomerAddresses(customer.id),
  ]);
  const recent = orders.slice(0, 5);
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const totalSpent = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Hello, {customer.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {orders.length} order{orders.length === 1 ? "" : "s"} placed · {formatINR(totalSpent)} total spent
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm name={customer.name} phone={customer.phone ?? ""} email={customer.email} />

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white">Default address</h2>
            <Link href="/account/addresses" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
              Manage
            </Link>
          </div>
          {defaultAddress ? (
            <address className="mt-3 text-sm not-italic leading-relaxed text-gray-600 dark:text-gray-400">
              {defaultAddress.name ?? customer.name}
              {defaultAddress.phone ? ` · ${defaultAddress.phone}` : ""}
              <br />
              {defaultAddress.addressLine1}
              {defaultAddress.addressLine2 ? `, ${defaultAddress.addressLine2}` : ""}
              <br />
              {defaultAddress.city}, {defaultAddress.state} — {defaultAddress.pincode}
            </address>
          ) : (
            <p className="mt-3 text-sm text-gray-500">
              No saved addresses.{" "}
              <Link href="/account/addresses" className="text-brand-600 hover:underline dark:text-brand-400">
                Add one
              </Link>{" "}
              for faster checkout.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">Recent orders</h2>
          {orders.length > 5 && (
            <Link href="/account/orders" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
              View all →
            </Link>
          )}
        </div>
        {recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-gray-500">
            No orders yet.{" "}
            <Link href="/" className="text-brand-600 hover:underline dark:text-brand-400">
              Start shopping
            </Link>
          </p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {recent.map((o) => {
              const count = o.items.reduce((s, i) => s + i.quantity, 0);
              return (
                <li key={o.id}>
                  <Link
                    href={`/account/orders/${o.orderNumber}`}
                    className="flex items-center gap-4 px-5 py-4 transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-gray-500">
                        {o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {count} item{count === 1 ? "" : "s"}
                      </p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[o.status]}`}>
                      {statusLabel(o.status)}
                    </span>
                    <span className="w-24 text-right text-sm font-bold text-gray-900 dark:text-white">
                      {formatINR(o.total)}
                    </span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
