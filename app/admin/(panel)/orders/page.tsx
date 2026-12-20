import Link from "next/link";
import { formatINR } from "@/lib/format";
import { getAdminOrders } from "@/lib/admin-data";
import { ORDER_STATUS_STYLES, PAYMENT_STATUS_STYLES, statusLabel } from "@/lib/admin-ui";
import { adminUrl } from "@/lib/admin-path";

export const metadata = { title: "Orders" };
export const instant = false;

const STATUSES = ["ALL", "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const { orders, total, page, totalPages } = await getAdminOrders({
    status: sp.status,
    q: sp.q,
    page: sp.page ? Number(sp.page) : 1,
  });

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (sp.status && sp.status !== "ALL") params.set("status", sp.status);
    if (sp.q) params.set("q", sp.q);
    params.set("page", String(p));
    return `${adminUrl("/orders")}?${params.toString()}`;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Orders <span className="text-base font-normal text-gray-500">({total})</span>
        </h1>
        <form className="flex gap-2" action={adminUrl("/orders")} method="get">
          {sp.status && sp.status !== "ALL" && <input type="hidden" name="status" value={sp.status} />}
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Search order #, name, phone…"
            className="w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          />
          <button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200">
            Search
          </button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const active = (sp.status ?? "ALL") === s;
          const params = new URLSearchParams();
          if (s !== "ALL") params.set("status", s);
          if (sp.q) params.set("q", sp.q);
          return (
            <Link
              key={s}
              href={`${adminUrl("/orders")}?${params.toString()}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                active
                  ? "bg-brand-600 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              }`}
            >
              {s === "ALL" ? "All" : statusLabel(s)}
            </Link>
          );
        })}
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">City</th>
              <th className="px-5 py-3">Items</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/40">
                <td className="px-5 py-3">
                  <Link href={adminUrl(`/orders/${o.id}`)} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="px-5 py-3 text-gray-500">
                  {o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{o.customerName}</td>
                <td className="px-5 py-3 text-gray-500">{o.city}</td>
                <td className="px-5 py-3 text-gray-500">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{formatINR(o.total)}</td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${PAYMENT_STATUS_STYLES[o.paymentStatus]}`}>
                    {statusLabel(o.paymentStatus)}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ORDER_STATUS_STYLES[o.status]}`}>
                    {statusLabel(o.status)}
                  </span>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-gray-500">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={pageUrl(page - 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                ← Prev
              </Link>
            )}
            {page < totalPages && (
              <Link href={pageUrl(page + 1)} className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800">
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
