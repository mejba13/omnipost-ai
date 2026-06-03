import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic route protection (FR-01): redirect unauthenticated users to
 * /sign-in. This only checks for the session cookie's presence at the edge;
 * authoritative validation happens in RSCs/handlers via getSession().
 */
export function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(signInUrl);
  }
  return NextResponse.next();
}

export const config = {
  // Protect everything except auth pages, the auth API, and static assets.
  matcher: [
    "/((?!sign-in|sign-up|reset-password|api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};
