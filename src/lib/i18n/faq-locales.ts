import type { LocaleCode } from "./locales";
import type { FaqMessageKey } from "./faq-en";
import { faqEn } from "./faq-en";
import es from "./faq-packs/es.json" with { type: "json" };
import fr from "./faq-packs/fr.json" with { type: "json" };
import de from "./faq-packs/de.json" with { type: "json" };
import pt from "./faq-packs/pt.json" with { type: "json" };
import it from "./faq-packs/it.json" with { type: "json" };
import nl from "./faq-packs/nl.json" with { type: "json" };
import pl from "./faq-packs/pl.json" with { type: "json" };
import tr from "./faq-packs/tr.json" with { type: "json" };
import ar from "./faq-packs/ar.json" with { type: "json" };
import hi from "./faq-packs/hi.json" with { type: "json" };
import zhHans from "./faq-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./faq-packs/zh-Hant.json" with { type: "json" };
import ja from "./faq-packs/ja.json" with { type: "json" };
import ko from "./faq-packs/ko.json" with { type: "json" };
import vi from "./faq-packs/vi.json" with { type: "json" };
import id from "./faq-packs/id.json" with { type: "json" };
import th from "./faq-packs/th.json" with { type: "json" };
import fil from "./faq-packs/fil.json" with { type: "json" };
import ru from "./faq-packs/ru.json" with { type: "json" };
import uk from "./faq-packs/uk.json" with { type: "json" };
import sw from "./faq-packs/sw.json" with { type: "json" };
import he from "./faq-packs/he.json" with { type: "json" };
import ur from "./faq-packs/ur.json" with { type: "json" };

type FaqDict = Record<FaqMessageKey, string>;

function pack(values: Record<string, string>): FaqDict {
  const next = { ...faqEn } as FaqDict;
  for (const key of Object.keys(faqEn) as FaqMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const faqDictionaries: Record<Exclude<LocaleCode, "en">, FaqDict> = {
  es: pack(es),
  fr: pack(fr),
  de: pack(de),
  pt: pack(pt),
  it: pack(it),
  nl: pack(nl),
  pl: pack(pl),
  tr: pack(tr),
  ar: pack(ar),
  hi: pack(hi),
  "zh-Hans": pack(zhHans),
  "zh-Hant": pack(zhHant),
  ja: pack(ja),
  ko: pack(ko),
  vi: pack(vi),
  id: pack(id),
  th: pack(th),
  fil: pack(fil),
  ru: pack(ru),
  uk: pack(uk),
  sw: pack(sw),
  he: pack(he),
  ur: pack(ur),
};
