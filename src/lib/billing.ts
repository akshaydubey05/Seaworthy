import { createHmac, timingSafeEqual } from "node:crypto";
import {
  findUserByCustomer,
  recordBillingEvent,
  releaseBillingEvent,
  setBillingCustomerRecord,
  upsertSubscriptionRecord,
  type SubscriptionRow,
} from "./db";
import { logEvent } from "./observability";

/**
 * Billing runs on Dodo Payments, a merchant of record. Dodo hosts checkout,
 * charges the card, collects sales tax/VAT, and issues invoices. We only need
 * an API key, a recurring product id, and a webhook signing key.
 *
 * Without those three values the app stays fully usable on the Free plan.
 */

const TEST_BASE_URL = "https://test.dodopayments.com";
const LIVE_BASE_URL = "https://live.dodopayments.com";
const REQUEST_TIMEOUT_MS = 15_000;
const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

function envValue(name: string) {
  const value = process.env[name]?.trim();
  if (!value) return null;
  // Treat template values like "your_api_key" as unconfigured so the UI shows
  // the setup hint instead of failing with a provider 401.
  if (/^(your[_-]|changeme|placeholder|replace[_-]?me|<)/i.test(value)) return null;
  return value;
}

export function dodoApiKey() {
  return envValue("DODO_PAYMENTS_API_KEY");
}

export function dodoProductId() {
  return envValue("DODO_PAYMENTS_PRODUCT_ID");
}

export function dodoWebhookKey() {
  return envValue("DODO_PAYMENTS_WEBHOOK_KEY");
}

/**
 * Test and live mode live on different hosts. `DODO_PAYMENTS_ENVIRONMENT`
 * decides; the key prefix is a safety net so a live key never hits test mode.
 */
export function dodoBaseUrl() {
  const explicit = process.env.DODO_PAYMENTS_BASE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const environment = (process.env.DODO_PAYMENTS_ENVIRONMENT || "").trim().toLowerCase();
  const key = dodoApiKey() ?? "";
  const live =
    environment === "live" ||
    environment === "live_mode" ||
    environment === "production" ||
    key.startsWith("dodo_live_");

  return live ? LIVE_BASE_URL : TEST_BASE_URL;
}

export function billingConfigured() {
  return Boolean(dodoApiKey() && dodoProductId());
}

/* ------------------------------------------------------------------ */
/* API client                                                          */
/* ------------------------------------------------------------------ */

async function dodoRequest<T>(path: string, init: { method: "GET" | "POST"; body?: unknown }): Promise<T> {
  const key = dodoApiKey();
  if (!key) throw new Error("DODO_PAYMENTS_API_KEY is not configured.");

  const response = await fetch(`${dodoBaseUrl()}${path}`, {
    method: init.method,
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Dodo API ${path} failed with ${response.status}: ${detail.slice(0, 300)}`);
  }

  return (await response.json()) as T;
}

export async function createDodoCustomer(input: { email: string; name: string; userId: string }) {
  const customer = await dodoRequest<{ customer_id: string }>("/customers", {
    method: "POST",
    body: {
      email: input.email,
      name: input.name,
      metadata: { userId: input.userId },
    },
  });

  if (!customer.customer_id) throw new Error("Dodo did not return a customer id.");
  return customer.customer_id;
}

export async function createDodoCheckout(input: {
  productId: string;
  customerId: string;
  userId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const session = await dodoRequest<{ checkout_url?: string | null }>("/checkouts", {
    method: "POST",
    body: {
      product_cart: [{ product_id: input.productId, quantity: 1 }],
      customer: { customer_id: input.customerId },
      metadata: { userId: input.userId },
      return_url: input.successUrl,
      cancel_url: input.cancelUrl,
    },
  });

  if (!session.checkout_url) {
    throw new Error("Dodo did not return a checkout URL.");
  }
  return session.checkout_url;
}

export async function createDodoPortalSession(customerId: string, returnUrl: string) {
  const query = new URLSearchParams({ return_url: returnUrl });
  const session = await dodoRequest<{ link?: string | null }>(
    `/customers/${encodeURIComponent(customerId)}/customer-portal/session?${query.toString()}`,
    { method: "POST" },
  );

  if (!session.link) throw new Error("Dodo did not return a customer portal link.");
  return session.link;
}

/* ------------------------------------------------------------------ */
/* Subscription mapping                                                */
/* ------------------------------------------------------------------ */

export type DodoCustomerRef = {
  customer_id?: string | null;
  email?: string | null;
  name?: string | null;
  metadata?: Record<string, unknown> | null;
};

/** The subset of the Dodo subscription payload that we persist. */
export type DodoSubscription = {
  subscription_id: string;
  status: string;
  product_id?: string | null;
  customer?: DodoCustomerRef | null;
  metadata?: Record<string, unknown> | null;
  next_billing_date?: string | null;
  previous_billing_date?: string | null;
  cancel_at_next_billing_date?: boolean | null;
  cancelled_at?: string | null;
  expires_at?: string | null;
  trial_period_days?: number | null;
};

export type DodoWebhookEvent = {
  type: string;
  timestamp?: string;
  business_id?: string;
  data: unknown;
};

function customerIdOf(subscription: DodoSubscription) {
  return subscription.customer?.customer_id || "";
}

/** Dodo sends ISO timestamps; normalise and drop anything unparseable. */
export function subscriptionPeriodEnd(subscription: DodoSubscription): string | null {
  const value = subscription.next_billing_date;
  if (!value) return null;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

export function subscriptionRowFromDodo(subscription: DodoSubscription, userId: string): SubscriptionRow {
  return {
    userId,
    billingSubscriptionId: subscription.subscription_id,
    billingCustomerId: customerIdOf(subscription) || null,
    status: subscription.status,
    productId: subscription.product_id ?? null,
    currentPeriodEnd: subscriptionPeriodEnd(subscription),
    cancelAtPeriodEnd: Boolean(subscription.cancel_at_next_billing_date),
  };
}

async function resolveUserId(subscription: DodoSubscription): Promise<string | null> {
  const metadataUserId = subscription.metadata?.userId;
  if (typeof metadataUserId === "string" && metadataUserId) return metadataUserId;

  const customerId = customerIdOf(subscription);
  if (!customerId) return null;

  try {
    return await findUserByCustomer(customerId);
  } catch (error) {
    logEvent("warn", "dodo_customer_lookup_failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

export async function syncSubscription(subscription: DodoSubscription) {
  const userId = await resolveUserId(subscription);
  if (!userId) {
    logEvent("warn", "dodo_subscription_unmatched", {
      subscriptionId: subscription.subscription_id,
      customerId: customerIdOf(subscription),
    });
    return false;
  }

  await upsertSubscriptionRecord(subscriptionRowFromDodo(subscription, userId));
  return true;
}

export async function rememberCustomer(userId: string, customerId: string) {
  await setBillingCustomerRecord(userId, customerId);
}

/* ------------------------------------------------------------------ */
/* Webhooks (Standard Webhooks signature scheme)                       */
/* ------------------------------------------------------------------ */

export type DodoWebhookHeaders = {
  id: string | null;
  timestamp: string | null;
  signature: string | null;
};

function signingKey(secret: string) {
  const raw = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  // Standard Webhooks secrets are base64. Accept a plain value too so a
  // hand-made secret does not fail with an unhelpful "invalid signature".
  return /^[A-Za-z0-9+/]+={0,2}$/.test(raw) ? Buffer.from(raw, "base64") : Buffer.from(raw, "utf8");
}

export function signDodoWebhook(
  rawBody: string,
  headers: DodoWebhookHeaders,
  secret: string,
  nowMs = Date.now(),
): boolean {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature) return false;

  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds)) return false;
  if (Math.abs(nowMs / 1000 - seconds) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const expected = createHmac("sha256", signingKey(secret))
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest();

  for (const part of signature.split(" ")) {
    const [version, value] = part.split(",");
    if (version !== "v1" || !value) continue;

    const given = Buffer.from(value, "base64");
    if (given.length === expected.length && timingSafeEqual(given, expected)) return true;
  }

  return false;
}

export function verifyDodoWebhook(
  rawBody: string,
  headers: DodoWebhookHeaders,
  secret: string,
  nowMs = Date.now(),
): DodoWebhookEvent {
  if (!signDodoWebhook(rawBody, headers, secret, nowMs)) {
    throw new Error("Invalid Dodo webhook signature.");
  }

  const event = JSON.parse(rawBody) as DodoWebhookEvent;
  if (!event || typeof event.type !== "string" || !("data" in event)) {
    throw new Error("Malformed Dodo webhook payload.");
  }
  return event;
}

export async function claimBillingEvent(eventId: string, type: string) {
  return recordBillingEvent(eventId, type);
}

export async function releaseClaimedEvent(eventId: string) {
  await releaseBillingEvent(eventId);
}
