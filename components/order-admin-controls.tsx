"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus, updatePaymentStatus } from "@/lib/admin-actions";
import type { OrderStatus, PaymentStatus } from "@prisma/client";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];
const PAYMENT_STATUSES: PaymentStatus[] = ["PENDING", "PAID", "FAILED", "REFUNDED"];

export function OrderAdminControls({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function save(nextStatus: OrderStatus, nextPayment?: PaymentStatus) {
    setError(null);
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, nextStatus);
      if (!res.ok) {
        setError(res.error ?? "Update failed");
        return;
      }
      if (nextPayment && nextPayment !== paymentStatus) {
        const pres = await updatePaymentStatus(orderId, nextPayment);
        if (!pres.ok) setError(pres.error ?? "Payment update failed");
      }
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="font-semibold text-gray-900 dark:text-white">Order controls</h2>
      <div className="mt-4 flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
            Order status
          </label>
          <select
            value={status}
            disabled={pending}
            onChange={(e) => save(e.target.value as OrderStatus)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
          {status === "CANCELLED" && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              Cancelling restocks all items automatically.
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500">
            Payment status
          </label>
          <select
            value={paymentStatus}
            disabled={pending}
            onChange={(e) => save(status, e.target.value as PaymentStatus)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        {pending && <p className="text-xs text-gray-500">Saving…</p>}
        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
      </div>
    </div>
  );
}
