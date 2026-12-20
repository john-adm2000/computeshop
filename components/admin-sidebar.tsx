"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  LogOut,
  Store,
  X,
} from "lucide-react";
import { adminLogout } from "@/lib/admin-actions";
import { adminUrl } from "@/lib/admin-path";
import { useState } from "react";

const NAV = [
  { href: adminUrl(), label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: adminUrl("/orders"), label: "Orders", icon: ShoppingCart },
  { href: adminUrl("/products"), label: "Products", icon: Package },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1 p-4">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-brand-600 text-white"
                : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
      <div className="mt-auto flex flex-col gap-1 border-t border-gray-800 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800 hover:text-white"
        >
          <Store className="h-4 w-4" />
          View store
        </Link>
        <button
          onClick={() => adminLogout()}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-800 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-gray-800 bg-gray-900 px-4 py-3 lg:hidden">
        <span className="text-sm font-bold text-white">TechBazaar Admin</span>
        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-1.5 text-gray-300 hover:bg-gray-800"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <LayoutDashboard className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 bg-gray-900 lg:hidden" onClick={() => setOpen(false)}>
          <div className="w-56 pt-14" onClick={(e) => e.stopPropagation()}>
            {nav}
          </div>
        </div>
      )}
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col bg-gray-900 lg:flex">
        <div className="border-b border-gray-800 px-5 py-4">
          <span className="text-base font-bold text-white">TechBazaar</span>
          <span className="ml-2 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
            Admin
          </span>
        </div>
        <div className="flex-1 overflow-y-auto">{nav}</div>
      </aside>
    </>
  );
}
