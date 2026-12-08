import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, CalendarDays, Database, FileText, ShieldCheck } from "lucide-react";
import { BillingActions } from "@/components/dashboard/billing-actions";
import { CheckoutBanner } from "@/components/dashboard/checkout-banner";
import { DeepScanPanel } from "@/components/dashboard/deep-scan";
import { SiteHeader } from "@/components/site-header";
import { clerkConfigured, ensureUser, getViewer } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { getPlanState } from "@/lib/entitlements";
import { countUserScans, listUserScans } from "@/lib/store";

function formatDate(value: string | null) {
  if (!value) return "n/a";
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function PlanBadge({ plan }: { plan: "free" | "pro" }) {
  return (
    <span className={`tag ${plan === "pro" ? "tag-signal" : "tag-hardening"}`}>
      <ShieldCheck size={11} /> {plan === "pro" ? "Pro" : "Free"}
    </span>
  );
}

function SetupCard() {
  return (
    <div className="panel ticks p-8 sm:p-10">
      <h1 className="text-2xl">Accounts are not configured</h1>
      <p className="mt-3 max-w-[42rem] text-sm leading-7 text-ink-2">
        Add Clerk keys to enable sign-in and the dashboard. Locally, run{" "}
        <code className="num text-[13px] text-ink">npx clerk@latest init</code> in the project root. In production, set
        the same keys in your host.
      </p>
      <pre className="num mt-5 overflow-x-auto rounded-card border border-rule bg-paper p-4 text-[12px] leading-6 text-ink-2">
{`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...`}
      </pre>
      <Link href="/" className="btn btn-secondary mt-5">
        Back to the site
      </Link>
    </div>
  );
}

async function DashboardContent() {
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");

  await ensureUser(viewer);
  const planState = await getPlanState(viewer.userId);

  const [scans, scanCount] = await Promise.all([
    listUserScans(viewer.userId, 25).catch(() => []),
    countUserScans(viewer.userId, 30).catch(() => 0),
  ]);

  const bestScore = scans.length ? Math.max(...scans.map((scan) => scan.score)) : null;
  const latestScore = scans[0]?.score ?? null;
  const dbConfigured = isDatabaseConfigured();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
        <div>
          <h1 className="text-[clamp(1.8rem,3.6vw,2.4rem)]">
            Welcome back{viewer.email ? `, ${viewer.email.split("@")[0]}` : ""}
          </h1>
          <p className="label mt-2">Your scans, plan, and account history.</p>
        </div>
        <PlanBadge plan={planState.plan} />
      </div>

      <Suspense fallback={null}>
        <CheckoutBanner />
      </Suspense>

      {!dbConfigured && (
        <div className="mb-5 flex items-start gap-3 rounded-card border border-warn/25 bg-warn/5 px-4 py-3 text-[12.5px] leading-6 text-warn">
          <Database size={16} className="mt-0.5 shrink-0" />
          <span>
            <code className="num">DATABASE_URL</code> is not set. Scan history is stored in a local file and billing
            cannot be verified. This is fine for development only.
          </span>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="panel p-6 lg:col-span-4">
          <p className="label">Your plan</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="num text-[2rem] leading-none text-ink">{planState.plan === "pro" ? "$29" : "$0"}</span>
            <span className="label text-[12px]">/month</span>
          </div>
          <p className="mt-2 text-[13px] leading-6 text-ink-2">
            {planState.plan === "pro"
              ? planState.cancelAtPeriodEnd
                ? `Pro access ends ${formatDate(planState.currentPeriodEnd)}.`
                : `Renews ${formatDate(planState.currentPeriodEnd)}.`
              : "Fast scans, reports, and PDFs. Upgrade for deep scans and account history."}
          </p>

          <div className="mt-4 grid gap-2 text-[12px] text-ink-2">
            <span className="flex items-center gap-2">
              <CalendarDays size={13} className="text-accent" /> {scanCount} scans in the last 30 days
            </span>
            <span className="flex items-center gap-2">
              <FileText size={13} className="text-accent" /> {scans.length} saved reports
            </span>
          </div>

          <div className="mt-5">
            <BillingActions
              plan={planState.plan}
              billingConfigured={planState.billingConfigured}
              hasCustomer={Boolean(planState.status)}
            />
            {planState.status === "past_due" && (
              <p className="mt-3 text-[0.75rem] leading-5 text-warn">
                The last payment failed. Pro stays on for a short grace period, so update your card in the billing
                portal.
              </p>
            )}
          </div>
        </section>

        <section className="panel p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
            <p className="label">Scan history</p>
            <Link href="/#scan" className="inline-flex items-center gap-1 text-[12px] text-accent hover:text-accent-hi">
              Run a new scan <ArrowUpRight size={12} />
            </Link>
          </div>

          {scans.length === 0 ? (
            <div className="rounded-card border border-dashed border-rule-2 px-5 py-10 text-center">
              <p className="text-sm font-medium">No scans on this account yet</p>
              <p className="mx-auto mt-1 max-w-[28rem] text-[13px] leading-6 text-ink-2">
                Scans you run while signed in are saved here automatically, with scores and reports.
              </p>
              <Link href="/#scan" className="btn btn-primary mt-4">
                Run your first scan
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Site</th>
                    <th scope="col">Mode</th>
                    <th scope="col">Score</th>
                    <th scope="col">Findings</th>
                    <th scope="col">Date</th>
                    <th scope="col"><span className="sr-only">Report</span></th>
                  </tr>
                </thead>
                <tbody>
                  {scans.map((scan) => (
                    <tr key={scan.receiptId}>
                      <td className="max-w-[16rem] truncate text-ink">{scan.url}</td>
                      <td>{scan.mode === "deep" ? "Deep" : "Fast"}</td>
                      <td><span className="cell-num">{scan.score}</span></td>
                      <td>{scan.findings}</td>
                      <td>{formatDate(scan.createdAt)}</td>
                      <td className="text-right">
                        <Link href={`/report/${scan.receiptId}`} className="text-accent hover:text-accent-hi">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-5 grid grid-cols-3 divide-x divide-rule border-y border-rule">
            {[
              ["Latest score", latestScore === null ? "n/a" : String(latestScore)],
              ["Best score", bestScore === null ? "n/a" : String(bestScore)],
              ["Scans (30d)", String(scanCount)],
            ].map(([label, value]) => (
              <div key={label} className="px-3 py-3 first:pl-0 last:pr-0">
                <div className="num text-lg leading-none text-ink">{value}</div>
                <div className="label mt-1 text-[11px]">{label}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="lg:col-span-12">
          <DeepScanPanel enabled={planState.plan === "pro"} />
        </div>
      </div>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      <div className="h-8 w-64 animate-pulse rounded-card bg-paper-3" />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="panel h-64 animate-pulse lg:col-span-4" />
        <div className="panel h-64 animate-pulse lg:col-span-8" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <SiteHeader />
      <main className="container py-10 sm:py-14">
        {clerkConfigured() ? (
          <Suspense fallback={<DashboardSkeleton />}>
            <DashboardContent />
          </Suspense>
        ) : (
          <SetupCard />
        )}
      </main>
    </div>
  );
}
