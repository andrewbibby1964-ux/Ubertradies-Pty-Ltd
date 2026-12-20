"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { LaunchRegionOptions } from "@/components/RegionOptions";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const requestedRole = params.get("role");
  const defaultRole = requestedRole && requestedRole !== "customer" ? "tradie" : "customer";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
        role: form.get("role"),
        phone: form.get("phone"),
        suburb: form.get("suburb"),
        region: form.get("region"),
      }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Could not create account");
      return;
    }
    router.push(data.user.role === "tradie" ? "/tradie/profile" : "/dashboard");
    router.refresh();
  }

  return (
    <div className="shell py-10 max-w-lg">
      <h1 className="text-4xl">Create an account</h1>
      <p className="muted mt-2">
        Join as a customer, or list a lawful skill, trade, profession, or business. Nurses, doctors, engineers, insurance
        brokers, money brokers, lenders, NDIS providers, trainers, teachers, tradespeople, and other providers use the
        provider account. Legal NDIS work can be listed for Australia.
      </p>
      <form onSubmit={onSubmit} className="card p-6 mt-6 grid gap-4">
        <label className="field">
          <span>I am a</span>
          <select className="input" name="role" defaultValue={defaultRole}>
            <option value="customer">Customer</option>
            <option value="tradie">Provider: skill, trade, profession or business</option>
          </select>
        </label>
        <label className="field">
          <span>Name</span>
          <input className="input" name="name" required />
        </label>
        <label className="field">
          <span>Email</span>
          <input className="input" name="email" type="email" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="input" name="password" type="password" minLength={8} required />
        </label>
        <label className="field">
          <span>Phone</span>
          <input className="input" name="phone" />
        </label>
        <label className="field">
          <span>Suburb</span>
          <input className="input" name="suburb" />
        </label>
        <label className="field">
          <span>Region</span>
          <select className="input" name="region" defaultValue="Sydney">
            <LaunchRegionOptions />
          </select>
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary" disabled={busy} type="submit">
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already registered? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
