import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { AsciiBackground } from "@/components/ascii-background";
import { SeaworthyMark } from "@/components/brand";

async function SignInContent() {
  await connection();
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg)]">
      <div className="absolute inset-0">
        <AsciiBackground className="absolute inset-0 h-full w-full" opacity={0.5} cellSize={20} />
        <div className="ascii-vignette absolute inset-0" aria-hidden="true" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_0%,rgba(200,243,106,0.08),transparent_65%)]" aria-hidden="true" />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-[1fr_minmax(0,480px)]">
        <div className="hidden flex-col justify-between p-10 lg:flex xl:p-14">
          <Link href="/" className="flex items-center gap-3" aria-label="Seaworthy home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[linear-gradient(180deg,#daf77f,var(--accent))] text-[#0b0d10] shadow-[0_8px_24px_rgba(200,243,106,0.2)]">
              <SeaworthyMark className="h-5 w-5" />
            </span>
            <span className="text-base font-semibold tracking-[-0.02em]">Seaworthy</span>
          </Link>

          <div className="max-w-xl">
            <p className="eyebrow mb-5 text-[var(--accent)]">Secure access</p>
            <h1 className="display text-[clamp(2.8rem,5vw,4.6rem)] text-[var(--text)]">
              Check before
              <span className="block text-[var(--accent)]">you ship.</span>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-[var(--muted)]">
              Sign in to save scans, track fixes, and unlock deep checks. Your launch signals stay in one place.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ["34", "Fast checks"],
                ["42", "Deep checks"],
                ["0-100", "Exposure score"],
              ].map(([value, label]) => (
                <div key={label} className="border-l border-[rgba(200,243,106,0.25)] pl-4">
                  <div className="font-mono text-lg text-[var(--accent)]">{value}</div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <p className="font-mono text-[11px] tracking-[0.08em] text-[var(--muted)]/70">
            EVIDENCE-BACKED · PUBLIC-SURFACE · BEST-EFFORT
          </p>
        </div>

        <div className="flex items-center justify-center p-5 sm:p-8 lg:border-l lg:border-[rgba(173,186,199,0.1)] lg:bg-[rgba(11,13,16,0.35)] lg:p-10 lg:backdrop-blur-sm">
          <div className="w-full max-w-[430px]">
            <Link href="/" className="mb-8 flex items-center justify-center gap-3 lg:hidden" aria-label="Seaworthy home">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(180deg,#daf77f,var(--accent))] text-[#0b0d10]">
                <SeaworthyMark className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.02em]">Seaworthy</span>
            </Link>

            <div className="auth-panel rounded-2xl p-4 sm:p-5">
              {configured ? (
                <SignIn />
              ) : (
                <div className="p-4">
                  <h2 className="mb-2 text-xl font-semibold tracking-[-0.02em]">Sign-in not configured</h2>
                  <p className="text-[13px] leading-6 text-[var(--muted)]">
                    Add Clerk keys to enable accounts. Locally:{" "}
                    <code className="font-mono text-[var(--text)]">npx clerk@latest init</code>.
                  </p>
                </div>
              )}
            </div>

            <p className="mt-6 text-center text-[11px] leading-6 text-[var(--muted)]">
              By continuing you agree to our{" "}
              <Link href="/terms" className="underline decoration-[rgba(173,186,199,0.3)] underline-offset-2 hover:text-[var(--text)]">Terms</Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline decoration-[rgba(173,186,199,0.3)] underline-offset-2 hover:text-[var(--text)]">Privacy Policy</Link>.
            </p>
            <p className="mt-2 text-center text-[11px] text-[var(--muted)]">
              <Link href="/" className="hover:text-[var(--text)]">← Back to the site</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
      <SignInContent />
    </Suspense>
  );
}
