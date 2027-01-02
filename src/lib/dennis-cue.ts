import { tradeName, type TradeSlug } from "./constants";
import { OPERATOR, SECRETARY } from "./entity";
import { legalRequirementFor } from "./legal-requirements";
import { containsSecretRequestOrShare, redactDraftContactDetails } from "./dennis-cue-redact";
import { detectPlace, detectTrade, detectUrgency, type JobDraft, type SecretaryReply } from "./secretary-detect";
import { getSitePage, siteContactDetails, wrapSitePageAsData, type SitePageId } from "./site-pages";

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type ProviderListingDraft = {
  businessName: string;
  category: string;
  trade: TradeSlug | "";
  serviceAreas: string;
  about: string;
  services: string;
  availability: string;
  detailsToHaveReady: string;
};

export type DennisCueReply = SecretaryReply & {
  listing?: ProviderListingDraft;
  listingDraftText?: string;
  jobDraftText?: string;
  pagesUsed?: string[];
};

const CLARIFY = "Do you need work done, do you offer a service, or do you have a question about Ubertradies?";

function contactsLine(): string {
  const contacts = siteContactDetails();
  return `Support ${contacts.support}; Enquiries ${contacts.enquiries}; Administration ${contacts.phone}. See /contact.`;
}

function pageOrFail(id: SitePageId): { text: string; path: string } | null {
  const page = getSitePage(id);
  if (!page.ok) return null;
  return { text: wrapSitePageAsData(page), path: page.path };
}

function excerpt(text: string, max = 420): string {
  const cleaned = text
    .replace(/^SITE PAGE DATA[\s\S]*?Title: .+\n/, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > max ? `${cleaned.slice(0, max).trim()}…` : cleaned;
}

function safeUserTurns(history: ChatTurn[]): string[] {
  return history
    .filter((turn) => turn.role === "user" && !containsSecretRequestOrShare(turn.content))
    .map((turn) => turn.content);
}

function combinedUserText(question: string, history: ChatTurn[]): string {
  return [...safeUserTurns(history), question].join("\n");
}

function isNewTopic(text: string): boolean {
  return (
    isEmergency(text) ||
    isDispute(text) ||
    isPlatformFeeQuestion(text) ||
    isCostEstimate(text) ||
    isPriceQuestion(text) ||
    isBadgeQuestion(text) ||
    isUponQuestion(text) ||
    isHowQuestion(text) ||
    /\b(privacy|personal information|your name|who are you)\b/i.test(text)
  );
}

function isFollowUp(question: string, history: ChatTurn[]): boolean {
  if (isNewTopic(question)) return false;
  const prior = safeUserTurns(history).join("\n");
  if (!isCustomerIntent(prior) && !isProviderIntent(prior)) return false;
  const startsNewRequest = Boolean(detectTrade(question) && detectPlace(question));
  return !startsNewRequest;
}

function isEmergency(text: string): boolean {
  return /\b(smell(?:s|ing)? gas|gas smell|gas leak|fire|flames|smoke|exposed live wires?|live wires?|collapse|collapsed|anyone in danger|someone('s| is) hurt)\b/i.test(
    text,
  );
}

function isDispute(text: string): boolean {
  return /\b(deposit|hasn't come back|has not come back|didn't come back|did not come back|dispute|complaint|took my money|no[- ]show|ghosted)\b/i.test(
    text,
  );
}

function isPlatformFeeQuestion(text: string): boolean {
  if (
    /\b(what do (tradies|providers|tradespeople) pay|how much do (tradies|providers|tradespeople) pay|(tradie|provider)s? (fees?|pricing|plans?))\b/i.test(
      text,
    )
  ) {
    return true;
  }
  const posting = /\b(post(ing)? (a |the )?job|job post(ing)?|to post)\b/i.test(text);
  const fee = /\b(cost|costs|free|fee|fees|price|pricing|charge|pay)\b/i.test(text);
  return posting && fee;
}

function isCostEstimate(text: string): boolean {
  if (isPlatformFeeQuestion(text)) return false;
  return /\b(how much (should|would|does|do)|what('s| is) the cost|cost of|price of a|estimate)\b/i.test(text) &&
    /\b(bathroom|kitchen|deck|renovat|job|repair|install|build|paint|roof)\b/i.test(text);
}

function isPriceQuestion(text: string): boolean {
  return /\b(credit|credits|price|pricing|plan|plans|pack|packs|how much does it cost to quote|fee|fees|pay for leads|pay per lead)\b/i.test(
    text,
  );
}

function isBadgeQuestion(text: string): boolean {
  return /\b(compliance checked|badge|badges|verification|government check)\b/i.test(text);
}

function isUponQuestion(text: string): boolean {
  return /\bupon\b/i.test(text);
}

function isProviderIntent(text: string): boolean {
  return /\b(i('m| am) an? |i offer|my listing|write my listing|register (my|a) business|i('m| am) a tradie|help me (write|list)|service areas?)\b/i.test(
    text,
  );
}

function isCustomerIntent(text: string): boolean {
  return /\b(need|fix|repair|rotting|leak|install|post a job|someone in|get someone|looking for a)\b/i.test(text);
}

function isHowQuestion(text: string): boolean {
  return /\b(how (do|does|can|to)|what is|what's|whats|can i|where do i)\b/i.test(text);
}

function looksUnclear(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 12) return true;
  return /^(hi|hello|hey|help|question)\b/i.test(trimmed);
}

function extractBudget(text: string): string {
  const match = text.match(/\$\s?\d[\d,]*(?:\.\d{2})?|\b\d[\d,]*\s?(?:dollars|aud)\b/i);
  return match ? match[0] : "";
}

function extractTiming(text: string): string {
  const match = text.match(
    /\b(before easter|this week|next week|asap|urgent|today|tomorrow|this month|flexible|before [A-Z][a-z]+)\b/i,
  );
  return match ? match[0] : "";
}

function photoHint(trade: string): string {
  if (trade === "carpentry") return "Photos of the damaged timber, the full deck or structure, and access to the area.";
  if (trade === "plumbing") return "Photos of the leak or fitting, the surrounding area, and any visible water damage.";
  if (trade === "electrical") return "Photos of the affected fitting or switchboard area from a safe distance. Do not touch exposed wiring.";
  return "Photos of the problem area, a wider shot of the space, and access to the site.";
}

function formatJobDraft(job: JobDraft, extras: { budget: string; timing: string; photos: string }): string {
  const location = [job.suburb, job.region].filter(Boolean).join(", ") || "Not provided";
  return [
    `Title: ${job.title || "Not provided"}`,
    `Category: ${job.trade ? tradeName(job.trade) : "Not provided"}`,
    `Location: ${location}`,
    `Description: ${job.description || "Not provided"}`,
    `Timing: ${extras.timing || "Not provided"}`,
    `Budget: ${extras.budget || "Not provided"}`,
    `Photos to add: ${extras.photos}`,
  ].join("\n");
}

function listingAbout(text: string): string {
  if (/\b(help me write|write my listing|my listing)\b/i.test(text) && text.length < 120) {
    return "Not provided";
  }
  return text.slice(0, 400) || "Not provided";
}

function formatListingDraft(listing: ProviderListingDraft): string {
  return [
    `Business name: ${listing.businessName}`,
    `Category: ${listing.category}`,
    `Service areas: ${listing.serviceAreas}`,
    `About: ${listing.about}`,
    `Services: ${listing.services}`,
    `Availability: ${listing.availability}`,
    `Details to have ready: ${listing.detailsToHaveReady}`,
  ].join("\n");
}

function safetyDetailsFor(trade: string): string {
  const safety = pageOrFail("safety");
  const requirement = trade ? legalRequirementFor(trade) : undefined;
  if (!safety) {
    return "I could not read the safety page. Check /safety, and confirm licence and insurance rules with the local regulator.";
  }
  if (!requirement) {
    return `The safety page lists the documents the site asks for. Rules differ by location and the local regulator decides. See ${safety.path}.`;
  }
  return `The safety page says ${requirement.summary} The site asks for: ${requirement.mustList.join("; ")}. ${requirement.officialCheck} Rules differ by location and the local regulator decides. See ${safety.path}.`;
}

function answerFromPage(id: SitePageId, lead: string): DennisCueReply {
  const page = pageOrFail(id);
  if (!page) {
    return {
      answer: `I could not read that page, so I will not guess. ${contactsLine()}`,
      links: [{ href: "/contact", label: "Contact" }],
    };
  }
  return {
    answer: `${lead} ${excerpt(page.text)} See ${page.path}.`,
    links: [{ href: page.path, label: page.path }],
    pagesUsed: [id],
  };
}

function emergencyReply(): DennisCueReply {
  return {
    answer:
      "Safety first. If you can smell gas, see fire, exposed live wires, a collapse, or anyone in danger, move away and call 000 in Australia, 111 in New Zealand, or your local emergency number. I cannot post a job. After everyone is safe, you can draft a job yourself at /jobs/new.",
    links: [
      { href: "/safety", label: "Safety" },
      { href: "/jobs/new", label: "Post a job" },
    ],
  };
}

function secretReply(): DennisCueReply {
  return {
    answer:
      "Please do not share passwords, card numbers, bank details, or ID in this chat. I will not collect or repeat them. Use the official forms on the site if you need to sign in or pay for platform credits.",
    links: [{ href: "/privacy", label: "Privacy" }],
  };
}

function costReply(): DennisCueReply {
  return {
    answer:
      "I cannot estimate what a job should cost. Post the work at /jobs/new and compare quotes from providers. Ubertradies does not set job prices.",
    links: [
      { href: "/jobs/new", label: "Post a job" },
      { href: "/tradies", label: "Find providers" },
    ],
  };
}

function disputeReply(): DennisCueReply {
  const page = pageOrFail("complaints");
  if (!page) {
    return {
      answer: `I could not read the complaints page, so I will not guess. I cannot decide who is right. ${contactsLine()}`,
      links: [{ href: "/contact", label: "Contact" }],
    };
  }
  return {
    answer: `I cannot decide who is right, and I cannot promise an outcome or a response time. The complaints page says: ${excerpt(page.text)} See /complaints.`,
    links: [
      { href: "/complaints", label: "Complaints and disputes" },
      { href: "/contact", label: "Contact" },
    ],
    pagesUsed: ["complaints"],
  };
}

function uponReply(): DennisCueReply {
  const page = pageOrFail("upon");
  if (!page) {
    return {
      answer: `I could not read the UPON page, so I will not guess. ${contactsLine()}`,
      links: [{ href: "/upon", label: "UPON" }],
    };
  }
  return {
    answer: `${excerpt(page.text, 520)} See /upon. I will not describe UPON as a registered charity unless that page says so, and UPON is not presented as linked to the United Nations.`,
    links: [{ href: "/upon", label: "UPON" }],
    pagesUsed: ["upon"],
  };
}

function platformFeeReply(question: string): DennisCueReply {
  const pricing = pageOrFail("pricing");
  if (!pricing) {
    return {
      answer: `I could not read the pricing page, so I will not quote a price from memory. ${contactsLine()}`,
      links: [{ href: "/pricing", label: "Pricing" }],
    };
  }
  const lines = pricing.text.split("\n").map((line) => line.trim()).filter(Boolean);
  const freeLine =
    lines.find((line) => /Customers can post a job for free/i.test(line)) ??
    "Customers can post a job for free.";
  const tradieLine =
    lines.find((line) => /Providers pay credits to unlock/i.test(line)) ??
    lines.find((line) => /Providers spend credits to unlock/i.test(line)) ??
    "Providers pay credits to unlock or quote on leads, or they can use a yearly lead pack or Annual Unlimited.";
  const leadTiers = lines.filter((line) => /credits/.test(line) && /quote|unlock|lead|directory/i.test(line)).slice(0, 4);
  const yearly = lines.filter((line) => /yearly lead pack|Annual Unlimited|lead pack/i.test(line)).slice(0, 3);
  const tradieAsked = /\b(tradie|tradies|provider|providers|tradespeople)\b/i.test(question);
  const detail = tradieAsked
    ? [tradieLine, ...leadTiers, ...yearly].filter(Boolean).join(" ")
    : [freeLine, tradieLine, ...leadTiers.slice(0, 2)].filter(Boolean).join(" ");
  return {
    answer: `From the pricing page: ${detail} See /pricing. I do not quote prices from memory.`,
    links: [{ href: "/pricing", label: "Pricing" }],
    pagesUsed: ["pricing"],
  };
}

function priceReply(question: string): DennisCueReply {
  const pricing = pageOrFail("pricing");
  if (!pricing) {
    return {
      answer: `I could not read the pricing page, so I will not quote a price from memory. ${contactsLine()}`,
      links: [{ href: "/pricing", label: "Pricing" }],
    };
  }
  const lines = pricing.text.split("\n").map((line) => line.trim()).filter(Boolean);
  const quoteLine = lines.find((line) => /quote submission|lead unlock/i.test(line));
  const expiryLine = lines.find((line) => /expire/i.test(line));
  const packLines = lines.filter((line) => /credits for|per month|lead pack|credit pack/i.test(line)).slice(0, 6);
  let detail = excerpt(pricing.text, 700);
  if (/quote/i.test(question) && quoteLine) detail = quoteLine;
  else if (/pay for leads|pay per lead/i.test(question)) {
    detail =
      lines.find((line) => /Providers pay credits to unlock/i.test(line)) ??
      excerpt(pricing.text, 700);
  } else if (/expire/i.test(question) && expiryLine) detail = expiryLine;
  else if (/\b(monthly plan|monthly plans|starter plan|pro plan|business plan)\b/i.test(question)) {
    detail =
      lines.find((line) => /closed to new purchases|no longer available/i.test(line)) ??
      "Monthly plans are closed to new purchases. Existing monthly subscribers keep their current plan until they cancel.";
  } else if (/\b(pack|packs|plan|plans)\b/i.test(question) && packLines.length) detail = packLines.join(" ");
  return {
    answer: `From the pricing page: ${detail} See /pricing. I do not quote prices from memory.`,
    links: [{ href: "/pricing", label: "Pricing" }],
    pagesUsed: ["pricing"],
  };
}

function badgeReply(): DennisCueReply {
  const verification = pageOrFail("verification");
  const safety = pageOrFail("safety");
  if (!verification || !safety) {
    return {
      answer: `I could not read the badge pages, so I will not guess. ${contactsLine()}`,
      links: [{ href: "/verification", label: "Verification" }],
    };
  }
  return {
    answer:
      "A Compliance Checked badge is not a government check. The verification and safety pages say it is an operator document check of documents the provider submitted. Customers still need to check licences and insurance themselves. See /verification and /safety.",
    links: [
      { href: "/verification", label: "Verification badges" },
      { href: "/safety", label: "Safety" },
    ],
    pagesUsed: ["verification", "safety"],
  };
}

function jobReply(text: string): DennisCueReply {
  const redacted = redactDraftContactDetails(text);
  const trade = detectTrade(redacted);
  const place = detectPlace(redacted);
  const timing = extractTiming(text);
  const budget = extractBudget(text);
  const missing: string[] = [];
  if (!trade) missing.push("the category of work");
  if (!place?.suburb) missing.push("the suburb or region");

  const description = redacted.length >= 20 ? redacted.slice(0, 4000) : `${redacted}. Add more detail before posting.`;
  const job: JobDraft = {
    title: `${trade ? tradeName(trade) : "Trade"} job in ${place?.suburb || "Not provided"}`.slice(0, 120),
    trade,
    suburb: place?.suburb ?? "",
    region: place?.region ?? "",
    description,
    urgency: detectUrgency(text),
    deferred: false,
    budgetMax: budget.replace(/[^\d.]/g, ""),
    timing: timing || "Not provided",
    photos: photoHint(trade),
  };
  const draftText = formatJobDraft(job, {
    budget: budget || "Not provided",
    timing: timing || "Not provided",
    photos: job.photos || photoHint(trade),
  });

  if (missing.length) {
    return {
      answer: `I can draft a job post, but I still need ${missing.slice(0, 2).join(" and ")}. I will not invent details, and I cannot post the job for you.`,
      links: [{ href: "/jobs/new", label: "Post a job" }],
      job,
      draft: draftText,
      jobDraftText: draftText,
    };
  }

  return {
    answer:
      "Here is a draft from the details you gave. Check it, add photos if you can, then post it yourself at /jobs/new. I cannot post the job, contact providers, or estimate the cost.",
    links: [
      { href: "/jobs/new", label: "Open job form" },
      { href: "/tradies", label: "Find providers" },
    ],
    job,
    draft: draftText,
    jobDraftText: draftText,
  };
}

function listingReply(text: string): DennisCueReply {
  const redacted = redactDraftContactDetails(text);
  const trade = detectTrade(redacted);
  const place = detectPlace(redacted);
  const details = safetyDetailsFor(trade);
  const listing: ProviderListingDraft = {
    businessName: "Not provided",
    category: trade ? tradeName(trade) : "Not provided",
    trade,
    serviceAreas: place
      ? place.suburb === place.region
        ? place.suburb
        : `${place.suburb}, ${place.region}`
      : "Not provided",
    about: listingAbout(redacted),
    services: trade ? `${tradeName(trade)} services as described by the provider` : "Not provided",
    availability: extractTiming(text) || "Not provided",
    detailsToHaveReady: details,
  };
  const draftText = formatListingDraft(listing);
  const missing: string[] = [];
  if (!trade) missing.push("your trade or profession");
  if (!place) missing.push("your service areas");

  return {
    answer: missing.length
      ? `I can draft a listing, but I still need ${missing.slice(0, 2).join(" and ")}. ${details} I cannot register you. Check the draft, then use /register?role=provider.`
      : "Here is a listing draft from what you said. Qualifications stay as your own claims, not as checked by Ubertradies. Check Details to have ready in the draft, then continue at /register?role=provider. See /safety. I cannot register you or promise work. Do not paste licence, policy, or ID numbers in this chat.",
    links: [
      { href: `/register?role=provider${trade ? `&trade=${encodeURIComponent(trade)}` : ""}`, label: "Register as a provider" },
      { href: "/safety", label: "Safety" },
    ],
    listing,
    listingDraftText: draftText,
    draft: draftText,
    pagesUsed: ["safety"],
  };
}

function identityReply(): DennisCueReply {
  return {
    answer: `I am ${SECRETARY.displayName}, the Ubertradies AI assistant. I am not a person. I can answer site questions and draft a job or listing. I cannot post, register, take payments, or view accounts. ${contactsLine()}`,
    links: [{ href: "/contact", label: "Contact" }],
  };
}

export function answerDennisCue(input: { question: string; history?: ChatTurn[] }): DennisCueReply {
  const question = input.question.trim();
  const history = input.history ?? [];
  const followUp = history.length > 0 && isFollowUp(question, history);
  const text = question;
  const draftText = followUp ? combinedUserText(question, history) : question;
  const lower = text.toLowerCase();

  if (question.length < 3) {
    return { answer: CLARIFY, links: [{ href: "/how-it-works", label: "How it works" }] };
  }

  if (containsSecretRequestOrShare(question)) return secretReply();
  if (isEmergency(text)) return emergencyReply();
  if (/\b(your name|who are you|are you (a )?(person|human|ai))\b/i.test(lower) || /^(cue|dennis|dennis cue)\??$/.test(lower)) {
    return identityReply();
  }
  if (isUponQuestion(text)) return uponReply();
  if (isDispute(text)) return disputeReply();
  if (isPlatformFeeQuestion(text)) return platformFeeReply(text);
  if (isCostEstimate(text)) return costReply();
  if (isBadgeQuestion(text)) return badgeReply();
  if (isPriceQuestion(text) && !isCustomerIntent(text)) return priceReply(text);
  if (/\b(privacy|personal information)\b/i.test(text)) {
    return answerFromPage("privacy", "Here is what the privacy page says.");
  }
  if (/\b(how (do|does) (i|you) post|how (the )?site works|how it works)\b/i.test(text) || (isHowQuestion(text) && /\b(post|job)\b/i.test(text))) {
    const how = pageOrFail("how-it-works");
    const post = pageOrFail("post-a-job");
    if (!how) {
      return { answer: `I could not read the how-it-works page. ${contactsLine()}`, links: [{ href: "/how-it-works", label: "How it works" }] };
    }
    return {
      answer: `Posting a job is free. ${excerpt(how.text)} ${post ? excerpt(post.text, 180) : ""} See /how-it-works and /post-a-job. You post the job yourself at /jobs/new.`,
      links: [
        { href: "/how-it-works", label: "How it works" },
        { href: "/jobs/new", label: "Post a job" },
      ],
      pagesUsed: ["how-it-works", "post-a-job"],
    };
  }
  if (/\b(legal operator|who operates|abn)\b/i.test(text)) {
    return {
      answer: `The operator is ${OPERATOR.legalName}, ABN ${OPERATOR.abn}. See /contact and /faq.`,
      links: [
        { href: "/contact", label: "Contact" },
        { href: "/faq", label: "FAQ" },
      ],
    };
  }
  if (/\b(insurance|public liability|hbcf)\b/i.test(text) && !isProviderIntent(text)) {
    return answerFromPage("insurance", "I cannot give insurance advice. The insurance page says:");
  }
  if (/\b(finance|loan|lend)\b/i.test(text)) {
    return {
      answer: `I cannot give financial advice. Ask a licensed professional, or contact support. ${contactsLine()}`,
      links: [{ href: "/contact", label: "Contact" }],
    };
  }
  if (/\b(building contract|legal advice|is this legal)\b/i.test(text)) {
    return {
      answer: `I cannot give legal advice. Check the local regulator or a qualified professional. ${contactsLine()}`,
      links: [
        { href: "/safety", label: "Safety" },
        { href: "/contact", label: "Contact" },
      ],
    };
  }
  if (/\b(recommend|best tradie|rank|who should i hire)\b/i.test(text)) {
    return {
      answer: "I cannot recommend or rank providers. Browse listings yourself at /tradies, and check licences and insurance before you hire.",
      links: [{ href: "/tradies", label: "Find providers" }],
    };
  }
  if (/\b(post (this|the|a) job for me|register me|pay for|refund|my account)\b/i.test(text) && !isEmergency(text)) {
    return {
      answer: "I can only answer questions and draft text. I cannot post jobs, register accounts, take payments, refund, or view accounts.",
      links: [
        { href: "/jobs/new", label: "Post a job" },
        { href: "/register?role=provider", label: "Register as a provider" },
      ],
    };
  }

  if (isProviderIntent(draftText) && (followUp || isProviderIntent(question))) return listingReply(draftText);
  if (isCustomerIntent(draftText) && !isHowQuestion(question) && (followUp || isCustomerIntent(question))) {
    return jobReply(draftText);
  }

  if (looksUnclear(question) && history.length === 0) {
    return {
      answer: `${CLARIFY} I am ${SECRETARY.displayName}, an AI assistant.`,
      links: [
        { href: "/jobs/new", label: "Post a job" },
        { href: "/register?role=provider", label: "Register as a provider" },
        { href: "/faq", label: "FAQ" },
      ],
    };
  }

  const faq = pageOrFail("faq");
  if (!faq) {
    return { answer: `I could not find that on the site pages I can read. ${contactsLine()}`, links: [{ href: "/faq", label: "FAQ" }] };
  }
  return {
    answer: `${CLARIFY} If you have a site question, I can look it up. ${contactsLine()}`,
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
    pagesUsed: ["faq"],
  };
}

export function answerSecretary(question: string): DennisCueReply {
  return answerDennisCue({ question });
}
