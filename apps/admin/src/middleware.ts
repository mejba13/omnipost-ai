import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic auth gate for the admin app. Role enforcement (admin-only) is done
 * authoritatively in server components via requireAdmin() — the cookie check
 * here only blocks fully-unauthenticated requests at the edge.
 */
export function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!sign-in|forbidden|api/auth|_next/static|_next/image|favicon.ico).*)"],
};
