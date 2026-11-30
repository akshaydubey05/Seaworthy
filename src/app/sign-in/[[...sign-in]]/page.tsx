import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { SeaworthyMark } from "@/components/brand";

async function SignInContent() {
  await connection();
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-12">
      <div className="bg-glow top-[-180px] left-[58%] h-[420px] w-[420px] bg-[rgba(149,176,149,0.12)]" aria-hidden="true" />
      <div className="relative w-full max-w-[430px]">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3" aria-label="Seaworthy home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(180deg,#b7cab7,var(--accent))] text-[#141814] shadow-[0_8px_24px_rgba(149,176,149,0.22),inset_0_1px_0_rgba(255,255,255,0.45)]">
            <SeaworthyMark className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[15px] font-medium tracking-[-0.01em]">Seaworthy</span>
        </Link>

        {configured ? (
          <SignIn />
        ) : (
          <div className="card p-7">
            <h1 className="mb-2 text-xl font-medium tracking-[-0.02em]">Sign-in is not configured</h1>
            <p className="text-[13px] leading-6 text-[var(--muted)]">
              Add Clerk keys to enable accounts. Locally:{" "}
              <code className="font-mono text-[var(--text)]">npx clerk@latest init</code>.
            </p>
          </div>
        )}

        <p className="mt-6 text-center text-[11px] leading-6 text-[var(--muted)]">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline decoration-[rgba(236,241,236,0.25)] underline-offset-2 hover:text-[var(--text)]">Terms</Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline decoration-[rgba(236,241,236,0.25)] underline-offset-2 hover:text-[var(--text)]">Privacy Policy</Link>.
        </p>
        <p className="mt-2 text-center text-[11px] text-[var(--muted)]">
          <Link href="/" className="hover:text-[var(--text)]">← Back to the site</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center px-5 py-12"><div className="card h-[420px] w-full max-w-[430px] animate-pulse" aria-hidden="true" /></div>}>
      <SignInContent />
    </Suspense>
  );
}
