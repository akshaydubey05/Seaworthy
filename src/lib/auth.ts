import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { isDatabaseConfigured, upsertUserRecord } from "./db";
import { logEvent } from "./observability";

/**
 * Clerk is optional at build time. CI and fresh clones build without keys, and
 * the marketing site must keep working. When keys are missing, account routes
 * explain how to configure them instead of crashing.
 */
export function clerkConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

export type Viewer = {
  userId: string;
  email: string | null;
};

/**
 * The signed-in user for this request, or null. Cached so a page can call it
 * several times without extra Clerk round trips.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!clerkConfigured()) return null;

  try {
    const session = await auth();
    if (!session.userId) return null;

    const user = await currentUser();
    const email =
      user?.primaryEmailAddress?.emailAddress ??
      user?.emailAddresses?.[0]?.emailAddress ??
      null;

    return { userId: session.userId, email };
  } catch (error) {
    logEvent("warn", "clerk_session_unavailable", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
});

/**
 * Mirror the Clerk identity into our database the first time we see it. Safe
 * to call on every dashboard render; it is a single upsert.
 */
export async function ensureUser(viewer: Viewer) {
  if (!isDatabaseConfigured()) return null;
  try {
    return await upsertUserRecord(viewer.userId, viewer.email);
  } catch (error) {
    logEvent("warn", "user_upsert_failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
