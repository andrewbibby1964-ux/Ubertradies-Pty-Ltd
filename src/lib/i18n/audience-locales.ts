import type { LocaleCode } from "./locales";
import type { AudienceMessageKey } from "./audience-en";
import { audienceEn } from "./audience-en";
import es from "./audience-packs/es.json" with { type: "json" };
import fr from "./audience-packs/fr.json" with { type: "json" };
import de from "./audience-packs/de.json" with { type: "json" };
import pt from "./audience-packs/pt.json" with { type: "json" };
import it from "./audience-packs/it.json" with { type: "json" };
import nl from "./audience-packs/nl.json" with { type: "json" };
import pl from "./audience-packs/pl.json" with { type: "json" };
import tr from "./audience-packs/tr.json" with { type: "json" };
import ar from "./audience-packs/ar.json" with { type: "json" };
import hi from "./audience-packs/hi.json" with { type: "json" };
import zhHans from "./audience-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./audience-packs/zh-Hant.json" with { type: "json" };
import ja from "./audience-packs/ja.json" with { type: "json" };
import ko from "./audience-packs/ko.json" with { type: "json" };
import vi from "./audience-packs/vi.json" with { type: "json" };
import id from "./audience-packs/id.json" with { type: "json" };
import th from "./audience-packs/th.json" with { type: "json" };
import fil from "./audience-packs/fil.json" with { type: "json" };
import ru from "./audience-packs/ru.json" with { type: "json" };
import uk from "./audience-packs/uk.json" with { type: "json" };
import sw from "./audience-packs/sw.json" with { type: "json" };
import he from "./audience-packs/he.json" with { type: "json" };
import ur from "./audience-packs/ur.json" with { type: "json" };

type AudienceDict = Record<AudienceMessageKey, string>;

function pack(values: Record<string, string>): AudienceDict {
  const next = { ...audienceEn } as AudienceDict;
  for (const key of Object.keys(audienceEn) as AudienceMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const audienceDictionaries: Record<Exclude<LocaleCode, "en">, AudienceDict> = {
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
