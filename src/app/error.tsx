"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="wrap page">
      <p className="eyebrow">Something stalled</p>
      <h1>The desk could not finish that request.</h1>
      <p className="lede">{error.message || "Try the action again. If it keeps failing, the database may be offline."}</p>
      <button className="btn btn-primary" type="button" onClick={() => reset()}>
        Try again
      </button>
    </main>
  );
}
