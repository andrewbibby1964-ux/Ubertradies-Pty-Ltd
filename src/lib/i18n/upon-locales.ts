import type { LocaleCode } from "./locales";
import type { UponMessageKey } from "./upon-en";
import { uponEn } from "./upon-en";
import es from "./upon-packs/es.json" with { type: "json" };
import fr from "./upon-packs/fr.json" with { type: "json" };
import de from "./upon-packs/de.json" with { type: "json" };
import pt from "./upon-packs/pt.json" with { type: "json" };
import it from "./upon-packs/it.json" with { type: "json" };
import nl from "./upon-packs/nl.json" with { type: "json" };
import pl from "./upon-packs/pl.json" with { type: "json" };
import tr from "./upon-packs/tr.json" with { type: "json" };
import ar from "./upon-packs/ar.json" with { type: "json" };
import hi from "./upon-packs/hi.json" with { type: "json" };
import zhHans from "./upon-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./upon-packs/zh-Hant.json" with { type: "json" };
import ja from "./upon-packs/ja.json" with { type: "json" };
import ko from "./upon-packs/ko.json" with { type: "json" };
import vi from "./upon-packs/vi.json" with { type: "json" };
import id from "./upon-packs/id.json" with { type: "json" };
import th from "./upon-packs/th.json" with { type: "json" };
import fil from "./upon-packs/fil.json" with { type: "json" };
import ru from "./upon-packs/ru.json" with { type: "json" };
import uk from "./upon-packs/uk.json" with { type: "json" };
import sw from "./upon-packs/sw.json" with { type: "json" };
import he from "./upon-packs/he.json" with { type: "json" };
import ur from "./upon-packs/ur.json" with { type: "json" };

type UponDict = Record<UponMessageKey, string>;

function pack(values: Record<string, string>): UponDict {
  const next = { ...uponEn } as UponDict;
  for (const key of Object.keys(uponEn) as UponMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const uponDictionaries: Record<Exclude<LocaleCode, "en">, UponDict> = {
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
