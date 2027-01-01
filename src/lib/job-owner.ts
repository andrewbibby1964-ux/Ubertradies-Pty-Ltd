import { URGENCY } from "./constants";
import { cleanMultiline, cleanText, optionalNumber } from "./validate";
import type { Job } from "./types";

export const CLOSED_JOB_STATUS = "Cancelled" as const;

export function jobCanBeClosed(status: string): boolean {
  return status === "Open" || status === "Quoted";
}

export function jobCanBeEdited(status: string, quoteCount: number): boolean {
  return status === "Open" && quoteCount === 0;
}

export type JobOwnerEdit = {
  title: string;
  description: string;
  budgetMin: number | null;
  budgetMax: number | null;
  urgency: Job["urgency"];
};

export function parseJobOwnerEdit(body: Record<string, unknown> | null): JobOwnerEdit | { error: string } {
  if (!body) return { error: "Invalid request" };
  const title = cleanText(body.title, 120);
  const description = cleanMultiline(body.description, 4000);
  const budgetMin = optionalNumber(body.budgetMin);
  const budgetMax = optionalNumber(body.budgetMax);
  const urgency = URGENCY.some((item) => item.value === body.urgency)
    ? (body.urgency as Job["urgency"])
    : "flexible";
  if (!title || description.length < 20) {
    return { error: "Title and a description of at least 20 characters are required." };
  }
  if (budgetMin != null && budgetMax != null && budgetMin > budgetMax) {
    return { error: "The minimum budget cannot be higher than the maximum budget." };
  }
  return { title, description, budgetMin, budgetMax, urgency };
}
