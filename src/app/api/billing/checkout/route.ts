import { NextResponse } from "next/server";
import { ensureUser, getViewer } from "@/lib/auth";
import { getStripe, rememberCustomer, stripePriceId } from "@/lib/billing";
import { isDatabaseConfigured } from "@/lib/db";
import { captureError, logEvent } from "@/lib/observability";

function appUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  return (configured || new URL(request.url).origin).replace(/\/+$/, "");
}

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) {
    return NextResponse.json({ error: "Sign in to upgrade." }, { status: 401 });
  }

  const stripe = getStripe();
  const priceId = stripePriceId();
  if (!stripe || !priceId) {
    return NextResponse.json(
      { error: "Billing is not configured yet. Add STRIPE_SECRET_KEY and STRIPE_PRICE_ID." },
      { status: 503 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Billing needs DATABASE_URL so subscriptions can be stored." },
      { status: 503 },
    );
  }

  try {
    const user = await ensureUser(viewer);
    let customerId = user?.stripeCustomerId ?? null;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: viewer.email ?? undefined,
        metadata: { userId: viewer.userId },
      });
      customerId = customer.id;
      await rememberCustomer(viewer.userId, customerId);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      client_reference_id: viewer.userId,
      subscription_data: { metadata: { userId: viewer.userId } },
      metadata: { userId: viewer.userId },
      success_url: `${appUrl(request)}/dashboard?checkout=success`,
      cancel_url: `${appUrl(request)}/dashboard?checkout=canceled`,
    });

    if (!session.url) {
      return NextResponse.json({ error: "Stripe did not return a checkout URL." }, { status: 502 });
    }

    logEvent("info", "billing_checkout_created", { userId: viewer.userId });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    await captureError(error, { route: "/api/billing/checkout" });
    return NextResponse.json({ error: "Could not start checkout. Try again shortly." }, { status: 500 });
  }
}
