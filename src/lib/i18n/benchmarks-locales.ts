import type { LocaleCode } from "./locales";
import type { BenchmarksMessageKey } from "./benchmarks-en";
import { benchmarksEn } from "./benchmarks-en";
import es from "./benchmarks-packs/es.json" with { type: "json" };
import fr from "./benchmarks-packs/fr.json" with { type: "json" };
import de from "./benchmarks-packs/de.json" with { type: "json" };
import pt from "./benchmarks-packs/pt.json" with { type: "json" };
import it from "./benchmarks-packs/it.json" with { type: "json" };
import nl from "./benchmarks-packs/nl.json" with { type: "json" };
import pl from "./benchmarks-packs/pl.json" with { type: "json" };
import tr from "./benchmarks-packs/tr.json" with { type: "json" };
import ar from "./benchmarks-packs/ar.json" with { type: "json" };
import hi from "./benchmarks-packs/hi.json" with { type: "json" };
import zhHans from "./benchmarks-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./benchmarks-packs/zh-Hant.json" with { type: "json" };
import ja from "./benchmarks-packs/ja.json" with { type: "json" };
import ko from "./benchmarks-packs/ko.json" with { type: "json" };
import vi from "./benchmarks-packs/vi.json" with { type: "json" };
import id from "./benchmarks-packs/id.json" with { type: "json" };
import th from "./benchmarks-packs/th.json" with { type: "json" };
import fil from "./benchmarks-packs/fil.json" with { type: "json" };
import ru from "./benchmarks-packs/ru.json" with { type: "json" };
import uk from "./benchmarks-packs/uk.json" with { type: "json" };
import sw from "./benchmarks-packs/sw.json" with { type: "json" };
import he from "./benchmarks-packs/he.json" with { type: "json" };
import ur from "./benchmarks-packs/ur.json" with { type: "json" };

type BenchmarksDict = Record<BenchmarksMessageKey, string>;

function pack(values: Record<string, string>): BenchmarksDict {
  const next = { ...benchmarksEn } as BenchmarksDict;
  for (const key of Object.keys(benchmarksEn) as BenchmarksMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const benchmarksDictionaries: Record<Exclude<LocaleCode, "en">, BenchmarksDict> = {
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
