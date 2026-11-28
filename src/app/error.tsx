"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap page">
      <div className="narrow panel error-panel" role="alert">
        <h1>Halaman mengalami kendala</h1>
        <p>Silakan coba muat ulang bagian ini.</p>
        <button className="btn" onClick={() => reset()}>Coba lagi</button>
      </div>
    </div>
  );
}
