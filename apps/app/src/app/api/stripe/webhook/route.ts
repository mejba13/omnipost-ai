import { getDb } from "@omnipost/db";
import { handleWebhookEvent } from "@omnipost/api";

/**
 * Stripe webhook (FR-11). Verifies the signature and updates the subscription
 * mirror + grants credits via the ledger. Resolved at request time so the build
 * never needs Stripe/DB env.
 */
export async function POST(req: Request): Promise<Response> {
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing stripe-signature", { status: 400 });
  const body = await req.text();
  try {
    const status = await handleWebhookEvent(getDb(), body, signature);
    return Response.json({ received: true, status });
  } catch (err) {
    return new Response(`Webhook error: ${err instanceof Error ? err.message : "unknown"}`, {
      status: 400,
    });
  }
}
