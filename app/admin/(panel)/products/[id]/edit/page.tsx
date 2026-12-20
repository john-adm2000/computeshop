import { notFound } from "next/navigation";
import { getAdminProduct, getAdminFormOptions } from "@/lib/admin-data";
import { ProductForm } from "@/components/product-form";
import { ProductRowActions } from "@/components/product-row-actions";

export const metadata = { title: "Edit product" };
export const instant = false;

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, { categories, brands }] = await Promise.all([
    getAdminProduct(id),
    getAdminFormOptions(),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit product</h1>
        <ProductRowActions productId={product.id} active={product.active} featured={product.featured} />
      </div>
      <ProductForm
        mode="edit"
        categories={categories}
        brands={brands}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          categoryId: product.categoryId,
          brandId: product.brandId,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          stock: product.stock,
          shortDesc: product.shortDesc,
          description: product.description,
          featured: product.featured,
          active: product.active,
          imageUrl: product.images[0]?.url,
          specs: product.specs.map((s) => ({ key: s.key, value: s.value })),
        }}
      />
    </div>
  );
}
