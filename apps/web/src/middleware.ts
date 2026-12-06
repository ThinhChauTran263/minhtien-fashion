import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/security";

/**
 * Server-side route protection for authenticated areas (`/admin/*` and `/account/*`).
 * Verifies presence of HttpOnly auth cookies before rendering the route.
 * Role authorization for `/admin` is still enforced by the backend API and AdminLayout.
 */
export function middleware(request: NextRequest) {
  const accessToken =
    request.cookies.get("mtf_access_token")?.value?.trim() ||
    request.cookies.get("access_token")?.value?.trim();
  const refreshToken =
    request.cookies.get("mtf_refresh_token")?.value?.trim() ||
    request.cookies.get("refresh_token")?.value?.trim();

  if (accessToken || refreshToken) {
    return NextResponse.next();
  }

  const rawTarget = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  const nextPath = safeRedirectPath(rawTarget, "/");

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", nextPath);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*"],
};
