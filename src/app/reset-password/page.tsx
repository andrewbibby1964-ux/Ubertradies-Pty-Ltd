"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { authApiErrorMessage, readAuthApiResponse } from "@/lib/auth-response";

const TOKEN_KEY = "ut_reset_token";

function forgetStoredToken() {
  try {
    window.sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage is switched off, so nothing was kept.
  }
}

export default function ResetPasswordPage() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const token = useRef("");

  // Takes the token out of the address at once, so it never stays in the browser history for later pages to read.
  // This tab keeps it until it is used or the person leaves the page, so a refresh does not lose it.
  useEffect(() => {
    function takeToken() {
      const fromLink = new URLSearchParams(window.location.hash.slice(1)).get("token");
      try {
        token.current = fromLink || token.current || window.sessionStorage.getItem(TOKEN_KEY) || "";
        if (token.current) window.sessionStorage.setItem(TOKEN_KEY, token.current);
      } catch {
        token.current = fromLink || token.current;
      }
      if (fromLink) window.history.replaceState(null, "", window.location.pathname);
    }
    // Waits for the router to start, so that it also forgets the address with the token.
    const timer = window.setTimeout(takeToken, 0);
    window.addEventListener("hashchange", takeToken);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", takeToken);
      forgetStoredToken();
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    if (form.get("password") !== form.get("confirm")) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: token.current, password: form.get("password") }),
      });
      const data = await readAuthApiResponse(res);
      if (res.ok && data.ok === true) {
        token.current = "";
        forgetStoredToken();
        setDone(true);
      } else setError(authApiErrorMessage(res, data, "Could not save the new password. Try again."));
    } catch {
      setError("Could not reach the site. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell py-5 sm:py-10 max-w-lg">
      <h1 className="text-3xl sm:text-4xl">Choose a new password</h1>
      {done ? (
        <div className="notice mt-4" role="status">
          <p>Your password is changed, and every device was signed out. Sign in with the new password.</p>
          <Link href="/login" className="btn btn-primary mt-3">
            {t("formSignIn")}
          </Link>
        </div>
      ) : (
        <form method="post" onSubmit={onSubmit} className="auth-form card p-4 sm:p-6 mt-4 grid gap-3 sm:gap-4">
          <label className="field">
            <span>New password (at least 8 characters)</span>
            <input className="input" name="password" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <label className="field">
            <span>Repeat the new password</span>
            <input className="input" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          {error ? (
            <p className="text-sm text-red-700" role="alert">
              {error} <Link href="/forgot-password">Get a new link</Link>
            </p>
          ) : null}
          <button className="btn btn-primary" disabled={busy} type="submit">
            {busy ? "…" : "Save new password"}
          </button>
        </form>
      )}
    </div>
  );
}
