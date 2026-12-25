import type { LocaleCode } from "./locales";
import type { PromoMessageKey } from "./promo-en";
import { promoEn } from "./promo-en";
import es from "./promo-packs/es.json" with { type: "json" };
import fr from "./promo-packs/fr.json" with { type: "json" };
import de from "./promo-packs/de.json" with { type: "json" };
import pt from "./promo-packs/pt.json" with { type: "json" };
import it from "./promo-packs/it.json" with { type: "json" };
import nl from "./promo-packs/nl.json" with { type: "json" };
import pl from "./promo-packs/pl.json" with { type: "json" };
import tr from "./promo-packs/tr.json" with { type: "json" };
import ar from "./promo-packs/ar.json" with { type: "json" };
import hi from "./promo-packs/hi.json" with { type: "json" };
import zhHans from "./promo-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./promo-packs/zh-Hant.json" with { type: "json" };
import ja from "./promo-packs/ja.json" with { type: "json" };
import ko from "./promo-packs/ko.json" with { type: "json" };
import vi from "./promo-packs/vi.json" with { type: "json" };
import id from "./promo-packs/id.json" with { type: "json" };
import th from "./promo-packs/th.json" with { type: "json" };
import fil from "./promo-packs/fil.json" with { type: "json" };
import ru from "./promo-packs/ru.json" with { type: "json" };
import uk from "./promo-packs/uk.json" with { type: "json" };
import sw from "./promo-packs/sw.json" with { type: "json" };
import he from "./promo-packs/he.json" with { type: "json" };
import ur from "./promo-packs/ur.json" with { type: "json" };

type PromoDict = Record<PromoMessageKey, string>;

function pack(values: Record<string, string>): PromoDict {
  const next = { ...promoEn } as PromoDict;
  for (const key of Object.keys(promoEn) as PromoMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const promoDictionaries: Record<Exclude<LocaleCode, "en">, PromoDict> = {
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
