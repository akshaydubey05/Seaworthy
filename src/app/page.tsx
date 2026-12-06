import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { AmbientFx } from "@/components/ambient-fx";
import { RevealInit } from "@/components/reveal";
import { ScanPanel } from "@/components/scan-panel";
import { SeaworthyMark } from "@/components/brand";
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
    <div className="relative overflow-x-clip">
      <RevealInit />
      <AmbientFx />
      <SiteHeader />

      <main id="top" className="relative z-10">
        {/* Hero */}
        <section className="border-b border-[var(--line)]">
          <div className="container grid items-start gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
            <div className="lg:col-span-6 lg:pt-4" data-reveal>
              <div className="mb-7 flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--accent)]" aria-hidden="true" />
                <span className="eyebrow text-[var(--accent)]">Pre-launch security for AI-built apps</span>
              </div>
              <h1 className="display max-w-[12ch] text-[clamp(2.9rem,7vw,4.9rem)]">
                Ship fast.
                <span className="block text-[var(--accent)]">Don&apos;t sink.</span>
              </h1>
              <p className="body-lg mt-7 max-w-[35rem]">
                Seaworthy scans AI-built apps for exposed secrets, unsafe data rules, and missing protections. Get
                evidence, plain-English fixes, and a report before customers find the problem first.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#scan" className="btn btn-primary">
                  Run a fast scan <ArrowRight size={15} className="btn-icon" />
                </a>
                <a href="#report" className="btn btn-ghost">See a sample report</a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--line)] pt-5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[var(--accent)]" />No login for fast scan</span>
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[var(--accent)]" />Evidence, not noise</span>
                <span className="inline-flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-[var(--accent)]" />Built for vibe-coded apps</span>
              </div>
            </div>

            <div className="lg:col-span-6" data-reveal style={{ ["--reveal-delay" as string]: "90ms" }}>
              <ScanPanel />
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-b border-[var(--line)]">
          <div className="container">
            <div className="grid divide-y divide-[var(--line)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {stats.map((s) => (
                <div key={s.label} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                  <div className="font-mono text-[11px] tracking-[0.06em] text-[var(--accent)]">{s.value}</div>
                  <div className="mt-2 text-[15px] font-medium tracking-[-0.01em]">{s.label}</div>
                  <p className="mt-1 max-w-[32ch] text-[13px] leading-6 text-[var(--muted)]">{s.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="section">
          <div className="container">
            <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7" data-reveal>
                <p className="eyebrow mb-4">How it works</p>
                <h2 className="h2 max-w-[20ch] text-[clamp(2rem,4.4vw,3.2rem)]">
                  A security check founders can actually use.
                </h2>
              </div>
              <p className="max-w-[34rem] text-[14px] leading-7 text-[var(--muted)] lg:col-span-5" data-reveal>
                No dashboard tour, no fifty-page PDF. One scan, a short list of real signals, and the exact next step
                for each one.
              </p>
            </div>
            <div className="grid gap-10 md:grid-cols-3 md:gap-8">
              {steps.map((step, i) => (
                <article key={step.title} className="border-t border-[var(--line-strong)] pt-5" data-reveal style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
                  <div className="mb-5 font-mono text-[11px] text-[var(--accent)]">0{i + 1}</div>
                  <h3 className="mb-2 text-[1.2rem] font-medium leading-tight tracking-[-0.02em]">{step.title}</h3>
                  <p className="text-[14px] leading-6 text-[var(--muted)]">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Checks */}
        <section id="checks" className="section section-border">
          <div className="container grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5" data-reveal>
              <p className="eyebrow mb-4">Fast scan checks</p>
              <h2 className="h2 mb-5 max-w-[16ch] text-[clamp(2rem,4.3vw,3.1rem)]">
                The launch risks that cost real money.
              </h2>
              <p className="max-w-[33rem] text-[14px] leading-7 text-[var(--muted)]">
                The fast scan focuses on high-signal issues common in AI-built apps. It catches obvious public
                exposure first, then tells you what needs deeper validation before launch.
              </p>
              <div className="mt-7 inline-flex items-center gap-2 border border-[var(--line)] px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">
                <span className="dot" /> 34 checks · public surface only
              </div>
            </div>
            <div className="lg:col-span-7" data-reveal style={{ ["--reveal-delay" as string]: "70ms" }}>
              <ul className="border-t border-[var(--line-strong)]">
                {checks.map((item, i) => (
                  <li key={item.title} className="grid grid-cols-[auto_1fr] gap-4 border-b border-[var(--line)] py-4 sm:gap-6">
                    <span className="font-mono text-[11px] leading-6 text-[var(--muted-2)]">0{i + 1}</span>
                    <div>
                      <div className="text-[14px] font-medium tracking-[-0.01em]">{item.title}</div>
                      <p className="mt-1 text-[13px] leading-6 text-[var(--muted)]">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Report */}
        <section id="report" className="section section-border">
          <div className="container grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4" data-reveal>
              <p className="eyebrow mb-4">Verified report</p>
              <h2 className="h2 mb-5 max-w-[14ch] text-[clamp(2rem,4.3vw,3.1rem)]">
                Proof, not a pile of warnings.
              </h2>
              <p className="mb-7 max-w-[32rem] text-[14px] leading-7 text-[var(--muted)]">
                Seaworthy separates confirmed exposures from signals that need validation and low-priority hardening
                notes. You can see what was checked, what evidence was found, and what still requires deeper access.
              </p>
              <dl className="space-y-4">
                {[
                  ["Exposure", "A credential, leak, or misconfiguration that looks exploitable now.", "border-[var(--danger)]", "text-[#ffb0a8]"],
                  ["Needs validation", "A pattern worth checking with auth, repo, or runtime access.", "border-[var(--warn)]", "text-[#e8cf8a]"],
                  ["Hardening", "A best-practice gap. Useful, not proof of a vulnerability.", "border-[var(--line-strong)]", "text-[var(--muted)]"],
                ].map(([label, desc, border, tone]) => (
                  <div key={label} className={`border-l-2 pl-4 ${border}`}>
                    <dt className={`font-mono text-[10.5px] uppercase tracking-[0.06em] ${tone}`}>{label}</dt>
                    <dd className="mt-1 text-[13px] leading-6 text-[var(--muted)]">{desc}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-8" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
              <div className="card">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-3">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--muted)]">
                    <span className="dot" /> audit_receipt.json
                  </div>
                  <span className="kbd">coverage 87%</span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-5">
                    <div>
                      <p className="eyebrow mb-2">Audit receipt</p>
                      <div className="font-mono text-[1.35rem] tracking-[-0.02em]">SW-1042</div>
                      <div className="mt-1 text-[13px] text-[var(--muted)]">app.example.com · 34 checks planned</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[2.4rem] leading-none tracking-[-0.04em] text-[var(--accent)]">87</div>
                      <div className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--muted)]">Exposure score</div>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-3 divide-x divide-[var(--line)] border-y border-[var(--line)]">
                    {[["3", "Exposures"], ["2", "Needs validation"], ["4", "Hardening"]].map(([n, l]) => (
                      <div key={l} className="px-3 py-3 text-center first:pl-0 last:pr-0">
                        <div className="font-mono text-lg leading-none">{n}</div>
                        <div className="mt-1.5 text-[10.5px] text-[var(--muted)]">{l}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <div className="hidden grid-cols-[72px_1fr_auto] gap-4 border-b border-[var(--line)] pb-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[var(--muted-2)] sm:grid">
                      <span>ID</span>
                      <span>Finding</span>
                      <span>Severity</span>
                    </div>
                    {receiptRows.map((row) => (
                      <div key={row.id} className="grid grid-cols-1 gap-2 border-b border-[var(--line)] py-3 sm:grid-cols-[72px_1fr_auto] sm:items-start sm:gap-4">
                        <span className="font-mono text-[10.5px] text-[var(--muted-2)]">{row.id}</span>
                        <div>
                          <div className="text-[13.5px] font-medium leading-6">{row.title}</div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            <span className={`tag tag-${row.type === "Exposure" ? "exposure" : row.type === "Needs validation" ? "signal" : "hardening"}`}>{row.type}</span>
                          </div>
                        </div>
                        <span className={`sev ${row.tone} sm:justify-self-end`}>{row.sev}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 border-l-2 border-[var(--danger)] bg-[rgba(255,130,120,0.04)] px-4 py-3">
                    <div className="mb-1.5 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#ffb0a8]">
                      SW-001 · observed
                    </div>
                    <p className="text-[12.5px] leading-6 text-[var(--muted)]">
                      <span className="text-[var(--text)]">Evidence:</span> service role credential pattern matched in
                      publicly fetched JavaScript.
                      <br />
                      <span className="text-[var(--text)]">Fix:</span> rotate the key, move it server-side, and audit
                      git history for exposure.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Honesty */}
        <section id="honesty" className="section section-border">
          <div className="container grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5" data-reveal>
              <p className="eyebrow mb-4">Honest by design</p>
              <h2 className="h2 max-w-[16ch] text-[clamp(2rem,4.3vw,3.1rem)]">Why big sites still get notes.</h2>
            </div>
            <div className="space-y-4 text-[14px] leading-7 text-[var(--muted)] lg:col-span-7" data-reveal style={{ ["--reveal-delay" as string]: "70ms" }}>
              <p>
                A scan sees one public response. Large sites terminate at edge networks, enforce policy per route, and
                often roll out CSP in report-only mode first. That is why a header can be absent on the homepage while
                the application itself is well protected.
              </p>
              <p>
                So Seaworthy labels header gaps as <strong className="font-medium text-[var(--text)]">hardening</strong>,
                not vulnerabilities, and weights them lightly. Exposure findings — leaked keys, unsafe data access,
                weak session cookies — are what move the score.
              </p>
              <div className="border border-[var(--line)] bg-[var(--bg-soft)] px-4 py-3 text-[13px] leading-6">
                If a result surprises you, read the evidence and the scan limitations. A clean score is not a
                guarantee, and a hardening note is not an incident.
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="section section-border">
          <div className="container">
            <div className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7" data-reveal>
                <p className="eyebrow mb-4">Pricing</p>
                <h2 className="h2 max-w-[18ch] text-[clamp(2rem,4.4vw,3.2rem)]">Start free. Pay when you need proof.</h2>
              </div>
              <p className="max-w-[32rem] text-[14px] leading-7 text-[var(--muted)] lg:col-span-5" data-reveal>
                The free scan is genuinely useful. Pro adds deeper checks and history for teams about to take real
                traffic.
              </p>
            </div>

            <div className="grid gap-px overflow-hidden rounded-[var(--radius)] border border-[var(--line)] bg-[var(--line)] md:grid-cols-3" data-reveal>
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={`flex flex-col p-6 sm:p-7 ${plan.primary ? "bg-[var(--bg-soft)]" : "bg-[var(--bg)]"}`}
                >
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <h3 className="text-[13px] font-medium">{plan.name}</h3>
                    {plan.primary && (
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[var(--accent)]">Most useful</span>
                    )}
                  </div>
                  <div className="mb-2 flex items-baseline gap-1">
                    <span className="font-mono text-[2.2rem] leading-none tracking-[-0.04em]">{plan.price}</span>
                    {plan.suffix && <span className="font-mono text-[12px] text-[var(--muted)]">{plan.suffix}</span>}
                  </div>
                  <p className="mb-6 text-[13px] leading-6 text-[var(--muted)]">{plan.desc}</p>
                  <ul className="mb-7 space-y-2.5">
                    {plan.items.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[13px] leading-6 text-[var(--text)]/86">
                        <span className="mt-[3px] font-mono text-[11px] text-[var(--accent)]">+</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <a href={plan.href} className={`btn mt-auto w-full ${plan.primary ? "btn-primary" : "btn-ghost"}`}>
                    {plan.cta}
                  </a>
                </article>
              ))}
            </div>
            <p className="mt-5 max-w-[52rem] text-[11.5px] leading-6 text-[var(--muted)]">
              Fast Scan stays free, including the report and PDF. Pro adds the deeper 42-check scan and account
              history. Deep Scan is still a public-page scan: it is stronger than Fast Scan, but it is not a
              penetration test and not a guarantee. Monitor is planned, not sold.
            </p>
          </div>
        </section>

        {/* Waitlist */}
        <section id="waitlist" className="section section-border">
          <div className="container">
            <div className="grid divide-y divide-[var(--line)] overflow-hidden rounded-[var(--radius)] border border-[var(--line)] lg:grid-cols-12 lg:divide-x lg:divide-y-0" data-reveal>
              <div className="p-7 sm:p-9 lg:col-span-7">
                <p className="eyebrow mb-4">Waitlist</p>
                <h2 className="h2 mb-4 max-w-[20ch] text-[clamp(1.9rem,4vw,2.8rem)]">
                  Get the full report and monitor when they launch.
                </h2>
                <p className="mb-7 max-w-[36rem] text-[14px] leading-7 text-[var(--muted)]">
                  Paid full reports and monitoring are in progress. Join the list and we&apos;ll use it to prioritize
                  what ships next.
                </p>
                <WaitlistForm />
                <p className="mt-3 text-[11px] text-[var(--muted)]">No spam. We&apos;ll only email when Full Report or Monitor is ready.</p>
              </div>
              <div className="flex flex-col justify-between gap-6 bg-[var(--bg-soft)] p-7 sm:p-9 lg:col-span-5">
                <div>
                  <p className="eyebrow mb-4">Before you charge money</p>
                  <h2 className="h2 mb-3 max-w-[16ch] text-[clamp(1.7rem,3.4vw,2.3rem)]">
                    Find the launch blockers first.
                  </h2>
                  <p className="text-[13px] leading-6 text-[var(--muted)]">
                    Run a fast public scan now, then move to a deeper report when you need proof for launch,
                    customers, or investors.
                  </p>
                </div>
                <a href="#scan" className="btn btn-primary w-full sm:w-fit">
                  Run a fast scan <ArrowRight size={15} className="btn-icon" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--line)] py-9">
        <div className="container flex flex-col gap-6 text-[12px] text-[var(--muted)] lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2.5 text-[var(--text)]">
              <span className="grid h-7 w-7 place-items-center rounded-[5px] bg-[var(--accent)] text-[#08090a]">
                <SeaworthyMark className="h-4 w-4" />
              </span>
              <span className="text-[13px] font-medium">Seaworthy</span>
            </div>
            <p className="max-w-[38rem] text-[11px] leading-6">
              Built for AI-built apps. Security audit skill concepts adapted from Cloudflare&apos;s MIT-licensed{" "}
              <a className="underline decoration-[var(--line-strong)] underline-offset-2 hover:text-[var(--text)]" href="https://github.com/cloudflare/security-audit-skill" target="_blank" rel="noreferrer">security-audit-skill</a>{" "}
              with attribution. Cloudflare does not endorse Seaworthy.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <Link className="transition-colors hover:text-[var(--text)]" href="/security">Security</Link>
              <Link className="transition-colors hover:text-[var(--text)]" href="/terms">Terms</Link>
              <Link className="transition-colors hover:text-[var(--text)]" href="/privacy">Privacy</Link>
              <a className="transition-colors hover:text-[var(--text)]" href="https://github.com/akshaydubey05/Seaworthy" target="_blank" rel="noreferrer">GitHub</a>
            </div>
            <div className="flex max-w-[30rem] items-start gap-2 text-[11px] lg:text-right">
              <LockKeyhole size={13} className="mt-0.5 shrink-0" />
              <span>Best-effort automated review. Not a penetration test or certification.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
