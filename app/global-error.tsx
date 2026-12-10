"use client";

/**
 * Last-resort boundary: replaces the root layout when it fails, so it renders its own
 * <html> and avoids app components (they may be what broke).
 */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  console.error("[ui] global error", { message: error.message, digest: error.digest });

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f4ede4",
          color: "#0c231a",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "1rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>kobopilot hit a snag</h1>
          <p style={{ opacity: 0.7 }}>your progress is safe on this device. please try again.</p>
          <button
            type="button"
            onClick={() => unstable_retry()}
            style={{
              marginTop: "1rem",
              padding: "0.75rem 1.5rem",
              borderRadius: "0.75rem",
              border: "none",
              borderBottom: "4px solid #46a302",
              background: "#58cc02",
              color: "#fff",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            try again
          </button>
        </div>
      </body>
    </html>
  );
}
