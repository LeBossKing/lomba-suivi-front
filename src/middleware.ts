/**
 * middleware.ts (Next.js App Router)
 *
 * Only blocks unauthenticated access to protected routes.
 * Auth pages (/auth/*) are ALWAYS accessible — we never redirect
 * away from them here. Role-based layout redirects handle that
 * client-side via Zustand so we never fight stale cookies.
 */

import { NextRequest, NextResponse } from "next/server";

// These paths are always accessible regardless of session state
const ALWAYS_PUBLIC = ["/auth/", "/health", "/"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let all public/auth paths through without any cookie check
  const isAlwaysPublic = ALWAYS_PUBLIC.some(
    (p) => pathname === p || pathname.startsWith(p)
  );
  if (isAlwaysPublic) return NextResponse.next();

  // For protected routes (/patient/*, /clinician/*, /admin/*),
  // require a session cookie — redirect to login if absent
  const hasSession = request.cookies.has("sessionid");
  if (!hasSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
