import Stripe from "stripe";
import {
  findUserByCustomer,
  recordBillingEvent,
  releaseBillingEvent,
  setStripeCustomerRecord,
  upsertSubscriptionRecord,
  type SubscriptionRow,
} from "./db";
import { logEvent } from "./observability";

let cachedStripe: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!cachedStripe) {
    cachedStripe = new Stripe(key, {
      appInfo: { name: "Seaworthy", version: "2.0.0" },
      maxNetworkRetries: 2,
    });
  }
  return cachedStripe;
}

export function stripePriceId() {
  return process.env.STRIPE_PRICE_ID || null;
}

export function stripeWebhookSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET || null;
}

type SubscriptionLike = {
  id: string;
  customer: string | { id: string };
  status: string;
  metadata?: Record<string, string> | null;
  cancel_at_period_end?: boolean | null;
  current_period_end?: number | null;
  items?: {
    data?: Array<{
      price?: { id?: string } | null;
      current_period_end?: number | null;
    }>;
  } | null;
};

function customerIdOf(subscription: SubscriptionLike) {
  return typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
}

/**
 * Stripe moved `current_period_end` onto subscription items in recent API
 * versions. Read both so this keeps working across account API versions.
 */
export function subscriptionPeriodEnd(subscription: SubscriptionLike): string | null {
  const seconds =
    subscription.current_period_end ??
    subscription.items?.data?.[0]?.current_period_end ??
    null;
  return typeof seconds === "number" ? new Date(seconds * 1000).toISOString() : null;
}

export function subscriptionRowFromStripe(
  subscription: SubscriptionLike,
  userId: string,
): SubscriptionRow {
  return {
    userId,
    stripeSubscriptionId: subscription.id,
    stripeCustomerId: customerIdOf(subscription),
    status: subscription.status,
    priceId: subscription.items?.data?.[0]?.price?.id ?? null,
    currentPeriodEnd: subscriptionPeriodEnd(subscription),
    cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
  };
}

async function resolveUserId(subscription: SubscriptionLike): Promise<string | null> {
  const fromMetadata = subscription.metadata?.userId;
  if (fromMetadata) return fromMetadata;
  try {
    return await findUserByCustomer(customerIdOf(subscription));
  } catch (error) {
    logEvent("warn", "stripe_customer_lookup_failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export async function syncSubscription(subscription: SubscriptionLike) {
  const userId = await resolveUserId(subscription);
  if (!userId) {
    logEvent("warn", "stripe_subscription_unmatched", { subscriptionId: subscription.id });
    return false;
  }
  const row = subscriptionRowFromStripe(subscription, userId);
  await upsertSubscriptionRecord(row);
  return true;
}

export async function rememberCustomer(userId: string, customerId: string) {
  await setStripeCustomerRecord(userId, customerId);
}

export async function claimBillingEvent(eventId: string, type: string) {
  return recordBillingEvent(eventId, type);
}

export async function releaseClaimedEvent(eventId: string) {
  await releaseBillingEvent(eventId);
}
