export const MAX_WORK_PAIRS = 6;
export const WORK_CAPTION_MAX = 160;

const STREET_ADDRESS =
  /\b\d{1,5}[A-Za-z]?\s+[A-Za-z][A-Za-z.'-]{1,40}(?:\s+[A-Za-z][A-Za-z.'-]{1,40}){0,3}\s+(?:street|st|road|rd|avenue|ave|drive|dr|court|ct|parade|pde|crescent|cres|lane|ln|way|boulevard|blvd|terrace|tce|circuit|cct|highway|hwy)\b/gi;
const CAPTION_EMAIL = /\b[A-Z0-9._%+-]{1,64}@[A-Z0-9.-]{1,190}\.[A-Z]{2,24}\b/gi;
const CAPTION_PHONE = /(?:\+?\d[\d\s().-]{6,20}\d)/g;

const CAPTION_SCAN_MAX = 4000;

function redactCaptionContacts(value: string): string {
  return value.replace(CAPTION_EMAIL, "[contact hidden]").replace(CAPTION_PHONE, "[contact hidden]");
}

export function sanitizeWorkCaption(value: unknown, max = WORK_CAPTION_MAX): string {
  if (typeof value !== "string") return "";
  const cleaned = value
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const truncated = cleaned.length > CAPTION_SCAN_MAX;
  const scanned = truncated ? cleaned.slice(0, CAPTION_SCAN_MAX) : cleaned;
  let redacted = redactCaptionContacts(scanned.replace(STREET_ADDRESS, "[address hidden]"))
    .replace(/\s+/g, " ")
    .trim();
  if (truncated) {
    redacted = redacted.replace(/(?:^|\s)\S*$/, "").trim();
  }
  return redacted.slice(0, max);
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
