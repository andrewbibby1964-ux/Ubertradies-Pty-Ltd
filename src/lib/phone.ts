export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function toE164(value: unknown, defaultCountry: "AU" | "NZ" = "AU"): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw) return null;
  const compact = raw.replace(/[^\d+]/g, "");
  if (!compact) return null;

  if (compact.startsWith("+")) {
    const digits = compact.slice(1).replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 15) return null;
    return `+${digits}`;
  }

  const digits = compact.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("00") && digits.length >= 10 && digits.length <= 17) {
    return toE164(`+${digits.slice(2)}`, defaultCountry);
  }

  if (defaultCountry === "AU") {
    if (digits.startsWith("61") && digits.length === 11) return `+${digits}`;
    if (digits.startsWith("0") && digits.length === 10) return `+61${digits.slice(1)}`;
    if (digits.length === 9 && digits.startsWith("4")) return `+61${digits}`;
  }

  if (defaultCountry === "NZ") {
    if (digits.startsWith("64") && digits.length >= 10 && digits.length <= 12) return `+${digits}`;
    if (digits.startsWith("0") && digits.length >= 9 && digits.length <= 11) return `+64${digits.slice(1)}`;
  }

  if (digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

export function isValidEmailAddress(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidMobilePhone(value: unknown, defaultCountry: "AU" | "NZ" = "AU"): boolean {
  const e164 = toE164(value, defaultCountry);
  if (!e164) return false;
  const digits = e164.slice(1);
  if (digits.startsWith("61")) return digits.length === 11 && digits[2] === "4";
  if (digits.startsWith("64")) return digits.length >= 10 && digits.length <= 12 && digits[2] === "2";
  return digits.length >= 8 && digits.length <= 15;
}
