import { SITE_URL } from "./seo";

export function tradieProfileUrl(tradieId: string): string {
  return `${SITE_URL}/tradies/${tradieId}`;
}

export function tradieBadgeSvgUrl(tradieId: string): string {
  return `${SITE_URL}/api/tradies/${tradieId}/badge.svg`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function tradieBadgeHtml(tradieId: string, businessName: string): string {
  const profile = tradieProfileUrl(tradieId);
  const badge = tradieBadgeSvgUrl(tradieId);
  const safeName = escapeXml(businessName);
  return `<a href="${profile}" rel="noopener noreferrer"><img src="${badge}" alt="${safeName} on Uber Tradies" width="220" height="48" /></a>`;
}

export function tradieBadgeSvg(businessName: string): string {
  const safeName = escapeXml(businessName.replace(/<[^>]*>/g, "").slice(0, 28));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="220" height="48" viewBox="0 0 220 48" role="img" aria-label="${safeName} on Uber Tradies">
  <rect width="220" height="48" rx="10" fill="#1b5e45"/>
  <text x="14" y="20" fill="#f4efe6" font-family="Arial, sans-serif" font-size="11">Listed on</text>
  <text x="14" y="36" fill="#ffffff" font-family="Arial, sans-serif" font-size="14" font-weight="700">Uber Tradies</text>
  <text x="128" y="30" fill="#f4efe6" font-family="Arial, sans-serif" font-size="10">${safeName}</text>
</svg>`;
}
