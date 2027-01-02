"use client";

import type { JobStatus, VerificationStatus } from "@/lib/constants";
import { useI18n } from "./I18nProvider";

export function SampleBadge({ show }: { show?: boolean }) {
  const { t } = useI18n();
  if (!show) return null;
  return <span className="badge badge-sample">{t("sampleBadge")}</span>;
}

export function VerificationBadge({ status }: { status: VerificationStatus | string }) {
  const { t } = useI18n();
  const tone =
    status === "Compliance Checked" ? "badge-ok" : status === "Unverified" ? "badge-muted" : "badge-warn";
  const label =
    status === "Compliance Checked"
      ? t("statusComplianceChecked")
      : status === "Documents Submitted"
        ? t("statusDocumentsSubmitted")
        : status === "Under Review"
          ? t("statusUnderReview")
          : status === "Unverified"
            ? t("statusUnverified")
            : status;
  const hint = status === "Compliance Checked" ? t("operatorDocumentCheckHint") : undefined;
  return (
    <span className={`badge ${tone}`} title={hint}>
      {label}
    </span>
  );
}

export function StatusBadge({ status }: { status: JobStatus | string }) {
  const { t } = useI18n();
  const tone =
    status === "Completed"
      ? "badge-ok"
      : status === "Open"
        ? "badge-info"
        : status === "Quoted"
          ? "badge-warn"
          : "badge-muted";
  const label =
    status === "Open"
      ? t("jobOpen")
      : status === "Quoted"
        ? t("jobQuoted")
        : status === "Booked"
          ? t("jobBooked")
          : status === "In Progress"
            ? t("jobInProgress")
            : status === "Completed"
              ? t("jobCompleted")
              : status === "Cancelled"
                ? t("jobCancelled")
                : status;
  return <span className={`badge ${tone}`}>{label}</span>;
}

export function FreeLeadBadge({ show }: { show?: boolean }) {
  const { t } = useI18n();
  if (!show) return null;
  return <span className="badge badge-ok">{t("freeLead")}</span>;
}

export function AvailabilityBadge({ value }: { value: string }) {
  const { t } = useI18n();
  const label = value === "limited" ? t("limited") : value === "booked" ? t("bookedOut") : t("available");
  const tone = value === "available" ? "badge-ok" : value === "limited" ? "badge-warn" : "badge-muted";
  return <span className={`badge ${tone}`}>{label}</span>;
}
