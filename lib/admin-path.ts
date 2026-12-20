// Public base path of the admin panel. The real routes live under /admin,
// but proxy.ts only serves them at this unguessable path and 404s /admin.
// Set NEXT_PUBLIC_ADMIN_PATH in .env (required in production).
export const ADMIN_PATH =
  process.env.NEXT_PUBLIC_ADMIN_PATH ?? "boss-x7k2";

export function adminUrl(suffix = ""): string {
  return `/${ADMIN_PATH}${suffix}`;
}
