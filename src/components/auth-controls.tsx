"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";

const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

/**
 * Signed-in/out controls for the marketing header. Clerk components need the
 * provider, which is only mounted when keys exist; without keys we fall back to
 * a plain link so the site still works in CI and fresh clones.
 */
export function AuthControls({ compact = false }: { compact?: boolean }) {
  if (!configured) {
    return (
      <Link href="/sign-in" className={`btn btn-ghost ${compact ? "!min-h-8 !px-2.5 !text-[11.5px]" : "!min-h-9 !px-3.5 !text-[12.5px]"}`}>
        Sign in
      </Link>
    );
  }

  return (
    <Suspense fallback={<span className="inline-block h-9 w-16 animate-pulse rounded-full bg-[var(--bg-card-strong)]" aria-hidden="true" />}>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button type="button" className={`btn btn-ghost ${compact ? "!min-h-8 !px-2.5 !text-[11.5px]" : "!min-h-9 !px-3.5 !text-[12.5px]"}`}>
            Sign in
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Link
          href="/dashboard"
          className={`btn btn-ghost ${compact ? "!min-h-8 !px-2.5 !text-[11.5px]" : "!min-h-9 !px-3.5 !text-[12.5px]"}`}
        >
          Dashboard
        </Link>
        <UserButton appearance={{ elements: { avatarBox: compact ? "h-8 w-8" : "h-9 w-9" } }} />
      </Show>
    </Suspense>
  );
}
