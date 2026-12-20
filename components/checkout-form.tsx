"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "./cart-provider";
import { placeOrder } from "@/lib/actions";
import { formatINR } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_CHARGE, STATES_OF_INDIA } from "@/lib/constants";

const inputCls =
  "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";

const labelCls = "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";

export function CheckoutForm() {
  const { items, hydrated, subtotal, clearCart } = useCart();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_CHARGE;
  const total = subtotal + shipping;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (placing || items.length === 0) return;
    setError(null);
    setPlacing(true);

    const fd = new FormData(e.currentTarget);
    const str = (k: string) => String(fd.get(k) ?? "").trim();

    const result = await placeOrder({
      items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
      customerName: str("customerName"),
      email: str("email") || undefined,
      phone: str("phone"),
      addressLine1: str("addressLine1"),
      addressLine2: str("addressLine2") || undefined,
      city: str("city"),
      state: str("state"),
      pincode: str("pincode"),
      notes: str("notes") || undefined,
      paymentMethod: "COD",
    });

    if (result.ok) {
      clearCart();
      router.push(`/order-success/${result.orderNumber}`);
      router.refresh();
    } else {
      setError(result.error);
      setPlacing(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (hydrated && items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-gray-700">
        <p className="text-lg font-semibold text-gray-900 dark:text-white">
          Nothing to checkout
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Your cart is empty.
        </p>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-6 rounded-lg bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-8 lg:col-span-2">
        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Contact */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-white">
            1. Contact Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="customerName" className={labelCls}>
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="customerName"
                name="customerName"
                required
                maxLength={100}
                autoComplete="name"
                className={inputCls}
                placeholder="e.g. Rahul Sharma"
              />
            </div>
            <div>
              <label htmlFor="phone" className={labelCls}>
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                autoComplete="tel"
                className={inputCls}
                placeholder="10-digit mobile number"
              />
            </div>
            <div>
              <label htmlFor="email" className={labelCls}>
                Email <span className="text-gray-400">(optional)</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                className={inputCls}
                placeholder="you@example.com"
              />
            </div>
          </div>
        </section>

        {/* Shipping address */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-white">
            2. Shipping Address
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="addressLine1" className={labelCls}>
                Address Line 1 <span className="text-red-500">*</span>
              </label>
              <input
                id="addressLine1"
                name="addressLine1"
                required
                maxLength={200}
                autoComplete="address-line1"
                className={inputCls}
                placeholder="House no., street, area"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="addressLine2" className={labelCls}>
                Address Line 2 <span className="text-gray-400">(optional)</span>
              </label>
              <input
                id="addressLine2"
                name="addressLine2"
                maxLength={200}
                autoComplete="address-line2"
                className={inputCls}
                placeholder="Landmark, locality"
              />
            </div>
            <div>
              <label htmlFor="city" className={labelCls}>
                City <span className="text-red-500">*</span>
              </label>
              <input
                id="city"
                name="city"
                required
                maxLength={60}
                autoComplete="address-level2"
                className={inputCls}
                placeholder="e.g. Bengaluru"
              />
            </div>
            <div>
              <label htmlFor="state" className={labelCls}>
                State <span className="text-red-500">*</span>
              </label>
              <select id="state" name="state" required defaultValue="" className={inputCls}>
                <option value="" disabled>
                  Select state
                </option>
                {STATES_OF_INDIA.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pincode" className={labelCls}>
                Pincode <span className="text-red-500">*</span>
              </label>
              <input
                id="pincode"
                name="pincode"
                required
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                autoComplete="postal-code"
                className={inputCls}
                placeholder="6-digit pincode"
              />
            </div>
          </div>
        </section>

        {/* Payment */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 text-base font-bold text-gray-900 dark:text-white">
            3. Payment Method
          </h2>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-brand-500 bg-brand-50 p-4 dark:bg-brand-950/40">
              <input type="radio" name="payment" checked readOnly className="h-4 w-4 text-brand-600" />
              <span>
                <span className="block text-sm font-bold text-gray-900 dark:text-white">
                  Cash on Delivery (COD)
                </span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">
                  Pay in cash or UPI when your order is delivered
                </span>
              </span>
              <span className="ml-auto rounded-md bg-green-100 px-2 py-0.5 text-xs font-bold text-green-700 dark:bg-green-950 dark:text-green-400">
                Available
              </span>
            </label>
            <div className="flex cursor-not-allowed items-center gap-3 rounded-lg border border-gray-200 p-4 opacity-60 dark:border-gray-700">
              <input type="radio" disabled className="h-4 w-4" />
              <span>
                <span className="block text-sm font-bold text-gray-500 dark:text-gray-400">
                  UPI / Cards / Net Banking
                </span>
                <span className="block text-xs text-gray-400 dark:text-gray-500">
                  Coming soon — online payments will be enabled shortly
                </span>
              </span>
              <span className="ml-auto rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                Soon
              </span>
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="notes" className={labelCls}>
              Order Notes <span className="text-gray-400">(optional)</span>
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              maxLength={500}
              className={inputCls}
              placeholder="Delivery instructions, gift wrap, etc."
            />
          </div>
        </section>
      </div>

      {/* Summary */}
      <div className="h-fit rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-40">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Order Summary ({items.reduce((s, i) => s + i.qty, 0)} items)
        </h2>
        <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3 text-sm">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-gray-50 dark:bg-gray-800">
                {item.image && (
                  <Image src={item.image} alt={item.name} fill sizes="48px" className="object-contain p-1" />
                )}
                <span className="absolute -right-0 -top-0 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                  {item.qty}
                </span>
              </div>
              <span className="line-clamp-2 flex-1 text-gray-700 dark:text-gray-300">{item.name}</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {formatINR(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2.5 border-t border-gray-200 pt-4 text-sm dark:border-gray-700">
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Subtotal</dt>
            <dd className="font-medium text-gray-900 dark:text-white">{formatINR(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500 dark:text-gray-400">Shipping</dt>
            <dd className="font-medium text-gray-900 dark:text-white">
              {shipping === 0 ? <span className="text-green-600">FREE</span> : formatINR(shipping)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
            <dt className="font-bold text-gray-900 dark:text-white">Total</dt>
            <dd className="text-lg font-extrabold text-gray-900 dark:text-white">{formatINR(total)}</dd>
          </div>
        </dl>
        <button
          type="submit"
          disabled={placing}
          className="mt-5 w-full rounded-lg bg-brand-600 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {placing ? "Placing Order…" : `Place Order · ${formatINR(total)}`}
        </button>
        <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
          By placing this order you agree to our terms. Pay on delivery.
        </p>
      </div>
    </form>
  );
}
