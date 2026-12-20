"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function OrderLookupForm() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = orderNumber.trim().toUpperCase();
    if (value) router.push(`/order-success/${encodeURIComponent(value)}`);
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-6 flex max-w-md gap-2">
      <input
        type="text"
        value={orderNumber}
        onChange={(e) => setOrderNumber(e.target.value)}
        placeholder="Enter order number (e.g. TB-ABC1234567)"
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        required
      />
      <button
        type="submit"
        className="shrink-0 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
      >
        Track
      </button>
    </form>
  );
}
