"use client";

import { useState } from "react";

export function GetMoreQuotesButton({
  jobId,
  onUpdated,
}: {
  jobId: string;
  onUpdated?: (payload: { quotePlacesRemaining?: number; customerQuoteLimitCopy?: string }) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function requestMoreQuotes() {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/jobs/${jobId}/more-quotes`, { method: "POST" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not ask for more quotes");
      return;
    }
    onUpdated?.({
      quotePlacesRemaining: typeof data.quotePlacesRemaining === "number" ? data.quotePlacesRemaining : undefined,
      customerQuoteLimitCopy: typeof data.customerQuoteLimitCopy === "string" ? data.customerQuoteLimitCopy : undefined,
    });
  }

  return (
    <div className="grid gap-2">
      <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void requestMoreQuotes()}>
        Get more quotes
      </button>
      {error ? <p className="text-sm">{error}</p> : null}
    </div>
  );
}
