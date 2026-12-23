import type { JobStatus, VerificationStatus } from "@/lib/constants";

export function SampleBadge({ show }: { show?: boolean }) {
  if (!show) return null;
  return <span className="badge badge-sample">Synthetic sample</span>;
}

export function VerificationBadge({ status }: { status: VerificationStatus | string }) {
  const tone =
    status === "Compliance Checked" ? "badge-ok" : status === "Unverified" ? "badge-muted" : "badge-warn";
  return <span className={`badge ${tone}`}>{status}</span>;
}

export function StatusBadge({ status }: { status: JobStatus | string }) {
  const tone =
    status === "Completed"
      ? "badge-ok"
      : status === "Open"
        ? "badge-info"
        : status === "Quoted"
          ? "badge-warn"
          : "badge-muted";
  return <span className={`badge ${tone}`}>{status}</span>;
}

export function FreeLeadBadge({ show }: { show?: boolean }) {
  if (!show) return null;
  return <span className="badge badge-ok">Free lead</span>;
}

export function AvailabilityBadge({ value }: { value: string }) {
  const label = value === "limited" ? "Limited" : value === "booked" ? "Booked out" : "Available";
  const tone = value === "available" ? "badge-ok" : value === "limited" ? "badge-warn" : "badge-muted";
  return <span className={`badge ${tone}`}>{label}</span>;
}
