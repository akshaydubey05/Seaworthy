"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthControls } from "@/components/auth-controls";
import { SeaworthyMark } from "@/components/brand";

const links = [
  { href: "/#how", label: "How it works" },
  { href: "/#checks", label: "Checks" },
  { href: "/#report", label: "Report" },
  { href: "/#pricing", label: "Pricing" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header sticky top-0 z-50 border-b border-[rgba(173,186,199,0.1)] bg-[#0b0d10]/60 backdrop-blur-2xl backdrop-saturate-150 supports-[backdrop-filter]:bg-[#0b0d10]/50">
      <div className="container flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)} aria-label="Seaworthy home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(180deg,#daf77f,var(--accent))] text-[#0b0d10] shadow-[0_8px_24px_rgba(200,243,106,0.2),inset_0_1px_0_rgba(255,255,255,0.5)]">
            <SeaworthyMark className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em]">Seaworthy</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-[var(--muted)] md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nav-link transition-colors hover:text-[var(--text)]">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex">
            <Link href="/#scan" className="btn btn-primary !min-h-11 !px-4 !text-[13px]">Run fast scan</Link>
          </span>
          <AuthControls />
          <button
            type="button"
            className="md:hidden btn btn-ghost !min-h-11 !w-11 !px-0"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`md:hidden overflow-hidden border-t border-[var(--line)] bg-[#0b0d10]/92 backdrop-blur-xl transition-[max-height,opacity] duration-300 ${open ? "max-h-72 opacity-100" : "max-h-0 opacity-0 border-transparent"}`}
      >
        <nav aria-label="Mobile" className="container flex flex-col py-3">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-2 py-3 text-sm text-[var(--muted)] transition-colors hover:bg-white/[0.04] hover:text-[var(--text)]"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}