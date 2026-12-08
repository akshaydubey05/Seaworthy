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
      title="Ship with"
      accent="receipts."
      description="Create an account to save reports, track scan history, and upgrade when you need deep checks before launch."
      aside={
        <ul className="divide-y divide-rule">
          {[
            ["01", "Save scan history to your account"],
            ["02", "Download shareable PDF reports"],
            ["03", "Use Pro deep scans when ready"],
          ].map(([index, item]) => (
            <li key={index} className="flex gap-4 py-2.5 text-[12.5px] text-ink-2 first:pt-0 last:pb-0">
              <span className="num text-[11px] leading-5 text-muted">{index}</span>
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
          <h2 className="mb-2 text-[16px]">Sign-up not configured</h2>
          <p className="text-[12.5px] leading-6 text-ink-2">
            Add Clerk keys to enable accounts. Locally:{" "}
            <code className="num text-ink">npx clerk@latest init</code>.
          </p>
        </div>
      )}
    </AuthShell>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <SignUpContent />
    </Suspense>
  );
}
