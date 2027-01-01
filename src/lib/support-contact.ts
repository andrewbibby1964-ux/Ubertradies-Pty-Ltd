const PHONE_PATTERN = /^\+?[0-9][0-9\s().-]{6,22}[0-9]$/;

export type SupportContact = {
  phoneDisplay: string;
  phoneTel: string;
  hours: string | null;
};

function digitsForTel(value: string): string {
  const trimmed = value.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return `${plus}${trimmed.replace(/\D/g, "")}`;
}

export function supportContactFromEnv(
  phone = process.env.NEXT_PUBLIC_SUPPORT_PHONE,
  hours = process.env.NEXT_PUBLIC_SUPPORT_HOURS,
): SupportContact | null {
  const rawPhone = phone?.trim() ?? "";
  if (!rawPhone || !PHONE_PATTERN.test(rawPhone)) return null;
  const phoneTel = digitsForTel(rawPhone);
  if (phoneTel.replace(/\D/g, "").length < 8) return null;
  const rawHours = hours?.trim() ?? "";
  return {
    phoneDisplay: rawPhone,
    phoneTel,
    hours: rawHours ? rawHours.slice(0, 120) : null,
  };
}
