"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthControls } from "@/components/auth-controls";
import { Wordmark } from "@/components/brand";

const links = [
  { href: "/#how", label: "How it works" },
  { href: "/#checks", label: "Checks" },
  { href: "/#report", label: "Report" },
  { href: "/#pricing", label: "What's free" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Wordmark onClick={() => setOpen(false)} />

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="nav-link">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/#scan" className="btn btn-primary hidden sm:inline-flex">
            Run scan
          </Link>
          <AuthControls compact />
          <button
            type="button"
            className="btn btn-secondary w-11 px-0 lg:hidden"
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
        className={`border-t border-rule bg-paper lg:hidden ${open ? "block" : "hidden"}`}
      >
        <nav aria-label="Mobile" className="container flex flex-col py-2">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="nav-link px-0"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
          <Link href="/#scan" className="btn btn-primary mt-2 w-full sm:hidden" onClick={() => setOpen(false)}>
            Run scan
          </Link>
        </nav>
      </div>
    </header>
  );
}
