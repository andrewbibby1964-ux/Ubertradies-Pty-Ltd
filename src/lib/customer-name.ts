export function customerFirstName(fullName: string | null | undefined): string {
  const first = (fullName ?? "").trim().split(/\s+/)[0] ?? "";
  const cleaned = first.replace(/[^\p{L}\p{N}'-]/gu, "").slice(0, 40);
  return cleaned || "A customer";
}
