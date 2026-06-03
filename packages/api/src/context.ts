import { getDb, type Database } from "@omnipost/db";
import { getAuth } from "@omnipost/auth";
import type { UserRole } from "@omnipost/db";

/**
 * tRPC request context (PRD §10.3) — internal dashboards only. Carries the
 * Drizzle client plus the authenticated user resolved from the Better Auth
 * session. Never exposed to third parties (that's services/public-api).
 */
export interface Context {
  db: Database;
  userId: string | null;
  role: UserRole | null;
  headers: Headers;
}

export async function createContext(opts: { headers: Headers }): Promise<Context> {
  const session = await getAuth().api.getSession({ headers: opts.headers });
  return {
    db: getDb(),
    headers: opts.headers,
    userId: session?.user.id ?? null,
    role: (session?.user.role as UserRole | undefined) ?? null,
  };
}

/** Build a context directly (tests, server-side callers) without HTTP. */
export function createDirectContext(opts: {
  db: Database;
  userId: string | null;
  role?: UserRole | null;
}): Context {
  return {
    db: opts.db,
    userId: opts.userId,
    role: opts.role ?? (opts.userId ? "user" : null),
    headers: new Headers(),
  };
}
