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
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function PlanBadge({ plan }: { plan: "free" | "pro" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] ${
        plan === "pro"
          ? "border-[rgba(200,243,106,0.3)] bg-[var(--accent-dim)] text-[var(--accent)]"
          : "border-[var(--line-strong)] bg-transparent text-[var(--muted)]"
      }`}
    >
      <ShieldCheck size={10} /> {plan === "pro" ? "Pro" : "Free"}
    </span>
  );
}

function SetupCard() {
  return (
    <div className="card p-8 sm:p-10">
      <p className="eyebrow mb-3">Accounts</p>
      <h1 className="mb-3 text-2xl font-medium tracking-[-0.03em]">Accounts are not configured</h1>
      <p className="mb-4 max-w-[42rem] text-sm leading-7 text-[var(--muted)]">
        Add Clerk keys to enable sign-in and the dashboard. Locally, run{" "}
        <code className="font-mono text-[13px] text-[var(--text)]">npx clerk@latest init</code> in the project
        root. In production, set the same keys in your host.
      </p>
      <pre className="overflow-x-auto rounded-[6px] border border-[var(--line)] bg-[#090b0d] p-4 font-mono text-[12px] leading-6 text-[var(--muted)]">
{`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...`}
      </pre>
      <Link href="/" className="btn btn-ghost mt-5 !min-h-10 !text-[13px]">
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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <p className="eyebrow mb-3">Dashboard</p>
          <h1 className="text-[clamp(1.8rem,3.6vw,2.4rem)] font-medium tracking-[-0.04em]">
            Welcome back{viewer.email ? `, ${viewer.email.split("@")[0]}` : ""}
          </h1>
        </div>
        <PlanBadge plan={planState.plan} />
      </div>

      <Suspense fallback={null}>
        <CheckoutBanner />
      </Suspense>

      {!dbConfigured && (
        <div className="mb-5 flex items-start gap-3 rounded-[6px] border border-[rgba(232,185,95,0.25)] bg-[rgba(232,185,95,0.06)] px-4 py-3 text-[12.5px] leading-6 text-[#e8cf8a]">
          <Database size={16} className="mt-0.5 shrink-0" />
          <span>
            <code className="font-mono">DATABASE_URL</code> is not set. Scan history is stored in a local file
            and billing cannot be verified. This is fine for development only.
          </span>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        <section className="card p-6 lg:col-span-4">
          <p className="eyebrow mb-3">Your plan</p>
          <div className="mb-1 flex items-baseline gap-2">
            <span className="font-mono text-[2rem] leading-none tracking-[-0.04em]">
              {planState.plan === "pro" ? "$29" : "$0"}
            </span>
            <span className="text-[12px] text-[var(--muted)]">/month</span>
          </div>
          <p className="mb-4 text-[13px] leading-6 text-[var(--muted)]">
            {planState.plan === "pro"
              ? planState.cancelAtPeriodEnd
                ? `Pro access ends ${formatDate(planState.currentPeriodEnd)}.`
                : `Renews ${formatDate(planState.currentPeriodEnd)}.`
              : "Fast scans, reports, and PDFs. Upgrade for deep scans and account history."}
          </p>

          <div className="mb-4 grid gap-2 text-[12px] text-[var(--muted)]">
            <span className="flex items-center gap-2">
              <CalendarDays size={13} className="text-[var(--accent)]" /> {scanCount} scans in the last 30 days
            </span>
            <span className="flex items-center gap-2">
              <FileText size={13} className="text-[var(--accent)]" /> {scans.length} saved reports
            </span>
          </div>

          <BillingActions
            plan={planState.plan}
            billingConfigured={planState.billingConfigured}
            hasCustomer={Boolean(planState.status)}
          />
          {planState.status === "past_due" && (
            <p className="mt-3 text-[11px] leading-5 text-[var(--warn)]">
              The last payment failed. Pro stays on for a short grace period — update your card in the billing
              portal.
            </p>
          )}
        </section>

        <section className="card p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
            <p className="eyebrow">Scan history</p>
            <Link href="/#scan" className="text-[12px] text-[var(--accent)] hover:text-[var(--accent-strong)]">
              Run a new scan <ArrowUpRight size={12} className="inline" />
            </Link>
          </div>

          {scans.length === 0 ? (
            <div className="rounded-[6px] border border-dashed border-[var(--line-strong)] px-5 py-10 text-center">
              <p className="text-sm font-medium">No scans on this account yet</p>
              <p className="mx-auto mt-1 max-w-[28rem] text-[13px] leading-6 text-[var(--muted)]">
                Scans you run while signed in are saved here automatically, with scores and reports.
              </p>
              <Link href="/#scan" className="btn btn-primary mt-4 !min-h-9 !text-[12.5px]">
                Run your first scan
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--muted-2)]">
                    <th className="pb-2 pr-3 font-medium">Site</th>
                    <th className="pb-2 pr-3 font-medium">Mode</th>
                    <th className="pb-2 pr-3 font-medium">Score</th>
                    <th className="pb-2 pr-3 font-medium">Findings</th>
                    <th className="pb-2 pr-3 font-medium">Date</th>
                    <th className="pb-2 font-medium"><span className="sr-only">Report</span></th>
                  </tr>
                </thead>
                <tbody>
                  {scans.map((scan) => (
                    <tr key={scan.receiptId} className="border-t border-[var(--line)]">
                      <td className="max-w-[16rem] truncate py-2.5 pr-3 text-[var(--text)]/88">{scan.url}</td>
                      <td className="py-2.5 pr-3 text-[var(--muted)]">{scan.mode === "deep" ? "Deep" : "Fast"}</td>
                      <td className="py-2.5 pr-3">
                        <span className="font-mono text-[12px] text-[var(--accent)]">{scan.score}</span>
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--muted)]">{scan.findings}</td>
                      <td className="py-2.5 pr-3 text-[var(--muted)]">{formatDate(scan.createdAt)}</td>
                      <td className="py-2.5 text-right">
                        <Link
                          href={`/report/${scan.receiptId}`}
                          className="text-[12px] text-[var(--accent)] hover:text-[var(--accent-strong)]"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-5 grid grid-cols-3 divide-x divide-[var(--line)] border-y border-[var(--line)]">
            {[
              ["Latest score", latestScore === null ? "—" : String(latestScore)],
              ["Best score", bestScore === null ? "—" : String(bestScore)],
              ["Scans (30d)", String(scanCount)],
            ].map(([label, value]) => (
              <div key={label} className="px-3 py-3 text-center first:pl-0 last:pr-0">
                <div className="font-mono text-lg leading-none">{value}</div>
                <div className="mt-1.5 text-[10.5px] text-[var(--muted)]">{label}</div>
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
      <div className="h-8 w-64 animate-pulse rounded-lg bg-[var(--bg-card-strong)]" />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="card h-64 animate-pulse lg:col-span-4" />
        <div className="card h-64 animate-pulse lg:col-span-8" />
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
