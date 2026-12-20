import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { AuthForm } from "@/components/auth-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Sign in / Create account",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const customer = await getCurrentCustomer();
  if (customer) redirect(next?.startsWith("/") ? next : "/account");

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Your TechBazaar account
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Sign in to track orders, save addresses and check out faster.
        </p>
        <AuthForm next={next} />
      </div>
    </div>
  );
}
