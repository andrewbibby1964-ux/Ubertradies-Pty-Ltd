"use client";

import { FormEvent, useState } from "react";
import { SECRETARY } from "@/lib/entity";

export function SecretaryContact() {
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
      <h2 className="text-2xl">Contact {SECRETARY.name}</h2>
      <p className="muted leading-7">
        Email {SECRETARY.name} at <a href={`mailto:${SECRETARY.email}`}>{SECRETARY.email}</a>. This is {SECRETARY.name}’s
        own address, separate from the operator contact email. You can ask for her or him.
      </p>
      {SECRETARY.phone ? (
        <p className="leading-7">
          Call {SECRETARY.name} on <a href={`tel:${SECRETARY.phone}`}>{SECRETARY.phone}</a>.
        </p>
      ) : (
        <p className="notice leading-7">
          A public AI phone number is not connected yet. Leave a callback request with your phone number and{" "}
          {SECRETARY.name} will keep it for follow-up.
        </p>
      )}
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
          <span>Your name</span>
          <input className="input" name="name" required minLength={2} maxLength={120} />
        </label>
        <label className="field">
          <span>Your email</span>
          <input className="input" name="email" type="email" required={channel === "email"} />
        </label>
        <label className="field">
          <span>Your phone number</span>
          <input className="input" name="phone" required={channel === "callback"} />
        </label>
        <label className="field">
          <span>{channel === "callback" ? `What should ${SECRETARY.name} call about?` : `Message for ${SECRETARY.name}`}</span>
          <textarea className="input min-h-24" name="message" required minLength={3} maxLength={2000} />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        {notice ? <p className="notice">{notice}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "Sending…" : channel === "callback" ? "Request a callback" : `Send to ${SECRETARY.name}`}
        </button>
      </form>
    </section>
  );
}
