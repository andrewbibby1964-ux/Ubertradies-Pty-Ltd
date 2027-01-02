"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { DemoSwitcher } from "@/components/DemoSwitcher";
import { DemoVideos } from "@/components/DemoVideos";
import { OpenJobsBoard } from "@/components/OpenJobsBoard";
import { useI18n } from "@/components/I18nProvider";
import { FORGOT_PASSWORD_COPY } from "@/lib/i18n/forgot-password";
import { notifyAuthChanged } from "@/lib/auth-events";
import { authApiErrorMessage, readAuthApiResponse } from "@/lib/auth-response";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { t, locale } = useI18n();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const next = params.get("next");
  const tradieSignIn = params.get("role") === "tradie" || Boolean(next && next.startsWith("/tradie"));

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const data = await readAuthApiResponse(res);
      setBusy(false);
      if (!res.ok || !data.user) {
        setError(authApiErrorMessage(res, data, t("couldNotSignIn"), t("siteTemporarilyUnavailable")));
        return;
      }
      notifyAuthChanged();
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : tradieSignIn ? "/tradie/jobs" : "/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch {
      setBusy(false);
      setError(t("couldNotSignIn"));
    }
  }

  return (
    <div className={`shell py-5 sm:py-10 ${tradieSignIn ? "max-w-5xl" : "max-w-lg"}`}>
      <h1 className="text-3xl sm:text-4xl">{tradieSignIn ? t("tradieSignInTitle") : t("signInTitle")}</h1>
      <p className="muted mt-2">{tradieSignIn ? t("tradieSignInLead") : t("loginLead")}</p>
      <form method="post" onSubmit={onSubmit} className="auth-form card p-4 sm:p-6 mt-4 grid gap-3 sm:gap-4">
        <label className="field">
          <span>{t("formEmail")}</span>
          <input className="input" name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>{t("formPassword")}</span>
          <input className="input" name="password" type="password" autoComplete="current-password" required />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "…" : t("formSignIn")}
        </button>
        <p className="text-sm">
          <Link href="/forgot-password">{FORGOT_PASSWORD_COPY[locale]}</Link>
        </p>
      </form>
      <div className="card p-5 mt-4">
        <DemoSwitcher />
        <p className="muted text-sm mt-3">{t("demoHelp")}</p>
        <p className="mt-3">
          <Link href="/readiness" className="btn btn-ghost text-sm">
            {t("demoOpenReadiness")}
          </Link>
        </p>
      </div>
      <p className="mt-4 text-sm">
        {t("newHere")}{" "}
        <Link
          href={
            tradieSignIn
              ? "/register?role=provider&next=/tradie/jobs"
              : next && next.startsWith("/") && !next.startsWith("//")
                ? `/register?next=${encodeURIComponent(next)}`
                : "/register"
          }
        >
          {t("createAccount")}
        </Link>
      </p>
      {tradieSignIn ? (
        <div className="mt-8">
          <OpenJobsBoard embedded />
        </div>
      ) : null}
      <div className="mt-8">
        <DemoVideos />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
