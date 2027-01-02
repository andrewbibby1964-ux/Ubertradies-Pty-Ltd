"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { useI18n } from "@/components/I18nProvider";

function UnsubscribeForm() {
  const { t } = useI18n();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/job-alerts/unsubscribe?token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : t("jobAlertUnsubInvalid"));
      return;
    }
    setDone(true);
  }

  return (
    <div className="shell py-10 max-w-xl">
      <h1 className="text-4xl">{t("jobAlertUnsubTitle")}</h1>
      <p className="muted mt-3 leading-7">{t("jobAlertUnsubLead")}</p>
      {done ? (
        <p className="notice mt-6">{t("jobAlertUnsubDone")}</p>
      ) : (
        <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
          {error ? <p className="notice">{error}</p> : null}
          <button className="btn btn-primary" type="submit" disabled={busy || !token}>
            {t("jobAlertUnsubSubmit")}
          </button>
        </form>
      )}
      <p className="mt-6 text-sm">
        <Link href="/tradie/profile#job-alerts">{t("jobAlertUpdateAreas")}</Link>
      </p>
    </div>
  );
}

export default function JobAlertUnsubscribePage() {
  return (
    <Suspense>
      <UnsubscribeForm />
    </Suspense>
  );
}
