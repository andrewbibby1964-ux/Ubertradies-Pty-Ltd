export function normalizeUtterance(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{N}\s+-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function foldUtterance(value: string): string {
  return normalizeUtterance(value)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ß/g, "ss");
}

export function containsPhrase(haystack: string, phrase: string): boolean {
  const needle = foldUtterance(phrase);
  if (!needle) return false;
  if (haystack === needle) return true;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`, "u");
  if (pattern.test(haystack)) return true;
  if ([...needle].some((char) => char.charCodeAt(0) > 127) && haystack.includes(needle)) return true;
  return false;
}
