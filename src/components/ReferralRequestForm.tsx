"use client";

import { FormEvent, useState } from "react";
import type { ReferralKind, ReferralSide } from "@/lib/referrals";

export function ReferralRequestForm({
  defaultKind,
  defaultSide = "client",
  jobId,
}: {
  defaultKind: ReferralKind;
  defaultSide?: ReferralSide;
  jobId?: string;
}) {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind: form.get("kind"),
        side: form.get("side"),
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        message: form.get("message"),
        jobId,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not send that request.");
      return;
    }
    setNotice(data.notice || "Request recorded.");
    formEl.reset();
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 grid gap-3">
      <h2 className="text-2xl">Ask Uber Tradies to direct you</h2>
      <label className="field">
        <span>I am the</span>
        <select className="input" name="side" defaultValue={defaultSide}>
          <option value="client">Client</option>
          <option value="contractor">Contractor</option>
        </select>
      </label>
      <label className="field">
        <span>I need</span>
        <select className="input" name="kind" defaultValue={defaultKind}>
          <option value="public_liability">Public liability insurance</option>
          <option value="hbcf">HBCF insurance</option>
          <option value="insurance">Other insurance</option>
          <option value="finance">Finance</option>
        </select>
      </label>
      <label className="field">
        <span>Name</span>
        <input className="input" name="name" required />
      </label>
      <label className="field">
        <span>Email</span>
        <input className="input" name="email" type="email" />
      </label>
      <label className="field">
        <span>Phone</span>
        <input className="input" name="phone" />
      </label>
      <label className="field">
        <span>What do you need?</span>
        <textarea className="input min-h-24" name="message" required />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {notice ? <p className="text-sm text-[var(--forest)]">{notice}</p> : null}
      <button className="btn btn-primary" type="submit">
        Send request
      </button>
    </form>
  );
}
