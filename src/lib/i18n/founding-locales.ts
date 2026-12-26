import type { LocaleCode } from "./locales";
import type { FoundingMessageKey } from "./founding-en";
import { foundingEn } from "./founding-en";
import es from "./founding-packs/es.json" with { type: "json" };
import fr from "./founding-packs/fr.json" with { type: "json" };
import de from "./founding-packs/de.json" with { type: "json" };
import pt from "./founding-packs/pt.json" with { type: "json" };
import it from "./founding-packs/it.json" with { type: "json" };
import nl from "./founding-packs/nl.json" with { type: "json" };
import pl from "./founding-packs/pl.json" with { type: "json" };
import tr from "./founding-packs/tr.json" with { type: "json" };
import ar from "./founding-packs/ar.json" with { type: "json" };
import hi from "./founding-packs/hi.json" with { type: "json" };
import zhHans from "./founding-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./founding-packs/zh-Hant.json" with { type: "json" };
import ja from "./founding-packs/ja.json" with { type: "json" };
import ko from "./founding-packs/ko.json" with { type: "json" };
import vi from "./founding-packs/vi.json" with { type: "json" };
import id from "./founding-packs/id.json" with { type: "json" };
import th from "./founding-packs/th.json" with { type: "json" };
import fil from "./founding-packs/fil.json" with { type: "json" };
import ru from "./founding-packs/ru.json" with { type: "json" };
import uk from "./founding-packs/uk.json" with { type: "json" };
import sw from "./founding-packs/sw.json" with { type: "json" };
import he from "./founding-packs/he.json" with { type: "json" };
import ur from "./founding-packs/ur.json" with { type: "json" };

type FoundingDict = Record<FoundingMessageKey, string>;

function pack(values: Record<string, string>): FoundingDict {
  const next = { ...foundingEn } as FoundingDict;
  for (const key of Object.keys(foundingEn) as FoundingMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const foundingDictionaries: Record<Exclude<LocaleCode, "en">, FoundingDict> = {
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
