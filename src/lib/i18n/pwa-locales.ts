import type { LocaleCode } from "./locales";
import type { PwaMessageKey } from "./pwa-en";
import { pwaEn } from "./pwa-en";
import es from "./pwa-packs/es.json" with { type: "json" };
import fr from "./pwa-packs/fr.json" with { type: "json" };
import de from "./pwa-packs/de.json" with { type: "json" };
import pt from "./pwa-packs/pt.json" with { type: "json" };
import it from "./pwa-packs/it.json" with { type: "json" };
import nl from "./pwa-packs/nl.json" with { type: "json" };
import pl from "./pwa-packs/pl.json" with { type: "json" };
import tr from "./pwa-packs/tr.json" with { type: "json" };
import ar from "./pwa-packs/ar.json" with { type: "json" };
import hi from "./pwa-packs/hi.json" with { type: "json" };
import zhHans from "./pwa-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./pwa-packs/zh-Hant.json" with { type: "json" };
import ja from "./pwa-packs/ja.json" with { type: "json" };
import ko from "./pwa-packs/ko.json" with { type: "json" };
import vi from "./pwa-packs/vi.json" with { type: "json" };
import id from "./pwa-packs/id.json" with { type: "json" };
import th from "./pwa-packs/th.json" with { type: "json" };
import fil from "./pwa-packs/fil.json" with { type: "json" };
import ru from "./pwa-packs/ru.json" with { type: "json" };
import uk from "./pwa-packs/uk.json" with { type: "json" };
import sw from "./pwa-packs/sw.json" with { type: "json" };
import he from "./pwa-packs/he.json" with { type: "json" };
import ur from "./pwa-packs/ur.json" with { type: "json" };

type PwaDict = Record<PwaMessageKey, string>;

function pack(values: Record<string, string>): PwaDict {
  const next = { ...pwaEn } as PwaDict;
  for (const key of Object.keys(pwaEn) as PwaMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const pwaDictionaries: Record<Exclude<LocaleCode, "en">, PwaDict> = {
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
