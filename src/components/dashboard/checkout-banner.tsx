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
      className={`mb-5 flex items-start gap-3 rounded-card border px-4 py-3 text-[12.5px] leading-6 ${
        success ? "border-accent/30 bg-accent/5 text-ink" : "border-rule-2 bg-paper-2 text-ink-2"
      }`}
      role="status"
    >
      {success ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-accent" />
      ) : (
        <XCircle size={18} className="mt-0.5 shrink-0 text-muted" />
      )}
      <span>
        {success
          ? "Checkout complete. Pro access activates once Dodo confirms the subscription, so refresh if it still says Free."
          : "Checkout canceled. Nothing was charged."}
      </span>
    </div>
  );
}
