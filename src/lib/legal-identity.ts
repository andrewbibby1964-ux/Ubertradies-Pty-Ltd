import { isNotApplicable } from "./credentials";
import { LEGAL_REQUIREMENTS } from "./legal-requirements";

const ABN_WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19] as const;

export function abnDigits(value: string | null | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}

export function looksLikeAbn(value: string | null | undefined): boolean {
  const raw = (value ?? "").trim();
  if (!raw || isNotApplicable(raw)) return false;
  return /^[\d\s]+$/.test(raw) && abnDigits(raw).length === 11;
}

export function isValidAbn(value: string | null | undefined): boolean {
  // Another kind of number, such as "NZBN 72 702 459 256", is not an ABN even when its digits add up.
  if (!/^(ABN[\s:]*)?\d[\d\s.-]*$/i.test((value ?? "").trim())) return false;
  const digits = abnDigits(value);
  if (digits.length !== 11) return false;
  const numbers = digits.split("").map((digit) => Number(digit));
  numbers[0] -= 1;
  const sum = numbers.reduce((total, digit, index) => total + digit * ABN_WEIGHTS[index], 0);
  return sum % 89 === 0;
}

/** Other countries also use 11-digit identifiers, so the ABN checksum applies only to a business in Australia. */
export function isMistypedAbn(value: string | null | undefined, country: string | null | undefined): boolean {
  return (!country || country === "Australia") && looksLikeAbn(value) && !isValidAbn(value);
}

export function abrLookupUrl(value: string | null | undefined): string | null {
  if (!isValidAbn(value)) return null;
  return `https://abr.business.gov.au/ABN/View?abn=${abnDigits(value)}`;
}

export function officialRegisterLinks(trades: readonly string[]): { label: string; href: string }[] {
  const seen = new Set<string>();
  const links: { label: string; href: string }[] = [];
  for (const trade of trades) {
    const requirement = LEGAL_REQUIREMENTS.find((item) => item.slug === trade);
    if (!requirement || seen.has(requirement.sourceHref)) continue;
    seen.add(requirement.sourceHref);
    links.push({ label: requirement.sourceLabel, href: requirement.sourceHref });
  }
  return links;
}
