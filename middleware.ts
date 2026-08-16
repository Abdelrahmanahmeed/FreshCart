import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Routes that require login (checkout / account area — Noon-style). */
const protectedMatchers = [
  /^\/checkout(?:\/|$)/,
  /^\/orders(?:\/|$)/,
  /^\/profile(?:\/|$)/,
  /^\/wishlist(?:\/|$)/,
];

const authPages = ["/login", "/register"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isAuthPage = authPages.includes(pathname);
  const isProtected = protectedMatchers.some((pattern) =>
    pattern.test(pathname)
  );

  // Logged-in users shouldn't stay on login/register
  if (token && isAuthPage) {
    const callbackUrl = req.nextUrl.searchParams.get("callbackUrl");
    const safeCallback =
      callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
        ? callbackUrl
        : "/";
    return NextResponse.redirect(new URL(safeCallback, req.url));
  }

  // Guests can't open protected commerce pages
  if (!token && isProtected) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/checkout/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/wishlist/:path*",
    "/login",
    "/register",
  ],
};
