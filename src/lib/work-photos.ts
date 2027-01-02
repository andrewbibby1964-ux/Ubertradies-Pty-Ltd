import { normalizeForMatch } from "./text-normalize";

export const MAX_WORK_PAIRS = 6;
export const WORK_CAPTION_MAX = 160;

function normalizeCaptionText(value: string): string {
  return normalizeForMatch(value);
}

const CAPTION_INPUT_MAX = 400;
const STREET_SUFFIXES = new Set([
  "street",
  "st",
  "road",
  "rd",
  "avenue",
  "ave",
  "drive",
  "dr",
  "court",
  "ct",
  "parade",
  "pde",
  "crescent",
  "cres",
  "lane",
  "ln",
  "way",
  "boulevard",
  "blvd",
  "terrace",
  "tce",
  "circuit",
  "cct",
  "highway",
  "hwy",
]);

function isAsciiLetter(ch: string): boolean {
  return (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z");
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

function isCombiningMark(ch: string): boolean {
  return /\p{M}/u.test(ch);
}

function isEmailLocalChar(ch: string): boolean {
  return isAsciiLetter(ch) || isDigit(ch) || ch === "." || ch === "_" || ch === "%" || ch === "+" || ch === "-";
}

function isEmailDomainChar(ch: string): boolean {
  return isAsciiLetter(ch) || isDigit(ch) || ch === "." || ch === "-";
}

function stripTagsLinear(value: string): string {
  let out = "";
  let i = 0;
  while (i < value.length) {
    const ch = value[i] ?? "";
    if (ch === "<") {
      const close = value.indexOf(">", i + 1);
      out += " ";
      i = close === -1 ? value.length : close + 1;
      continue;
    }
    if (ch === ">") {
      out += " ";
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function collapseWhitespace(value: string): string {
  let out = "";
  let pendingSpace = false;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i] ?? "";
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f") {
      pendingSpace = out.length > 0;
      continue;
    }
    if (pendingSpace) out += " ";
    pendingSpace = false;
    out += ch;
  }
  return out;
}

function redactEmails(value: string): string {
  let out = "";
  let i = 0;
  while (i < value.length) {
    const at = value.indexOf("@", i);
    if (at === -1) {
      out += value.slice(i);
      break;
    }
    let start = at;
    while (start > i && isEmailLocalChar(value[start - 1] ?? "") && at - start < 64) start -= 1;
    let end = at + 1;
    let sawDot = false;
    let tld = 0;
    while (end < value.length && isEmailDomainChar(value[end] ?? "") && end - (at + 1) < 190) {
      if (value[end] === ".") {
        sawDot = true;
        tld = 0;
      } else if (sawDot && isAsciiLetter(value[end] ?? "")) {
        tld += 1;
      } else if (sawDot) {
        break;
      }
      end += 1;
    }
    while (end > at + 1 && value[end - 1] === ".") end -= 1;
    const domain = value.slice(at + 1, end);
    const lastDot = domain.lastIndexOf(".");
    const tldLabel = lastDot === -1 ? "" : domain.slice(lastDot + 1);
    let tldLetters = tldLabel.length >= 2 && tldLabel.length <= 24;
    for (let n = 0; n < tldLabel.length; n += 1) {
      if (!isAsciiLetter(tldLabel[n] ?? "")) tldLetters = false;
    }
    const localLen = at - start;
    if (localLen >= 1 && lastDot > 0 && tldLetters) {
      out += value.slice(i, start);
      out += "[contact hidden]";
      i = end;
      continue;
    }
    out += value.slice(i, at + 1);
    i = at + 1;
  }
  return out;
}

function redactPhones(value: string): string {
  let out = "";
  let i = 0;
  while (i < value.length) {
    const ch = value[i] ?? "";
    const next = value[i + 1] ?? "";
    const startsPhone =
      isDigit(ch) ||
      ((ch === "+" || ch === "(") && (isDigit(next) || next === " " || next === "("));
    if (!startsPhone) {
      out += ch;
      i += 1;
      continue;
    }
    let end = i;
    let digits = 0;
    while (end < value.length && end - i < 24 && digits < 15) {
      const current = value[end] ?? "";
      if (isDigit(current)) {
        digits += 1;
        end += 1;
        continue;
      }
      if (isCombiningMark(current)) {
        end += 1;
        continue;
      }
      if (current === "+" || current === "(" || current === ")" || current === "." || current === "-") {
        end += 1;
        continue;
      }
      if (current === " ") {
        let look = end + 1;
        while (
          look < value.length &&
          (value[look] === " " ||
            value[look] === "(" ||
            value[look] === ")" ||
            value[look] === "." ||
            value[look] === "-" ||
            isCombiningMark(value[look] ?? ""))
        ) {
          look += 1;
        }
        if (!isDigit(value[look] ?? "")) break;
        end += 1;
        continue;
      }
      break;
    }
    while (end > i && !isDigit(value[end - 1] ?? "")) end -= 1;
    if (digits >= 8 && digits <= 15 && end - i >= 8) {
      out += "[contact hidden]";
      i = end;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function tokenCore(token: string): string {
  let start = 0;
  let end = token.length;
  while (start < end && !isAsciiLetter(token[start] ?? "") && !isDigit(token[start] ?? "")) start += 1;
  while (end > start && !isAsciiLetter(token[end - 1] ?? "") && !isDigit(token[end - 1] ?? "")) end -= 1;
  return token.slice(start, end);
}

function looksLikeStreetNumber(token: string): boolean {
  if (token.length < 1 || token.length > 6) return false;
  let digits = 0;
  for (let i = 0; i < token.length; i += 1) {
    const ch = token[i] ?? "";
    if (isDigit(ch)) {
      digits += 1;
      if (digits > 5) return false;
      continue;
    }
    return i === token.length - 1 && isAsciiLetter(ch) && digits >= 1;
  }
  return digits >= 1;
}

function looksLikeStreetWord(token: string): boolean {
  if (token.length < 2 || token.length > 41) return false;
  if (!isAsciiLetter(token[0] ?? "")) return false;
  for (let i = 1; i < token.length; i += 1) {
    const ch = token[i] ?? "";
    if (isAsciiLetter(ch) || ch === "." || ch === "'" || ch === "-") continue;
    return false;
  }
  return true;
}

function redactAddresses(value: string): string {
  const tokens = value.split(" ");
  const hidden = new Array<boolean>(tokens.length).fill(false);
  for (let i = 0; i < tokens.length; i += 1) {
    if (!looksLikeStreetNumber(tokenCore(tokens[i] ?? ""))) continue;
    for (let words = 1; words <= 4; words += 1) {
      const suffixIndex = i + words + 1;
      if (suffixIndex >= tokens.length) break;
      let namesOk = true;
      for (let n = 1; n <= words; n += 1) {
        if (!looksLikeStreetWord(tokenCore(tokens[i + n] ?? ""))) {
          namesOk = false;
          break;
        }
      }
      if (!namesOk) continue;
      const suffix = tokenCore(tokens[suffixIndex] ?? "").toLowerCase();
      if (!STREET_SUFFIXES.has(suffix)) continue;
      for (let n = 0; n <= words + 1; n += 1) hidden[i + n] = true;
      i = suffixIndex;
      break;
    }
  }
  const kept: string[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    if (hidden[i]) {
      if (kept[kept.length - 1] !== "[address hidden]") kept.push("[address hidden]");
      const original = tokens[i] ?? "";
      if (/[.!?]$/.test(original) && i === tokens.length - 1) {
        kept[kept.length - 1] = `${kept[kept.length - 1]}${original.slice(-1)}`;
      }
      continue;
    }
    kept.push(tokens[i] ?? "");
  }
  return kept.join(" ");
}

export function sanitizeWorkCaption(value: unknown, max = WORK_CAPTION_MAX): string {
  if (typeof value !== "string") return "";
  const truncated = value.length > CAPTION_INPUT_MAX;
  const bounded = truncated ? value.slice(0, CAPTION_INPUT_MAX) : value;
  const cleaned = collapseWhitespace(stripTagsLinear(normalizeCaptionText(bounded)));
  let redacted = collapseWhitespace(redactPhones(redactEmails(redactAddresses(cleaned))));
  if (truncated) {
    const lastSpace = redacted.lastIndexOf(" ");
    redacted = lastSpace === -1 ? "" : redacted.slice(0, lastSpace);
  }
  return redacted.slice(0, max);
}

export function captionLooksLikeAddress(value: string): boolean {
  if (typeof value !== "string" || value.length === 0) return false;
  const bounded = value.length > CAPTION_INPUT_MAX ? value.slice(0, CAPTION_INPUT_MAX) : value;
  return redactAddresses(collapseWhitespace(normalizeCaptionText(bounded))).includes("[address hidden]");
}

export type WorkPair = {
  id: string;
  tradie_id: string;
  caption: string;
  before_photo_id: string;
  after_photo_id: string;
  moderation_status: "pending" | "approved" | "rejected" | "hidden";
  created_at: string;
  business_name?: string;
};
