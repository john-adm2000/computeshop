import { cookies } from "next/headers";
import { connection } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "tb_admin";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8; // 8 hours

function secret(): string {
  return (
    process.env.ADMIN_SECRET ??
    process.env.ADMIN_PASSWORD ??
    "techbazaar-dev-secret"
  );
}

export function signAdminSession(exp: number): string {
  return createHmac("sha256", secret()).update(`admin:${exp}`).digest("hex");
}

export async function isAdmin(): Promise<boolean> {
  await connection();
  const store = await cookies();
  const raw = store.get(ADMIN_COOKIE)?.value;
  if (!raw) return false;
  const [expStr, sig] = raw.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now()) return false;
  const expected = signAdminSession(exp);
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new Error("Unauthorized");
  }
}
