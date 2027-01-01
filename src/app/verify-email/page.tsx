"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [message, setMessage] = useState(token ? "Confirming your email…" : "Open the confirmation link from your email.");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    async function confirm() {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (cancelled) return;
      if (!res.ok) {
        setMessage(data.error || "That confirmation link is invalid or has expired.");
        return;
      }
      setOk(true);
      setMessage("Your email is confirmed. Job posts can now use SMS alerts where a provider has asked for them.");
    }
    void confirm();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="shell py-10">
      <h1 className="text-4xl">Confirm your email</h1>
      <p className="mt-4">{message}</p>
      <p className="mt-6">
        <Link href={ok ? "/dashboard" : "/login"} className="btn btn-primary">
          {ok ? "Go to dashboard" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="shell py-10">Confirming your email…</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
