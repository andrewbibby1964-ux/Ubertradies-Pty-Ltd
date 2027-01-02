import { redactPublicContactDetails } from "./public-jobs";
import { normalizeForMatch } from "./text-normalize";

const STREET_PATTERN =
  /\b\d{1,5}[A-Z]?\s+[A-Z][A-Za-z'-]+(?:\s+[A-Z][A-Za-z'-]+){0,3}\s+(?:Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Court|Ct|Place|Pl|Lane|Ln|Parade|Pde|Crescent|Cres|Way|Terrace|Tce|Boulevard|Blvd|Close|Cl|Circuit|Cct|Highway|Hwy)\b\.?/gi;

const NAME_INTRO_PATTERN =
  /\b(?:[Mm]y name is|[Ii] am|[Ii]'m|[Tt]his is)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b/g;

const UNIT_PATTERN = /\b(?:unit|apartment|apt|suite)\s*\d+[A-Z]?\b/gi;

export function redactDraftContactDetails(value: string): string {
  return redactPublicContactDetails(normalizeForMatch(value))
    .replace(STREET_PATTERN, "[address hidden]")
    .replace(UNIT_PATTERN, "[address hidden]")
    .replace(NAME_INTRO_PATTERN, "[name hidden]")
    .replace(/\s+/g, " ")
    .trim();
}

const SECRET_PATTERN =
  /\b(password|passwd|credit card|card number|cvv|cvc|bank account|bsb|iban|passport|driver'?s licence|driver'?s license|medicare|tax file|tfn)\b/i;

export function containsSecretRequestOrShare(value: string): boolean {
  return SECRET_PATTERN.test(normalizeForMatch(value));
}
