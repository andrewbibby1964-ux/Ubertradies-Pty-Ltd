const ZERO_WIDTH = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g;
const UNICODE_SPACES = /[\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g;

function foldUnicodeDigits(value: string): string {
  return value.replace(/\p{Nd}/gu, (digit) => {
    if (digit >= "0" && digit <= "9") return digit;
    const code = digit.codePointAt(0);
    if (code == null) return digit;
    for (let offset = 0; offset <= 9; offset += 1) {
      const start = code - offset;
      const zero = String.fromCodePoint(start);
      const before = start > 0 ? String.fromCodePoint(start - 1) : "";
      if (/\p{Nd}/u.test(zero) && !/\p{Nd}/u.test(before)) return String(offset);
    }
    return digit;
  });
}

const COMBINING_MARKS = /\p{M}/gu;

/** NFKC, strip zero-width/format marks and combining marks, fold Unicode digits, and map every Unicode space to a plain space. */
export function normalizeForMatch(value: string): string {
  return foldUnicodeDigits(
    value.normalize("NFKC").replace(ZERO_WIDTH, "").replace(COMBINING_MARKS, "").replace(UNICODE_SPACES, " "),
  ).replace(/\s+/g, " ");
}

export function normalizeMultilineForMatch(value: string): string {
  return foldUnicodeDigits(
    value
      .normalize("NFKC")
      .replace(ZERO_WIDTH, "")
      .replace(COMBINING_MARKS, "")
      .replace(UNICODE_SPACES, " ")
      .replace(/\r\n/g, "\n"),
  );
}
