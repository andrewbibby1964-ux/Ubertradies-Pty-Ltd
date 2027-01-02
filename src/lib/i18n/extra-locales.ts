import type { LocaleCode } from "./locales";
import type { ExtraMessageKey } from "./extra-en";
import { extraEn } from "./extra-en";
import es from "./packs/es.json" with { type: "json" };
import fr from "./packs/fr.json" with { type: "json" };
import de from "./packs/de.json" with { type: "json" };
import pt from "./packs/pt.json" with { type: "json" };
import it from "./packs/it.json" with { type: "json" };
import nl from "./packs/nl.json" with { type: "json" };
import pl from "./packs/pl.json" with { type: "json" };
import tr from "./packs/tr.json" with { type: "json" };
import ar from "./packs/ar.json" with { type: "json" };
import hi from "./packs/hi.json" with { type: "json" };
import zhHans from "./packs/zh-Hans.json" with { type: "json" };
import zhHant from "./packs/zh-Hant.json" with { type: "json" };
import ja from "./packs/ja.json" with { type: "json" };
import ko from "./packs/ko.json" with { type: "json" };
import vi from "./packs/vi.json" with { type: "json" };
import id from "./packs/id.json" with { type: "json" };
import th from "./packs/th.json" with { type: "json" };
import fil from "./packs/fil.json" with { type: "json" };
import ru from "./packs/ru.json" with { type: "json" };
import uk from "./packs/uk.json" with { type: "json" };
import sw from "./packs/sw.json" with { type: "json" };
import he from "./packs/he.json" with { type: "json" };
import ur from "./packs/ur.json" with { type: "json" };

type ExtraDict = Record<ExtraMessageKey, string>;

const KEYS = Object.keys(extraEn) as ExtraMessageKey[];

function pack(values: string[]): ExtraDict {
  if (values.length !== KEYS.length) {
    throw new Error(`Expected ${KEYS.length} translations, received ${values.length}`);
  }
  return Object.fromEntries(KEYS.map((key, index) => [key, values[index]])) as ExtraDict;
}

export const extraDictionaries: Record<Exclude<LocaleCode, "en">, ExtraDict> = {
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
