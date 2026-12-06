import { connection } from "next/server";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import { AuthShell } from "@/components/auth-shell";

const inlineAppearance = {
  elements: {
    card: "border-0 bg-transparent shadow-none",
    rootBox: "w-full",
  },
} as const;

async function SignUpContent() {
  await connection();
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return (
    <AuthShell
      eyebrow="Create account"
      title="Ship with"
      accent="receipts."
      description="Create an account to save reports, track scan history, and upgrade when you need deep checks before launch."
      aside={
        <ul className="divide-y divide-[var(--line)]">
          {[
            ["01", "Save scan history to your account"],
            ["02", "Download shareable PDF reports"],
            ["03", "Unlock Pro deep scans when ready"],
          ].map(([index, item]) => (
            <li key={index} className="flex gap-4 py-2.5 first:pt-0 last:pb-0 text-[12.5px] text-[var(--muted)]">
              <span className="font-mono text-[10px] leading-5 text-[var(--muted-2)]">{index}</span>
              {item}
            </li>
          ))}
        </ul>
      }
    >
      {configured ? (
        <SignUp appearance={inlineAppearance} />
      ) : (
        <div className="p-4">
          <h2 className="mb-2 text-[16px] font-medium tracking-[-0.02em]">Sign-up not configured</h2>
          <p className="text-[12.5px] leading-6 text-[var(--muted)]">
            Add Clerk keys to enable accounts. Locally:{" "}
            <code className="font-mono text-[var(--text)]">npx clerk@latest init</code>.
          </p>
        </div>
      )}
    </AuthShell>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <SignUpContent />
    </Suspense>
  );
}
