import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/format";
import { getDashboardStats } from "@/lib/admin-data";
import { ORDER_STATUS_STYLES, statusLabel } from "@/lib/admin-ui";
import { adminUrl } from "@/lib/admin-path";
import { IndianRupee, ShoppingCart, Package, AlertTriangle } from "lucide-react";

export const instant = false;

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const cards = [
    {
      label: "Total revenue",
      value: formatINR(stats.revenue),
      icon: IndianRupee,
      color: "bg-green-500",
    },
    {
      label: "Orders",
      value: stats.orders.toLocaleString("en-IN"),
      sub: `${stats.ordersToday} today`,
      icon: ShoppingCart,
      color: "bg-blue-500",
    },
    {
      label: "Pending orders",
      value: stats.pendingOrders.toLocaleString("en-IN"),
      icon: AlertTriangle,
      color: "bg-yellow-500",
    },
    {
      label: "Active products",
      value: stats.products.toLocaleString("en-IN"),
      icon: Package,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, sub, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
              <span className={`rounded-lg p-2 text-white ${color}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent orders</h2>
            <Link href={adminUrl("/orders")} className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-gray-50 last:border-0 dark:border-gray-800/50">
                    <td className="px-5 py-3">
                      <Link href={adminUrl(`/orders/${o.id}`)} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{o.customerName}</td>
                    <td className="px-5 py-3 text-gray-500">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{formatINR(o.total)}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ORDER_STATUS_STYLES[o.status]}`}>
                        {statusLabel(o.status)}
                      </span>
                    </td>
                  </tr>
                ))}
                {stats.recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock */}
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
            <h2 className="font-semibold text-gray-900 dark:text-white">Low stock</h2>
            <Link href={adminUrl("/products")} className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
              Manage →
            </Link>
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {stats.lowStock.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                  {p.images[0] ? (
                    <Image src={p.images[0].url} alt={p.name} fill sizes="40px" className="object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={adminUrl(`/products/${p.id}/edit`)} className="block truncate text-sm font-medium text-gray-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400">
                    {p.name}
                  </Link>
                  <p className="text-xs text-gray-500">{formatINR(p.price)}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300"}`}>
                  {p.stock === 0 ? "Out" : `${p.stock} left`}
                </span>
              </li>
            ))}
            {stats.lowStock.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-gray-500">
                All products well stocked.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
