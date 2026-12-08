"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ExternalLink, Loader2, LockKeyhole } from "lucide-react";
import type { ScanResult } from "@/lib/scan";

export function DeepScanPanel({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, mode: "deep" }),
      });
      const data = (await res.json()) as ScanResult | { error?: string };
      if (!res.ok) throw new Error(("error" in data && data.error) || "Deep scan failed.");
      setResult(data as ScanResult);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deep scan failed.");
    } finally {
      setLoading(false);
    }
  }

  if (!enabled) {
    return (
      <div className="panel ticks">
        <div className="console-bar">
          <span className="meta">deep_scan</span>
          <span className="meta text-accent">Pro</span>
        </div>
        <div className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-[1.15rem]">
            <LockKeyhole size={16} className="text-accent" /> Included in Pro
          </h2>
          <p className="mt-2 text-[12.5px] leading-6 text-ink-2">
            42 checks, 8 JS bundles, TLS expiry, SPF/DMARC, CORS and CSP quality. Upgrade above to use it for this
            account.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="panel ticks">
      <div className="console-bar">
        <span className="meta">deep_scan, public surface</span>
        <span className="meta text-accent">Pro</span>
      </div>
      <div className="p-5 sm:p-6">
        <h2 className="mb-4 text-[1.15rem]">Run a deeper check</h2>
        <form onSubmit={onSubmit} className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <label className="sr-only" htmlFor="deep-url">App URL</label>
          <input
            id="deep-url"
            className="input"
            placeholder="https://yourapp.com"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="url"
          />
          <button className="btn btn-primary sm:min-w-[140px]" type="submit" disabled={loading}>
            {loading ? <><Loader2 size={15} className="animate-spin" /> Scanning</> : <>Run deep scan <ArrowRight size={15} className="btn-icon" /></>}
          </button>
        </form>
        <p className="label mt-2 text-[11px]">
          42 checks including TLS, email authentication, and CSP quality. Public URLs only.
        </p>

        {error && (
          <div className="mt-4 rounded-card border border-error/25 bg-error/5 px-3 py-2 text-[12.5px] text-error">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-5 grid gap-3 border-t border-rule pt-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="score ticks" aria-label={`Exposure score ${result.score} of 100`}>
                <span>{result.score}</span>
              </span>
              <div className="grid gap-1">
                <span className="text-[13px] font-medium leading-6">{result.summary}</span>
                <span className="meta">
                  {result.checksRun}/{result.checksTotal} checks, {result.counts.exposures} exposures
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/report/${result.receiptId}`} className="btn btn-secondary">
                <ExternalLink size={12} /> View report
              </a>
              <a href={`/api/report/${result.receiptId}/pdf`} className="btn btn-secondary">
                Download PDF
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
