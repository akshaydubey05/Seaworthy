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
    <header className="site-header sticky top-0 z-50">
      <div className="container flex h-[60px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)} aria-label="Seaworthy home">
          <span className="grid h-8 w-8 place-items-center rounded-[5px] bg-[var(--accent)] text-[#08090a]">
            <SeaworthyMark className="h-4 w-4" />
          </span>
          <span className="text-[14px] font-semibold tracking-[-0.02em]">Seaworthy</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 text-[12.5px] text-[var(--muted)] md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nav-link">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/#scan" className="btn btn-primary hidden !min-h-9 !px-3.5 !text-[12.5px] sm:inline-flex">
            Run scan
          </Link>
          <AuthControls />
          <button
            type="button"
            className="btn btn-ghost !min-h-9 !w-9 !px-0 md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={`overflow-hidden border-t border-[var(--line)] bg-[var(--bg)] transition-[max-height,opacity] duration-200 md:hidden ${open ? "max-h-72 opacity-100" : "max-h-0 border-transparent opacity-0"}`}
      >
        <nav aria-label="Mobile" className="container flex flex-col py-2">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-[5px] px-2 py-3 text-[13px] text-[var(--muted)] transition-colors hover:bg-[var(--bg-card)] hover:text-[var(--text)]"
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
