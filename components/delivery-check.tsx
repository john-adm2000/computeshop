"use client";

import { useState } from "react";

export function DeliveryCheck() {
  const [pincode, setPincode] = useState("");
  const [checked, setChecked] = useState<string | null>(null);

  const valid = /^\d{6}$/.test(pincode);

  function check() {
    if (!valid) return;
    const d = new Date();
    d.setDate(d.getDate() + 3);
    setChecked(
      d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })
    );
  }

  return (
    <div className="flex items-center gap-2 border-t border-dashed border-gray-200 pt-4 dark:border-gray-800">
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={pincode}
        onChange={(e) => {
          setPincode(e.target.value.replace(/\D/g, ""));
          setChecked(null);
        }}
        placeholder="Enter delivery pincode"
        className="w-44 rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
      />
      <button
        type="button"
        onClick={check}
        disabled={!valid}
        className="rounded-sm border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
      >
        Check
      </button>
      {checked && (
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Delivery by <span className="font-bold text-green-600 dark:text-green-400">{checked}</span>
        </p>
      )}
      {pincode.length === 6 && !valid && (
        <p className="text-xs text-red-500">Enter a valid 6-digit pincode</p>
      )}
    </div>
  );
}
