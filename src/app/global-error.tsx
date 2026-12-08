"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <head>
        <style>{`:root{--paper:#0d1114;--ink:#f1f4f6;--muted:#9aa5af;--accent:#d9f56e;--accent-ink:#1d2a10}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--paper);color:var(--ink);font-family:system-ui,sans-serif;padding:24px}main{max-width:560px}p.brand{color:var(--accent);font-size:13px;margin:0}h1{font-size:2rem;font-weight:500;letter-spacing:-0.03em;margin:12px 0}p.note{color:var(--muted);line-height:1.7;margin:0}p.ref{color:var(--muted);font-family:ui-monospace,monospace;font-size:12px}button{margin-top:20px;min-height:44px;padding:0 20px;border-radius:4px;border:0;background:var(--accent);color:var(--accent-ink);font-weight:500;cursor:pointer}`}</style>
      </head>
      <body>
        <main>
          <p className="brand">Seaworthy</p>
          <h1>The app could not render.</h1>
          <p className="note">Reload the page. If the problem continues, contact support with the reference below.</p>
          {error.digest && <p className="ref">Reference: {error.digest}</p>}
          <button type="button" onClick={reset}>Reload</button>
        </main>
      </body>
    </html>
  );
}
