export const REPORT_REASONS = [
  "spam",
  "impersonation",
  "scam",
  "unsafe",
  "misleading",
  "other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ["open", "reviewed", "dismissed", "actioned"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export function isReportReason(value: unknown): value is ReportReason {
  return REPORT_REASONS.includes(value as ReportReason);
}

export function isReportStatus(value: unknown): value is ReportStatus {
  return REPORT_STATUSES.includes(value as ReportStatus);
}

export function reportReasonLabel(reason: ReportReason): string {
  switch (reason) {
    case "spam":
      return "Spam or fake listing";
    case "impersonation":
      return "Impersonation";
    case "scam":
      return "Suspected scam";
    case "unsafe":
      return "Unsafe or unlawful work";
    case "misleading":
      return "Misleading credentials";
    case "other":
      return "Other concern";
    default: {
      const exhaustive: never = reason;
      return exhaustive;
    }
  }
}
