import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { getPlanState, planAllowsDeepScan } from "@/lib/entitlements";
import { runDeepScan } from "@/lib/deep";
import { runFastScan } from "@/lib/scan";
import { saveScan } from "@/lib/store";
import { rateLimit, rateLimitKey } from "@/lib/rate-limit";
import { hashIdentifier, captureError, logEvent } from "@/lib/observability";

const MAX_BODY_BYTES = 4096;
const LIMIT = 6;
const DEEP_LIMIT = 2;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const viewer = await getViewer();
  const scanKey = viewer
    ? `sw:rl:scan:user:${hashIdentifier(viewer.userId)}`
    : rateLimitKey("scan", request);

  const limit = await rateLimit({
    key: scanKey,
    limit: LIMIT,
    windowMs: WINDOW_MS,
  });

  if (!limit.ok) {
    logEvent("warn", "scan_rate_limited", { key: limit.key, path: "/api/scan" });
    return NextResponse.json(
      { error: "Too many scans from this network. Try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000))) },
      },
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
  }

  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Request body is too large." }, { status: 413 });
    }

    let body: { url?: unknown; mode?: unknown };
    try {
      body = JSON.parse(raw || "{}") as { url?: unknown; mode?: unknown };
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    if (!body.url || typeof body.url !== "string") {
      return NextResponse.json({ error: "A URL is required." }, { status: 400 });
    }
    if (body.url.length > 2048) {
      return NextResponse.json({ error: "URL is too long." }, { status: 400 });
    }

    const requestedMode = body.mode === "deep" ? "deep" : "fast";
    let deepLimitValue = DEEP_LIMIT;
    if (requestedMode === "deep") {
      const planState = viewer ? await getPlanState(viewer.userId) : null;
      const paid = planState ? planAllowsDeepScan(planState.plan) : false;
      const deepEnabled = process.env.DEEP_SCAN_ENABLED === "true";
      const deepKey = process.env.DEEP_SCAN_KEY;
      const providedKey = request.headers.get("x-seaworthy-deep-key");
      const keyAllowed = deepEnabled && Boolean(deepKey) && providedKey === deepKey;

      if (!paid && !keyAllowed) {
        return NextResponse.json(
          {
            error: viewer
              ? "Deep scan is part of Seaworthy Pro. Upgrade in your dashboard to unlock it."
              : "Deep scan is part of Seaworthy Pro. Sign in and upgrade, or use a valid deep-scan key.",
          },
          { status: 402 },
        );
      }

      if (paid) deepLimitValue = 6;

      const deepLimit = await rateLimit({
        key: viewer
          ? `sw:rl:scan-deep:user:${hashIdentifier(viewer.userId)}`
          : rateLimitKey("scan-deep", request),
        limit: deepLimitValue,
        windowMs: WINDOW_MS,
      });
      if (!deepLimit.ok) {
        return NextResponse.json(
          { error: "Too many deep scans from this network. Try again shortly." },
          { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil((deepLimit.resetAt - Date.now()) / 1000))) } },
        );
      }
    }

    const result = requestedMode === "deep" ? await runDeepScan(body.url) : await runFastScan(body.url);
    await saveScan(result, viewer?.userId ?? null).catch((error) => {
      logEvent("warn", "scan_persist_failed", { error });
    });

    logEvent("info", "scan_completed", {
      receiptId: result.receiptId,
      mode: result.mode,
      score: result.score,
      findings: result.findings.length,
      durationMs: result.durationMs,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scan failed.";
    await captureError(error, { route: "/api/scan", ipHash: limit.key });
    return NextResponse.json({ error: message.slice(0, 300) }, { status: 400 });
  }
}
