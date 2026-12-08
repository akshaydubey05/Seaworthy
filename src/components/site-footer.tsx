import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { Wordmark } from "@/components/brand";

const links = [
  { href: "/security", label: "Security", external: false },
  { href: "/terms", label: "Terms", external: false },
  { href: "/privacy", label: "Privacy", external: false },
  { href: "https://github.com/akshaydubey05/Seaworthy", label: "GitHub", external: true },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-rule py-16">
      <div className="container grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <Wordmark textClassName="text-[0.9375rem] font-semibold" />
          <p className="label mt-4 max-w-[38rem] text-[0.8125rem] leading-6">
            Built for AI-built apps. Security audit skill concepts adapted from Cloudflare&apos;s MIT-licensed{" "}
            <a
              className="text-ink underline decoration-rule-2 underline-offset-4 hover:text-accent"
              href="https://github.com/cloudflare/security-audit-skill"
              target="_blank"
              rel="noreferrer"
            >
              security-audit-skill
            </a>{" "}
            with attribution. Cloudflare does not endorse Seaworthy.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:col-span-6">
          <nav aria-label="Footer" className="flex flex-col items-start gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="label inline-flex min-h-9 items-center text-ink-2 hover:text-ink"
                {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="label flex max-w-[30rem] items-start gap-2 text-[0.8125rem] leading-6 lg:justify-self-end">
            <LockKeyhole size={14} className="mt-0.5 shrink-0" />
            <span>Best-effort automated review. Not a penetration test or certification.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
