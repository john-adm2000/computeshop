import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getTopCategories } from "@/lib/data";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = await getTopCategories();
  const navCategories = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    children: c.children.map((ch) => ({ id: ch.id, name: ch.name, slug: ch.slug })),
  }));

  return (
    <CartProvider>
      <SiteHeader categories={navCategories} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </CartProvider>
  );
}
