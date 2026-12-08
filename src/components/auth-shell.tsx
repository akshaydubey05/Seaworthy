import Link from "next/link";
import { Wordmark } from "@/components/brand";

export function AuthShell({
  title,
  accent,
  description,
  aside,
  children,
}: {
  title: string;
  accent: string;
  description: string;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper">
      <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(0,470px)]">
        {/* Brand panel */}
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-rule bg-paper-2 p-6 sm:p-8 lg:border-b-0 lg:border-r lg:p-10 xl:p-14">
          <div className="ticks absolute inset-4 lg:inset-6" aria-hidden="true" />

          <Wordmark className="relative z-10" />

          <div className="relative z-10 mt-8 max-w-xl lg:mt-0">
            <h1 className="max-w-[13ch] text-[clamp(2rem,6vw,4rem)]">
              {title} <span className="text-accent">{accent}</span>
            </h1>
            <p className="lead mt-4 max-w-md lg:mt-6">{description}</p>
            <div className="mt-8 hidden border-t border-rule pt-5 lg:block">{aside}</div>
          </div>

          <p className="label relative z-10 mt-8 hidden max-w-sm lg:block">
            Evidence-backed review of the public surface. Best effort, not a penetration test.
          </p>
        </div>

        {/* Form panel */}
        <div className="flex min-w-0 items-center justify-center overflow-x-clip p-5 sm:p-8 lg:bg-paper-2 lg:p-10">
          <div className="w-full min-w-0 max-w-[410px]">

            <div className="auth-panel ticks p-4 sm:p-5">{children}</div>

            <p className="label mt-5 text-center text-xs">
              By continuing you agree to our{" "}
              <Link href="/terms" className="text-ink underline decoration-rule-2 underline-offset-2 hover:text-accent">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-ink underline decoration-rule-2 underline-offset-2 hover:text-accent">
                Privacy Policy
              </Link>
              .
            </p>
            <p className="mt-2 text-center text-xs">
              <Link href="/" className="label hover:text-ink">
                Back to the site
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
