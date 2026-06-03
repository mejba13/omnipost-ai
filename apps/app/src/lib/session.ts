import "server-only";
import { headers } from "next/headers";
import { getAuth } from "@omnipost/auth";

/** Resolve the current session on the server (RSC / route handlers). */
export async function getSession() {
  return getAuth().api.getSession({ headers: await headers() });
}
