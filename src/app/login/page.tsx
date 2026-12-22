"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { DemoSwitcher } from "@/components/DemoSwitcher";
import { useI18n } from "@/components/I18nProvider";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useI18n();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not sign in");
      return;
    }
    const next = params.get("next");
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    router.push(safeNext);
    router.refresh();
  }

  return (
    <div className="shell py-5 sm:py-10 max-w-lg">
      <h1 className="text-3xl sm:text-4xl">{t("signInTitle")}</h1>
      <p className="muted mt-2">{t("loginLead")}</p>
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
      </form>
      <div className="card p-5 mt-4">
        <DemoSwitcher />
        <p className="muted text-sm mt-3">
          These buttons open the customer and tradie demos. Operator tools are only for the signed-in administrator of
          UBERTRADIES PTY LTD.
        </p>
      </div>
      <p className="mt-4 text-sm">
        New here? <Link href="/register">Create an account</Link>
      </p>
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
