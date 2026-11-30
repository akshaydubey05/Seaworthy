import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Clerk loads clerk-js from its Frontend API host, which is encoded in the
 * publishable key (`pk_test_<base64(frontend-api-host$)>`). Reading it lets the
 * CSP name the exact host instead of allowing every Clerk subdomain.
 */
function clerkFrontendHost() {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
  if (!key) return null;
  const encoded = key.replace(/^pk_(test|live)_/, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!encoded) return null;
  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const host = decoded.split("$")[0]?.trim();
    return host && /^[a-z0-9.-]+$/i.test(host) ? host : null;
  } catch {
    return null;
  }
}

const clerkHost = clerkFrontendHost();
const clerkOrigins = clerkHost ? `https://${clerkHost}` : "https://*.clerk.accounts.dev";
const clerkFrameOrigins = "https://challenges.cloudflare.com";
const clerkBotOrigins = "https://cdn.protect.clerk.com";
const clerkTelemetryOrigins = "https://clerk-telemetry.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${clerkOrigins} ${clerkFrameOrigins} ${clerkBotOrigins}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://img.clerk.com`,
  "font-src 'self' data:",
  `connect-src 'self' ${clerkOrigins} ${clerkFrameOrigins} ${clerkBotOrigins} ${clerkTelemetryOrigins}${isDev ? " ws: wss:" : ""}`,
  `frame-src 'self' ${clerkFrameOrigins} ${clerkBotOrigins}`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  serverExternalPackages: ["pg"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
