import type { LocaleCode } from "./locales";
import type { VoiceMessageKey } from "./voice-en";
import { voiceEn } from "./voice-en";
import es from "./voice-packs/es.json" with { type: "json" };
import fr from "./voice-packs/fr.json" with { type: "json" };
import de from "./voice-packs/de.json" with { type: "json" };
import pt from "./voice-packs/pt.json" with { type: "json" };
import it from "./voice-packs/it.json" with { type: "json" };
import nl from "./voice-packs/nl.json" with { type: "json" };
import pl from "./voice-packs/pl.json" with { type: "json" };
import tr from "./voice-packs/tr.json" with { type: "json" };
import ar from "./voice-packs/ar.json" with { type: "json" };
import hi from "./voice-packs/hi.json" with { type: "json" };
import zhHans from "./voice-packs/zh-Hans.json" with { type: "json" };
import zhHant from "./voice-packs/zh-Hant.json" with { type: "json" };
import ja from "./voice-packs/ja.json" with { type: "json" };
import ko from "./voice-packs/ko.json" with { type: "json" };
import vi from "./voice-packs/vi.json" with { type: "json" };
import id from "./voice-packs/id.json" with { type: "json" };
import th from "./voice-packs/th.json" with { type: "json" };
import fil from "./voice-packs/fil.json" with { type: "json" };
import ru from "./voice-packs/ru.json" with { type: "json" };
import uk from "./voice-packs/uk.json" with { type: "json" };
import sw from "./voice-packs/sw.json" with { type: "json" };
import he from "./voice-packs/he.json" with { type: "json" };
import ur from "./voice-packs/ur.json" with { type: "json" };

type VoiceDict = Record<VoiceMessageKey, string>;

function pack(values: Record<string, string>): VoiceDict {
  const next = { ...voiceEn } as VoiceDict;
  for (const key of Object.keys(voiceEn) as VoiceMessageKey[]) {
    if (typeof values[key] === "string" && values[key].trim()) next[key] = values[key];
  }
  return next;
}

export const voiceDictionaries: Record<Exclude<LocaleCode, "en">, VoiceDict> = {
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
