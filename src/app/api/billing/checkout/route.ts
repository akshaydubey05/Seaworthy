import { NextResponse } from "next/server";
import { ensureUser, getViewer } from "@/lib/auth";
import {
  billingConfigured,
  createDodoCheckout,
  createDodoCustomer,
  dodoProductId,
  rememberCustomer,
} from "@/lib/billing";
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

  const productId = dodoProductId();
  if (!billingConfigured() || !productId) {
    return NextResponse.json(
      { error: "Billing is not configured yet. Add DODO_PAYMENTS_API_KEY and DODO_PAYMENTS_PRODUCT_ID." },
      { status: 503 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Billing needs DATABASE_URL so subscriptions can be stored." },
      { status: 503 },
    );
  }

  if (!viewer.email) {
    return NextResponse.json(
      { error: "Add an email address to your account before upgrading." },
      { status: 409 },
    );
  }

  try {
    const user = await ensureUser(viewer);
    if (!user) {
      return NextResponse.json(
        { error: "Could not load your account. Try again shortly." },
        { status: 500 },
      );
    }

    let customerId = user.billingCustomerId;
    if (!customerId) {
      customerId = await createDodoCustomer({
        email: viewer.email,
        name: viewer.email.split("@")[0] || "Seaworthy customer",
        userId: viewer.userId,
      });
      await rememberCustomer(viewer.userId, customerId);
    }

    const url = await createDodoCheckout({
      productId,
      customerId,
      userId: viewer.userId,
      successUrl: `${appUrl(request)}/dashboard?checkout=success`,
      cancelUrl: `${appUrl(request)}/dashboard?checkout=canceled`,
    });

    logEvent("info", "billing_checkout_created", { userId: viewer.userId });
    return NextResponse.json({ url });
  } catch (error) {
    await captureError(error, { route: "/api/billing/checkout" });
    return NextResponse.json({ error: "Could not start checkout. Try again shortly." }, { status: 500 });
  }
}
