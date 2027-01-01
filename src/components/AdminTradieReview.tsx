"use client";

import { useState } from "react";
import { VERIFICATION_STATUSES } from "@/lib/constants";
import type { TradieCard } from "@/lib/types";
import { SampleBadge, VerificationBadge } from "./Badges";

export function AdminTradieReview({ tradies }: { tradies: TradieCard[] }) {
  const [rows, setRows] = useState(tradies);
  const [message, setMessage] = useState("");

  async function update(id: string, patch: Record<string, string | boolean>) {
    const res = await fetch(`/api/admin/tradies/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Update failed");
      return;
    }
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...data.profile } : row)));
    setMessage("Listing updated.");
  }

  return (
    <div className="grid gap-4 mt-6">
      {message ? <p className="text-sm text-[var(--forest)]">{message}</p> : null}
      {rows.map((tradie) => (
        <article key={tradie.id} className="card p-5">
          <div className="flex flex-wrap gap-2">
            <SampleBadge show={tradie.is_sample} />
            <VerificationBadge status={tradie.verification_status} />
            <span className="badge badge-muted">{tradie.listing_status}</span>
            {tradie.founding_tradie ? <span className="badge badge-ok">Founding tradie</span> : null}
          </div>
          <h2 className="text-xl mt-2">{tradie.business_name}</h2>
          <p className="muted text-sm mt-1">{tradie.regions.join(" · ")}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <label className="field">
              <span>Verification status</span>
              <select
                className="input"
                defaultValue={tradie.verification_status}
                onChange={(event) => update(tradie.id, { verificationStatus: event.target.value })}
              >
                {VERIFICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>ABN checked</span>
              <select
                className="input"
                defaultValue={tradie.abn_checked ? "yes" : "no"}
                onChange={(event) => update(tradie.id, { abnChecked: event.target.value === "yes" })}
              >
                <option value="no">Not checked</option>
                <option value="yes">Checked</option>
              </select>
            </label>
            <label className="field">
              <span>Licence checked</span>
              <select
                className="input"
                defaultValue={tradie.licence_checked ? "yes" : "no"}
                onChange={(event) => update(tradie.id, { licenceChecked: event.target.value === "yes" })}
              >
                <option value="no">Not checked</option>
                <option value="yes">Checked</option>
              </select>
            </label>
            <label className="field">
              <span>Insurance evidence checked</span>
              <select
                className="input"
                defaultValue={tradie.insurance_checked ? "yes" : "no"}
                onChange={(event) => update(tradie.id, { insuranceChecked: event.target.value === "yes" })}
              >
                <option value="no">Not checked</option>
                <option value="yes">Checked</option>
              </select>
            </label>
            <label className="field">
              <span>Identity checked</span>
              <select
                className="input"
                defaultValue={tradie.identity_checked ? "yes" : "no"}
                onChange={(event) => update(tradie.id, { identityChecked: event.target.value === "yes" })}
              >
                <option value="no">Not checked</option>
                <option value="yes">Checked</option>
              </select>
            </label>
            <label className="field">
              <span>Listing</span>
              <select
                className="input"
                defaultValue={tradie.listing_status}
                onChange={(event) => update(tradie.id, { listingStatus: event.target.value })}
              >
                <option value="active">Active</option>
                <option value="hidden">Hidden</option>
              </select>
            </label>
          </div>
        </article>
      ))}
    </div>
  );
}
