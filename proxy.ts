import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/libs/jwt/jwt";

const protectedRoutes = ["/bookings", "/dashboard"];
const authRoutes = ["/auth/signin", "/auth/signup"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("token")?.value;
  const user = token ? verifyToken(token) : null;

  // Redirect logged-in users away from auth pages
  if (authRoutes.some((r) => pathname.startsWith(r)) && user) {
    return NextResponse.redirect(new URL("/bookings", req.url));
  }

  // Redirect unauthenticated users from protected pages
  if (protectedRoutes.some((r) => pathname.startsWith(r)) && !user) {
    return NextResponse.redirect(new URL("/auth/signin", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/bookings", "/bookings/:path*", "/dashboard", "/dashboard/:path*", "/auth/:path*"],
};
