import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@omnipost/auth";

export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}

/**
 * Gate a server component to admins (FR-13). Redirects unauthenticated users to
 * sign-in and authenticated non-admins to /forbidden.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (session.user.role !== "admin") redirect("/forbidden");
  return session;
}
