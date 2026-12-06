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
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#08090a",
          color: "#e8ebee",
          fontFamily: "system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "560px" }}>
          <p style={{ color: "#c8f36a", fontSize: "12px", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Seaworthy
          </p>
          <h1 style={{ fontSize: "2rem", fontWeight: 500, letterSpacing: "-0.03em", margin: "12px 0" }}>
            The app could not render.
          </h1>
          <p style={{ color: "#8b939c", lineHeight: 1.7 }}>
            Reload the page. If the problem continues, contact support with the reference below.
          </p>
          {error.digest && (
            <p style={{ color: "#8b939c", fontFamily: "monospace", fontSize: "12px" }}>Reference: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "20px",
              minHeight: "42px",
              padding: "0 16px",
              borderRadius: "6px",
              border: 0,
              background: "#c8f36a",
              color: "#08090a",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
