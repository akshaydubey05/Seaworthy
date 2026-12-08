import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, Info, LockKeyhole, Wrench } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { getScan } from "@/lib/store";
import type { Finding } from "@/lib/scan";

const TYPE_LABEL: Record<string, string> = {
  exposure: "Exposure",
  signal: "Needs validation",
  hardening: "Hardening",
};

const TYPE_CLASS: Record<string, string> = {
  exposure: "tag tag-exposure",
  signal: "tag tag-signal",
  hardening: "tag tag-hardening",
};

const VERDICT_LABEL: Record<string, string> = {
  confirmed: "observed",
  needs_validation: "needs validation",
  rejected: "rejected",
};

function typeOf(finding: Finding) {
  return finding.type || "signal";
}

function FindingCard({ finding }: { finding: Finding }) {
  const type = typeOf(finding);
  return (
    <article className="panel p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap gap-2">
        <span className={`sev sev-${finding.severity}`}>{finding.severity}</span>
        <span className={TYPE_CLASS[type]}>{TYPE_LABEL[type]}</span>
        <span className="meta">{VERDICT_LABEL[finding.verdict] || finding.verdict}</span>
        <span className="meta">{finding.id}</span>
      </div>
      <h3 className="mb-2 font-medium">{finding.title}</h3>
      <p className="text-sm leading-6 text-ink-2">
        <span className="text-ink">Evidence:</span> {finding.evidence}
      </p>
      <p className="text-sm leading-6 text-ink-2">
        <span className="text-ink">Fix:</span> {finding.fix}
      </p>
    </article>
  );
}

async function ReportBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scan = await getScan(id);
  if (!scan) return notFound();

  const findings = scan.findings || [];
  const manualChecks = scan.manualChecks || [];
  const notes = scan.notes || [];
  const hardeningScore = typeof scan.hardeningScore === "number" ? scan.hardeningScore : null;
  const exposures = findings.filter((f) => typeOf(f) === "exposure");
  const signals = findings.filter((f) => typeOf(f) === "signal");
  const hardening = findings.filter((f) => typeOf(f) === "hardening");

  return (
    <main className="container py-10 sm:py-14">
      <header className="mb-8 border-b border-rule pb-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="btn btn-secondary"><ArrowLeft size={14} /> Back to Seaworthy</Link>
          <a className="btn btn-primary" href={`/api/report/${scan.receiptId}/pdf`}><Download size={14} /> Download PDF</a>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="num text-[clamp(2rem,5vw,3.2rem)] font-medium tracking-[-0.04em]">{scan.receiptId}</h1>
            <p className="label mt-2">{scan.mode === "deep" ? "Deep scan" : "Fast scan"}</p>
            <p className="mt-2 break-all text-[13px] text-ink-2">{scan.finalUrl || scan.url}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Exposure score", `${scan.score}/100`],
            ["Hardening", hardeningScore === null ? "n/a" : `${hardeningScore}/100`],
            ["Coverage", `${scan.coverage}%`],
            ["Checks", `${scan.checksRun}/${scan.checksTotal}`],
          ].map(([label, value]) => (
            <div key={label} className="well rounded-card border border-rule p-4">
              <div className="label mb-2 text-[11px]">{label}</div>
              <div className="num text-[1.3rem] leading-none text-ink">{value}</div>
            </div>
          ))}
        </div>
      </header>

      <div className="panel mb-6 p-6 sm:p-7">
        <h2 className="mb-2 text-[15px]">Summary</h2>
        <p className="text-[13.5px] leading-7 text-ink-2">{scan.summary}</p>
        <div className="mt-4 flex items-start gap-2 rounded-card border border-rule bg-paper p-3 text-[0.75rem] leading-6 text-ink-2">
          <Info size={13} className="mt-1 shrink-0" />
          <span>
            A finding is a signal from one public page, not proof of exploitability. <strong className="text-ink">Exposure</strong> findings
            are the priority. <strong className="text-ink">Hardening</strong> items are best-practice gaps and count little toward the
            exposure score.
          </span>
        </div>
        <p className="mt-4 flex items-start gap-2 text-[0.75rem] leading-6 text-ink-2">
          <LockKeyhole size={13} className="mt-0.5 shrink-0" />
          <span>Best-effort automated review. Not a penetration test or certification. Findings should be validated before production decisions.</span>
        </p>
      </div>

      {notes.length > 0 && (
        <div className="panel mb-6 p-6">
          <h2 className="mb-3 text-lg">Scan limitations</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-ink-2">
            {notes.map((note) => <li key={note}>{note}</li>)}
          </ul>
        </div>
      )}

      {exposures.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg">Exposures</h2>
          <div className="grid gap-3">{exposures.map((f) => <FindingCard key={f.id} finding={f} />)}</div>
        </section>
      )}

      {signals.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg">Signals to validate</h2>
          <div className="grid gap-3">{signals.map((f) => <FindingCard key={f.id} finding={f} />)}</div>
        </section>
      )}

      {hardening.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg">Hardening suggestions</h2>
          <div className="grid gap-3">{hardening.map((f) => <FindingCard key={f.id} finding={f} />)}</div>
        </section>
      )}

      {manualChecks.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-lg"><Wrench size={17} /> Verify manually</h2>
          <div className="grid gap-3">
            {manualChecks.map((check) => (
              <div key={check.id} className="panel p-5">
                <h3 className="mb-1 font-medium">{check.title}</h3>
                <p className="text-sm leading-6 text-ink-2">{check.why}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-12 border-t border-rule pt-8 text-xs text-ink-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Wordmark />
          <div className="flex gap-4">
            <Link href="/security" className="hover:text-ink">Security</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="container py-16 text-ink-2">Loading report...</main>}>
      <ReportBody params={params} />
    </Suspense>
  );
}

export const metadata = {
  robots: { index: false, follow: false },
};
