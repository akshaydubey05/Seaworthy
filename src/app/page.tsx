import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScanPanel } from "@/components/scan-panel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WaitlistForm } from "@/components/waitlist-form";

const stats = [
  { value: "60s", label: "Fast public scan", detail: "A quick pass for obvious launch blockers." },
  { value: "34", label: "High-impact checks", detail: "The mistakes AI-built apps ship most often." },
  { value: "0–100", label: "Exposure score", detail: "Weighted toward confirmed exposure, not noise." },
];

const steps = [
  {
    title: "Scan the live app",
    body: "Paste a URL. Seaworthy fetches the public surface and runs deterministic checks for secrets, risky configs, and missing protections.",
  },
  {
    title: "Read the evidence",
    body: "Every finding shows severity, verdict, evidence, and a plain-English fix. Unclear items are labelled needs validation.",
  },
  {
    title: "Fix before launch",
    body: "Patch the issue, re-scan, and keep the receipt. Move to a deeper audit when you need authenticated or infrastructure coverage.",
  },
];

const checks = [
  {
    title: "Exposed secrets",
    detail: "Stripe, Supabase, AI provider keys, and tokens in HTML or shipped JavaScript.",
  },
  {
    title: "Source maps and debug artifacts",
    detail: "Production build files that reveal source, comments, or internal routes.",
  },
  {
    title: "Security headers",
    detail: "CSP, HSTS, frame protections, and content-type handling.",
  },
  {
    title: "Supabase and data access",
    detail: "Public anon access patterns and RLS signals worth validating.",
  },
  {
    title: "Auth and webhook config",
    detail: "Session cookie flags, provider setup, and webhook verification signals.",
  },
  {
    title: "Deployment exposure",
    detail: "Broken public endpoints, directory listings, and exposed deploy metadata.",
  },
];

const receiptRows = [
  { id: "SW-001", title: "Supabase service role key in client bundle", type: "Exposure", sev: "Critical", tone: "sev-critical" },
  { id: "SW-014", title: "Public anon table access may bypass RLS", type: "Needs validation", sev: "High", tone: "sev-high" },
  { id: "SW-027", title: "Content-Security-Policy header absent", type: "Hardening", sev: "Low", tone: "sev-low" },
];

const plans = [
  {
    name: "Fast Scan",
    price: "$0",
    suffix: "",
    desc: "For a quick pre-launch check.",
    items: ["Public URL scan", "34 checks + JS bundle scan", "Exposure and hardening scores", "Shareable report + PDF", "No login required"],
    cta: "Run fast scan",
    href: "/#scan",
    primary: false,
  },
  {
    name: "Pro",
    price: "$29",
    suffix: "/mo",
    desc: "For founders about to charge money.",
    items: ["Everything in Fast Scan", "Deep scan: 42 checks, 8 JS bundles", "TLS expiry, SPF/DMARC, security.txt", "CORS and CSP quality checks", "Account history and saved reports"],
    cta: "Start Pro",
    href: "/dashboard",
    primary: true,
  },
  {
    name: "Monitor",
    price: "$49",
    suffix: "/mo",
    desc: "For apps that keep changing.",
    items: ["Scheduled deep rescans", "New and reopened alerts", "Fix verification", "History and diff (planned)"],
    cta: "Join waitlist",
    href: "/#waitlist",
    primary: false,
  },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader />

      <main id="top">
        <section className="border-b border-rule">
          <div className="container grid gap-10 py-8 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-8">
            <div className="min-w-0 lg:col-span-7">
              <h1 className="max-w-[12ch]">
                Ship fast.
                <span className="block">Don&apos;t sink.</span>
              </h1>
              <p className="lead mt-6">
                Find exposed secrets and risky data rules before customers do.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#scan" className="btn btn-primary btn-lg">
                  Run a fast scan <ArrowRight size={16} className="btn-icon" />
                </a>
                <a href="#report" className="btn btn-secondary btn-lg">
                  See a sample report
                </a>
              </div>
            </div>

            <dl className="min-w-0 border-t border-rule lg:col-span-5 lg:border-t-0">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="grid gap-1 border-b border-rule py-4 last:border-b-0 sm:grid-cols-[5rem_1fr] sm:gap-4 lg:border-b-0 lg:border-t lg:py-3 lg:first:border-t-0"
                >
                  <dt className="num text-2xl leading-none text-accent">{s.value}</dt>
                  <dd>
                    <span className="text-sm font-medium text-ink">{s.label}</span>
                    <span className="label mt-1 block text-[0.8125rem]">{s.detail}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="container pb-6 lg:pb-8">
            <ScanPanel />
          </div>
        </section>

        <section id="how" className="section">
          <div className="container grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <h2>How it works</h2>
              <p className="lead mt-4">A security check founders can actually use.</p>
              <p className="label mt-4 max-w-[34rem]">
                No dashboard tour, no fifty-page PDF. One scan, a short list of real signals, and the exact next step
                for each one.
              </p>
            </div>

            <ol className="lg:col-span-7">
              {steps.map((step, index) => (
                <li key={step.title} className="grid gap-3 border-t border-rule-2 py-6 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_1fr] sm:gap-6">
                  <span className="num text-sm leading-6 text-muted">0{index + 1}</span>
                  <div>
                    <h3 className="text-title">{step.title}</h3>
                    <p className="mt-2 max-w-[42rem] text-[0.9375rem] leading-7 text-ink-2">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="checks" className="section band">
          <div className="container">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2>What the fast scan checks</h2>
                <p className="lead mt-4">The launch risks that cost real money.</p>
              </div>
              <p className="label max-w-[34rem] lg:col-span-5">
                The fast scan focuses on high-signal issues common in AI-built apps. It catches obvious public exposure
                first, then tells you what needs deeper validation before launch.
              </p>
            </div>

            <div className="mt-10 overflow-x-auto" role="region" aria-label="Fast scan checks" tabIndex={0}>
              <table className="data-table min-w-[38rem]">
                <thead>
                  <tr>
                    <th scope="col">Check</th>
                    <th scope="col">What it looks for</th>
                  </tr>
                </thead>
                <tbody>
                  {checks.map((check) => (
                    <tr key={check.title}>
                      <th scope="row" className="cell-name w-[18rem] py-3 pr-6 text-left align-top text-sm font-medium text-ink">
                        {check.title}
                      </th>
                      <td className="py-3 text-[0.9375rem] leading-6">{check.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="label mt-4 text-[0.8125rem]">34 checks, public surface only.</p>
          </div>
        </section>

        <section id="report" className="section">
          <div className="container">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2>What the report shows</h2>
                <p className="lead mt-4">Proof, not a pile of warnings.</p>
              </div>
              <p className="label max-w-[34rem] lg:col-span-5">
                Seaworthy separates confirmed exposures from signals that need validation and low-priority hardening
                notes. You can see what was checked, what evidence was found, and what still requires deeper access.
              </p>
            </div>

            <div className="panel ticks mt-10">
              <div className="console-bar">
                <span className="meta flex items-center gap-2">
                  <span className="live-dot" aria-hidden="true" /> audit_receipt.json
                </span>
                <span className="meta">coverage 87%</span>
              </div>

              <div className="grid gap-8 p-6 lg:grid-cols-12 lg:p-8">
                <div className="lg:col-span-4">
                  <p className="label">Audit receipt</p>
                  <div className="num mt-2 text-[1.5rem] leading-none text-ink">SW-1042</div>
                  <p className="label mt-2">app.example.com, 34 checks planned</p>

                  <div className="mt-6 flex items-end gap-3">
                    <span className="num text-[3.5rem] leading-none text-accent">87</span>
                    <span className="label pb-1">Exposure score</span>
                  </div>

                  <div className="mt-6 grid grid-cols-3 divide-x divide-rule border-y border-rule">
                    {[["3", "Exposures"], ["2", "Needs validation"], ["4", "Hardening"]].map(([n, l]) => (
                      <div key={l} className="px-3 py-3 first:pl-0 last:pr-0">
                        <div className="num text-lg leading-none">{n}</div>
                        <div className="label mt-1 text-[0.75rem]">{l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="hidden grid-cols-[4.5rem_1fr_auto] gap-4 border-b border-rule pb-2 sm:grid">
                    <span className="label text-[0.75rem]">ID</span>
                    <span className="label text-[0.75rem]">Finding</span>
                    <span className="label text-[0.75rem]">Severity</span>
                  </div>
                  {receiptRows.map((row) => (
                    <div key={row.id} className="grid gap-2 border-b border-rule py-3 sm:grid-cols-[4.5rem_1fr_auto] sm:items-start sm:gap-4">
                      <span className="meta">{row.id}</span>
                      <div>
                        <div className="text-sm font-medium leading-6 text-ink">{row.title}</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <span
                            className={`tag ${
                              row.type === "Exposure"
                                ? "tag-exposure"
                                : row.type === "Needs validation"
                                  ? "tag-signal"
                                  : "tag-hardening"
                            }`}
                          >
                            {row.type}
                          </span>
                        </div>
                      </div>
                      <span className={`sev ${row.tone} sm:justify-self-end`}>{row.sev}</span>
                    </div>
                  ))}

                  <div className="mt-4 border-l-2 border-error bg-error/5 px-4 py-3">
                    <div className="label mb-1 text-[0.75rem] text-error">SW-001, observed</div>
                    <p className="text-[0.8125rem] leading-6 text-ink-2">
                      <span className="text-ink">Evidence:</span> service role credential pattern matched in publicly
                      fetched JavaScript.
                      <br />
                      <span className="text-ink">Fix:</span> rotate the key, move it server-side, and audit git history
                      for exposure.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <dl className="mt-8 grid gap-6 sm:grid-cols-3">
              {[
                ["Exposure", "A credential, leak, or misconfiguration that looks exploitable now.", "border-error", "text-error"],
                ["Needs validation", "A pattern worth checking with auth, repo, or runtime access.", "border-warn", "text-warn"],
                ["Hardening", "A best-practice gap. Useful, not proof of a vulnerability.", "border-rule-2", "text-muted"],
              ].map(([label, desc, border, tone]) => (
                <div key={label} className={`border-l-2 pl-4 ${border}`}>
                  <dt className={`text-[0.8125rem] font-medium ${tone}`}>{label}</dt>
                  <dd className="label mt-1 text-[0.8125rem]">{desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="honesty" className="section band">
          <div className="container grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <h2>Why big sites still get notes.</h2>
              <p className="label mt-4 max-w-[32rem]">
                A public scan reads one response. Good teams still use edge rules, staged rollouts, and route-specific
                policy.
              </p>
            </div>
            <div className="lg:col-span-7">
              <div className="prose">
                <p>
                  A scan sees one public response. Large sites terminate at edge networks, enforce policy per route,
                  and often roll out CSP in report-only mode first. That is why a header can be absent on the homepage
                  while the application itself is well protected.
                </p>
                <p>
                  So Seaworthy labels header gaps as <strong>hardening</strong>, not vulnerabilities, and weights them
                  lightly. Exposure findings (leaked keys, unsafe data access, weak session cookies) are what move the
                  score.
                </p>
              </div>
              <dl className="mt-6 grid gap-4 border-t border-rule pt-4 sm:grid-cols-3">
                {[
                  ["One response", "The homepage can differ from the app behind it."],
                  ["Edge policy", "CDNs and routes can change what a scanner sees."],
                  ["Score weight", "Exposure moves the score. Hardening stays context."],
                ].map(([term, detail]) => (
                  <div key={term}>
                    <dt className="text-sm font-medium text-ink">{term}</dt>
                    <dd className="label mt-1 text-[0.8125rem]">{detail}</dd>
                  </div>
                ))}
              </dl>
              <div className="well mt-6 border border-rule px-4 py-3 text-[0.875rem] leading-6 text-ink-2">
                If a result surprises you, read the evidence and the scan limitations. A clean score is not a
                guarantee, and a hardening note is not an incident.
              </div>
            </div>
          </div>
        </section>

        <section id="waitlist" className="section band">
          <div className="container grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2>Join the waitlist</h2>
              <p className="lead mt-4">Get the full report and monitor when they launch.</p>
              <p className="label mt-4 max-w-[36rem]">
                Paid full reports and monitoring are in progress. Join the list and we&apos;ll use it to prioritize
                what ships next.
              </p>
              <div className="mt-6">
                <WaitlistForm />
              </div>
              <p className="label mt-3 text-[0.75rem]">
                No spam. We&apos;ll only email when Full Report or Monitor is ready.
              </p>
            </div>
            <div className="lg:col-span-5 lg:border-l lg:border-rule lg:pl-10">
              <h3 className="text-title">Before you charge money</h3>
              <p className="label mt-3 max-w-[30rem]">
                Find the launch blockers first. Run a fast public scan now, then move to a deeper report when you need
                proof for launch, customers, or investors.
              </p>
              <a href="#scan" className="btn btn-primary mt-6">
                Run a fast scan <ArrowRight size={16} className="btn-icon" />
              </a>
            </div>
          </div>
        </section>

        <section id="pricing" className="section">
          <div className="container">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2>Start free. Pay when you need proof.</h2>
              </div>
              <p className="label max-w-[32rem] lg:col-span-5">
                The free scan is genuinely useful. Pro adds deeper checks and history for teams about to take real
                traffic.
              </p>
            </div>

            <div className="mt-10 grid border-t border-rule-2 md:grid-cols-3 md:divide-x md:divide-rule">
              {plans.map((plan) => (
                <article key={plan.name} className="flex flex-col border-b border-rule py-8 last:border-b-0 md:border-b-0 md:px-8 md:first:pl-0 md:last:pr-0">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-title">{plan.name}</h3>
                    {plan.primary && <span className="text-[0.8125rem] font-medium text-accent">Most useful</span>}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="num text-3xl leading-none text-ink">{plan.price}</span>
                    {plan.suffix && <span className="label">{plan.suffix}</span>}
                  </div>
                  <p className="label mt-2">{plan.desc}</p>
                  <ul className="mt-6 space-y-2">
                    {plan.items.map((item) => (
                      <li key={item} className="flex gap-2 text-[0.875rem] leading-6 text-ink-2">
                        <span className="num text-[0.75rem] leading-6 text-accent">+</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={plan.href}
                    className={`btn mt-8 w-full ${plan.primary ? "btn-primary" : "btn-secondary"}`}
                  >
                    {plan.cta}
                  </Link>
                </article>
              ))}
            </div>

            <p className="label mt-5 max-w-[52rem] text-[0.75rem]">
              Fast Scan stays free, including the report and PDF. Pro adds the deeper 42-check scan and account
              history. Deep Scan is still a public-page scan: it is stronger than Fast Scan, but it is not a
              penetration test and not a guarantee. Monitor is planned, not sold.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
