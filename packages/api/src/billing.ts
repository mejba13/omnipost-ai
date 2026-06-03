import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { recordCreditChange, subscriptions, user, type Database, type Plan } from "@omnipost/db";

/**
 * Stripe subscriptions + metered credits (FR-11, PRD §15). Monthly credit
 * grants flow through the append-only ledger. Stripe is lazy/env-gated so
 * builds and tests don't require keys.
 */
export const PLAN_CREDITS: Record<Plan, number> = {
  starter: 1250,
  creator: 5000,
  agency: 28000,
};

export function creditsForPlan(plan: Plan): number {
  return PLAN_CREDITS[plan];
}

export function priceIdForPlan(plan: Plan): string | undefined {
  return {
    starter: process.env.STRIPE_PRICE_STARTER,
    creator: process.env.STRIPE_PRICE_CREATOR,
    agency: process.env.STRIPE_PRICE_AGENCY,
  }[plan];
}

let _stripe: Stripe | undefined;
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  return (_stripe ??= new Stripe(key));
}

export async function createCheckoutSession(opts: {
  userId: string;
  email: string;
  plan: Plan;
  successUrl: string;
  cancelUrl: string;
}): Promise<string> {
  const price = priceIdForPlan(opts.plan);
  if (!price) throw new Error(`No Stripe price configured for plan ${opts.plan}.`);
  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer_email: opts.email,
    line_items: [{ price, quantity: 1 }],
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
    client_reference_id: opts.userId,
    metadata: { userId: opts.userId, plan: opts.plan },
  });
  if (!session.url) throw new Error("Stripe did not return a checkout URL.");
  return session.url;
}

/** Activate a subscription + grant the plan's monthly credits (idempotent-ish). */
export async function activateSubscription(
  db: Database,
  opts: { userId: string; plan: Plan; stripeId: string; periodEnd?: Date },
): Promise<void> {
  await db
    .insert(subscriptions)
    .values({
      userId: opts.userId,
      plan: opts.plan,
      status: "active",
      stripeId: opts.stripeId,
      periodEnd: opts.periodEnd,
    })
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: {
        plan: opts.plan,
        status: "active",
        stripeId: opts.stripeId,
        periodEnd: opts.periodEnd,
      },
    });
  await db.update(user).set({ planId: opts.plan }).where(eq(user.id, opts.userId));
  await recordCreditChange(db, {
    userId: opts.userId,
    delta: creditsForPlan(opts.plan),
    reason: `plan.${opts.plan}.refill`,
  });
}

/**
 * Verify + handle a Stripe webhook. Updates the subscription mirror and grants
 * credits on activation. Returns a short status for logging.
 */
export async function handleWebhookEvent(
  db: Database,
  rawBody: string,
  signature: string,
): Promise<string> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set.");
  const event = getStripe().webhooks.constructEvent(rawBody, signature, secret);

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object;
      const userId = s.metadata?.userId ?? s.client_reference_id ?? undefined;
      const plan = (s.metadata?.plan ?? "starter") as Plan;
      if (userId) {
        await activateSubscription(db, {
          userId,
          plan,
          stripeId: typeof s.subscription === "string" ? s.subscription : (s.id ?? ""),
        });
      }
      return `activated ${userId ?? "unknown"}`;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const userId = sub.metadata?.userId;
      if (userId) {
        await db
          .update(subscriptions)
          .set({ status: "canceled" })
          .where(eq(subscriptions.userId, userId));
      }
      return `canceled ${userId ?? "unknown"}`;
    }
    default:
      return `ignored ${event.type}`;
  }
}
