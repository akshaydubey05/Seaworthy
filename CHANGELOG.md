# Changelog

All notable changes to Seaworthy are documented here.

The format is based on Keep a Changelog, and versions follow SemVer tags (`vMAJOR.MINOR.PATCH`).

## [Unreleased]

## [2.4.0] - 2026-12-12

### Changed
- Made Seaworthy fully free: removed Dodo Payments billing, checkout, customer portal, webhooks, subscription storage, and every Pro/upgrade gate. All accounts now get the 42-check deep scan, reports, PDFs, and scan history.
- Added a Fast/Deep toggle to the public scan console so signed-out visitors can run deep scans without an account. Deep scans stay rate-limited to 2 per 10 minutes per user or IP; fast scans stay at 6.
- Rewrote the landing pricing block as a single free offering, simplified the dashboard to a free-usage summary, and updated sign-up, Terms, Privacy, README, deployment, and beginner docs to match.
- Dropped the `subscriptions` and `billing_events` tables and `users.billing_customer_id`; `db/schema.sql` removes them idempotently on existing databases.
- Removed the `DEEP_SCAN_ENABLED`/`DEEP_SCAN_KEY` bypass and all Dodo/DEEP_SCAN environment variables.

### Removed
- `src/lib/billing.ts`, `src/lib/entitlements.ts`, `src/app/api/billing/**`, `src/components/dashboard/billing-actions.tsx`, `src/components/dashboard/checkout-banner.tsx`, and `tests/billing.test.ts`.

## [2.3.0] - 2026-12-08

### Changed
- Full visual redesign (Hallmark, modern-minimal): a counter hero built around the real scan console, hairline frames with corner ticks, and one lime signal on a graphite ground. Reworked the landing page, header/footer, auth screens, dashboard, report document, legal pages, and error/not-found states.
- Locked the new system in `design.md` and split the styles into `src/app/tokens.css` (color, type, space, radius) and `src/app/base.css` (scaffold floor), imported from `globals.css`.
- Carried every route, form, field, handler, link, id, claim, and test through the redesign; no backend behavior changed.

### Removed
- Unused legacy effects components: `ambient-fx.tsx`, `ascii-background.tsx`, and `reveal.tsx`.

## [2.2.0] - 2026-12-06

### Changed
- Redesigned the public site, auth screens, dashboard, and reports as a restrained security console: flat graphite surfaces, hairline structure, one signal-lime accent, denser scan output, and a clearer evidence hierarchy. Removed the glow, gradient, spotlight, and radar effects.

## [2.1.0] - 2026-12-06

### Changed
- Billing moved from Stripe to **Dodo Payments** (merchant of record). Checkout, customer portal, and webhook subscription sync now use Dodo's API and Standard Webhooks signatures.
- Environment variables renamed: `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_PRODUCT_ID`, `DODO_PAYMENTS_ENVIRONMENT`, `DODO_PAYMENTS_WEBHOOK_KEY`.
- Database columns are provider-neutral (`users.billing_customer_id`, `subscriptions.billing_*`, `subscriptions.product_id`); the migration renames Stripe-era columns in place without losing rows.
- Billing tests now cover Dodo subscription mapping, environment/base-URL selection, and webhook signature verification (valid, tampered, wrong secret, stale timestamp).

### Removed
- `stripe` npm dependency and all Stripe billing code. Stripe remains a scan-detection topic (exposed keys are still a finding), not our payment processor.

## [2.0.1] - 2026-11-30

### Changed
- Release 2.0.1.

## [2.0.0] - 2026-11-30

### Added
- Ambient UI layer: drifting background glows, hero radar sweep, scroll progress, pointer spotlight on cards, entry choreography for scan results, animated score ring, live scan progress with elapsed time, finding filter tabs, and copy-to-clipboard receipt ID.
- One-click release automation: `.github/workflows/bump-version.yml` asks for `patch` / `minor` / `major`, runs the full test suite, bumps all version numbers, commits, tags, pushes, and publishes a GitHub Release.
- `scripts/release.mjs` for the same bump locally, with `--dry-run`.
- Accounts (Clerk): sign-in/sign-up pages, header account controls, `/dashboard`, and a build-safe fallback when keys are missing.
- Per-user scan history: `scans.user_id` and `scans.mode`, dashboard list, 30-day counts, and report links.
- Entitlements: `free` vs `pro`, with deep scan and history gated on the subscription status.
- Billing (Stripe): Checkout, Customer Portal, signature-verified webhook, subscription sync, idempotent events, and a clear disabled state without keys.
- Database tables for `users`, `subscriptions`, and `billing_events`; additive, idempotent migration.
- Billing tests for plan mapping, configuration gates, and Stripe subscription mapping (8 new tests).
- CSP entries for Clerk and Stripe-safe flows; legal pages now name Clerk and Stripe.
- Docs: V2 deploy checklist (Clerk + Stripe), beginner setup steps, roadmap V2.0 shipped, README/API/env updates.

### Changed
- Dependency refresh: Vitest 5, `@vitest/coverage-v8` 5, and `@types/node` 22. `npm audit` now reports 0 vulnerabilities (previously 7, all in the dev/test toolchain).
- `vitest.config.ts` renamed to `vitest.config.mts` to match the ESM config loader.

## [1.2.0] - 2026-11-24

### Added
- Standalone Go scan service in `services/scanner`: 34 fast checks, 8 deep checks, scoring, SSRF/DNS/redirect guards, token auth, concurrency limit, distroless Docker image.
- Contract client `src/lib/scanner-client.ts` with payload validation; malformed or unavailable scanner responses fall back to the TypeScript engine.
- New check SW-035: cross-origin script without Subresource Integrity (the advertised count of 34 is now accurate).
- Go test suite: URL/SSRF hardening, scoring, rule behaviour, end-to-end scans against `httptest`, HTTP contract/auth/limits.
- Rule-parity test that fails if Go and TypeScript check IDs or order drift.
- Separate `scanner` CI job: `gofmt`, `go vet`, `go test -race`, build.
- Docs: `services/scanner/README.md`, scanner sections in `README.md`, `DEPLOYMENT.md`, `docs/GETTING-STARTED.md`.

### Changed
- `runFastScan` / `runDeepScan` prefer the Go service when `SCANNER_URL` and `SCANNER_TOKEN` are set.
- Roadmap: V1/V1.1 marked shipped, V1.2 scanner service added, V2.0 marked next.

### Verified
- Live parity: Google (`98` exposure / `85` hardening) and Cloudflare (`99` / `94`) produced identical findings and scores through the Go service and the TypeScript fallback.
- Deep scan through the app: 42 checks, `scan_remote_ok` logged, no exposure findings on example.com.

## [1.1.0] - 2026-11-23

### Added
- Finding classification: `exposure`, `signal`, `hardening`; separate exposure and hardening scores.
- Free scan now scans up to 2 same-origin JS bundles for leaked credentials.
- New checks: SW-032 JS-bundle secrets, SW-033 CSP quality, SW-034 cloud token patterns.
- Deep scan mode (gated by `DEEP_SCAN_ENABLED` + `DEEP_SCAN_KEY`): source maps, TLS cert expiry, SPF/DMARC, security.txt, robots disclosure, COOP/CORP, CORS credentials, extra CSP directives.
- Vitest test suite and credibility regression script.
- CI runs lint, typecheck, tests, and build on every push/PR.
- Release workflow creates GitHub Releases on `v*` tags.
- Beginner docs: `docs/GETTING-STARTED.md`, `docs/LEGAL-CHECKLIST.md`, `docs/VERSIONING.md`.

### Fixed
- False positives on major sites: report-only/meta CSP, meta referrer, schema.org mixed content, Stripe marketing mentions, truncated footer privacy/terms.

## [1.0.0] - 2026-05-01

### Added
- Initial Fast Scan, report page, PDF export, waitlist, SSRF guards, rate limiting, security headers, Postgres adapter.
