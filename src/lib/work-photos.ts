export const MAX_WORK_PAIRS = 8;

const ADDRESS_PATTERN =
  /\b\d{1,5}\s+[A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.']*){0,4}\s+(?:st|street|rd|road|ave|avenue|dr|drive|ct|court|cres|crescent|pl|place|blvd|parade|pde|way|lane|ln|terrace|tce|close|cl)\b/i;

export function captionLooksLikeAddress(caption: string): boolean {
  return ADDRESS_PATTERN.test(caption);
}

export function publicWorkCaption(caption: string): string {
  const cleaned = caption.replace(/\s+/g, " ").trim().slice(0, 160);
  if (!cleaned || captionLooksLikeAddress(cleaned)) return "";
  return cleaned;
}
