"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy, Download, ExternalLink, Loader2 } from "lucide-react";
import type { FindingType, ScanResult, ScanSeverity } from "@/lib/scan";

const sevClass: Record<ScanSeverity, string> = {
  critical: "sev sev-critical",
  high: "sev sev-high",
  medium: "sev sev-medium",
  low: "sev sev-low",
};

const typeClass: Record<string, string> = {
  exposure: "tag tag-exposure",
  signal: "tag tag-signal",
  hardening: "tag tag-hardening",
};

const typeLabel: Record<string, string> = {
  exposure: "Exposure",
  signal: "Needs validation",
  hardening: "Hardening",
};

const verdictLabel: Record<string, string> = {
  confirmed: "observed",
  needs_validation: "needs validation",
  rejected: "rejected",
};

const typeRank: Record<string, number> = { exposure: 0, signal: 1, hardening: 2 };

type Filter = "all" | FindingType;

const profile = [
  ["Secrets", "API keys, tokens, and exposed build artifacts."],
  ["Access", "Auth, Supabase, and Stripe risk signals."],
  ["Headers", "Browser and transport hardening basics."],
] as const;

export function ScanPanel() {
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setElapsed(0);
    setLoading(true);
    setResult(null);
    setFilter("all");
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, mode }),
      });
      const data = (await res.json()) as ScanResult | { error?: string };
      if (!res.ok) throw new Error(("error" in data && data.error) || "Scan failed.");
      setResult(data as ScanResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  async function copyReceipt() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.receiptId);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const sortedFindings = result
    ? [...result.findings].sort((a, b) => (typeRank[a.type || "signal"] ?? 1) - (typeRank[b.type || "signal"] ?? 1))
    : [];
  const visibleFindings = filter === "all" ? sortedFindings : sortedFindings.filter((finding) => finding.type === filter);
  const filters: Array<{ key: Filter; label: string; count: number }> = result
    ? [
        { key: "all", label: "All", count: sortedFindings.length },
        { key: "exposure", label: "Exposure", count: result.counts.exposures ?? 0 },
        { key: "signal", label: "Signals", count: result.counts.signals ?? result.counts.needs_validation ?? 0 },
        { key: "hardening", label: "Hardening", count: result.counts.hardening ?? 0 },
      ]
    : [];

  return (
    <div id="scan" className="panel ticks console">
      <div className="console-bar">
        <span className="label flex items-center gap-2 text-ink-2">
          <span className="live-dot" aria-hidden="true" /> {mode === "fast" ? "Fast scan" : "Deep scan"}, public surface
        </span>
        <span className="meta">{mode === "fast" ? "34 checks" : "42 checks"}</span>
      </div>

      <div className="console-body">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <h2 className="text-title">Check an app before launch</h2>
            <p className="label mt-2">Public URLs only. Both scans are free, no account needed.</p>

            <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Scan depth">
              {([["fast", "Fast", "34"], ["deep", "Deep", "42"]] as const).map(([value, label, count]) => (
                <button
                  key={value}
                  type="button"
                  className="filter-tab min-h-11"
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                >
                  {label}
                  <span className="filter-count">{count}</span>
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
              <label className="sr-only" htmlFor="scan-url">App URL</label>
              <input
                id="scan-url"
                className="input"
                placeholder="https://yourapp.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                inputMode="url"
              />
              <button className="btn btn-primary sm:min-w-[9rem]" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Scanning
                  </>
                ) : (
                  <>
                    Run scan <ArrowRight size={15} className="btn-icon" />
                  </>
                )}
              </button>
            </form>

            <p className="label mt-3 text-[0.8125rem]">
              Best-effort review, not a penetration test.
            </p>

            {loading && (
              <div className="mt-4">
                <div className="scan-progress" role="progressbar" aria-label="Scan in progress" />
                <p className="meta mt-2 flex items-center gap-2" aria-live="polite">
                  <Loader2 size={12} className="animate-spin text-accent" />
                  Scanning public surface, {elapsed}s
                </p>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-card border border-error/30 bg-error/5 px-3 py-2 text-[0.8125rem] text-error">
                {error}
              </div>
            )}
          </div>

          <aside className="min-w-0 border-t border-rule pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            {result ? (
              <div>
                <div className="flex items-start gap-4">
                  <div className="score ticks" aria-label={`Exposure score ${result.score} of 100`}>
                    <span>{result.score}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="label">Exposure score</p>
                    <p className="mt-1 text-sm leading-6 text-ink-2">{result.summary}</p>
                    <p className="meta mt-2 break-all">{result.url}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={copyReceipt}
                    className="meta copy-chip"
                    aria-label={copied ? "Receipt ID copied" : "Copy receipt ID"}
                  >
                    {copied ? (
                      <>
                        <Check size={11} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={11} /> {result.receiptId}
                      </>
                    )}
                  </button>
                  <span className="meta">{result.coverage}% coverage</span>
                  <span className="meta">{result.checksRun}/{result.checksTotal} checks</span>
                  <span className="meta">{Math.max(1, Math.round(result.durationMs / 1000))}s</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={`/report/${result.receiptId}`} className="btn btn-secondary">
                    <ExternalLink size={13} /> View report
                  </a>
                  <a href={`/api/report/${result.receiptId}/pdf`} className="btn btn-secondary">
                    <Download size={13} /> PDF
                  </a>
                </div>
              </div>
            ) : (
              <div>
                {profile.map(([title, detail], index) => (
                  <div key={title} className="border-t border-rule py-3 first:border-t-0 first:pt-0">
                    <div className="flex items-baseline gap-3">
                      <span className="meta">0{index + 1}</span>
                      <div>
                        <p className="text-sm font-medium text-ink">{title}</p>
                        <p className="label mt-0.5 text-[0.8125rem]">{detail}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>

        {result && (
          <div className="mt-6 border-t border-rule pt-6">
            <div className="grid grid-cols-3 divide-x divide-rule border-y border-rule">
              {([
                ["Exposures", result.counts.exposures ?? 0, "text-error"],
                ["Signals", result.counts.signals ?? 0, "text-warn"],
                ["Hardening", result.counts.hardening ?? 0, "text-accent"],
              ] as const).map(([label, value, tone]) => (
                <div key={label} className="px-4 py-3 first:pl-0 last:pr-0">
                  <div className={`num text-lg leading-none ${tone}`}>{value}</div>
                  <div className="label mt-1 text-[0.8125rem]">{label}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1" role="group" aria-label="Filter findings">
                  {filters.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className="filter-tab"
                      aria-pressed={filter === item.key}
                      onClick={() => setFilter(item.key)}
                    >
                      {item.label}
                      <span className="filter-count">{item.count}</span>
                    </button>
                  ))}
                </div>
                <span className="meta">{result.mode === "deep" ? "Deep scan" : "Fast scan"}</span>
              </div>

              {visibleFindings.length ? visibleFindings.map((f) => (
                <article key={f.id} className="finding">
                  <div className="mb-1 flex flex-wrap items-center gap-1">
                    <span className={sevClass[f.severity]}>{f.severity}</span>
                    <span className={typeClass[f.type || "signal"]}>{typeLabel[f.type || "signal"]}</span>
                    <span className="meta">{verdictLabel[f.verdict] || f.verdict}</span>
                    <span className="meta">{f.id}</span>
                  </div>
                  <h3 className="mb-1 text-sm font-medium leading-6">{f.title}</h3>
                  <p className="text-[0.8125rem] leading-5 text-ink-2">
                    <span className="label">Evidence:</span> {f.evidence}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] leading-5 text-ink-2">
                    <span className="label">Fix:</span> {f.fix}
                  </p>
                </article>
              )) : (
                <div className="finding text-[0.8125rem] leading-6 text-ink-2">
                  {sortedFindings.length === 0
                    ? "No exposure signals or hardening gaps were observed on this public page. This is not a guarantee that the app is secure."
                    : `No ${filter === "signal" ? "signals needing validation" : filter} findings on this scan.`}
                </div>
              )}
            </div>

            <details className="mt-3 border-t border-rule pt-1">
              <summary className="label cursor-pointer py-2 hover:text-ink">
                View all {result.checks.length} checks
              </summary>
              <div className="grid gap-0">
                {result.checks.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 border-t border-rule py-2 text-[0.75rem]">
                    <span className="text-ink-2">
                      <span className="meta mr-2">{c.id}</span>
                      {c.name}
                    </span>
                    <span
                      className={
                        c.status === "pass"
                          ? "meta text-accent"
                          : c.status === "needs_validation"
                            ? "meta text-warn"
                            : c.status === "fail"
                              ? "meta text-error"
                              : "meta"
                      }
                    >
                      {c.status.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          </div>
        )}
      </div>

      <div className="grid border-t border-rule sm:grid-cols-3 sm:divide-x sm:divide-rule">
        {[
          "No login needed",
          "Evidence, not noise",
          "Built for vibe-coded apps",
        ].map((fact) => (
          <p key={fact} className="label border-t border-rule px-4 py-3 text-[0.8125rem] first:border-t-0 sm:border-t-0">
            {fact}
          </p>
        ))}
      </div>
    </div>
  );
}
