"use client";

import { useEffect } from "react";

export function SubscriptionReturnConfirm() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("subscription_session_id");
    if (!sessionId) return;
    fetch("/api/subscriptions/confirm", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
    }).catch(() => undefined);
  }, []);

  return null;
}
