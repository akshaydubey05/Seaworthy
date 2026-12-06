"use client";

import { useState } from "react";
import { ArrowUpRight, CreditCard, Loader2 } from "lucide-react";

type Props = {
  plan: "free" | "pro";
  billingConfigured: boolean;
  hasCustomer: boolean;
};

export function BillingActions({ plan, billingConfigured, hasCustomer }: Props) {
  const [busy, setBusy] = useState<"checkout" | "portal" | null>(null);
  const [error, setError] = useState("");

  async function go(kind: "checkout" | "portal") {
    setError("");
    setBusy(kind);
    try {
      const res = await fetch(`/api/billing/${kind}`, { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Billing is unavailable right now.");
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Billing is unavailable right now.");
      setBusy(null);
    }
  }

  if (plan === "pro") {
    return (
      <div className="grid gap-2">
        <button
          type="button"
          className="btn btn-ghost w-full !min-h-10 !text-[13px]"
          onClick={() => go("portal")}
          disabled={!billingConfigured || !hasCustomer || busy !== null}
        >
          {busy === "portal" ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}
          Manage billing
        </button>
        {!billingConfigured && (
          <p className="text-[11px] leading-5 text-[var(--muted)]">
            Billing keys are not configured on this deployment.
          </p>
        )}
        {error && <p className="text-[11px] leading-5 text-[#ffb1b1]">{error}</p>}
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <button
        type="button"
        className="btn btn-primary w-full !min-h-10 !text-[13px]"
        onClick={() => go("checkout")}
        disabled={!billingConfigured || busy !== null}
      >
        {busy === "checkout" ? <Loader2 size={15} className="animate-spin" /> : <ArrowUpRight size={15} />}
        Upgrade to Pro · $29/mo
      </button>
      {!billingConfigured ? (
        <p className="text-[11px] leading-5 text-[var(--muted)]">
          Add <code className="font-mono">DODO_PAYMENTS_API_KEY</code> and{" "}
          <code className="font-mono">DODO_PAYMENTS_PRODUCT_ID</code> to enable upgrades.
        </p>
      ) : (
        <p className="text-[11px] leading-5 text-[var(--muted)]">
          Secure checkout by Dodo Payments. Cancel any time from the billing portal.
        </p>
      )}
      {error && <p className="text-[11px] leading-5 text-[#ffb1b1]">{error}</p>}
    </div>
  );
}
