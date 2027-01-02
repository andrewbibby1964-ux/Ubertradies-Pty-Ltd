"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function readToken(searchToken: string): string {
  if (typeof window !== "undefined") {
    const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
    const fromHash = new URLSearchParams(hash).get("token");
    if (fromHash) return fromHash;
  }
  return searchToken;
}

function VerifyEmailInner() {
  const params = useSearchParams();
  const searchToken = params.get("token") ?? "";
  const [message, setMessage] = useState("Confirming your email…");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const token = readToken(searchToken);
    if (!token) {
      setMessage("Open the confirmation link from your email.");
      return;
    }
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
  }, [searchToken]);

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
