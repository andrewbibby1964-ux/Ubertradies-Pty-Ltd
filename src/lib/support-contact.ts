const PHONE_ALLOWED = /^[+0-9 ().-]{8,24}$/;

export type SupportContact = {
  phone: string;
  telHref: string;
  hours: string | null;
};

export function supportPhoneFromEnv(value: string | undefined = process.env.NEXT_PUBLIC_SUPPORT_PHONE): string | null {
  const raw = value?.trim() ?? "";
  if (!raw) return null;
  if (!PHONE_ALLOWED.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return raw;
}

export function supportHoursFromEnv(value: string | undefined = process.env.NEXT_PUBLIC_SUPPORT_HOURS): string | null {
  const raw = value?.replace(/\s+/g, " ").trim() ?? "";
  if (!raw) return null;
  return raw.slice(0, 120);
}

export function supportTelHref(phone: string | null): string | null {
  if (!phone) return null;
  const compact = phone.replace(/[^\d+]/g, "");
  if (!compact || compact === "+") return null;
  if (compact.startsWith("+")) {
    const digits = compact.slice(1);
    if (digits.length < 8 || digits.length > 15) return null;
    return `tel:+${digits}`;
  }
  if (compact.length < 8 || compact.length > 15) return null;
  return `tel:${compact}`;
}

export function supportContactFromEnv(
  phoneValue: string | undefined = process.env.NEXT_PUBLIC_SUPPORT_PHONE,
  hoursValue: string | undefined = process.env.NEXT_PUBLIC_SUPPORT_HOURS,
): SupportContact | null {
  const phone = supportPhoneFromEnv(phoneValue);
  const telHref = supportTelHref(phone);
  if (!phone || !telHref) return null;
  return { phone, telHref, hours: supportHoursFromEnv(hoursValue) };
}
