import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { jobCurrency } from "./format.ts";
import { describe, it } from "node:test";
import {
  AUSTRALIAN_REGIONS,
  AUSTRALIAN_STATES,
  CURRENT_LAUNCH_PHASE,
  LIVE_COUNTRIES,
  LIVE_REGIONS,
  NEW_ZEALAND_REGIONS,
  PUBLIC_ROADMAP,
  currencyForRegion,
  isActiveRegion,
  isHeldRegion,
  launchSequenceCopy,
  regionsForCountry,
  serviceAreaCountry,
  sharedCurrencyPlace,
  stripeCurrencyForRegion,
} from "./constants.ts";
import {
  LICENSING_CAVEAT,
  LIVE_MARKETPLACE_NOTICE,
  OPERATOR,
  SECRETARY,
  WORLDWIDE_LISTING_MODELS_NOTICE,
  secretaryPronoun,
} from "./entity.ts";
import { PATHWAYS } from "./pathways.ts";
import { answerSecretary } from "./secretary.ts";
import { isUuid } from "./validate.ts";
import { CLARITY_CARDS, READINESS_CHECKS, READINESS_PILLARS, completedReadinessCount, emptyReadinessState } from "./readiness.ts";
import {
  FOUR_STEP_ROUTE,
  OCCUPATION_FAMILIES,
  PLATFORM_LIMITS,
  SKILL_STAGES,
  STARTING_POINTS,
} from "./roadmap.ts";

describe("Worldwide launch", () => {
  it("opens live trading through the worldwide phase", () => {
    assert.equal(CURRENT_LAUNCH_PHASE, "world");
    assert.equal(isActiveRegion("Sydney"), true);
    assert.equal(isActiveRegion("Melbourne"), true);
    assert.equal(isActiveRegion("Darwin"), true);
    assert.equal(isActiveRegion("Auckland"), true);
    assert.equal(isActiveRegion("Wellington"), true);
    assert.equal(isActiveRegion("Christchurch"), true);
    assert.equal(isActiveRegion("Hamilton"), true);
    assert.equal(isActiveRegion("Tauranga"), true);
    assert.equal(isActiveRegion("Queenstown"), true);
    assert.equal(isActiveRegion("Dunedin"), true);
    assert.equal(isActiveRegion("London"), true);
    assert.equal(isActiveRegion("Glasgow"), true);
    assert.equal(isActiveRegion("Edinburgh"), true);
    assert.equal(isActiveRegion("Cardiff"), true);
    assert.equal(isActiveRegion("Belfast"), true);
    assert.equal(isActiveRegion("Toronto"), true);
    assert.equal(isActiveRegion("New York"), true);
    assert.equal(isActiveRegion("Singapore"), true);
    assert.equal(isHeldRegion("London"), false);
    assert.equal(isHeldRegion("Singapore"), false);
    assert.equal(LIVE_REGIONS.includes("Worldwide"), true);
  });

  it("covers all eight Australian states and territories", () => {
    assert.deepEqual(
      AUSTRALIAN_STATES.map((state) => state.code),
      ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"],
    );
    for (const region of ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Hobart", "Canberra", "Darwin"]) {
      assert.equal(AUSTRALIAN_REGIONS.includes(region), true);
    }
  });

  it("covers the major New Zealand regions", () => {
    for (const region of [
      "Auckland",
      "Wellington",
      "Christchurch",
      "Hamilton",
      "Tauranga",
      "Queenstown",
      "Dunedin",
      "Wider New Zealand",
    ]) {
      assert.equal(NEW_ZEALAND_REGIONS.includes(region), true);
      assert.equal(LIVE_REGIONS.includes(region), true);
    }
    assert.equal(LIVE_COUNTRIES.includes("Australia"), true);
    assert.match(WORLDWIDE_LISTING_MODELS_NOTICE, /including Australia/);
    assert.match(WORLDWIDE_LISTING_MODELS_NOTICE, /every region worldwide/);
    assert.match(LICENSING_CAVEAT, /In Australia/);
    assert.equal(LIVE_COUNTRIES.includes("United Kingdom"), true);
    assert.equal(LIVE_COUNTRIES.includes("Worldwide"), true);
    assert.equal(regionsForCountry("New Zealand").includes("Auckland"), true);
    assert.equal(regionsForCountry("Australia").includes("Sydney"), true);
    assert.equal(regionsForCountry("United Kingdom").includes("London"), true);
    assert.equal(regionsForCountry("United Kingdom").includes("Glasgow"), true);
    assert.equal(regionsForCountry("United Kingdom").includes("Edinburgh"), true);
    assert.equal(regionsForCountry("United Kingdom").includes("Cardiff"), true);
    assert.equal(regionsForCountry("United Kingdom").includes("Belfast"), true);
  });

  it("publishes the worldwide roadmap", () => {
    assert.match(launchSequenceCopy(), /Local and international live trading/);
    assert.match(launchSequenceCopy(), /any country/);
    assert.doesNotMatch(launchSequenceCopy(), /UK next/);
    assert.equal(PUBLIC_ROADMAP.every((step) => step.status === "live"), true);
    assert.doesNotMatch(launchSequenceCopy(), /Next: United Kingdom/);
  });

  it("keeps the job market currency", () => {
    assert.equal(currencyForRegion("Sydney"), "AUD");
    assert.equal(currencyForRegion("Melbourne"), "AUD");
    assert.equal(currencyForRegion("Auckland"), "NZD");
    assert.equal(currencyForRegion("Queenstown"), "NZD");
    assert.equal(currencyForRegion("London"), "GBP");
    assert.equal(currencyForRegion("Glasgow"), "GBP");
    assert.equal(currencyForRegion("Edinburgh"), "GBP");
    assert.equal(currencyForRegion("Cardiff"), "GBP");
    assert.equal(currencyForRegion("Belfast"), "GBP");
    assert.equal(currencyForRegion("Glasgow", "United Kingdom"), "GBP");
    assert.equal(currencyForRegion("Belfast", "United States"), "USD");
    assert.equal(currencyForRegion("Sydney", "Canada"), "CAD");
    assert.equal(currencyForRegion("Sydney", "Remote"), "AUD");
    assert.equal(currencyForRegion("Toronto"), "CAD");
    assert.equal(currencyForRegion("New York"), "USD");
    assert.equal(currencyForRegion("Singapore"), "SGD");
    assert.equal(serviceAreaCountry("London", null, { city: "", country: "Australia" }), "United Kingdom");
    assert.equal(serviceAreaCountry("Belfast", null, { city: "Belfast", country: "United States" }), "United States");
    assert.equal(serviceAreaCountry("Belfast", "United States", { city: "", country: "Australia" }), "United States");
    assert.equal(serviceAreaCountry("Nairobi", null, { city: "", country: "Kenya" }), "Kenya");
    const regions = ["Sydney", "London"];
    const region_countries = { Sydney: "Australia", London: "United Kingdom" };
    assert.equal(sharedCurrencyPlace({ regions, country: "Australia", region_countries }), undefined);
    assert.deepEqual(sharedCurrencyPlace({ regions: ["Sydney"], country: "Australia" }), {
      region: "Sydney",
      country: "Australia",
    });
    assert.equal(jobCurrency({ region: "Sydney", country: "Canada", currency: "AUD" }), "AUD");
    assert.equal(jobCurrency({ region: "Sydney", country: "Canada", currency: null }), "CAD");
    assert.equal(stripeCurrencyForRegion("Darwin"), "aud");
    assert.equal(stripeCurrencyForRegion("Dunedin"), "nzd");
    assert.equal(stripeCurrencyForRegion("London"), "gbp");
  });
});

describe("Readiness hub", () => {
  it("keeps nine occupation families, eight checks, and four safety cards", () => {
    assert.equal(READINESS_PILLARS.length, 9);
    assert.equal(OCCUPATION_FAMILIES.length, 9);
    assert.equal(READINESS_CHECKS.length, 8);
    assert.equal(CLARITY_CARDS.length, 4);
    assert.equal(SKILL_STAGES.length, 8);
    assert.equal(STARTING_POINTS.length, 6);
    assert.deepEqual(
      FOUR_STEP_ROUTE.map((step) => step.title),
      ["Explore", "Prepare", "Check", "Connect"],
    );
    assert.equal(completedReadinessCount(emptyReadinessState()), 0);
    assert.match(PLATFORM_LIMITS, /does not automatically verify licences or credentials/);
    assert.match(PLATFORM_LIMITS, /does not employ people/);
    assert.match(PLATFORM_LIMITS, /does not guarantee work/);
  });

  it("points New Zealand users at the responsible authorities", () => {
    const licensing = PATHWAYS.find((pathway) => pathway.id === "licensing");
    assert.ok(licensing);
    const labels = licensing.links.map((link) => `${link.label} ${link.href} ${link.note}`).join(" ");
    assert.match(labels, /Licensed Building Practitioners/);
    assert.match(labels, /Electrical Workers Registration Board/);
    assert.match(labels, /Plumbers, Gasfitters and Drainlayers Board/);
    assert.match(labels, /WorkSafe New Zealand/);
    assert.match(LICENSING_CAVEAT, /Licensed Building Practitioners/);
    assert.match(LICENSING_CAVEAT, /not a regulator, insurer, employer, or licensing authority/);
  });

  it("lists official Australian starting points with a local-regulator caveat", () => {
    const start = PATHWAYS.find((pathway) => pathway.id === "australia-start");
    assert.ok(start);
    const labels = start.links.map((link) => `${link.label} ${link.href}`).join(" ");
    assert.match(labels, /Fair Work Ombudsman/);
    assert.match(labels, /Australian Apprenticeships/);
    assert.match(labels, /training.gov.au/);
    assert.match(labels, /business.gov.au/);
  });
});

describe("Public operator copy", () => {
  it("names only UBERTRADIES PTY LTD", () => {
    assert.equal(OPERATOR.legalName, "UBERTRADIES PTY LTD");
    assert.equal(OPERATOR.abn, "72 702 459 256");
    assert.equal(OPERATOR.acn, "702 459 256");
    assert.equal(OPERATOR.contactEmail, "enquiries@ubertradies.org");
    assert.equal(OPERATOR.emails.enquiries, "enquiries@ubertradies.org");
    assert.equal(OPERATOR.emails.help, "help@ubertradies.org");
    assert.equal(OPERATOR.emails.support, "support@ubertradies.org");
    assert.equal(OPERATOR.emails.operations, "operations@ubertradies.org");
    assert.equal(OPERATOR.emails.admin, "admin@ubertradies.org");
    assert.equal(OPERATOR.emails.owner, "andybibby@ubertradies.org");
    assert.equal(OPERATOR.phone, "+61 420 112 731");
    assert.equal(OPERATOR.phoneTel, "+61420112731");
    assert.equal(OPERATOR.abrUrl, "https://abr.business.gov.au/ABN/View?abn=72702459256");
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /81 849 194 804/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /59 633 765 992/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /structural1964@gmail.com/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /Structural Landscaping/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /worldwide live trading/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /local and international marketplace/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /every city and region/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /any country/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /any currency supported by Stripe/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /daily exchange rates/);
    assert.match(LIVE_MARKETPLACE_NOTICE, /directly between the parties/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /once payments are connected/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /payouts stay held/);
    assert.doesNotMatch(LIVE_MARKETPLACE_NOTICE, /booking payments/);
  });

  it("gates operator tools to the Uber Tradies contact email", () => {
    const operatorSource = readFileSync(new URL("./operator.ts", import.meta.url), "utf8");
    assert.match(operatorSource, /OPERATOR\.emails\.admin/);
    assert.match(operatorSource, /OPERATOR\.emails\.operations/);
    assert.match(operatorSource, /OPERATOR\.emails\.owner/);
    assert.doesNotMatch(operatorSource, /structural1964@gmail\.com/);
    assert.equal(OPERATOR.emails.operations, "operations@ubertradies.org");
  });
});

describe("Live-site guards", () => {
  it("rejects invalid listing and job ids before they hit the database", () => {
    assert.equal(isUuid("1"), false);
    assert.equal(isUuid("not-a-real-id"), false);
    assert.equal(isUuid("00000000-0000-4000-8000-000000000209"), true);
  });

  it("answers how to post a job without drafting a fake job", () => {
    const reply = answerSecretary("How do I post a job?");
    assert.match(reply.answer, /Sign in as a customer/);
    assert.equal(reply.job, undefined);
    assert.equal(reply.draft, undefined);
  });

  it("gives the secretary Administration phone and legal identification path", () => {
    assert.equal(SECRETARY.name, "Dennis");
    assert.equal(SECRETARY.shortName, "Q");
    assert.equal(SECRETARY.alias, "Cue");
    assert.equal(SECRETARY.displayName, "Dennis Cue");
    assert.equal("email" in SECRETARY, false);
    assert.equal(SECRETARY.phone, "+61 420 112 731");
    assert.equal(SECRETARY.phoneTel, "+61420112731");
    assert.equal(secretaryPronoun("her").object, "her");
    assert.equal(secretaryPronoun("him").object, "him");
    const email = answerSecretary("What is the secretary email?");
    assert.match(email.answer, /her or him/);
    assert.match(email.answer, /Administration/);
    assert.match(email.answer, /admin@ubertradies\.org/);
    assert.doesNotMatch(email.answer, /dennis603@bot\.cue\.im/);
    const named = answerSecretary("What is your name?");
    assert.match(named.answer, /Dennis Cue/);
    assert.match(named.answer, /\+61 420 112 731/);
    assert.match(named.answer, /Administration/);
    const phone = answerSecretary("Can I call you?");
    assert.match(phone.answer, /\+61 420 112 731/);
    assert.match(phone.answer, /Administration/);
    const legal = answerSecretary("Who is the legal operator?");
    assert.match(legal.answer, /UBERTRADIES PTY LTD/);
    assert.match(legal.answer, /ABN Lookup/);
    const contract = answerSecretary("Do I need a building contract?");
    assert.match(contract.answer, /Fair Trading/);
    assert.match(contract.answer, /\$5,000/);
    const insurance = answerSecretary("I need public liability insurance");
    assert.match(insurance.answer, /independent broker or insurer/);
    const finance = answerSecretary("I need finance for a home improvement");
    assert.match(finance.answer, /finance company, broker, or lender/);
    assert.match(finance.answer, /anywhere in the world/);
    const monthly = answerSecretary("Can I buy a Starter monthly plan?");
    assert.match(monthly.answer, /no longer available for new purchases/);
    assert.match(monthly.answer, /Existing monthly subscribers/);
    assert.doesNotMatch(monthly.answer, /A\$49/);
    const pay = answerSecretary("How do providers pay for leads?");
    assert.match(pay.answer, /pay per lead/);
    assert.match(pay.answer, /yearly credit pack/);
    assert.match(pay.answer, /Monthly plans are closed to new purchases/);
  });
});