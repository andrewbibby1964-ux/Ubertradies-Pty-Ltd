"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { authApiErrorMessage, readAuthApiResponse } from "@/lib/auth-response";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const email = new FormData(event.currentTarget).get("email");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await readAuthApiResponse(res);
      if (res.ok && data.ok === true) setSent(true);
      else setError(authApiErrorMessage(res, data, "Could not send the reset link. Try again."));
    } catch {
      setError("Could not reach the site. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell py-5 sm:py-10 max-w-lg">
      <h1 className="text-3xl sm:text-4xl">Forgot your password?</h1>
      {sent ? (
        <p className="notice mt-4" role="status">
          If that email has an account, a reset link is on its way. It works once and expires in 60 minutes. Check your
          junk folder if you cannot see it.
        </p>
      ) : (
        <>
          <p className="muted mt-2">Enter the email you signed up with. We will send you a link to choose a new password.</p>
          <form method="post" onSubmit={onSubmit} className="auth-form card p-4 sm:p-6 mt-4 grid gap-3 sm:gap-4">
            <label className="field">
              <span>{t("formEmail")}</span>
              <input className="input" name="email" type="email" autoComplete="email" required />
            </label>
            {error ? <p className="text-sm text-red-700" role="alert">{error}</p> : null}
            <button className="btn btn-primary" disabled={busy} type="submit">
              {busy ? "…" : "Send reset link"}
            </button>
          </form>
        </>
      )}
      <p className="mt-4 text-sm">
        <Link href="/login">{t("formSignIn")}</Link>
      </p>
    </div>
  );
}
