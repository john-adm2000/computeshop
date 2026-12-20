"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  requireAdmin,
  signAdminSession,
} from "./admin-auth";
import { slugify } from "./format";
import { adminUrl } from "./admin-path";
import type { OrderStatus, PaymentStatus } from "@prisma/client";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];
const PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

export type AdminLoginResult = { ok: true } | { ok: false; error: string };

export async function adminLogin(
  email: string,
  password: string
): Promise<AdminLoginResult> {
  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedEmail || !expectedPassword) {
    return { ok: false, error: "Admin login is not configured." };
  }
  if (email.trim().toLowerCase() !== expectedEmail.toLowerCase() || password !== expectedPassword) {
    return { ok: false, error: "Invalid email or password." };
  }

  const exp = Date.now() + ADMIN_SESSION_SECONDS * 1000;
  (await cookies()).set(ADMIN_COOKIE, `${exp}.${signAdminSession(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  redirect(adminUrl());
}

export async function adminLogout(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect(adminUrl("/login"));
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    if (!ORDER_STATUSES.includes(status)) {
      return { ok: false, error: "Invalid status." };
    }

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order) throw new Error("Order not found");

      await tx.order.update({ where: { id: orderId }, data: { status } });

      // Restock items when an order is cancelled (only on transition)
      if (status === "CANCELLED" && order.status !== "CANCELLED") {
        for (const item of order.items) {
          if (item.productId) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }
    });

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    return { ok: true };
  } catch (err) {
    console.error("updateOrderStatus failed:", err);
    return { ok: false, error: "Could not update order status." };
  }
}

export async function updatePaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    if (!PAYMENT_STATUSES.includes(paymentStatus)) {
      return { ok: false, error: "Invalid payment status." };
    }
    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    });
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/orders");
    return { ok: true };
  } catch (err) {
    console.error("updatePaymentStatus failed:", err);
    return { ok: false, error: "Could not update payment status." };
  }
}

export type ProductFormInput = {
  name: string;
  slug?: string;
  sku?: string;
  categoryId: string;
  brandId?: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  shortDesc?: string;
  description?: string;
  featured?: boolean;
  active?: boolean;
  imageUrl?: string;
  specs?: { key: string; value: string }[];
};

function validateProduct(input: ProductFormInput) {
  const name = input.name?.trim();
  const price = Number(input.price);
  const stock = Math.floor(Number(input.stock));
  if (!name || name.length > 200) return "Product name is required.";
  if (!input.categoryId) return "Please select a category.";
  if (!Number.isFinite(price) || price < 0) return "Enter a valid price.";
  if (!Number.isFinite(stock) || stock < 0) return "Enter a valid stock quantity.";
  return null;
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const slug = slugify(base) || "product";
  let candidate = slug;
  let i = 2;
  while (true) {
    const existing = await prisma.product.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${slug}-${i++}`;
  }
}

export async function createProduct(
  input: ProductFormInput
): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    await requireAdmin();
    const invalid = validateProduct(input);
    if (invalid) return { ok: false, error: invalid };

    const slug = input.slug?.trim()
      ? await uniqueSlug(input.slug.trim())
      : await uniqueSlug(input.name);

    const specs = (input.specs ?? [])
      .map((s) => ({ key: s.key.trim(), value: s.value.trim() }))
      .filter((s) => s.key && s.value)
      .slice(0, 50);

    const product = await prisma.product.create({
      data: {
        name: input.name.trim(),
        slug,
        sku: input.sku?.trim() || null,
        categoryId: input.categoryId,
        brandId: input.brandId || null,
        price: Number(input.price),
        compareAtPrice:
          input.compareAtPrice != null && Number(input.compareAtPrice) > 0
            ? Number(input.compareAtPrice)
            : null,
        stock: Math.floor(Number(input.stock)),
        shortDesc: input.shortDesc?.trim() || null,
        description: input.description?.trim() || null,
        featured: !!input.featured,
        active: input.active !== false,
        images: input.imageUrl?.trim()
          ? { create: [{ url: input.imageUrl.trim(), alt: input.name.trim(), sortOrder: 0 }] }
          : undefined,
        specs: { create: specs.map((s, i) => ({ ...s, sortOrder: i })) },
      },
    });

    revalidatePath("/admin/products");
    revalidatePath("/");
    return { ok: true, id: product.id };
  } catch (err) {
    console.error("createProduct failed:", err);
    return { ok: false, error: "Could not create product." };
  }
}

export async function updateProduct(
  productId: string,
  input: ProductFormInput
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    const invalid = validateProduct(input);
    if (invalid) return { ok: false, error: invalid };

    const slug = input.slug?.trim()
      ? await uniqueSlug(input.slug.trim(), productId)
      : await uniqueSlug(input.name, productId);

    const specs = (input.specs ?? [])
      .map((s) => ({ key: s.key.trim(), value: s.value.trim() }))
      .filter((s) => s.key && s.value)
      .slice(0, 50);

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: {
          name: input.name.trim(),
          slug,
          sku: input.sku?.trim() || null,
          categoryId: input.categoryId,
          brandId: input.brandId || null,
          price: Number(input.price),
          compareAtPrice:
            input.compareAtPrice != null && Number(input.compareAtPrice) > 0
              ? Number(input.compareAtPrice)
              : null,
          stock: Math.floor(Number(input.stock)),
          shortDesc: input.shortDesc?.trim() || null,
          description: input.description?.trim() || null,
          featured: !!input.featured,
          active: input.active !== false,
        },
      });
      // Replace specs wholesale
      await tx.productSpec.deleteMany({ where: { productId } });
      if (specs.length) {
        await tx.productSpec.createMany({
          data: specs.map((s, i) => ({ ...s, productId, sortOrder: i })),
        });
      }
      // Set primary image if a new URL was provided and product has none,
      // or update the first image's URL
      const firstImage = await tx.productImage.findFirst({
        where: { productId },
        orderBy: { sortOrder: "asc" },
      });
      if (input.imageUrl?.trim()) {
        if (firstImage) {
          await tx.productImage.update({
            where: { id: firstImage.id },
            data: { url: input.imageUrl.trim(), alt: input.name.trim() },
          });
        } else {
          await tx.productImage.create({
            data: { productId, url: input.imageUrl.trim(), alt: input.name.trim(), sortOrder: 0 },
          });
        }
      }
    });

    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}/edit`);
    revalidatePath(`/product/${slug}`);
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("updateProduct failed:", err);
    return { ok: false, error: "Could not update product." };
  }
}

export async function deleteProduct(
  productId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    await prisma.product.delete({ where: { id: productId } });
    revalidatePath("/admin/products");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("deleteProduct failed:", err);
    return { ok: false, error: "Could not delete product." };
  }
}

export async function toggleProductField(
  productId: string,
  field: "active" | "featured"
): Promise<{ ok: boolean; error?: string }> {
  try {
    await requireAdmin();
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { [field]: true },
    });
    if (!product) return { ok: false, error: "Product not found." };
    await prisma.product.update({
      where: { id: productId },
      data: { [field]: !product[field] },
    });
    revalidatePath("/admin/products");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("toggleProductField failed:", err);
    return { ok: false, error: "Could not update product." };
  }
}
