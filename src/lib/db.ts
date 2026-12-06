import { Pool } from "pg";
import type { ScanResult } from "./scan";

const globalForDb = globalThis as unknown as { __seaworthyPool?: Pool };

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");

  if (!globalForDb.__seaworthyPool) {
    globalForDb.__seaworthyPool = new Pool({
      connectionString,
      max: Number(process.env.DATABASE_POOL_MAX || 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalForDb.__seaworthyPool;
}

type ScanMeta = {
  finalUrl?: string;
  hardeningScore?: number;
  manualChecks?: ScanResult["manualChecks"];
  notes?: string[];
  context?: ScanResult["context"];
  mode?: ScanResult["mode"];
};

export async function saveScanRecord(result: ScanResult, userId: string | null = null) {
  const meta: ScanMeta = {
    finalUrl: result.finalUrl,
    hardeningScore: result.hardeningScore,
    manualChecks: result.manualChecks,
    notes: result.notes,
    context: result.context,
    mode: result.mode,
  };

  await getPool().query(
    `insert into scans
      (receipt_id, url, score, coverage, checks_run, checks_total, duration_ms, findings, summary, checks, counts, meta, user_id, mode)
     values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb,$12::jsonb,$13,$14)
     on conflict (receipt_id) do nothing`,
    [
      result.receiptId,
      result.url,
      result.score,
      result.coverage,
      result.checksRun,
      result.checksTotal,
      result.durationMs,
      JSON.stringify(result.findings),
      result.summary,
      JSON.stringify(result.checks),
      JSON.stringify(result.counts),
      JSON.stringify(meta),
      userId,
      result.mode,
    ],
  );
}

type ScanRow = {
  receipt_id: string;
  url: string;
  score: number;
  coverage: number;
  checks_run: number;
  checks_total: number;
  duration_ms: number;
  findings: ScanResult["findings"];
  summary: string;
  checks: ScanResult["checks"];
  counts: ScanResult["counts"];
  meta: ScanMeta | null;
  created_at: Date;
};

export async function getScanRecord(id: string): Promise<(ScanResult & { savedAt?: string }) | null> {
  const { rows } = await getPool().query<ScanRow>(
    `select receipt_id, url, score, coverage, checks_run, checks_total, duration_ms, findings, summary, checks, counts, meta, created_at
     from scans where receipt_id = $1 limit 1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  const meta = row.meta || {};
  return {
    receiptId: row.receipt_id,
    url: row.url,
    finalUrl: meta.finalUrl || row.url,
    mode: meta.mode || "fast",
    score: row.score,
    hardeningScore: meta.hardeningScore ?? row.score,
    coverage: row.coverage,
    checksRun: row.checks_run,
    checksTotal: row.checks_total,
    durationMs: row.duration_ms,
    findings: row.findings,
    manualChecks: meta.manualChecks || [],
    notes: meta.notes || [],
    context: {
      finalUrl: meta.context?.finalUrl || meta.finalUrl || row.url,
      status: meta.context?.status ?? 200,
      contentType: meta.context?.contentType || "text/html",
      bodyScanned: meta.context?.bodyScanned ?? true,
      truncated: meta.context?.truncated ?? false,
      hasForms: meta.context?.hasForms ?? false,
      hasPasswordForm: meta.context?.hasPasswordForm ?? false,
      hasPaymentScript: meta.context?.hasPaymentScript ?? false,
      sensitive: meta.context?.sensitive ?? false,
      scriptsScanned: meta.context?.scriptsScanned ?? 0,
    },
    summary: row.summary,
    checks: row.checks,
    counts: row.counts,
    savedAt: row.created_at.toISOString(),
  };
}

export async function saveWaitlistRecord(email: string, source: string) {
  await getPool().query(
    `insert into waitlist (email, source) values ($1, $2) on conflict (email) do nothing`,
    [email, source],
  );
  return { ok: true };
}

export async function checkDatabaseHealth() {
  const started = Date.now();
  await getPool().query("select 1");
  return { ok: true, latencyMs: Date.now() - started };
}

/* -------------------------------------------------------------------------- */
/* Accounts and billing                                                       */
/* -------------------------------------------------------------------------- */

export type UserRow = {
  id: string;
  email: string | null;
  billingCustomerId: string | null;
  createdAt: string;
};

export async function upsertUserRecord(id: string, email: string | null): Promise<UserRow> {
  const { rows } = await getPool().query<{
    id: string;
    email: string | null;
    billing_customer_id: string | null;
    created_at: Date;
  }>(
    `insert into users (id, email) values ($1, $2)
     on conflict (id) do update
       set email = coalesce(excluded.email, users.email), updated_at = now()
     returning id, email, billing_customer_id, created_at`,
    [id, email],
  );
  const row = rows[0];
  return {
    id: row.id,
    email: row.email,
    billingCustomerId: row.billing_customer_id,
    createdAt: row.created_at.toISOString(),
  };
}

export async function getUserRecord(id: string): Promise<UserRow | null> {
  const { rows } = await getPool().query<{
    id: string;
    email: string | null;
    billing_customer_id: string | null;
    created_at: Date;
  }>(`select id, email, billing_customer_id, created_at from users where id = $1 limit 1`, [id]);
  const row = rows[0];
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    billingCustomerId: row.billing_customer_id,
    createdAt: row.created_at.toISOString(),
  };
}

export async function setBillingCustomerRecord(userId: string, customerId: string) {
  await getPool().query(
    `update users set billing_customer_id = $2, updated_at = now() where id = $1`,
    [userId, customerId],
  );
}

export async function findUserByCustomer(customerId: string): Promise<string | null> {
  const { rows } = await getPool().query<{ id: string }>(
    `select id from users where billing_customer_id = $1 limit 1`,
    [customerId],
  );
  return rows[0]?.id ?? null;
}

export type SubscriptionRow = {
  userId: string;
  billingSubscriptionId: string | null;
  billingCustomerId: string | null;
  status: string;
  productId: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
};

function mapSubscription(row: {
  user_id: string;
  billing_subscription_id: string | null;
  billing_customer_id: string | null;
  status: string;
  product_id: string | null;
  current_period_end: Date | null;
  cancel_at_period_end: boolean;
}): SubscriptionRow {
  return {
    userId: row.user_id,
    billingSubscriptionId: row.billing_subscription_id,
    billingCustomerId: row.billing_customer_id,
    status: row.status,
    productId: row.product_id,
    currentPeriodEnd: row.current_period_end ? row.current_period_end.toISOString() : null,
    cancelAtPeriodEnd: row.cancel_at_period_end,
  };
}

export async function getSubscriptionRecord(userId: string): Promise<SubscriptionRow | null> {
  const { rows } = await getPool().query(`select * from subscriptions where user_id = $1 limit 1`, [userId]);
  return rows[0] ? mapSubscription(rows[0]) : null;
}

export async function upsertSubscriptionRecord(input: SubscriptionRow) {
  await getPool().query(
    `insert into subscriptions
       (user_id, billing_subscription_id, billing_customer_id, status, product_id, current_period_end, cancel_at_period_end, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7, now())
     on conflict (user_id) do update set
       billing_subscription_id = excluded.billing_subscription_id,
       billing_customer_id     = excluded.billing_customer_id,
       status                  = excluded.status,
       product_id              = excluded.product_id,
       current_period_end      = excluded.current_period_end,
       cancel_at_period_end    = excluded.cancel_at_period_end,
       updated_at              = now()`,
    [
      input.userId,
      input.billingSubscriptionId,
      input.billingCustomerId,
      input.status,
      input.productId,
      input.currentPeriodEnd,
      input.cancelAtPeriodEnd,
    ],
  );
}

/** Returns true the first time an event id is seen, false for duplicates. */
export async function recordBillingEvent(eventId: string, type: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `insert into billing_events (id, type) values ($1, $2) on conflict (id) do nothing`,
    [eventId, type],
  );
  return (rowCount ?? 0) > 0;
}

/**
 * Remove an idempotency marker after a failed handler so the provider's retry
 * is not mistaken for a duplicate.
 */
export async function releaseBillingEvent(eventId: string) {
  await getPool().query(`delete from billing_events where id = $1`, [eventId]);
}

export type ScanHistoryItem = {
  receiptId: string;
  url: string;
  score: number;
  mode: string;
  findings: number;
  createdAt: string;
};

export async function listScansForUser(userId: string, limit = 25): Promise<ScanHistoryItem[]> {
  const { rows } = await getPool().query<{
    receipt_id: string;
    url: string;
    score: number;
    mode: string;
    findings: ScanResult["findings"];
    created_at: Date;
  }>(
    `select receipt_id, url, score, mode, findings, created_at
     from scans
     where user_id = $1
     order by created_at desc
     limit $2`,
    [userId, limit],
  );
  return rows.map((row) => ({
    receiptId: row.receipt_id,
    url: row.url,
    score: row.score,
    mode: row.mode || "fast",
    findings: Array.isArray(row.findings) ? row.findings.length : 0,
    createdAt: row.created_at.toISOString(),
  }));
}

export async function countScansForUser(userId: string, sinceDays = 30): Promise<number> {
  const { rows } = await getPool().query<{ count: string }>(
    `select count(*)::text as count from scans
     where user_id = $1 and created_at > now() - ($2 || ' days')::interval`,
    [userId, String(sinceDays)],
  );
  return Number(rows[0]?.count ?? 0);
}
