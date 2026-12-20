import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_PATH = process.env.NEXT_PUBLIC_ADMIN_PATH ?? "boss-x7k2";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Static assets, images and files with extensions pass through untouched.
  if (pathname.startsWith("/_next") || pathname.includes(".")) {
    return NextResponse.next();
  }

  const base = `/${ADMIN_PATH}`;

  // Secret admin URL -> internal /admin routes (URL stays secret in the browser).
  if (pathname === base || pathname.startsWith(`${base}/`)) {
    const url = request.nextUrl.clone();
    url.pathname =
      pathname === base ? "/admin" : `/admin${pathname.slice(base.length)}`;
    return NextResponse.rewrite(url);
  }

  // The real /admin routes are not publicly reachable.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.next();
}
