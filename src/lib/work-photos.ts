import { redactPublicContactDetails } from "./public-jobs";
import { cleanText } from "./validate";

export const MAX_WORK_PAIRS = 6;
export const WORK_CAPTION_MAX = 160;

const STREET_ADDRESS =
  /\b\d{1,5}[A-Za-z]?\s+[A-Za-z][A-Za-z.'-]{1,40}(?:\s+[A-Za-z][A-Za-z.'-]{1,40}){0,3}\s+(?:street|st|road|rd|avenue|ave|drive|dr|court|ct|place|pl|parade|pde|crescent|cres|lane|ln|way|boulevard|blvd|terrace|tce|close|cl|circuit|cct|highway|hwy)\b/gi;

export function sanitizeWorkCaption(value: unknown, max = WORK_CAPTION_MAX): string {
  const cleaned = cleanText(value, max)
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return redactPublicContactDetails(cleaned).replace(STREET_ADDRESS, "[address hidden]").replace(/\s+/g, " ").trim().slice(0, max);
}

export function captionLooksLikeAddress(value: string): boolean {
  STREET_ADDRESS.lastIndex = 0;
  return STREET_ADDRESS.test(value);
}

export type WorkPair = {
  id: string;
  tradie_id: string;
  caption: string;
  before_photo_id: string;
  after_photo_id: string;
  moderation_status: "pending" | "approved" | "rejected" | "hidden";
  created_at: string;
  business_name?: string;
};
