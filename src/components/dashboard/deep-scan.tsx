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
      <div className="card p-6 sm:p-7">
        <p className="eyebrow mb-3">Deep scan</p>
        <h2 className="mb-2 flex items-center gap-2 text-xl font-medium tracking-[-0.02em]">
          <LockKeyhole size={18} className="text-[var(--accent)]" /> Included in Pro
        </h2>
        <p className="text-[13px] leading-6 text-[var(--muted)]">
          42 checks, 8 JS bundles, TLS expiry, SPF/DMARC, CORS and CSP quality. Upgrade above to unlock it
          for this account.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-7">
      <p className="eyebrow mb-3">Deep scan</p>
      <h2 className="mb-4 text-xl font-medium tracking-[-0.02em]">Run a deeper check</h2>
      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="sr-only" htmlFor="deep-url">App URL</label>
        <input
          id="deep-url"
          className="input"
          placeholder="yourapp.com"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          inputMode="url"
        />
        <button className="btn btn-primary sm:min-w-[150px]" type="submit" disabled={loading}>
          {loading ? <><Loader2 size={16} className="animate-spin" /> Scanning</> : <>Run deep scan <ArrowRight size={16} /></>}
        </button>
      </form>
      <p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">
        42 checks including TLS, email authentication, and CSP quality. Public URLs only.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-[rgba(255,150,150,0.22)] bg-[rgba(255,150,150,0.08)] px-4 py-3 text-sm text-[#ffb1b1]">
          {error}
        </div>
      )}

      {result && (
        <div className="result-enter mt-5 grid gap-3 border-t border-[var(--line)] pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="score !h-[84px] !w-[84px] !text-[1.6rem]" style={{ ["--value" as string]: result.score }}>
              <span>{result.score}</span>
            </span>
            <div className="grid gap-1">
              <span className="text-sm font-medium">{result.summary}</span>
              <span className="kbd w-fit">{result.checksRun}/{result.checksTotal} checks · {result.counts.exposures} exposures</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={`/report/${result.receiptId}`} className="btn btn-ghost !min-h-9 !px-3 !text-xs">
              <ExternalLink size={14} /> View report
            </a>
            <a href={`/api/report/${result.receiptId}/pdf`} className="btn btn-ghost !min-h-9 !px-3 !text-xs">
              Download PDF
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
