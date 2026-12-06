"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

export function CheckoutBanner() {
  const params = useSearchParams();
  const state = params.get("checkout");

  if (state !== "success" && state !== "canceled") return null;

  const success = state === "success";
  return (
    <div
      className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        success
          ? "border-[rgba(200,243,106,0.3)] bg-[rgba(200,243,106,0.1)] text-[var(--text)]"
          : "border-[rgba(173,186,199,0.2)] bg-white/[0.03] text-[var(--muted)]"
      }`}
      role="status"
    >
      {success ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />
      ) : (
        <XCircle size={18} className="mt-0.5 shrink-0 text-[var(--muted)]" />
      )}
      <span>
        {success
          ? "Checkout complete. Pro access activates once Dodo confirms the subscription — refresh if it still says Free."
          : "Checkout canceled. Nothing was charged."}
      </span>
    </div>
  );
}
