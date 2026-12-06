import { NextResponse } from "next/server";
import {
  claimBillingEvent,
  dodoWebhookKey,
  releaseClaimedEvent,
  syncSubscription,
  verifyDodoWebhook,
  type DodoSubscription,
} from "@/lib/billing";
import { captureError, logEvent } from "@/lib/observability";

/**
 * Every subscription lifecycle event carries the full subscription object, so
 * one sync path keeps our database in step with Dodo.
 * https://docs.dodopayments.com/developer-resources/webhooks/intents/subscription
 */
const SUBSCRIPTION_EVENTS = new Set([
  "subscription.active",
  "subscription.updated",
  "subscription.renewed",
  "subscription.plan_changed",
  "subscription.past_due",
  "subscription.on_hold",
  "subscription.paused",
  "subscription.unpaused",
  "subscription.update_payment_method",
  "subscription.cancelled",
  "subscription.failed",
  "subscription.expired",
]);

/**
 * Dodo webhook. Signature verification needs the raw body, so this route reads
 * text() and never parses JSON before verifying the Standard Webhooks headers.
 */
export async function POST(request: Request) {
  const secret = dodoWebhookKey();
  if (!secret) {
    return NextResponse.json({ error: "Billing webhook is not configured." }, { status: 503 });
  }

  const headers = {
    id: request.headers.get("webhook-id"),
    timestamp: request.headers.get("webhook-timestamp"),
    signature: request.headers.get("webhook-signature"),
  };

  if (!headers.id || !headers.timestamp || !headers.signature) {
    return NextResponse.json({ error: "Missing webhook signature headers." }, { status: 400 });
  }

  const raw = await request.text();

  let event;
  try {
    event = verifyDodoWebhook(raw, headers, secret);
  } catch (error) {
    logEvent("warn", "dodo_webhook_invalid_signature", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const eventId = headers.id;

  try {
    const firstDelivery = await claimBillingEvent(eventId, event.type);
    if (!firstDelivery) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (SUBSCRIPTION_EVENTS.has(event.type)) {
      await syncSubscription(event.data as DodoSubscription);
    }

    logEvent("info", "dodo_webhook_handled", { eventId, type: event.type });
    return NextResponse.json({ received: true });
  } catch (error) {
    await captureError(error, { route: "/api/billing/webhook", eventId, type: event.type });
    // Returning 500 makes Dodo retry. Drop the idempotency marker so the retry
    // is processed instead of being treated as a duplicate.
    await releaseClaimedEvent(eventId).catch(() => undefined);
    return NextResponse.json({ error: "Webhook handling failed." }, { status: 500 });
  }
}
