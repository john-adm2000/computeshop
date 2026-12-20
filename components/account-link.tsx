"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function AccountLink() {
  const [name, setName] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setName(d.customer?.name ?? null))
      .catch(() => setName(null))
      .finally(() => setLoaded(true));
  }, []);

  const label = name ? name.split(" ")[0] : "Account";

  return (
    <Link
      href={name ? "/account" : "/login"}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
    >
      <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
      </svg>
      <span className="hidden max-w-[90px] truncate sm:inline">
        {loaded ? label : "Account"}
      </span>
    </Link>
  );
}
