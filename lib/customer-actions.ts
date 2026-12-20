"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import {
  CUSTOMER_COOKIE,
  buildSessionCookie,
  getSessionCustomerId,
  hashPassword,
  requireCustomer,
  verifyPassword,
} from "./customer-auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^\d{6}$/;

export type AuthResult = { ok: true } | { ok: false; error: string };

// ---------- auth ----------

export async function signupCustomer(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthResult> {
  try {
    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const password = input.password ?? "";

    if (!name || name.length > 100) return { ok: false, error: "Please enter your name." };
    if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
    if (password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
    if (input.phone && !PHONE_RE.test(input.phone.trim())) {
      return { ok: false, error: "Please enter a valid 10-digit mobile number." };
    }

    const existing = await prisma.customer.findUnique({ where: { email } });
    if (existing) return { ok: false, error: "An account with this email already exists. Try signing in." };

    const customer = await prisma.customer.create({
      data: {
        name,
        email,
        phone: input.phone?.trim() || null,
        passwordHash: hashPassword(password),
      },
    });

    const session = buildSessionCookie(customer.id);
    (await cookies()).set(CUSTOMER_COOKIE, session.value, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: session.maxAge,
    });
    return { ok: true };
  } catch (err) {
    console.error("signupCustomer failed:", err);
    return { ok: false, error: "Could not create your account. Please try again." };
  }
}

export async function loginCustomer(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  try {
    const email = input.email?.trim().toLowerCase();
    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer || !verifyPassword(input.password ?? "", customer.passwordHash)) {
      return { ok: false, error: "Invalid email or password." };
    }

    const session = buildSessionCookie(customer.id);
    (await cookies()).set(CUSTOMER_COOKIE, session.value, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: session.maxAge,
    });
    return { ok: true };
  } catch (err) {
    console.error("loginCustomer failed:", err);
    return { ok: false, error: "Could not sign you in. Please try again." };
  }
}

export async function logoutCustomer(): Promise<void> {
  (await cookies()).delete(CUSTOMER_COOKIE);
  redirect("/");
}

// ---------- profile ----------

export async function updateProfile(input: {
  name: string;
  phone?: string;
}): Promise<AuthResult> {
  try {
    const customer = await requireCustomer();
    const name = input.name?.trim();
    if (!name || name.length > 100) return { ok: false, error: "Please enter your name." };
    if (input.phone && !PHONE_RE.test(input.phone.trim())) {
      return { ok: false, error: "Please enter a valid 10-digit mobile number." };
    }
    await prisma.customer.update({
      where: { id: customer.id },
      data: { name, phone: input.phone?.trim() || null },
    });
    revalidatePath("/account");
    return { ok: true };
  } catch (err) {
    console.error("updateProfile failed:", err);
    return { ok: false, error: "Could not update your profile." };
  }
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<AuthResult> {
  try {
    const customer = await requireCustomer();
    if (!verifyPassword(input.currentPassword ?? "", customer.passwordHash)) {
      return { ok: false, error: "Current password is incorrect." };
    }
    if ((input.newPassword ?? "").length < 8) {
      return { ok: false, error: "New password must be at least 8 characters." };
    }
    await prisma.customer.update({
      where: { id: customer.id },
      data: { passwordHash: hashPassword(input.newPassword) },
    });
    return { ok: true };
  } catch (err) {
    console.error("changePassword failed:", err);
    return { ok: false, error: "Could not change password." };
  }
}

// ---------- addresses ----------

export type AddressInput = {
  label?: string;
  name?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
};

function validateAddress(a: AddressInput): string | null {
  if (!a.addressLine1?.trim()) return "Please enter your address.";
  if (!a.city?.trim()) return "Please enter your city.";
  if (!a.state) return "Please select your state.";
  if (!PINCODE_RE.test(a.pincode?.trim() ?? "")) return "Please enter a valid 6-digit pincode.";
  if (a.phone && !PHONE_RE.test(a.phone.trim())) return "Please enter a valid 10-digit mobile number.";
  return null;
}

export async function saveAddress(
  addressId: string | null,
  input: AddressInput
): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const customer = await requireCustomer();
    const invalid = validateAddress(input);
    if (invalid) return { ok: false, error: invalid };

    const data = {
      label: input.label?.trim() || null,
      name: input.name?.trim() || null,
      phone: input.phone?.trim() || null,
      addressLine1: input.addressLine1.trim(),
      addressLine2: input.addressLine2?.trim() || null,
      city: input.city.trim(),
      state: input.state,
      pincode: input.pincode.trim(),
      isDefault: !!input.isDefault,
    };

    if (input.isDefault) {
      await prisma.customerAddress.updateMany({
        where: { customerId: customer.id },
        data: { isDefault: false },
      });
    }

    // First address becomes default automatically
    const count = await prisma.customerAddress.count({ where: { customerId: customer.id } });
    const isDefault = input.isDefault || (count === 0 && !addressId);
    if (isDefault) {
      await prisma.customerAddress.updateMany({
        where: { customerId: customer.id, NOT: addressId ? { id: addressId } : undefined },
        data: { isDefault: false },
      });
    }

    const saved = addressId
      ? await prisma.customerAddress.update({ where: { id: addressId }, data: { ...data, isDefault } })
      : await prisma.customerAddress.create({
          data: { ...data, isDefault, customerId: customer.id },
        });

    revalidatePath("/account/addresses");
    revalidatePath("/checkout");
    return { ok: true, id: saved.id };
  } catch (err) {
    console.error("saveAddress failed:", err);
    return { ok: false, error: "Could not save address." };
  }
}

export async function deleteAddress(
  addressId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const customer = await requireCustomer();
    const addr = await prisma.customerAddress.findUnique({ where: { id: addressId } });
    if (!addr || addr.customerId !== customer.id) {
      return { ok: false, error: "Address not found." };
    }
    await prisma.customerAddress.delete({ where: { id: addressId } });
    // Promote another address to default if needed
    if (addr.isDefault) {
      const next = await prisma.customerAddress.findFirst({
        where: { customerId: customer.id },
        orderBy: { createdAt: "asc" },
      });
      if (next) {
        await prisma.customerAddress.update({ where: { id: next.id }, data: { isDefault: true } });
      }
    }
    revalidatePath("/account/addresses");
    return { ok: true };
  } catch (err) {
    console.error("deleteAddress failed:", err);
    return { ok: false, error: "Could not delete address." };
  }
}

export async function setDefaultAddress(
  addressId: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const customer = await requireCustomer();
    const addr = await prisma.customerAddress.findUnique({ where: { id: addressId } });
    if (!addr || addr.customerId !== customer.id) {
      return { ok: false, error: "Address not found." };
    }
    await prisma.$transaction([
      prisma.customerAddress.updateMany({
        where: { customerId: customer.id },
        data: { isDefault: false },
      }),
      prisma.customerAddress.update({ where: { id: addressId }, data: { isDefault: true } }),
    ]);
    revalidatePath("/account/addresses");
    return { ok: true };
  } catch (err) {
    console.error("setDefaultAddress failed:", err);
    return { ok: false, error: "Could not update address." };
  }
}

// used by checkout to know who's logged in
export async function getCustomerIdForOrder(): Promise<string | null> {
  return getSessionCustomerId();
}
