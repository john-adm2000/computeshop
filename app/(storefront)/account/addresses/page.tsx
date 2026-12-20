import { requireCustomer } from "@/lib/customer-auth";
import { getCustomerAddresses } from "@/lib/customer-data";
import { AddressManager } from "@/components/address-manager";
import { STATES_OF_INDIA } from "@/lib/constants";

export const metadata = { title: "My addresses" };
export const instant = false;

export default async function AccountAddressesPage() {
  const customer = await requireCustomer();
  const addresses = await getCustomerAddresses(customer.id);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Saved addresses</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Used to prefill checkout for faster ordering.
      </p>
      <div className="mt-6">
        <AddressManager
          customerName={customer.name}
          customerPhone={customer.phone ?? ""}
          states={[...STATES_OF_INDIA]}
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
    </div>
  );
}
