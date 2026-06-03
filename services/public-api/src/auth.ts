import type { Context, Next } from "hono";
import { eq } from "drizzle-orm";
import { apiKeys, subscriptions, type Database } from "@omnipost/db";
import { hashApiKey } from "@omnipost/api/keys";

export interface Vars {
  Variables: { userId: string };
}

/**
 * `omnipost-api-key` auth + paid-plan gate (PRD §11). The key is hashed and
 * looked up; access requires an **active** (non-trial) subscription — the trial
 * excludes the API per PRD §15. Updates `last_used_at` on success.
 */
export function makeApiKeyAuth(db: Database) {
  return async (c: Context<Vars>, next: Next) => {
    const key = c.req.header("omnipost-api-key");
    if (!key) {
      return c.json({ error: { code: "unauthorized", message: "Missing omnipost-api-key." } }, 401);
    }
    const [row] = await db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.hashedKey, hashApiKey(key)))
      .limit(1);
    if (!row) {
      return c.json({ error: { code: "unauthorized", message: "Invalid API key." } }, 401);
    }

    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, row.userId))
      .limit(1);
    if (!sub || sub.status !== "active") {
      return c.json(
        {
          error: { code: "payment_required", message: "API access requires an active paid plan." },
        },
        403,
      );
    }

    c.set("userId", row.userId);
    await db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, row.id));
    await next();
  };
}
