import Link from "next/link";
import { AsciiBackground } from "@/components/ascii-background";
import { SeaworthyMark } from "@/components/brand";

export function AuthShell({
  eyebrow,
  title,
  accent,
  description,
  aside,
  children,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-[var(--bg)]">
      <div className="grid min-h-screen lg:grid-cols-[1fr_minmax(0,470px)]">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[var(--line)] p-10 lg:flex xl:p-14">
          <AsciiBackground className="absolute inset-0 h-full w-full" opacity={0.2} cellSize={22} />
          <div className="ascii-vignette absolute inset-0" aria-hidden="true" />

          <Link href="/" className="relative z-10 flex w-fit items-center gap-2.5" aria-label="Seaworthy home">
            <span className="grid h-8 w-8 place-items-center rounded-[5px] bg-[var(--accent)] text-[#08090a]">
              <SeaworthyMark className="h-4 w-4" />
            </span>
            <span className="text-[14px] font-semibold tracking-[-0.02em]">Seaworthy</span>
          </Link>

          <div className="relative z-10 max-w-xl">
            <p className="eyebrow mb-5 text-[var(--accent)]">{eyebrow}</p>
            <h1 className="display max-w-[13ch] text-[clamp(2.7rem,4.6vw,4.2rem)]">
              {title} <span className="text-[var(--accent)]">{accent}</span>
            </h1>
            <p className="mt-6 max-w-md text-[14px] leading-7 text-[var(--muted)]">{description}</p>
            <div className="mt-9 border-t border-[var(--line)] pt-5">{aside}</div>
          </div>

          <p className="relative z-10 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted-2)]">
            Evidence-backed · Public-surface · Best-effort
          </p>
        </div>

        {/* Form panel */}
        <div className="flex items-center justify-center p-5 sm:p-8 lg:bg-[var(--bg-soft)] lg:p-10">
          <div className="w-full max-w-[410px]">
            <Link href="/" className="mb-8 flex items-center justify-center gap-2.5 lg:hidden" aria-label="Seaworthy home">
              <span className="grid h-8 w-8 place-items-center rounded-[5px] bg-[var(--accent)] text-[#08090a]">
                <SeaworthyMark className="h-4 w-4" />
              </span>
              <span className="text-[14px] font-semibold tracking-[-0.02em]">Seaworthy</span>
            </Link>

            <div className="auth-panel p-4 sm:p-5">{children}</div>

            <p className="mt-5 text-center text-[11px] leading-6 text-[var(--muted)]">
              By continuing you agree to our{" "}
              <Link href="/terms" className="underline decoration-[var(--line-strong)] underline-offset-2 hover:text-[var(--text)]">Terms</Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline decoration-[var(--line-strong)] underline-offset-2 hover:text-[var(--text)]">Privacy Policy</Link>.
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
