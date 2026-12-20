"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginCustomer, signupCustomer } from "@/lib/customer-actions";

export function AuthForm({ next }: { next?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const dest = next?.startsWith("/") ? next : "/account";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res =
        mode === "login"
          ? await loginCustomer({ email, password })
          : await signupCustomer({ name, email, password, phone: phone || undefined });
      if (res.ok) {
        router.push(dest);
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  const inputCls =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-gray-700 dark:bg-gray-800 dark:text-white";
  const labelCls = "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="mt-6">
      <div className="grid grid-cols-2 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`rounded-md py-2 text-sm font-semibold transition ${
              mode === m
                ? "bg-white text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            {m === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
        {mode === "signup" && (
          <>
            <div>
              <label className={labelCls}>Full name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Rahul Sharma" />
            </div>
            <div>
              <label className={labelCls}>Mobile number (optional)</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" maxLength={10} className={inputCls} placeholder="9876543210" />
            </div>
          </>
        )}
        <div>
          <label className={labelCls}>Email</label>
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" />
        </div>
        <div>
          <label className={labelCls}>Password</label>
          <input
            required
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "signup" ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            placeholder={mode === "signup" ? "Minimum 8 characters" : "Your password"}
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        >
          {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      {mode === "login" && (
        <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
          Guest checkout still available —{" "}
          <Link href="/cart" className="text-brand-600 hover:underline dark:text-brand-400">
            continue without an account
          </Link>
        </p>
      )}
    </div>
  );
}
