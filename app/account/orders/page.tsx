import { formatINR } from "@/lib/format";
import { requireCustomer } from "@/lib/customer-auth";
import { getCustomerOrders } from "@/lib/customer-data";
import { ORDER_STATUS_STYLES, statusLabel } from "@/lib/admin-ui";
import Link from "next/link";

export const metadata = { title: "My orders" };
export const instant = false;

export default async function AccountOrdersPage() {
  const customer = await requireCustomer();
  const orders = await getCustomerOrders(customer.id);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My orders</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        {orders.length} order{orders.length === 1 ? "" : "s"} placed
      </p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Items</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const count = o.items.reduce((s, i) => s + i.quantity, 0);
              return (
                <tr key={o.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/40">
                  <td className="px-5 py-3">
                    <Link href={`/account/orders/${o.orderNumber}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-400">{count}</td>
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{formatINR(o.total)}</td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-400">
                    {o.paymentMethod === "COD" ? "COD" : "Online"} · {statusLabel(o.paymentStatus)}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[o.status]}`}>
                      {statusLabel(o.status)}
                    </span>
                  </td>
                </tr>
              );
            })}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center">
                  <p className="text-gray-500">No orders yet.</p>
                  <Link href="/" className="mt-2 inline-block text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
                    Start shopping →
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
