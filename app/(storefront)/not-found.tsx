import Link from "next/link";
import { SITE } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex w-full flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="text-7xl font-black text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
        The page you are looking for doesn&apos;t exist or may have been moved.
        Let&apos;s get you back to shopping at {SITE.name}.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-lg bg-brand-600 px-6 py-3 text-sm font-bold text-white hover:bg-brand-700"
      >
        Back to Home
      </Link>
    </div>
  );
}
