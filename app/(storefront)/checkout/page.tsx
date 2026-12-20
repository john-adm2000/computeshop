import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getCustomerAddresses } from "@/lib/customer-data";

export const instant = false;

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const customer = await getCurrentCustomer();
  const addresses = customer ? await getCustomerAddresses(customer.id) : [];

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Checkout" }]} />
      <h1 className="mb-6 text-2xl font-extrabold text-gray-900 dark:text-white sm:text-3xl">
        Checkout
      </h1>
      <CheckoutForm
        customer={
          customer
            ? { name: customer.name, email: customer.email, phone: customer.phone ?? "" }
            : null
        }
        addresses={addresses.map((a) => ({
          id: a.id,
          label: a.label,
          name: a.name,
          phone: a.phone,
          addressLine1: a.addressLine1,
          addressLine2: a.addressLine2,
          city: a.city,
          state: a.state,
          pincode: a.pincode,
          isDefault: a.isDefault,
        }))}
      />
    </div>
  );
}
