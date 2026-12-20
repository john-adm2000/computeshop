import { getAdminFormOptions } from "@/lib/admin-data";
import { ProductForm } from "@/components/product-form";

export const metadata = { title: "Add product" };
export const instant = false;

export default async function NewProductPage() {
  const { categories, brands } = await getAdminFormOptions();
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">Add product</h1>
      <ProductForm mode="create" categories={categories} brands={brands} />
    </div>
  );
}
