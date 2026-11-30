import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { claimBillingEvent, getStripe, releaseClaimedEvent, stripeWebhookSecret, syncSubscription } from "@/lib/billing";
import { captureError, logEvent } from "@/lib/observability";

/**
 * Stripe webhook. Signature verification needs the raw body, so this route
 * reads text() and never parses JSON first.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = stripeWebhookSecret();
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Billing webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const raw = await request.text();
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch (error) {
    logEvent("warn", "stripe_webhook_invalid_signature", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    const firstDelivery = await claimBillingEvent(event.id, event.type);
    if (!firstDelivery) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription) {
          const id = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
          const subscription = await stripe.subscriptions.retrieve(id);
          await syncSubscription(subscription);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      }
      default:
        break;
    }

    logEvent("info", "stripe_webhook_handled", { eventId: event.id, type: event.type });
    return NextResponse.json({ received: true });
  } catch (error) {
    await captureError(error, { route: "/api/billing/webhook", eventId: event.id, type: event.type });
    // Returning 500 makes Stripe retry. Drop the idempotency marker so the
    // retry is processed instead of being treated as a duplicate.
    await releaseClaimedEvent(event.id).catch(() => undefined);
    return NextResponse.json({ error: "Webhook handling failed." }, { status: 500 });
  }
}
