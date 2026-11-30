import { NextResponse } from "next/server";
import { ensureUser, getViewer } from "@/lib/auth";
import { getStripe } from "@/lib/billing";
import { isDatabaseConfigured } from "@/lib/db";
import { captureError } from "@/lib/observability";

function appUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  return (configured || new URL(request.url).origin).replace(/\/+$/, "");
}

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) {
    return NextResponse.json({ error: "Sign in to manage billing." }, { status: 401 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Billing is not configured yet." }, { status: 503 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Billing needs DATABASE_URL so subscriptions can be stored." }, { status: 503 });
  }

  try {
    const user = await ensureUser(viewer);
    if (!user?.stripeCustomerId) {
      return NextResponse.json({ error: "No billing profile yet. Upgrade first." }, { status: 409 });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl(request)}/dashboard`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    await captureError(error, { route: "/api/billing/portal" });
    return NextResponse.json({ error: "Could not open the billing portal." }, { status: 500 });
  }
}
