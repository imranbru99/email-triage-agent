"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3ecdf", color: "#1c1712", padding: "3rem" }}>
        <p style={{ letterSpacing: "0.08em", textTransform: "uppercase", color: "#b85a2a" }}>Lumen Desk</p>
        <h1>The application hit a wall.</h1>
        <p>{error.message || "Reload the page and try the last action again."}</p>
        <button type="button" onClick={() => reset()} style={{ padding: "0.6rem 1rem", borderRadius: 999, border: 0, background: "#b85a2a", color: "white" }}>
          Reload
        </button>
      </body>
    </html>
  );
}
