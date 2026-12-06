import { billingConfigured } from "./billing";
import { getSubscriptionRecord, isDatabaseConfigured, type SubscriptionRow } from "./db";

export type Plan = "free" | "pro";

export type PlanState = {
  plan: Plan;
  status: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  billingConfigured: boolean;
  dbConfigured: boolean;
};

/**
 * Dodo statuses that should keep Pro access. `past_due` keeps access for the
 * grace period Dodo reports via `past_due_ends_at`. `trialing` is kept for
 * forward compatibility with providers that surface trials as a status.
 */
const PRO_STATUSES = new Set(["active", "trialing", "past_due"]);

export function planFromStatus(status: string | null | undefined): Plan {
  return status && PRO_STATUSES.has(status) ? "pro" : "free";
}

export { billingConfigured };

const FREE_STATE: PlanState = {
  plan: "free",
  status: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  billingConfigured: false,
  dbConfigured: false,
};

export async function getPlanState(userId: string | null): Promise<PlanState> {
  const configured = billingConfigured();
  const db = isDatabaseConfigured();

  if (!userId || !db) {
    return { ...FREE_STATE, billingConfigured: configured, dbConfigured: db };
  }

  let subscription: SubscriptionRow | null = null;
  try {
    subscription = await getSubscriptionRecord(userId);
  } catch {
    return { ...FREE_STATE, billingConfigured: configured, dbConfigured: db };
  }

  if (!subscription) {
    return { ...FREE_STATE, billingConfigured: configured, dbConfigured: db };
  }

  return {
    plan: planFromStatus(subscription.status),
    status: subscription.status,
    currentPeriodEnd: subscription.currentPeriodEnd,
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    billingConfigured: configured,
    dbConfigured: db,
  };
}

/**
 * Deep scan is included in Pro. The internal key gate in /api/scan remains as
 * an independent QA bypass and is intentionally not part of this decision.
 */
export function planAllowsDeepScan(plan: Plan) {
  return plan === "pro";
}
