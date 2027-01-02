"use client";

import { useEffect, useState } from "react";
import { REPORT_STATUSES } from "@/lib/account-reports";

type Report = {
  id: string;
  reason: string;
  details: string;
  status: string;
  reporter_email: string | null;
  operator_note: string;
  created_at: string;
  business_name: string;
  tradie_id: string;
};

export function AdminReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/reports");
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not load reports.");
      return;
    }
    setReports(data.reports || []);
  }

  useEffect(() => {
    load().catch(() => setError("Could not load reports."));
  }, []);

  async function update(id: string, status: string) {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) await load();
  }

  if (error) return <p className="notice mt-3">{error}</p>;
  if (!reports.length) return <p className="muted mt-3">No account reports yet.</p>;

  return (
    <ul className="mt-4 grid gap-3">
      {reports.map((report) => (
        <li key={report.id} className="border-b border-[var(--line)] py-2">
          <p className="font-semibold">
            {report.business_name} · {report.reason} · {report.status}
          </p>
          <p className="muted text-sm">{report.reporter_email || "Signed-in reporter"} · {report.created_at}</p>
          <p className="mt-1 leading-6">{report.details}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {REPORT_STATUSES.map((status) => (
              <button key={status} className="btn btn-ghost" type="button" onClick={() => update(report.id, status)}>
                {status}
              </button>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
