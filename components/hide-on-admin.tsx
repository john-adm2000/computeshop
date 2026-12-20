"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ADMIN_PATH } from "@/lib/admin-path";

export function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith(`/${ADMIN_PATH}`)) return null;
  return <>{children}</>;
}
