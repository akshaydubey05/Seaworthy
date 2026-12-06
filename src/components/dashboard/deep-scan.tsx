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
      <div className="card">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">deep_scan</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted-2)]">Pro</span>
        </div>
        <div className="p-5 sm:p-6">
          <h2 className="mb-2 flex items-center gap-2 text-[1.15rem] font-medium tracking-[-0.02em]">
            <LockKeyhole size={16} className="text-[var(--accent)]" /> Included in Pro
          </h2>
          <p className="text-[12.5px] leading-6 text-[var(--muted)]">
            42 checks, 8 JS bundles, TLS expiry, SPF/DMARC, CORS and CSP quality. Upgrade above to unlock it
            for this account.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-3">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--muted)]">deep_scan · public_surface</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--accent)]">Pro</span>
      </div>
      <div className="p-5 sm:p-6">
        <h2 className="mb-4 text-[1.15rem] font-medium tracking-[-0.02em]">Run a deeper check</h2>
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
            {loading ? <><Loader2 size={15} className="animate-spin" /> Scanning</> : <>Run deep scan <ArrowRight size={15} /></>}
          </button>
        </form>
        <p className="mt-2 text-[11px] leading-5 text-[var(--muted)]">
          42 checks including TLS, email authentication, and CSP quality. Public URLs only.
        </p>

        {error && (
          <div className="mt-4 rounded-[6px] border border-[rgba(255,130,120,0.25)] bg-[rgba(255,130,120,0.06)] px-3 py-2.5 text-[12.5px] text-[#ffb1ab]">
            {error}
          </div>
        )}

        {result && (
          <div className="result-enter mt-5 grid gap-3 border-t border-[var(--line)] pt-5">
            <div className="flex flex-wrap items-center gap-4">
              <span className="score !h-[76px] !w-[76px]" style={{ ["--value" as string]: result.score }}>
                <span>{result.score}</span>
              </span>
              <div className="grid gap-1.5">
                <span className="text-[13px] font-medium leading-6">{result.summary}</span>
                <span className="kbd w-fit">{result.checksRun}/{result.checksTotal} checks · {result.counts.exposures} exposures</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/report/${result.receiptId}`} className="btn btn-ghost !min-h-8 !px-2.5 !text-[11.5px]">
                <ExternalLink size={12} /> View report
              </a>
              <a href={`/api/report/${result.receiptId}/pdf`} className="btn btn-ghost !min-h-8 !px-2.5 !text-[11.5px]">
                Download PDF
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
