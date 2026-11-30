import { afterEach, describe, expect, it, vi } from "vitest";
import { subscriptionPeriodEnd, subscriptionRowFromStripe } from "@/lib/billing";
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

  it("drops to Free for ended or incomplete subscriptions", () => {
    for (const status of ["canceled", "unpaid", "incomplete", "incomplete_expired", "paused", "", null, undefined]) {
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
  it("requires both a secret key and a price id", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("STRIPE_PRICE_ID", "");
    expect(billingConfigured()).toBe(false);

    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_example");
    expect(billingConfigured()).toBe(false);

    vi.stubEnv("STRIPE_PRICE_ID", "price_example");
    expect(billingConfigured()).toBe(true);
  });
});

describe("Stripe subscription mapping", () => {
  const base = {
    id: "sub_123",
    customer: "cus_123",
    status: "active",
    cancel_at_period_end: false,
  };

  it("maps a subscription with an item period end", () => {
    const row = subscriptionRowFromStripe(
      {
        ...base,
        metadata: { userId: "user_abc" },
        items: {
          data: [{ price: { id: "price_pro" }, current_period_end: 1_800_000_000 }],
        },
      },
      "user_abc",
    );

    expect(row).toEqual({
      userId: "user_abc",
      stripeSubscriptionId: "sub_123",
      stripeCustomerId: "cus_123",
      status: "active",
      priceId: "price_pro",
      currentPeriodEnd: new Date(1_800_000_000 * 1000).toISOString(),
      cancelAtPeriodEnd: false,
    });
  });

  it("accepts an expanded customer object", () => {
    const row = subscriptionRowFromStripe({ ...base, customer: { id: "cus_expanded" } }, "user_abc");
    expect(row.stripeCustomerId).toBe("cus_expanded");
    expect(row.priceId).toBeNull();
    expect(row.currentPeriodEnd).toBeNull();
  });

  it("prefers the top-level period end when present", () => {
    const end = subscriptionPeriodEnd({
      ...base,
      current_period_end: 1_700_000_000,
      items: { data: [{ current_period_end: 1_900_000_000 }] },
    });
    expect(end).toBe(new Date(1_700_000_000 * 1000).toISOString());
  });

  it("carries the cancel-at-period-end flag", () => {
    const row = subscriptionRowFromStripe({ ...base, cancel_at_period_end: true }, "user_abc");
    expect(row.cancelAtPeriodEnd).toBe(true);
  });
});
