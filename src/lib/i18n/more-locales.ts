import type { LocaleCode } from "./locales";
import type { MoreMessageKey } from "./more-en";
import { moreEn } from "./more-en";
import es from "./more-packs/es.json" with { type: "json" };
import fr from "./more-packs/fr.json" with { type: "json" };
import de from "./more-packs/de.json" with { type: "json" };
import pt from "./more-packs/pt.json" with { type: "json" };
import it from "./more-packs/it.json" with { type: "json" };
import nl from "./more-packs/nl.json" with { type: "json" };
import pl from "./more-packs/pl.json" with { type: "json" };
import tr from "./more-packs/tr.json" with { type: "json" };
import ar from "./more-packs/ar.json" with { type: "json" };
import hi from "./more-packs/hi.json" with { type: "json" };
import zhHans from "./more-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./more-packs/zh-Hant.json" with { type: "json" };
import ja from "./more-packs/ja.json" with { type: "json" };
import ko from "./more-packs/ko.json" with { type: "json" };
import vi from "./more-packs/vi.json" with { type: "json" };
import id from "./more-packs/id.json" with { type: "json" };
import th from "./more-packs/th.json" with { type: "json" };
import fil from "./more-packs/fil.json" with { type: "json" };
import ru from "./more-packs/ru.json" with { type: "json" };
import uk from "./more-packs/uk.json" with { type: "json" };
import sw from "./more-packs/sw.json" with { type: "json" };
import he from "./more-packs/he.json" with { type: "json" };
import ur from "./more-packs/ur.json" with { type: "json" };

type MoreDict = Record<MoreMessageKey, string>;

function pack(values: Record<string, string>): MoreDict {
  const next = { ...moreEn } as MoreDict;
  for (const key of Object.keys(moreEn) as MoreMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const moreDictionaries: Record<Exclude<LocaleCode, "en">, MoreDict> = {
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
