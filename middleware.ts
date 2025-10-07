import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyJwt, JWT_COOKIE_NAME } from "@/lib/auth";

const PUBLIC_PATHS = new Set([
  "/login",
  "/api/auth/student",
  "/api/auth/admin",
  "/api/auth/logout",
]);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  console.log("Middleware - Path:", pathname);

  if (
    PUBLIC_PATHS.has(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/public") ||
    pathname.startsWith("/api/")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get(JWT_COOKIE_NAME)?.value;

  if (!token) {
    console.log("Token missing, redirecting to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const payload = await verifyJwt(token);
  if (!payload || !payload.role) {
    console.log("JWT invalid, redirecting to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Prevent logged-in users from visiting login page
  if (pathname === "/login") {
    const redirectUrl = payload.role === "admin" ? "/" : "/student/profile";
    return NextResponse.redirect(new URL(redirectUrl, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
