export type QuoteFormMode = "standard" | "own";
export type JobDocumentKind = "stage_payment" | "invoice";

export type StagePayment = {
  label: string;
  amount: number;
  due: string;
};

export function isQuoteFormMode(value: unknown): value is QuoteFormMode {
  return value === "standard" || value === "own";
}

export function isJobDocumentKind(value: unknown): value is JobDocumentKind {
  return value === "stage_payment" || value === "invoice";
}

export function cleanStagePayments(value: unknown): StagePayment[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 8)
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const label = typeof row.label === "string" ? row.label.replace(/\s+/g, " ").trim().slice(0, 80) : "";
      const due = typeof row.due === "string" ? row.due.replace(/\s+/g, " ").trim().slice(0, 80) : "";
      const amount = typeof row.amount === "number" ? row.amount : Number(row.amount);
      if (!label || !Number.isFinite(amount) || amount <= 0) return null;
      return { label, amount: Math.round(amount * 100) / 100, due };
    })
    .filter((item): item is StagePayment => item !== null);
}

export function stagePaymentTotal(stages: readonly StagePayment[]): number {
  return Math.round(stages.reduce((total, stage) => total + stage.amount, 0) * 100) / 100;
}
