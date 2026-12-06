# Deploying Seaworthy (V2)

This is the production checklist for V2. It assumes Vercel + a hosted Postgres (Neon or Supabase) + Clerk for accounts + Dodo Payments for billing + optional Upstash Redis.

## 1. Database

1. Create a Postgres database (Neon free tier is enough to start).
2. Copy the **pooled** connection string. It should include `?sslmode=require`.
3. Apply the schema:

```bash
DATABASE_URL="postgresql://...?sslmode=require" npm run db:migrate
```

Schema lives in `db/schema.sql`. It creates `scans`, `users`, `subscriptions`, `billing_events`, and `waitlist`, and is safe to re-run.

## 2. Accounts (Clerk)

1. Create an app at [dashboard.clerk.com](https://dashboard.clerk.com). Locally, `npx -y clerk@latest init` can provision a claimable development instance for you.
2. In Clerk, enable the sign-in methods you want (Google, email code, or password).
3. Copy the **Publishable key** and **Secret key** into Vercel (below).
4. In Clerk, set the allowed origins/domains to your production domain.
5. Optional: set the application name to "Seaworthy" so the sign-in card matches the brand.

Clerk handles verification emails, password resets, OAuth, and session cookies. Seaworthy stores only the Clerk user id, email, and billing state.

## 3. Billing (Dodo Payments)

Billing is optional: without keys the app runs, Pro upgrades stay disabled, and the UI explains why.

Dodo Payments is a **merchant of record**, so it hosts checkout, processes cards, calculates/remits sales tax and VAT, and issues invoices. You do not collect or store card data.

1. Create a Dodo Payments account at [app.dodopayments.com](https://app.dodopayments.com) and stay in **Test mode** first.
2. Create a product "Seaworthy Pro" with a recurring price of **$29/month** (billing interval: month). Copy the product id (`pdt_...`).
   **Important:** set the product's subscription period longer than the payment
   frequency (for example a 20-year period with monthly billing). If the period
   equals the frequency, Dodo treats it as a single cycle and the subscription
   expires after one payment instead of renewing.
3. Copy an API key from **Developer → API Keys** into `DODO_PAYMENTS_API_KEY`.
4. Set `DODO_PAYMENTS_PRODUCT_ID` to the product id and `DODO_PAYMENTS_ENVIRONMENT=test_mode`.
5. Add a webhook endpoint: `https://your-domain.com/api/billing/webhook`.
   Subscribe to the subscription events: `subscription.active`, `subscription.updated`,
   `subscription.renewed`, `subscription.plan_changed`, `subscription.past_due`,
   `subscription.on_hold`, `subscription.paused`, `subscription.unpaused`,
   `subscription.cancelled`, `subscription.failed`, `subscription.expired`.
6. Copy the webhook signing key (`whsec_...`) into `DODO_PAYMENTS_WEBHOOK_KEY`.
7. Enable the **Customer Portal** in Dodo so customers can update cards and cancel.
8. Test with Dodo's test cards, then switch to live mode: use a `dodo_live_` key and set `DODO_PAYMENTS_ENVIRONMENT=live_mode`.

Local webhook testing: Dodo retries failed deliveries, but it cannot reach `localhost`.
Use a tunnel and point the dashboard webhook at the tunnel URL:

```bash
npx localtunnel --port 3000
# set the webhook URL to https://<tunnel>.loca.lt/api/billing/webhook
# put the signing key in DODO_PAYMENTS_WEBHOOK_KEY, then restart npm run dev
```

Billing is refused unless `DATABASE_URL` is set, because subscriptions must persist.

## 4. Distributed rate limiting (recommended)

1. Create an Upstash Redis database (free tier).
2. Copy the REST URL and token into the Vercel env vars below.

Without Upstash, rate limits are per-instance in memory, which is weak on serverless.

## 5. Vercel project

1. Import `https://github.com/akshaydubey05/Seaworthy`.
2. Framework preset: Next.js. Build command: `npm run build`.
3. Add environment variables:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | yes | `https://your-domain.com` (no trailing slash) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | yes | support/contact inbox |
| `NEXT_PUBLIC_SECURITY_EMAIL` | yes | vulnerability reports inbox |
| `NEXT_PUBLIC_COMPANY_NAME` | recommended | legal entity or product name |
| `NEXT_PUBLIC_JURISDICTION` | recommended | governing-law jurisdiction |
| `DATABASE_URL` | yes for production | pooled Postgres URL with `sslmode=require` |
| `DATABASE_POOL_MAX` | optional | defaults to `5` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | yes for accounts | `pk_live_...` |
| `CLERK_SECRET_KEY` | yes for accounts | `sk_live_...` |
| `DODO_PAYMENTS_API_KEY` | yes for billing | `dodo_live_...` in production |
| `DODO_PAYMENTS_PRODUCT_ID` | yes for billing | recurring `pdt_...` for Pro |
| `DODO_PAYMENTS_ENVIRONMENT` | yes for billing | `test_mode` or `live_mode` |
| `DODO_PAYMENTS_WEBHOOK_KEY` | yes for billing | `whsec_...` from the webhook endpoint |
| `UPSTASH_REDIS_REST_URL` | recommended | distributed rate limits |
| `UPSTASH_REDIS_REST_TOKEN` | recommended | distributed rate limits |
| `ERROR_WEBHOOK_URL` | optional | Slack/Discord/generic JSON error alerts |
| `SCANNER_URL` | recommended | Go scanner base URL, e.g. `https://scanner.your-domain.com` |
| `SCANNER_TOKEN` | recommended | shared secret; must match the scanner's `SCANNER_TOKEN` |
| `DEEP_SCAN_ENABLED` / `DEEP_SCAN_KEY` | optional | internal QA bypass only; paid users do not need it |

4. Deploy.

## 6. Domain

1. Add the custom domain in Vercel.
2. Set `NEXT_PUBLIC_APP_URL` to the final `https://` URL and redeploy.
3. Add the same domain to Clerk and to Dodo Payments (checkout/portal allowed domains).
4. HSTS is sent by the app; confirm the site is HTTPS-only.

## 7. Post-deploy verification

- [ ] `GET /api/health` returns `200` with `storage.mode = "postgres"`.
- [ ] `GET /.well-known/security.txt` returns the contact and policy URLs.
- [ ] Sign up, sign out, and sign in again.
- [ ] Run a fast scan while signed in and confirm it appears in `/dashboard`.
- [ ] Open a report page and download the PDF.
- [ ] Complete a test-mode checkout and confirm the dashboard switches to Pro.
- [ ] Run a deep scan as Pro and confirm `checksTotal = 42`.
- [ ] Cancel in the billing portal and confirm Pro ends at the period end.
- [ ] Send a Dodo test webhook twice and confirm the second is ignored (idempotent).
- [ ] Submit the waitlist form and confirm the row in `waitlist`.
- [ ] Confirm `x-content-type-options`, `content-security-policy`, and `strict-transport-security` response headers.
- [ ] Send 7 scans quickly and confirm `429` with `Retry-After`.
- [ ] Check Lighthouse/accessibility on `/`, `/dashboard`, `/sign-in`, `/terms`, `/privacy`, `/security`.

## 8. Monitoring

- Vercel logs capture structured JSON events (`scan_completed`, `scan_rate_limited`, `billing_checkout_created`, `dodo_webhook_handled`, `error_captured`, …).
- `ERROR_WEBHOOK_URL` receives server errors captured by `instrumentation.ts` and API routes.
- `/api/health` is safe for uptime monitors (no secrets, no-store).
- Dodo retries failed webhooks automatically; failures are logged with the event id.
- For richer tracing later, add Sentry/OpenTelemetry in `src/instrumentation.ts`.

## 9. Persistence note

The local `.data/` store remains as a development fallback only. In production, set `DATABASE_URL`; otherwise scans are not durable on serverless and billing is refused (subscriptions need a database). The app logs `file_storage_in_use` if it detects production without a database.

## 10. Go scanner service (recommended)

Vercel cannot host the Go binary, so the scanner runs on a container host.

1. Pick a host: Fly.io, Render, Railway, or Google Cloud Run.
2. Deploy `services/scanner` using its Dockerfile. Full steps and a Fly example
   are in `services/scanner/README.md`.
3. Generate a token: `openssl rand -hex 32` (or any long random string).
4. Set `SCANNER_TOKEN` on the scanner host and the same value in Vercel.
5. Set `SCANNER_URL` in Vercel to the scanner's public URL (no trailing slash).
6. Redeploy the web app and confirm logs show `scan_remote_ok` when scanning.

Safety properties:

- If the scanner is down or returns a malformed payload, the app logs
  `scan_remote_fallback` and uses the built-in TypeScript engine. Users still get
  a report.
- If the target itself is invalid (private IP, bad URL), the scanner returns 400
  and the app does not retry locally.
- The scanner is stateless: no database, no disk, no access to user data. Keep it
  private if your host supports private networking.

Verification checklist:

- [ ] `GET <SCANNER_URL>/health` returns `{"ok":true,...}`.
- [ ] `POST <SCANNER_URL>/v1/scan` without a token returns `401`.
- [ ] A scan through the website logs `scan_remote_ok` and shows `checksTotal` of 34 (fast) or 42 (deep).
- [ ] Stop the scanner and re-run a scan: the site still returns a report (fallback).
- [ ] Start the scanner again: scans go back to the Go service.
