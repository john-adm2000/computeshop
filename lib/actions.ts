"use server";

import { prisma } from "./prisma";
import { getSessionCustomerId } from "./customer-auth";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_CHARGE } from "./constants";
import { randomUUID } from "node:crypto";

export type PlaceOrderItem = { productId: string; qty: number };

export type PlaceOrderInput = {
  items: PlaceOrderItem[];
  customerName: string;
  email?: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
  paymentMethod?: "COD" | "ONLINE";
  saveAddress?: boolean;
};

export type PlaceOrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; error: string };

const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^\d{6}$/;

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  try {
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return { ok: false, error: "Your cart is empty." };
    }
    if (input.items.length > 50) {
      return { ok: false, error: "Too many items in cart." };
    }

    const customerName = input.customerName?.trim();
    const phone = input.phone?.trim();
    const addressLine1 = input.addressLine1?.trim();
    const city = input.city?.trim();
    const state = input.state?.trim();
    const pincode = input.pincode?.trim();

    if (!customerName || customerName.length > 100) {
      return { ok: false, error: "Please enter your full name." };
    }
    if (!PHONE_RE.test(phone)) {
      return { ok: false, error: "Please enter a valid 10-digit Indian mobile number." };
    }
    if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    if (!addressLine1 || addressLine1.length > 200) {
      return { ok: false, error: "Please enter your address." };
    }
    if (!city || city.length > 60) {
      return { ok: false, error: "Please enter your city." };
    }
    if (!state) {
      return { ok: false, error: "Please select your state." };
    }
    if (!PINCODE_RE.test(pincode)) {
      return { ok: false, error: "Please enter a valid 6-digit pincode." };
    }

    // Merge duplicate product ids and clamp quantities
    const qtyByProduct = new Map<string, number>();
    for (const item of input.items) {
      const qty = Math.floor(Number(item.qty));
      if (!item.productId || !Number.isFinite(qty) || qty < 1) continue;
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + qty);
    }
    if (qtyByProduct.size === 0) {
      return { ok: false, error: "Your cart is empty." };
    }
    for (const qty of qtyByProduct.values()) {
      if (qty > 10) return { ok: false, error: "Maximum 10 units per product per order." };
    }

    const productIds = [...qtyByProduct.keys()];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    });
    if (products.length !== productIds.length) {
      return { ok: false, error: "Some items in your cart are no longer available." };
    }

    const outOfStock = products.filter((p) => p.stock < (qtyByProduct.get(p.id) ?? 0));
    if (outOfStock.length > 0) {
      const names = outOfStock.map((p) => p.name).join(", ");
      return { ok: false, error: `Insufficient stock for: ${names}. Please update your cart.` };
    }

    const subtotal = products.reduce(
      (sum, p) => sum + p.price * (qtyByProduct.get(p.id) ?? 0),
      0
    );
    const shippingCharge = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_CHARGE;
    const total = subtotal + shippingCharge;

    const orderNumber = `TB-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
    const customerId = await getSessionCustomerId();

    await prisma.$transaction(async (tx) => {
      // Guard against overselling: decrement only if enough stock remains
      for (const p of products) {
        const qty = qtyByProduct.get(p.id)!;
        const result = await tx.product.updateMany({
          where: { id: p.id, stock: { gte: qty } },
          data: { stock: { decrement: qty } },
        });
        if (result.count === 0) {
          throw new Error(`Insufficient stock for ${p.name}`);
        }
      }

      await tx.order.create({
        data: {
          orderNumber,
          customerId,
          customerName,
          email: input.email?.trim() || null,
          phone,
          addressLine1,
          addressLine2: input.addressLine2?.trim() || null,
          city,
          state,
          pincode,
          country: "India",
          paymentMethod: input.paymentMethod === "ONLINE" ? "ONLINE" : "COD",
          paymentStatus: "PENDING",
          status: "PENDING",
          subtotal,
          shippingCharge,
          total,
          notes: input.notes?.trim() || null,
          items: {
            create: products.map((p) => ({
              productId: p.id,
              name: p.name,
              sku: p.sku,
              price: p.price,
              quantity: qtyByProduct.get(p.id)!,
              image: p.images[0]?.url ?? null,
            })),
          },
        },
      });

      // Save the delivery address to the customer's account if requested
      if (customerId && input.saveAddress) {
        await tx.customerAddress.create({
          data: {
            customerId,
            name: customerName,
            phone,
            addressLine1,
            addressLine2: input.addressLine2?.trim() || null,
            city,
            state,
            pincode,
          },
        });
      }
    });

    return { ok: true, orderNumber };
  } catch (err) {
    console.error("placeOrder failed:", err);
    return { ok: false, error: "Could not place your order. Please try again." };
  }
}
