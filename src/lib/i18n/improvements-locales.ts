import type { LocaleCode } from "./locales";
import type { ImprovementsMessageKey } from "./improvements-en";
import { improvementsEn } from "./improvements-en";
import es from "./improvements-packs/es.json" with { type: "json" };
import fr from "./improvements-packs/fr.json" with { type: "json" };
import de from "./improvements-packs/de.json" with { type: "json" };
import pt from "./improvements-packs/pt.json" with { type: "json" };
import it from "./improvements-packs/it.json" with { type: "json" };
import nl from "./improvements-packs/nl.json" with { type: "json" };
import pl from "./improvements-packs/pl.json" with { type: "json" };
import tr from "./improvements-packs/tr.json" with { type: "json" };
import ar from "./improvements-packs/ar.json" with { type: "json" };
import hi from "./improvements-packs/hi.json" with { type: "json" };
import zhHans from "./improvements-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./improvements-packs/zh-Hant.json" with { type: "json" };
import ja from "./improvements-packs/ja.json" with { type: "json" };
import ko from "./improvements-packs/ko.json" with { type: "json" };
import vi from "./improvements-packs/vi.json" with { type: "json" };
import id from "./improvements-packs/id.json" with { type: "json" };
import th from "./improvements-packs/th.json" with { type: "json" };
import fil from "./improvements-packs/fil.json" with { type: "json" };
import ru from "./improvements-packs/ru.json" with { type: "json" };
import uk from "./improvements-packs/uk.json" with { type: "json" };
import sw from "./improvements-packs/sw.json" with { type: "json" };
import he from "./improvements-packs/he.json" with { type: "json" };
import ur from "./improvements-packs/ur.json" with { type: "json" };

type ImprovementsDict = Record<ImprovementsMessageKey, string>;

/** Newer homepage keys reuse an existing translation with the same meaning instead of showing English. */
const TRANSLATED_EQUIVALENTS: Partial<Record<ImprovementsMessageKey, ImprovementsMessageKey>> = {
  homeDirectSubline: "homeMarketplaceTagline",
  homeWhatDoYouNeed: "homeNeedJobKicker",
  homeSearchTradePlaceholder: "homeSearchTradeSkill",
  homeSearchSuburbPlaceholder: "homeSearchLocationPlaceholder",
  homeFindATradie: "homeFindProfessional",
  homeRegisterBusiness: "homeRegisterFree",
  homeRecruitTitle: "homeRegisterFree",
  homeRecruitLead: "homeRegisterFreeBody",
};

function pack(values: Record<string, string>): ImprovementsDict {
  const next = { ...improvementsEn } as ImprovementsDict;
  for (const key of Object.keys(improvementsEn) as ImprovementsMessageKey[]) {
    const value = values[key] ?? values[TRANSLATED_EQUIVALENTS[key] ?? key];
    if (typeof value === "string" && value.trim()) next[key] = value;
  }
  return next;
}

export const improvementsDictionaries: Record<Exclude<LocaleCode, "en">, ImprovementsDict> = {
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
