import { redactPublicContactDetails } from "../public-jobs";
import { normalizeForMatch } from "../text-normalize";

const STREET_PATTERN =
  /\b\d{1,5}[A-Za-z]?\s+[A-Za-z][A-Za-z.'-]*(?:\s+[A-Za-z][A-Za-z.'-]*){0,4}\s+(?:street|st|road|rd|avenue|ave|drive|dr|court|ct|place|pl|crescent|cres|parade|pde|boulevard|blvd|lane|ln|terrace|tce|way|close|cl|circuit|cct|highway|hwy)\b\.?/gi;

const NAME_INTRO_PATTERN =
  /\b(?:[Mm]y name is|[Ii] am|[Ii]'m|[Tt]his is|[Cc]all me|[Cc]ontact)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b/g;

const HONORIFIC_NAME_PATTERN = /\b(?:[Mm]r|[Mm]rs|[Mm]s|[Mm]iss|[Dd]r)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/g;

export function redactDraftText(value: string): string {
  const normalized = normalizeForMatch(value);
  return redactPublicContactDetails(
    normalized.replace(NAME_INTRO_PATTERN, "[name hidden]").replace(HONORIFIC_NAME_PATTERN, "[name hidden]"),
  )
    .replace(STREET_PATTERN, "[address hidden]")
    .replace(/[^\S\n]+/g, " ")
    .trim();
}

export function draftContainsPrivateDetails(value: string): boolean {
  const redacted = redactDraftText(value);
  return redacted !== value.replace(/\s+/g, " ").trim() || /\[(?:contact|address|name) hidden\]/.test(redacted);
}
