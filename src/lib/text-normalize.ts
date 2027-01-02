const ZERO_WIDTH = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g;
const UNICODE_SPACES = /[\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g;

/** NFKC, strip zero-width/format marks, and map every Unicode space to a plain space. */
export function normalizeForMatch(value: string): string {
  return value.normalize("NFKC").replace(ZERO_WIDTH, "").replace(UNICODE_SPACES, " ").replace(/\s+/g, " ");
}

export function normalizeMultilineForMatch(value: string): string {
  return value
    .normalize("NFKC")
    .replace(ZERO_WIDTH, "")
    .replace(UNICODE_SPACES, " ")
    .replace(/\r\n/g, "\n");
}
