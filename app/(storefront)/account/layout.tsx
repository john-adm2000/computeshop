import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { AccountSidebar } from "@/components/account-sidebar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login?next=/account");

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl gap-8">
        <AccountSidebar name={customer.name} email={customer.email} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
