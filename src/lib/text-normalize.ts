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

/** NFKC, strip zero-width/format marks, fold Unicode digits, and map every Unicode space to a plain space. Combining marks stay in place so Hindi and Thai text is unchanged. */
export function normalizeForMatch(value: string): string {
  return foldUnicodeDigits(value.normalize("NFKC").replace(ZERO_WIDTH, "").replace(UNICODE_SPACES, " ")).replace(/\s+/g, " ");
}

export function normalizeMultilineForMatch(value: string): string {
  return foldUnicodeDigits(
    value
      .normalize("NFKC")
      .replace(ZERO_WIDTH, "")
      .replace(UNICODE_SPACES, " ")
      .replace(/\r\n/g, "\n"),
  );
}

/** Match-only view that drops combining marks so they cannot split a phone number or email. */
export function contactMatchView(display: string): { text: string; starts: number[]; ends: number[] } {
  let text = "";
  const starts: number[] = [];
  const ends: number[] = [];
  for (let i = 0; i < display.length; ) {
    const code = display.codePointAt(i);
    if (code == null) break;
    const ch = String.fromCodePoint(code);
    const next = i + ch.length;
    if (!/\p{M}/u.test(ch)) {
      text += ch;
      // Map every UTF-16 code unit so emoji and other supplementary characters do not shift later match offsets.
      for (let unit = 0; unit < ch.length; unit += 1) {
        starts.push(i);
        ends.push(next);
      }
    }
    i = next;
  }
  return { text, starts, ends };
}
