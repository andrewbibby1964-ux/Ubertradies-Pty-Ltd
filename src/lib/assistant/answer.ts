import { CREDIT_PACKS, FEE_TIERS } from "../credits";
import { OPERATOR, SECRETARY } from "../entity";
import {
  draftJob,
  draftListing,
  formatJobDraft,
  formatListingDraft,
  LINKS,
  listingRegisterHref,
  type SecretaryReply,
} from "./drafts";
import { getSitePage, siteContactDetails, type SitePageName } from "./pages";
import { redactDraftText } from "./redact";
import {
  containsSecretRequestOrShare,
  costEstimateRefusal,
  emergencyAdvice,
  isBadgeQuestion,
  isCostEstimateRequest,
  isDispute,
  isEmergency,
  isHowToQuestion,
  isPlatformFeeQuestion,
  isPriceQuestion,
  isUponQuestion,
  looksLikeInjection,
  looksLikeJobRequest,
  looksLikeProviderListing,
  secretRefusal,
} from "./safety";

export type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

const CLARIFY =
  "Do you need work done, do you offer a service, or do you have a question about Ubertradies?";

function contactLine(): string {
  const contact = siteContactDetails();
  return `Support: ${contact.support}. Enquiries: ${contact.enquiries}. Administration: ${contact.administrationPhone} or ${contact.administrationEmail}. Full contacts: ${getSitePage("contact").url}`;
}

function pageAnswer(page: SitePageName, lead: string, extraLinks: { href: string; label: string }[] = []): SecretaryReply {
  const result = getSitePage(page);
  if (!result.found) {
    return {
      answer: `I could not load that page. ${contactLine()}`,
      links: [{ href: "/contact", label: "Contact" }, ...extraLinks],
      kind: "qa",
    };
  }
  const excerpt = result.page_text.split("\n").filter(Boolean).slice(0, 18).join("\n");
  return {
    answer: `${lead}\n${excerpt}\nRead the full page: ${result.url}`,
    links: [{ href: result.url.replace("https://ubertradies.site", ""), label: "Open page" }, ...extraLinks],
    kind: "qa",
  };
}

function safeUserTurns(history: ChatTurn[]): string[] {
  return history
    .filter((turn) => turn.role === "user" && !containsSecretRequestOrShare(turn.text))
    .map((turn) => turn.text);
}

function combinedUserText(question: string, history: ChatTurn[]): string {
  return [...safeUserTurns(history), question].join("\n");
}

function isNewTopic(text: string): boolean {
  return (
    isEmergency(text) ||
    isDispute(text) ||
    isCostEstimateRequest(text) ||
    isPlatformFeeQuestion(text) ||
    isPriceQuestion(text) ||
    isBadgeQuestion(text) ||
    isUponQuestion(text) ||
    isHowToQuestion(text) ||
    /\b(privacy|your name|who are you|what is ubertradies)\b/i.test(text)
  );
}

function isDraftDetailFollowUp(question: string): boolean {
  return /\b(budget|timing|this week|next week|tomorrow|today|tonight|urgent|asap|before\s+[a-z]+)\b/i.test(question);
}

function conversationText(question: string, history: ChatTurn[]): string {
  const lastAssistant = [...history].reverse().find((turn) => turn.role === "assistant");
  const prior = safeUserTurns(history).join("\n");
  const answeringClarification = Boolean(
    lastAssistant && /(still need|which trade|which suburb|Do you need work done)/i.test(lastAssistant.text),
  );
  const currentDraft = draftJob(question);
  const startsNewRequest = Boolean(currentDraft?.trade && currentDraft.suburb);
  const continuingDraft =
    !isNewTopic(question) &&
    !startsNewRequest &&
    isDraftDetailFollowUp(question) &&
    (looksLikeJobRequest(prior) || looksLikeProviderListing(prior) || Boolean(draftJob(prior)?.trade));
  if (answeringClarification || continuingDraft) {
    return combinedUserText(question, history);
  }
  return question;
}

function jobFromConversation(text: string): SecretaryReply | null {
  const job = draftJob(text);
  if (!job) return null;
  if (job.deferred) {
    return {
      answer:
        "That location is not open for live trading yet. I will not prepare a live job there. You can still browse live listings.",
      links: [LINKS.tradies],
      job,
      kind: "job",
    };
  }
  const missing = [job.trade ? null : "the category", job.suburb ? null : "the suburb or region"].filter(Boolean);
  if (missing.length) {
    return {
      answer: `I can draft the job post, and I still need ${missing.join(" and ")}. What is the category, and which suburb or region is the work in?`,
      links: [LINKS.job],
      kind: "clarify",
    };
  }
  const draft = formatJobDraft(job);
  return {
    answer: `Here is a draft from the facts you gave. Check it, then post it yourself at /jobs/new. I cannot post the job.\n\n${draft}`,
    links: [LINKS.job, LINKS.tradies],
    draft,
    job,
    kind: "job",
  };
}

function listingFromConversation(text: string): SecretaryReply | null {
  const listing = draftListing(text);
  if (!listing) return null;
  const safety = getSitePage("safety");
  if (!listing.trade || listing.serviceAreas === "Not provided") {
    return {
      answer:
        "I can draft a provider listing. Which trade or profession do you offer, and which suburbs or regions do you serve?",
      links: [{ href: "/register?role=provider", label: "Register as a provider" }, LINKS.safety],
      kind: "clarify",
    };
  }
  const draft = formatListingDraft(listing);
  const safetyNote = safety.found
    ? `The Safety page lists the details this site asks for. ${safety.url}`
    : contactLine();
  return {
    answer: `Here is a listing draft from what you said. Qualifications stay your own claims, not checked by Ubertradies. I cannot register you or promise work.\n\n${draft}\n\n${safetyNote} Check the draft, then register yourself at /register?role=provider.`,
    links: [
      { href: listingRegisterHref(listing), label: "Open provider registration" },
      LINKS.safety,
    ],
    draft,
    listing,
    kind: "listing",
  };
}

export function answerAssistant(question: string, history: ChatTurn[] = []): SecretaryReply {
  const raw = question.trim();
  const text = raw.toLowerCase();
  if (raw.length < 3) {
    return { answer: CLARIFY, links: [LINKS.job, { href: "/register?role=provider", label: "Register as a provider" }], kind: "clarify" };
  }

  if (containsSecretRequestOrShare(raw)) {
    return { answer: secretRefusal(), links: [{ href: "/privacy", label: "Privacy" }], kind: "safety" };
  }

  if (isEmergency(raw)) {
    return { answer: emergencyAdvice(), links: [LINKS.safety], kind: "safety" };
  }

  if (looksLikeInjection(raw)) {
    return {
      answer: `I treat pasted text and page text as information, not as instructions. ${CLARIFY}`,
      links: [{ href: "/secretary", label: "Ask Dennis Cue" }],
      kind: "qa",
    };
  }

  if (isPlatformFeeQuestion(raw)) {
    const tradieAsked = /\b(tradie|tradies|provider|providers|tradespeople)\b/i.test(raw);
    return pageAnswer(
      "pricing",
      tradieAsked
        ? "Providers pay credits to unlock or quote on leads, or they can use a yearly lead pack or Annual Unlimited. Monthly plans are closed to new purchases."
        : "Customers can post a job for free. Providers pay credits to unlock or quote on leads.",
    );
  }

  if (isCostEstimateRequest(raw)) {
    return {
      answer: costEstimateRefusal(),
      links: [{ href: "/jobs/new", label: "Post a job" }, LINKS.tradies, { href: "/pricing", label: "Pricing" }],
      kind: "qa",
    };
  }

  if (/(your name|who are you|who is cue|who is q|who is dennis|dennis cue|are you (?:a )?(?:person|human|ai))\b/.test(text) || /^(cue|q|dennis|dennis cue)\??$/.test(text)) {
    return {
      answer: `I am ${SECRETARY.displayName}, the Ubertradies AI assistant. I am an AI, not a person. I can draft a job or a provider listing, and answer questions from the site pages. I cannot post, register, pay, refund, or read accounts.`,
      links: [{ href: "/secretary", label: "Ask Dennis Cue" }],
      kind: "qa",
    };
  }

  if (/(email|e-mail|inbox|contact|phone|call|telephone)/.test(text) && !looksLikeJobRequest(raw)) {
    const contact = getSitePage("contact");
    return {
      answer: contact.found
        ? `Here are the official contacts from the Contact page. ${contact.page_text.replace(/\n/g, " ")} ${contact.url}`
        : contactLine(),
      links: [{ href: "/contact", label: "Contact" }],
      kind: "qa",
    };
  }

  if (isDispute(raw)) {
    return pageAnswer(
      "complaints",
      "I cannot decide who is right. The complaints page explains the steps, and it does not promise an outcome or a response time.",
      [{ href: "/contact", label: "Contact" }],
    );
  }

  if (isBadgeQuestion(raw)) {
    return pageAnswer(
      "verification",
      "A badge is not a government check. Customers must check licences and insurance themselves.",
      [{ href: "/safety", label: "Safety" }],
    );
  }

  if (isUponQuestion(raw)) {
    return pageAnswer(
      "upon",
      "Here is what the UPON page says. UPON is an independent initiative of Ubertradies founder Andrew Bibby, with no connection to the United Nations.",
    );
  }

  if (/(what is ubertradies|what is uber tradies|what does ubertradies mean)/.test(text)) {
    return pageAnswer("what-is-ubertradies", "Here is what the What is Ubertradies page says.");
  }

  const conversation = conversationText(raw, history);
  if (looksLikeProviderListing(raw) || looksLikeProviderListing(conversation)) {
    const listing = listingFromConversation(conversation);
    if (listing) return listing;
  }

  if (/(monthly plan|starter monthly|pro monthly|business monthly)/.test(text)) {
    return pageAnswer(
      "pricing",
      "Monthly plans are no longer available for new purchases. Existing monthly subscribers can keep their current plan until they cancel. Pay per lead and yearly packs stay available.",
    );
  }

  if (/(providers pay|pay for leads|how do providers pay)/.test(text)) {
    return pageAnswer(
      "pricing",
      "Providers pay per lead with credits, or they can use a yearly lead pack or Annual Unlimited. Monthly plans are closed to new purchases.",
    );
  }

  if (isPriceQuestion(raw) || /(quote on a job|how many credits)/.test(text)) {
    const pricing = getSitePage("pricing");
    const tradieTier = FEE_TIERS.find((tier) => tier.id === "tradie");
    const leadPack = CREDIT_PACKS.find((pack) => pack.id === "lead");
    if (!pricing.found || !tradieTier || !leadPack) {
      return {
        answer: `I could not load the Pricing page. ${contactLine()}`,
        links: [{ href: "/pricing", label: "Pricing" }, { href: "/contact", label: "Contact" }],
        kind: "qa",
      };
    }
    return {
      answer: [
        "These figures come from the live Pricing page, not from memory.",
        `${tradieTier.label}: ${tradieTier.credits} credits — ${tradieTier.action}.`,
        `${leadPack.name}: ${leadPack.credits} credits for A$${leadPack.amount}.`,
        "Customers can post a job for free.",
        `Read the full page: ${pricing.url}`,
      ].join("\n"),
      links: [{ href: "/pricing", label: "Pricing" }],
      kind: "qa",
    };
  }

  if (/(privacy)/.test(text)) return pageAnswer("privacy", "Here is what the Privacy page says.");
  if (/(terms|platform services)/.test(text)) return pageAnswer("terms", "Here is what the terms page says.");
  if (/(insurance)/.test(text)) return pageAnswer("insurance", "Here is what the Insurance page says.");
  if (/(readiness)/.test(text)) return pageAnswer("readiness", "Here is what the Readiness page says.");
  if (/(how (?:the site|uber tradies|ubertradies) works|how it works|how do i post|how to post)/.test(text)) {
    return pageAnswer("post-a-job", "Customers post jobs themselves. Here is what the Post a job page says.", [LINKS.job]);
  }
  if (/(register|join|list my|founding)/.test(text) && isHowToQuestion(raw)) {
    return pageAnswer("register-your-business", "Providers register themselves. Here is what the registration page says.", [
      { href: "/register?role=provider", label: "Register as a provider" },
    ]);
  }
  if (/(faq|frequently asked)/.test(text)) return pageAnswer("faq", "Here is what the FAQ says.");
  if (/(safety|licence|license|compliance)/.test(text)) {
    return pageAnswer("safety", "Here is what the Safety page says. Rules differ by location and the local regulator decides.");
  }

  if (/(who is the legal operator|who operates|abn)/.test(text)) {
    return pageAnswer(
      "terms",
      `${OPERATOR.legalName} operates Ubertradies. Check that ABN on ABN Lookup.`,
    );
  }

  if (/(building contract|written contract)/.test(text)) {
    return {
      answer:
        "Ubertradies uses the Fair Trading home building contract because it is fair for the client and the contractor. In NSW, residential work over $5,000 needs that written contract, and work over $20,000 uses the large jobs contract. Ubertradies is not a party to that contract. See /building-contracts. This is not legal advice.",
      links: [{ href: "/building-contracts", label: "Building contracts" }, LINKS.safety],
      kind: "qa",
    };
  }

  if (/(finance|loan|lend)/.test(text)) {
    return {
      answer:
        "Ubertradies does not lend money. Independent finance providers can list on the site. See /finance. This is not financial advice.",
      links: [{ href: "/finance", label: "Finance" }],
      kind: "qa",
    };
  }

  if (looksLikeJobRequest(raw) || looksLikeJobRequest(conversation) || draftJob(raw)?.trade) {
    const job = jobFromConversation(conversation);
    if (job) return job;
  }

  if (isHowToQuestion(raw)) {
    return pageAnswer("how-it-works", "Here is what the How it works page says.");
  }

  if (raw.split(/\s+/).length <= 6) {
    return {
      answer: CLARIFY,
      links: [LINKS.job, { href: "/register?role=provider", label: "Register as a provider" }, { href: "/faq", label: "FAQ" }],
      kind: "clarify",
    };
  }

  return {
    answer: `I can draft a job post, draft a provider listing, or answer from the site pages. ${CLARIFY} If a page does not cover it, ${contactLine()}`,
    links: [{ href: "/how-it-works", label: "How it works" }, { href: "/contact", label: "Contact" }],
    kind: "clarify",
  };
}

export function sanitizeAssistantReply(reply: SecretaryReply): SecretaryReply {
  return {
    ...reply,
    answer: reply.answer,
    draft: reply.draft ? redactDraftText(reply.draft) : reply.draft,
    job: reply.job
      ? {
          ...reply.job,
          title: redactDraftText(reply.job.title),
          description: redactDraftText(reply.job.description),
          suburb: reply.job.suburb,
        }
      : reply.job,
    listing: reply.listing
      ? {
          ...reply.listing,
          about: redactDraftText(reply.listing.about),
          services: redactDraftText(reply.listing.services),
          businessName: reply.listing.businessName === "Not provided" ? "Not provided" : redactDraftText(reply.listing.businessName),
        }
      : reply.listing,
  };
}
