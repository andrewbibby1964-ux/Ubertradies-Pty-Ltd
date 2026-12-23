"use client";

import { FormEvent, useState } from "react";
import { SECRETARY } from "@/lib/entity";
import { useI18n } from "./I18nProvider";

export function SecretaryContact() {
  const { t } = useI18n();
  const [channel, setChannel] = useState<"email" | "callback">("email");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError("");
    setNotice("");
    const res = await fetch("/api/secretary/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        channel,
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
        message: data.get("message"),
      }),
    });
    const payload = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(payload.error || "Could not send that message.");
      return;
    }
    setNotice(payload.notice || "The secretary recorded your message.");
    form.reset();
  }

  return (
    <section className="card p-6 mt-6 grid gap-4">
      <h2 className="text-2xl">
        {t("contactLabel")} {SECRETARY.displayName}
      </h2>
      <p className="muted leading-7">
        Email {SECRETARY.displayName} at <a href={`mailto:${SECRETARY.email}`}>{SECRETARY.email}</a>. This is{" "}
        {SECRETARY.displayName}’s own address, separate from the operator contact email. You can ask for her or him.
      </p>
      <p className="leading-7">
        Call {SECRETARY.displayName} on <a href={`tel:${SECRETARY.phoneTel}`}>{SECRETARY.phone}</a>.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className={`btn ${channel === "email" ? "btn-primary" : "btn-ghost"}`}
          type="button"
          onClick={() => setChannel("email")}
        >
          Email message
        </button>
        <button
          className={`btn ${channel === "callback" ? "btn-primary" : "btn-ghost"}`}
          type="button"
          onClick={() => setChannel("callback")}
        >
          Callback request
        </button>
      </div>
      <form onSubmit={onSubmit} className="grid gap-3">
        <label className="field">
          <span>{t("authorName")}</span>
          <input className="input" name="name" required minLength={2} maxLength={120} />
        </label>
        <label className="field">
          <span>{t("contactEmail")}</span>
          <input className="input" name="email" type="email" required={channel === "email"} />
        </label>
        <label className="field">
          <span>{t("phone")}</span>
          <input className="input" name="phone" required={channel === "callback"} />
        </label>
        <label className="field">
          <span>{channel === "callback" ? `What should ${SECRETARY.displayName} call about?` : `Message for ${SECRETARY.displayName}`}</span>
          <textarea className="input min-h-24" name="message" required minLength={3} maxLength={2000} />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="notice">{notice}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "Sending…" : channel === "callback" ? "Request a callback" : `Send to ${SECRETARY.displayName}`}
        </button>
      </form>
    </section>
  );
}
