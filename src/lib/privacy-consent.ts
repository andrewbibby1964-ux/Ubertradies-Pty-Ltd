export const PRIVACY_CONSENT_ERROR = "Please agree to the Privacy Policy and Platform Services Agreement before submitting.";
export const PRIVACY_CONSENT_CODE = "privacy_consent_required";

export function isPrivacyAccepted(value: unknown): boolean {
  return value === true || value === "true" || value === "on" || value === 1 || value === "1";
}

export function privacyAcceptedAt(now = new Date()): string {
  return now.toISOString();
}

export function requirePrivacyConsent(
  body: Record<string, unknown> | null | undefined,
): { ok: true; privacyAcceptedAt: string } | { ok: false; error: string; code: typeof PRIVACY_CONSENT_CODE } {
  if (!body || !isPrivacyAccepted(body.privacyAccepted)) {
    return { ok: false, error: PRIVACY_CONSENT_ERROR, code: PRIVACY_CONSENT_CODE };
  }
  return { ok: true, privacyAcceptedAt: privacyAcceptedAt() };
}
