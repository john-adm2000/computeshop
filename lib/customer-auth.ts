import { cookies } from "next/headers";
import { connection } from "next/server";
import { createHmac, scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "./prisma";

export const CUSTOMER_COOKIE = "tb_customer";
export const CUSTOMER_SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days

function secret(): string {
  return (
    process.env.ADMIN_SECRET ??
    process.env.ADMIN_PASSWORD ??
    "techbazaar-dev-secret"
  );
}

// ---------- passwords (scrypt) ----------

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  try {
    const test = scryptSync(password, salt, 64);
    return timingSafeEqual(Buffer.from(hash, "hex"), test);
  } catch {
    return false;
  }
}

// ---------- session cookie ----------

function sign(customerId: string, exp: number): string {
  return createHmac("sha256", secret())
    .update(`customer:${customerId}:${exp}`)
    .digest("hex");
}

export function buildSessionCookie(customerId: string): {
  value: string;
  maxAge: number;
} {
  const exp = Date.now() + CUSTOMER_SESSION_SECONDS * 1000;
  return {
    value: `${customerId}.${exp}.${sign(customerId, exp)}`,
    maxAge: CUSTOMER_SESSION_SECONDS,
  };
}

export async function getSessionCustomerId(): Promise<string | null> {
  await connection();
  const store = await cookies();
  const raw = store.get(CUSTOMER_COOKIE)?.value;
  if (!raw) return null;
  const [id, expStr, sig] = raw.split(".");
  const exp = Number(expStr);
  if (!id || !exp || !sig || exp < Date.now()) return null;
  const expected = sign(id, exp);
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? id : null;
  } catch {
    return null;
  }
}

export async function getCurrentCustomer() {
  const id = await getSessionCustomerId();
  if (!id) return null;
  return prisma.customer.findUnique({ where: { id } });
}

export async function requireCustomer() {
  const customer = await getCurrentCustomer();
  if (!customer) throw new Error("Please sign in to continue.");
  return customer;
}
