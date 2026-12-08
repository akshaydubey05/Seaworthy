import { connection } from "next/server";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { AuthShell } from "@/components/auth-shell";

const inlineAppearance = {
  elements: {
    card: "border-0 bg-transparent shadow-none",
    rootBox: "w-full",
  },
} as const;

async function SignInContent() {
  await connection();
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return (
    <AuthShell
      title="Check before"
      accent="you ship."
      description="Sign in to save scans, track fixes, and use deep checks. Your launch signals stay in one place."
      aside={
        <dl className="grid grid-cols-3 divide-x divide-rule">
          {[
            ["34", "Fast checks"],
            ["42", "Deep checks"],
            ["0–100", "Exposure score"],
          ].map(([value, label]) => (
            <div key={label} className="px-4 first:pl-0 last:pr-0">
              <dt className="num text-[15px] text-accent">{value}</dt>
              <dd className="label mt-1 text-[11px]">{label}</dd>
            </div>
          ))}
        </dl>
      }
    >
      {configured ? (
        <SignIn appearance={inlineAppearance} />
      ) : (
        <div className="p-4">
          <h2 className="mb-2 text-[16px]">Sign-in not configured</h2>
          <p className="text-[12.5px] leading-6 text-ink-2">
            Add Clerk keys to enable accounts. Locally:{" "}
            <code className="num text-ink">npx clerk@latest init</code>.
          </p>
        </div>
      )}
    </AuthShell>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <SignInContent />
    </Suspense>
  );
}
