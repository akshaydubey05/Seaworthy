import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  dodoBaseUrl,
  subscriptionPeriodEnd,
  subscriptionRowFromDodo,
  verifyDodoWebhook,
  type DodoWebhookHeaders,
} from "@/lib/billing";
import { billingConfigured, getPlanState, planAllowsDeepScan, planFromStatus } from "@/lib/entitlements";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("plan mapping", () => {
  it("keeps Pro access for active, trialing, and past_due subscriptions", () => {
    expect(planFromStatus("active")).toBe("pro");
    expect(planFromStatus("trialing")).toBe("pro");
    expect(planFromStatus("past_due")).toBe("pro");
  });

  it("drops to Free for ended, unpaid, or paused subscriptions", () => {
    for (const status of [
      "pending",
      "on_hold",
      "paused",
      "cancelled",
      "failed",
      "expired",
      "canceled",
      "unpaid",
      "incomplete",
      "",
      null,
      undefined,
    ]) {
      expect(planFromStatus(status)).toBe("free");
    }
  });

  it("only Pro can use deep scan", () => {
    expect(planAllowsDeepScan("pro")).toBe(true);
    expect(planAllowsDeepScan("free")).toBe(false);
  });

  it("treats signed-out users as Free without touching the database", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const state = await getPlanState(null);
    expect(state.plan).toBe("free");
    expect(state.dbConfigured).toBe(false);
    expect(state.status).toBeNull();
  });
});

describe("billing configuration", () => {
  it("requires both an API key and a product id", () => {
    vi.stubEnv("DODO_PAYMENTS_API_KEY", "");
    vi.stubEnv("DODO_PAYMENTS_PRODUCT_ID", "");
    expect(billingConfigured()).toBe(false);

    vi.stubEnv("DODO_PAYMENTS_API_KEY", "dodo_test_example");
    expect(billingConfigured()).toBe(false);

    vi.stubEnv("DODO_PAYMENTS_PRODUCT_ID", "pdt_example");
    expect(billingConfigured()).toBe(true);
  });

  it("uses test mode by default and live mode when configured", () => {
    vi.stubEnv("DODO_PAYMENTS_ENVIRONMENT", "");
    vi.stubEnv("DODO_PAYMENTS_API_KEY", "dodo_test_example");
    expect(dodoBaseUrl()).toBe("https://test.dodopayments.com");

    vi.stubEnv("DODO_PAYMENTS_API_KEY", "dodo_live_example");
    expect(dodoBaseUrl()).toBe("https://live.dodopayments.com");

    vi.stubEnv("DODO_PAYMENTS_ENVIRONMENT", "live_mode");
    vi.stubEnv("DODO_PAYMENTS_API_KEY", "dodo_test_example");
    expect(dodoBaseUrl()).toBe("https://live.dodopayments.com");
  });
});

describe("Dodo subscription mapping", () => {
  const base = {
    subscription_id: "sub_123",
    status: "active",
    product_id: "pdt_pro",
    customer: { customer_id: "cus_123" },
    next_billing_date: "2027-01-15T12:00:00Z",
    cancel_at_next_billing_date: false,
  };

  it("maps a subscription into a row", () => {
    const row = subscriptionRowFromDodo({ ...base, metadata: { userId: "user_abc" } }, "user_abc");

    expect(row).toEqual({
      userId: "user_abc",
      billingSubscriptionId: "sub_123",
      billingCustomerId: "cus_123",
      status: "active",
      productId: "pdt_pro",
      currentPeriodEnd: new Date("2027-01-15T12:00:00Z").toISOString(),
      cancelAtPeriodEnd: false,
    });
  });

  it("tolerates a missing customer or product", () => {
    const row = subscriptionRowFromDodo(
      { subscription_id: "sub_456", status: "past_due", customer: null },
      "user_abc",
    );
    expect(row.billingCustomerId).toBeNull();
    expect(row.billingSubscriptionId).toBe("sub_456");
    expect(row.productId).toBeNull();
    expect(row.currentPeriodEnd).toBeNull();
  });

  it("drops unparseable billing dates", () => {
    expect(subscriptionPeriodEnd({ ...base, next_billing_date: "not-a-date" })).toBeNull();
    expect(subscriptionPeriodEnd({ ...base, next_billing_date: null })).toBeNull();
  });

  it("carries the cancel-at-next-billing-date flag", () => {
    const row = subscriptionRowFromDodo({ ...base, cancel_at_next_billing_date: true }, "user_abc");
    expect(row.cancelAtPeriodEnd).toBe(true);
  });
});

describe("Dodo webhook signatures", () => {
  const signingSecret = Buffer.from("seaworthy-test-signing-key").toString("base64");
  const secret = `whsec_${signingSecret}`;
  const rawBody = JSON.stringify({ type: "subscription.active", data: { subscription_id: "sub_123" } });

  function headersFor(body: string, id: string, seconds: number, key = signingSecret) {
    const signature = createHmac("sha256", Buffer.from(key, "base64"))
      .update(`${id}.${seconds}.${body}`)
      .digest("base64");
    return { id, timestamp: String(seconds), signature: `v1,${signature}` } satisfies DodoWebhookHeaders;
  }

  it("accepts a correctly signed payload", () => {
    const now = Date.now();
    const headers = headersFor(rawBody, "evt_1", Math.floor(now / 1000));
    const event = verifyDodoWebhook(rawBody, headers, secret, now);
    expect(event.type).toBe("subscription.active");
  });

  it("accepts one valid signature among several", () => {
    const now = Date.now();
    const headers = headersFor(rawBody, "evt_1", Math.floor(now / 1000));
    headers.signature = `v1,${Buffer.from("bogus").toString("base64")} ${headers.signature}`;
    expect(verifyDodoWebhook(rawBody, headers, secret, now).type).toBe("subscription.active");
  });

  it("rejects a tampered body", () => {
    const now = Date.now();
    const headers = headersFor(rawBody, "evt_1", Math.floor(now / 1000));
    expect(() =>
      verifyDodoWebhook(rawBody.replace("sub_123", "sub_999"), headers, secret, now),
    ).toThrow(/signature/i);
  });

  it("rejects the wrong secret", () => {
    const now = Date.now();
    const headers = headersFor(rawBody, "evt_1", Math.floor(now / 1000));
    expect(() => verifyDodoWebhook(rawBody, headers, `whsec_${Buffer.from("other").toString("base64")}`, now)).toThrow(
      /signature/i,
    );
  });

  it("rejects a stale timestamp to block replays", () => {
    const now = Date.now();
    const headers = headersFor(rawBody, "evt_1", Math.floor(now / 1000) - 60 * 60);
    expect(() => verifyDodoWebhook(rawBody, headers, secret, now)).toThrow(/signature/i);
  });

  it("rejects missing signature headers", () => {
    expect(() =>
      verifyDodoWebhook(rawBody, { id: null, timestamp: null, signature: null }, secret),
    ).toThrow(/signature/i);
  });
});
