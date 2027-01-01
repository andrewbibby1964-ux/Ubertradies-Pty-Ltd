"use client";

import { useState } from "react";

export function GetMoreQuotesButton({
  jobId,
  onUpdated,
}: {
  jobId: string;
  onUpdated?: (payload: {
    job?: { max_quotes?: number; allow_more_quotes?: boolean };
    quotePlacesRemaining?: number;
    customerQuoteLimitCopy?: string;
  }) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function requestMoreQuotes() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/jobs/${jobId}/more-quotes`, { method: "POST" });
      const data = (await res.json().catch(() => null)) as
        | {
            error?: string;
            job?: { max_quotes?: number; allow_more_quotes?: boolean };
            quotePlacesRemaining?: number;
            customerQuoteLimitCopy?: string;
          }
        | null;
      if (!res.ok) {
        setError(data?.error || "Could not ask for more quotes");
        return;
      }
      onUpdated?.({
        job: data?.job,
        quotePlacesRemaining: typeof data?.quotePlacesRemaining === "number" ? data.quotePlacesRemaining : undefined,
        customerQuoteLimitCopy: typeof data?.customerQuoteLimitCopy === "string" ? data.customerQuoteLimitCopy : undefined,
      });
    } catch {
      setError("The connection dropped, so this may or may not have gone through. Refresh the page and check before you try again.");
    } finally {
      setBusy(false);
    }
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
