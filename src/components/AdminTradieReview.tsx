"use client";

import { useEffect, useState } from "react";
import { VERIFICATION_STATUSES } from "@/lib/constants";
import type { CheckedDetails, CheckedDocument } from "@/lib/credential-checks";
import type { TradieCard } from "@/lib/types";
import { SampleBadge, VerificationBadge } from "./Badges";

type Review = { details: CheckedDetails; documents: CheckedDocument[]; version: string };

function reviewLines(details: CheckedDetails): string[] {
  const line = (label: string, ...values: (string | null)[]) =>
    `${label}: ${values.filter(Boolean).join(" · ") || "not supplied"}`;
  return [
    line("Business and legal name", details.business_name, details.legal_name),
    line("ABN", details.abn),
    line("Licence", details.licence_type, details.licence_number, details.licence_expiry),
    line(
      "Insurance",
      details.public_liability_insurer,
      details.public_liability_policy,
      details.public_liability_expiry,
    ),
  ];
}

export function AdminTradieReview({ tradies }: { tradies: TradieCard[] }) {
  const [rows, setRows] = useState(tradies);
  const [message, setMessage] = useState("");
  const [reviews, setReviews] = useState<Record<string, Review | null>>({});
  // A refused change remounts the form, so it shows what is saved.
  const [refusals, setRefusals] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      tradies.map(async (tradie) => {
        const res = await fetch(`/api/admin/tradies/${tradie.id}/documents`);
        const data = await res.json().catch(() => null);
        return [tradie.id, res.ok ? (data as Review | null) : null] as const;
      }),
    ).then((entries) => {
      if (!cancelled) setReviews(Object.fromEntries(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [tradies]);

  async function update(id: string, patch: Record<string, string | boolean>) {
    const res = await fetch(`/api/admin/tradies/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...patch, reviewVersion: reviews[id]?.version }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Update failed");
      setRefusals((count) => count + 1);
      return;
    }
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...data.profile } : row)));
    setMessage("Listing updated.");
  }

  return (
    <div className="grid gap-4 mt-6">
      {message ? <p className="text-sm text-[var(--forest)]">{message}</p> : null}
      {rows.map((tradie) => (
        <article key={`${tradie.id}-${refusals}`} className="card p-5">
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
            <div className="md:col-span-3">
              <p className="text-sm font-semibold">Details to check</p>
              <ul className="mt-1 mb-3 grid gap-1 text-sm">
                {reviews[tradie.id] ? (
                  reviewLines(reviews[tradie.id]!.details).map((line) => <li key={line}>{line}</li>)
                ) : (
                  <li className="muted">Details are not loaded.</li>
                )}
              </ul>
              <p className="text-sm font-semibold">Uploaded evidence</p>
              {(reviews[tradie.id]?.documents ?? []).length === 0 ? (
                <p className="muted text-sm mt-1">No uploaded documents.</p>
              ) : (
                <ul className="mt-2 grid gap-1">
                  {(reviews[tradie.id]?.documents ?? []).map((document) => (
                    <li key={document.id}>
                      <a href={`/api/tradie/documents/${document.id}`} target="_blank" rel="noreferrer">
                        {document.kind}: {document.file_name || "document"}
                        {document.expiry_date ? ` · expires ${document.expiry_date}` : ""}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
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
