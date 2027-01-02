import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LOCALES } from "../i18n/locales.ts";
import { getDictionary, en } from "../i18n/dictionaries.ts";
import { voiceEn } from "../i18n/voice-en.ts";
import { SPEECH_LOCALES, allSpeechLocalesMapped, speechLocaleFor } from "./speech-locales.ts";
import {
  detectLanguageSwitch,
  extractLocation,
  extractTrade,
  localizeVoiceResult,
  routeVoiceCommand,
  routeVoiceDestination,
} from "./intent-router.ts";

describe("Voice speech locales", () => {
  it("maps every supported site language to a BCP-47 speech tag", () => {
    assert.equal(LOCALES.length, 24);
    assert.equal(allSpeechLocalesMapped(), true);
    assert.equal(speechLocaleFor("en"), "en-AU");
    assert.equal(speechLocaleFor("es"), "es-ES");
    assert.equal(speechLocaleFor("fr"), "fr-FR");
    assert.equal(speechLocaleFor("de"), "de-DE");
    assert.equal(speechLocaleFor("it"), "it-IT");
    assert.equal(speechLocaleFor("pt"), "pt-BR");
    assert.equal(speechLocaleFor("zh-Hans"), "zh-CN");
    assert.equal(speechLocaleFor("zh-Hant"), "zh-TW");
    assert.equal(speechLocaleFor("ja"), "ja-JP");
    assert.equal(speechLocaleFor("ko"), "ko-KR");
    assert.equal(speechLocaleFor("ar"), "ar-SA");
    assert.equal(speechLocaleFor("hi"), "hi-IN");
    for (const locale of LOCALES) {
      assert.match(SPEECH_LOCALES[locale.code], /^[a-z]{2,3}-[A-Z]{2}$/);
      const dictionary = getDictionary(locale.code);
      assert.ok(dictionary.voiceGuideVoiceFallback.includes("{language}"));
      assert.ok(dictionary.voiceGuideVoiceReady.includes("{language}"));
    }
  });
});

describe("Voice Guide translations", () => {
  it("includes every Voice Guide key in all 24 languages", () => {
    const keys = Object.keys(voiceEn) as (keyof typeof voiceEn)[];
    assert.ok(keys.length >= 40);
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of keys) {
        const value = dictionary[key];
        assert.equal(typeof value, "string");
        assert.ok(value.length > 0, `${locale.code} missing ${key}`);
        if (locale.code !== "en") {
          assert.notEqual(value, en[key], `${locale.code} still English for ${key}`);
        }
      }
    }
  });
});

describe("Voice intent router", () => {
  it("routes find, post, register, alerts, pricing, how it works, and recommendations", () => {
    const find = routeVoiceCommand("Find a tradie");
    assert.equal(find.kind, "navigate");
    if (find.kind === "navigate") assert.equal(find.href, "/tradies");

    const post = routeVoiceCommand("Post a job");
    assert.equal(post.kind, "navigate");
    if (post.kind === "navigate") assert.equal(post.href, "/jobs/new");

    const register = routeVoiceCommand("Register as a tradie");
    assert.equal(register.kind, "navigate");
    if (register.kind === "navigate") assert.equal(register.href, "/register?role=provider");

    const customer = routeVoiceCommand("Register as a customer");
    assert.equal(customer.kind, "navigate");
    if (customer.kind === "navigate") assert.equal(customer.href, "/register?role=customer");

    const alerts = routeVoiceCommand("Job alerts");
    assert.equal(alerts.kind, "navigate");
    if (alerts.kind === "navigate") assert.equal(alerts.href, "/tradie/profile#job-alerts");

    const pricing = routeVoiceCommand("Pricing and payments");
    assert.equal(pricing.kind, "navigate");
    if (pricing.kind === "navigate") assert.equal(pricing.href, "/payments");

    const how = routeVoiceCommand("How it works");
    assert.equal(how.kind, "navigate");
    if (how.kind === "navigate") assert.equal(how.href, "/how-it-works");

    const recommendations = routeVoiceCommand("Show recommendations");
    assert.equal(recommendations.kind, "navigate");
    if (recommendations.kind === "navigate") assert.equal(recommendations.href, "/recommendations");
  });

  it("extracts trade and location for directory search", () => {
    assert.equal(extractTrade("I need a plumber in Sydney"), "plumbing");
    assert.equal(extractLocation("I need a plumber in Sydney"), "Sydney");
    const plumber = routeVoiceCommand("I need a plumber in Sydney");
    assert.equal(plumber.kind, "navigate");
    if (plumber.kind === "navigate") {
      assert.equal(plumber.trade, "plumbing");
      assert.equal(plumber.location, "Sydney");
      assert.equal(plumber.href, "/tradies?trade=plumbing&region=Sydney");
    }

    const electrician = routeVoiceCommand("find an electrician in Newcastle");
    assert.equal(electrician.kind, "navigate");
    if (electrician.kind === "navigate") {
      assert.equal(electrician.href, "/tradies?trade=electrical&region=Newcastle");
    }
  });

  it("routes multilingual find, post, and register phrases", () => {
    const spanish = routeVoiceCommand("Necesito un fontanero en Sydney", "es");
    assert.equal(spanish.kind, "navigate");
    if (spanish.kind === "navigate") {
      assert.equal(spanish.href, "/tradies?trade=plumbing&region=Sydney");
      const localized = localizeVoiceResult(spanish, "es");
      assert.equal(localized.spokenKey, "voiceSpeakFindTradeLocation");
      assert.notEqual(localized.spokenVars?.trade, "Plumbing");
    }

    const french = routeVoiceCommand("publier un travail", "fr");
    assert.equal(french.kind, "navigate");
    if (french.kind === "navigate") assert.equal(french.href, "/jobs/new");

    const arabic = routeVoiceCommand("سجل كحرفي", "ar");
    assert.equal(arabic.kind, "navigate");
    if (arabic.kind === "navigate") assert.equal(arabic.href, "/register?role=provider");
  });

  it("switches language from spoken commands", () => {
    assert.equal(detectLanguageSwitch("switch to Spanish"), "es");
    assert.equal(detectLanguageSwitch("speak Arabic"), "ar");
    assert.equal(detectLanguageSwitch("Cambiar a español"), "es");
    assert.equal(detectLanguageSwitch("parler français"), "fr");
    const switched = routeVoiceCommand("switch to Spanish");
    assert.equal(switched.kind, "language");
    if (switched.kind === "language") {
      assert.equal(switched.locale, "es");
      assert.equal(switched.spokenVars.language, "Español");
    }
  });

  it("does not treat a trade request as a language switch", () => {
    const result = routeVoiceCommand("I need a Spanish plumber in Sydney");
    assert.equal(result.kind, "navigate");
    if (result.kind === "navigate") {
      assert.equal(result.destination, "find");
      assert.equal(result.trade, "plumbing");
    }
  });

  it("returns Administration contact details without the Gmail mailbox addresses", () => {
    const contact = routeVoiceCommand("Contact Dennis Cue");
    assert.equal(contact.kind, "contact");
    if (contact.kind === "contact") {
      assert.equal(contact.href, "/secretary");
      assert.equal(contact.spokenVars.email, "enquiries@ubertradies.org");
      assert.equal(contact.spokenVars.phone, "+61 420 112 731");
      assert.equal(contact.spokenVars.help, "help@ubertradies.org");
      assert.equal(contact.spokenVars.support, "support@ubertradies.org");
      assert.equal(contact.spokenVars.operations, "operations@ubertradies.org");
      assert.equal(contact.spokenVars.admin, "admin@ubertradies.org");
      assert.equal(contact.spokenVars.backup, "andybibby@ubertradies.org");
    }
  });

  it("keeps forbidden Gmail mailbox addresses out of Voice Guide copy", () => {
    const forbidden = ["ubertradies@gmail.com", "ubertradies.org@gmail.com"];
    for (const locale of LOCALES) {
      const dictionary = getDictionary(locale.code);
      for (const key of Object.keys(voiceEn) as (keyof typeof voiceEn)[]) {
        const value = dictionary[key];
        for (const address of forbidden) {
          assert.equal(value.includes(address), false, `${locale.code} ${key} contains ${address}`);
        }
      }
    }
  });

  it("offers closest buttons when the utterance is unclear", () => {
    const unclear = routeVoiceCommand("banana helicopter");
    assert.equal(unclear.kind, "unclear");
    if (unclear.kind === "unclear") {
      assert.ok(unclear.suggestions.length >= 4);
      assert.equal(unclear.spokenKey, "voiceSpeakUnclear");
    }
  });

  it("routes example chips through destination helpers", () => {
    const chip = routeVoiceDestination("pricing");
    assert.equal(chip.kind, "navigate");
    if (chip.kind === "navigate") assert.equal(chip.href, "/payments");
  });

  it("routes home and back", () => {
    const home = routeVoiceCommand("go home");
    assert.equal(home.kind, "navigate");
    if (home.kind === "navigate") assert.equal(home.href, "/");
    const back = routeVoiceCommand("go back");
    assert.equal(back.kind, "back");
  });
});
