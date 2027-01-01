import { MARKETS, TRADES, isActiveRegion, isRegion, tradeName, type TradeSlug } from "./constants";
import { OPERATOR, SECRETARY } from "./entity";

export type JobDraft = {
  title: string;
  trade: TradeSlug | "";
  suburb: string;
  region: string;
  description: string;
  urgency: "flexible" | "this_week" | "urgent";
  deferred: boolean;
  budgetMin?: string;
  budgetMax?: string;
  timing?: string;
  photos?: string;
};

export type SecretaryReply = {
  answer: string;
  links: { href: string; label: string }[];
  draft?: string;
  job?: JobDraft;
};

const LINKS = {
  tradies: { href: "/tradies", label: "Find providers" },
  job: { href: "/jobs/new", label: "Post a job" },
  pathways: { href: "/pathways", label: "Pathways" },
  readiness: { href: "/readiness", label: "Readiness & Pathways" },
  safety: { href: "/safety", label: "Safety and compliance" },
  insurance: { href: "/insurance", label: "Insurance" },
  finance: { href: "/finance", label: "Finance" },
  contracts: { href: "/building-contracts", label: "Building contracts" },
  how: { href: "/how-it-works", label: "How it works" },
  credits: { href: "/payments", label: "Credits & Platform Fees" },
  privacy: { href: "/privacy", label: "Privacy Policy" },
  secretary: { href: "/secretary", label: "Ask Dennis Cue" },
};

const SUBURBS: { suburb: string; region: string }[] = [
  { suburb: "Surry Hills", region: "Sydney" },
  { suburb: "Camperdown", region: "Sydney" },
  { suburb: "Newtown", region: "Sydney" },
  { suburb: "Parramatta", region: "Sydney" },
  { suburb: "Marrickville", region: "Sydney" },
  { suburb: "Chatswood", region: "Sydney" },
  { suburb: "Penrith", region: "Sydney" },
  { suburb: "Dee Why", region: "Sydney" },
  { suburb: "Bondi", region: "Sydney" },
  { suburb: "Sydney", region: "Sydney" },
  { suburb: "Terrigal", region: "Central Coast" },
  { suburb: "Gosford", region: "Central Coast" },
  { suburb: "Wyong", region: "Central Coast" },
  { suburb: "Central Coast", region: "Central Coast" },
  { suburb: "Charlestown", region: "Newcastle" },
  { suburb: "Hamilton", region: "Newcastle" },
  { suburb: "Mayfield", region: "Newcastle" },
  { suburb: "Newcastle", region: "Newcastle" },
  { suburb: "Wollongong", region: "Wider NSW" },
  { suburb: "Brunswick", region: "Melbourne" },
  { suburb: "Melbourne", region: "Melbourne" },
  { suburb: "West End", region: "Brisbane" },
  { suburb: "Brisbane", region: "Brisbane" },
  { suburb: "Fremantle", region: "Perth" },
  { suburb: "Perth", region: "Perth" },
  { suburb: "Norwood", region: "Adelaide" },
  { suburb: "Adelaide", region: "Adelaide" },
  { suburb: "Ponsonby", region: "Auckland" },
  { suburb: "Auckland", region: "Auckland" },
  { suburb: "Hackney", region: "London" },
  { suburb: "London", region: "London" },
  { suburb: "Tiong Bahru", region: "Singapore" },
  { suburb: "Singapore", region: "Singapore" },
  { suburb: "Jumeirah", region: "Dubai" },
  { suburb: "Dubai", region: "Dubai" },
  { suburb: "Te Aro", region: "Wellington" },
  { suburb: "Wellington", region: "Wellington" },
  { suburb: "Ancoats", region: "Manchester" },
  { suburb: "Manchester", region: "Manchester" },
  { suburb: "Grey Lynn", region: "Auckland" },
  { suburb: "Peckham", region: "London" },
  { suburb: "Katong", region: "Singapore" },
  { suburb: "JLT", region: "Dubai" },
  { suburb: "Southport", region: "Gold Coast" },
  { suburb: "Gold Coast", region: "Gold Coast" },
  { suburb: "Braddon", region: "Canberra" },
  { suburb: "Canberra", region: "Canberra" },
  { suburb: "Battery Point", region: "Hobart" },
  { suburb: "Hobart", region: "Hobart" },
  { suburb: "Stuart Park", region: "Darwin" },
  { suburb: "Darwin", region: "Darwin" },
  { suburb: "Riccarton", region: "Christchurch" },
  { suburb: "Christchurch", region: "Christchurch" },
  { suburb: "Hamilton East", region: "Hamilton" },
  { suburb: "Frankton", region: "Hamilton" },
  { suburb: "Mount Maunganui", region: "Tauranga" },
  { suburb: "Tauranga", region: "Tauranga" },
  { suburb: "Frankton Queenstown", region: "Queenstown" },
  { suburb: "Queenstown", region: "Queenstown" },
  { suburb: "North Dunedin", region: "Dunedin" },
  { suburb: "Dunedin", region: "Dunedin" },
  { suburb: "Waikato", region: "Hamilton" },
  { suburb: "Digbeth", region: "Birmingham" },
  { suburb: "Birmingham", region: "Birmingham" },
  { suburb: "Queen West", region: "Toronto" },
  { suburb: "Toronto", region: "Toronto" },
  { suburb: "Kitsilano", region: "Vancouver" },
  { suburb: "Vancouver", region: "Vancouver" },
  { suburb: "Brooklyn", region: "New York" },
  { suburb: "New York", region: "New York" },
  { suburb: "Silver Lake", region: "Los Angeles" },
  { suburb: "Los Angeles", region: "Los Angeles" },
  { suburb: "Wan Chai", region: "Hong Kong" },
  { suburb: "Hong Kong", region: "Hong Kong" },
];

const TRADE_HINTS: { trade: TradeSlug; pattern: RegExp }[] = [
  {
    trade: "english-teaching",
    pattern: /\b(english (?:language )?(?:teacher|teaching|tutor|tutoring)|esl|efl|tesol|teach(?:ing)? foreigners english)\b/i,
  },
  {
    trade: "nurse-education",
    pattern: /\b(nurse educator|nursing educator|clinical educator|nurse education|health educator)\b/i,
  },
  {
    trade: "trade-education",
    pattern: /\b(trade (?:teacher|educator|trainer|training)|vocational (?:teacher|trainer|training)|tafe|apprentice trainer)\b/i,
  },
  { trade: "tutoring", pattern: /\b(tutor(?:ing)?|homework help|exam prep(?:aration)?)\b/i },
  { trade: "teaching", pattern: /\b(teacher|teaching|classroom|relief teach(?:er|ing)?)\b/i },
  {
    trade: "workplace-training",
    pattern: /\b(workplace trainer|whs training|first aid (?:course|training)|professional development)\b/i,
  },
  { trade: "other-training", pattern: /\b(trainer|training course|educator|coach(?:ing)?)\b/i },
  {
    trade: "insurance-broking",
    pattern: /\b(insurance broker|insurance broking|insurance brokerage)\b/i,
  },
  {
    trade: "money-broking",
    pattern: /\b(money broker|finance broker|mortgage broker|loan broker)\b/i,
  },
  { trade: "lending", pattern: /\b(lender|lending|loan provider|credit provider)\b/i },
  { trade: "nursing", pattern: /\b(nurse|nursing|registered nurse|enrolled nurse)\b/i },
  { trade: "medicine", pattern: /\b(doctor|gp|general practitioner|physician|medical practitioner)\b/i },
  {
    trade: "allied-health",
    pattern: /\b(physio(?:therapist|therapy)?|psychologist|dentist|allied health|occupational therapist)\b/i,
  },
  {
    trade: "ndis-plan-management",
    pattern: /\b(ndis plan manag(?:er|ement)|plan manager)\b/i,
  },
  {
    trade: "ndis-coordination",
    pattern: /\b(ndis support coordination|support coordinator|support coordination)\b/i,
  },
  {
    trade: "ndis-allied-health",
    pattern: /\b(ndis (?:allied health|therap(?:y|ist)|occupational therap(?:y|ist)|speech therap(?:y|ist)))\b/i,
  },
  {
    trade: "ndis-support",
    pattern: /\b(ndis|ndis support|disability support worker|ndis worker)\b/i,
  },
  { trade: "care-support", pattern: /\b(aged care|disability support|care worker|support worker)\b/i },
  { trade: "engineering", pattern: /\b(engineer|engineering)\b/i },
  { trade: "architecture-design", pattern: /\b(architect|architecture|draftsperson|building designer)\b/i },
  { trade: "surveying", pattern: /\b(surveyor|surveying)\b/i },
  { trade: "legal-services", pattern: /\b(lawyer|solicitor|barrister|legal service|conveyancer)\b/i },
  { trade: "accounting", pattern: /\b(accountant|accounting|bookkeep(?:er|ing)?|tax agent)\b/i },
  { trade: "consulting", pattern: /\b(consultant|consulting)\b/i },
  { trade: "it-technology", pattern: /\b(it support|software|developer|cyber ?security|technology service)\b/i },
  { trade: "creative-media", pattern: /\b(photographer|graphic designer|copywriter|videographer)\b/i },
  { trade: "cleaning", pattern: /\b(cleaner|cleaning)\b/i },
  { trade: "hospitality", pattern: /\b(caterer|catering|hospitality)\b/i },
  { trade: "transport-logistics", pattern: /\b(courier|removalist|freight|logistics)\b/i },
  { trade: "other-business", pattern: /\b(business listing|my business)\b/i },
  { trade: "other-skill", pattern: /\b(other skill|other profession)\b/i },
  { trade: "plumbing", pattern: /\b(plumb(?:er|ing)?|leak(?:ing)?|tap|mixer|toilet|drain(?:age)?|hot water|pipe|blocked)\b/i },
  { trade: "electrical", pattern: /\b(electric(?:al|ian)?|switchboard|power|wiring|light(?:ing)?|ev charger|circuit|rcd)\b/i },
  { trade: "carpentry", pattern: /\b(carpent(?:er|ry)|deck|door|timber|joinery|framing)\b/i },
  { trade: "landscaping-pools", pattern: /\b(pool|landscape|landscaping|retaining wall|sleeper wall)\b/i },
  { trade: "roofing", pattern: /\b(roof(?:ing)?|gutter|ceiling stain)\b/i },
  { trade: "painting", pattern: /\b(paint(?:er|ing)?|repaint)\b/i },
  { trade: "hvac", pattern: /\b(hvac|air ?con(?:ditioning)?|split system|ducted|heating)\b/i },
  { trade: "solar", pattern: /\b(solar|battery retrofit|inverter)\b/i },
  { trade: "civil", pattern: /\b(excavat|earthwork|driveway|site cut|civil)\b/i },
  { trade: "building", pattern: /\b(renovat(?:e|ion)|extension|builder|building)\b/i },
];

export function answerSecretary(question: string): SecretaryReply {
  const raw = question.trim();
  const text = raw.toLowerCase();
  if (text.length < 3) {
    return {
      answer: "Ask about posting a job, finding a tradie, verification, readiness, pathways, payments, or the live marketplace.",
      links: [LINKS.how, LINKS.tradies],
    };
  }

  if (/(phone|call|telephone|sms|text me)/.test(text)) {
    return {
      answer: `Administration phone: ${SECRETARY.phone}. You can ask for her or him. ${SECRETARY.displayName} cannot speak for a tradie.`,
      links: [LINKS.secretary, LINKS.how],
    };
  }

  if (/(your name|who are you|who is cue|who is q|who is dennis|dennis cue)\b/.test(text) || /^(cue|q|dennis|dennis cue)\??$/.test(text)) {
    return {
      answer: `I am ${SECRETARY.displayName}, the Uber Tradies AI secretary. You can ask for her or him. Administration phone: ${SECRETARY.phone}.`,
      links: [LINKS.secretary],
    };
  }

  if (/(email|e-mail|inbox)/.test(text)) {
    return {
      answer: `You can ask for her or him. Administration: ${OPERATOR.phone} or ${OPERATOR.emails.admin}. Enquiries: ${OPERATOR.emails.enquiries}. Administration & Operations: ${OPERATOR.emails.operations}.`,
      links: [LINKS.secretary],
    };
  }

  if (/(how do i|how to|what is|what's|whats|can i|where do i)\b/.test(text) && !detectTrade(raw)) {
    if (/(post|job|request|quote|hire)/.test(text)) {
      return {
        answer:
          "Sign in as a customer, then open Post a job or Request a quote. Posting any job is free. Describe the work, category, and location, then submit the form. Providers in any country can quote. Job payments stay off-platform.",
        links: [LINKS.job, LINKS.credits, LINKS.how],
      };
    }
    if (/(register|join|list|profile|sign up)/.test(text)) {
      return {
        answer:
          "Open Join, choose a client or provider account, then sign in. Providers finish the profile with a business name, bio, category, service area, website, and job photos before they can quote. Clients can add a bio and website too. On a listing, press View information, or Visit website when one is registered.",
        links: [{ href: "/register", label: "Join" }, LINKS.tradies],
      };
    }
  }

  if (/(building contract|written contract|home building contract|need a contract|building commission|qbcc)/.test(text)) {
    return {
      answer:
        "Uber Tradies uses the Fair Trading home building contract because it is fair for the client and the contractor. In NSW, residential work over $5,000 needs that written contract, and work over $20,000 uses the large jobs contract. Other states, territories, and New Zealand have their own amounts. After a quote is accepted, the provider can issue the contract on the job. Uber Tradies is not a party to that contract. See the building contracts page.",
      links: [LINKS.contracts, LINKS.safety, LINKS.how],
    };
  }

  const earlyJob = draftJob(raw);
  if (earlyJob?.trade) {
    return jobReply(earlyJob);
  }

  if (/(monthly plan|monthly plans|starter plan|pro plan|business plan|subscribe monthly|monthly subscription)/.test(text)) {
    return {
      answer:
        "Monthly credit plans, including Starter, Pro, and Business, are no longer available for new purchases. Existing monthly subscribers keep their current plan, credits, and Stripe billing until they cancel. Providers can still pay per lead, buy a yearly lead pack, or buy the Annual Unlimited Lead Pack. See the Pricing page and Fees & credits.",
      links: [{ href: "/pricing", label: "Pricing" }, LINKS.credits, LINKS.how],
    };
  }

  if (/(pay|payment|payout|paid lead|fee|invoice|credit pack|yearly pack|pay per lead)/.test(text)) {
    return {
      answer:
        "Platform credits and fees are paid with Stripe Checkout to UBERTRADIES PTY LTD. In every region, including Australia, providers can advertise for unlimited leads, pay per lead, or buy a yearly credit pack. Monthly plans are closed to new purchases. Existing monthly subscribers keep their current plan until they cancel. Job payments are settled directly between the parties. See the Credits page, Platform Services Agreement, and Privacy Policy.",
      links: [LINKS.credits, LINKS.how, LINKS.privacy],
    };
  }

  if (/(public liability|hbcf|need insurance|get insurance|insurance broker|insurer)/.test(text)) {
    return {
      answer:
        "Clients and contractors can get public liability insurance, HBCF cover, and other insurance through an independent broker or insurer registered on Uber Tradies. The insurer or broker can be in any country and can cover lawful work anywhere in the world, as long as they are legal where they work. Uber Tradies does not issue the policy. It may receive a commission from the insurance company. Open the Insurance page.",
      links: [LINKS.insurance, LINKS.safety],
    };
  }

  if (/(finance|loan|lend|funding|home improvement finance)/.test(text)) {
    return {
      answer:
        "Clients and contractors can ask a finance company, broker, or lender registered on Uber Tradies about finance for home improvements or any other lawful purpose. The finance company can be anywhere in the world and can finance lawful work anywhere in the world, as long as it is legal where it works. Uber Tradies does not lend the money. It may receive a commission from the finance company. Open the Finance page.",
      links: [LINKS.finance, LINKS.how],
    };
  }

  if (/(verif|licence|license|insurance|compliance|checked)/.test(text)) {
    return {
      answer:
        "Statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance Checked is an operator document check only. It is not an automatic check against a government register. Confirm licences and insurance with the tradie and the official local register. In New Zealand that can include LBP, EWRB, PGDB, and WorkSafe New Zealand.",
      links: [LINKS.safety, LINKS.readiness, LINKS.pathways],
    };
  }

  const job = draftJob(raw);
  const howTo = /(how do i|how to|what is|what's|whats|can i|where do i)\b/.test(text);
  if (job && !howTo && (job.trade || job.suburb || /(job|post|book|repair|leak|install|need|fix|lesson|teach|tutor)/.test(text))) {
    return jobReply(job);
  }

  if (/(readiness|pathway|apprentice|training|grant|workers compensation|vevo)/.test(text)) {
    return {
      answer:
        "Readiness & Pathways helps you clarify the task, location, scope, and evidence before you commit. The official source index covers work, workers, training, insurance, licensing, and finance for Australia and New Zealand. It is not legal, licensing, insurance, or financial advice, and the external links are not endorsements. Uber Tradies is not a regulator, insurer, employer, or licensing authority.",
      links: [LINKS.readiness, LINKS.pathways],
    };
  }

  if (/(privacy|terms|legal|abn|operator|company)/.test(text)) {
    return {
      answer:
        "The operator named for this app is UBERTRADIES PTY LTD, ABN 72 702 459 256, ACN 702 459 256. Check that ABN on ABN Lookup. Listed providers must supply a legal name and ABN or local business registration so the listing can be identified. Privacy Policy, Platform Services Agreement, and Legal identification are published for the live marketplace.",
      links: [
        { href: "/legal-identification", label: "Legal identification" },
        LINKS.privacy,
        { href: "/terms", label: "Platform Services Agreement" },
      ],
    };
  }

  if (/(international|overseas|auckland|wellington|christchurch|hamilton|tauranga|queenstown|dunedin|new zealand|london|manchester|toronto|vancouver|new york|los angeles|singapore|dubai|hong kong|canada|united states|global|cross-border|markets)/.test(text)) {
    return {
      answer:
        "Uber Tradies is in worldwide live trading, including Australia. Anyone in any country can post a job, and providers in any other country can quote. Tradies, tradesmen, and builders use job leads. Professional listings and other providers use a directory. Public listings show real registered providers only. Quotes use the job currency. Job settlements stay off-platform.",
      links: [{ href: "/markets", label: "Browse markets" }, LINKS.tradies],
    };
  }

  if (/(tradie|trainer|teacher|educator|tutor|nurse|doctor|engineer|broker|lender|professional|business|plumber|electrician|find|search|quote|register)/.test(text)) {
    return {
      answer:
        "Anyone offering lawful work can register and list a skill, trade, profession, or business. Use Find providers, or Markets, to browse worldwide listings. Nurses, doctors, engineers, insurance brokers, money brokers, lenders, NDIS providers, trainers, teachers, and other providers can list here. Public listings show real registered providers only. A provider can quote only jobs that match their category and service area. Availability depends on the area and the job.",
      links: [LINKS.tradies, LINKS.job],
    };
  }

  return {
    answer:
      `I am ${SECRETARY.displayName}, the automated Uber Tradies secretary. You can ask for her or him. Administration phone: ${SECRETARY.phone}. I can explain the live marketplace, draft a job from what you type, and point you to listings, verification, legal identification, and Readiness & Pathways. I cannot approve work, verify a licence, or take a payment.`,
    links: [LINKS.how, LINKS.safety, LINKS.readiness],
  };
}

export function draftJob(question: string): JobDraft | null {
  const cleaned = question.replace(/\s+/g, " ").trim().slice(0, 400);
  if (cleaned.length < 3) return null;

  const place = detectPlace(cleaned);
  const trade = detectTrade(cleaned);
  const urgency = detectUrgency(cleaned);
  const deferred = place ? isRegion(place.region) && !isActiveRegion(place.region) : false;
  const where = place?.suburb || "the confirmed suburb";
  const title = `${trade ? tradeName(trade) : "Trade"} job in ${where}`.slice(0, 120);
  const description = jobDescription(cleaned);

  return {
    title,
    trade,
    suburb: place?.suburb ?? "",
    region: place?.region ?? "Sydney",
    description: description.length >= 20 ? description : `${description} Add more detail before posting.`,
    urgency,
    deferred,
  };
}

function jobReply(job: JobDraft): SecretaryReply {
  const missing = [
    job.trade ? null : "trade",
    job.suburb ? null : "suburb",
  ].filter(Boolean);
  if (job.deferred) {
    return {
      answer:
        "That location is not open for live trading yet. This secretary will not prepare a live job there. You can still browse live listings and category guides for opened markets.",
      links: [
        {
          href: `/tradies?region=${encodeURIComponent(job.region || job.suburb || "Auckland")}`,
          label: "See matching live listings",
        },
        { href: "/markets", label: "Browse markets" },
      ],
      job,
    };
  }
  const links = [LINKS.job];
  if (job.trade && job.region) {
    links.unshift({
      href: `/tradies?trade=${encodeURIComponent(job.trade)}&region=${encodeURIComponent(job.region)}`,
      label: "See matching listings",
    });
  } else {
    links.unshift(LINKS.tradies);
  }

  return {
    answer: missing.length
      ? `I drafted a job brief and still need you to confirm the ${missing.join(" and ")}. Check the draft, then post it yourself. Nothing is sent to a tradie until you submit the job form.`
      : `I drafted a ${tradeName(job.trade)} job for ${job.suburb}, ${job.region}. Check the draft, then post it yourself. Nothing is sent to a tradie until you submit the job form.`,
    links,
    draft: job.description,
    job,
  };
}

function jobDescription(cleaned: string): string {
  const sentence = /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
  if (sentence.length >= 20) return sentence.slice(0, 4000);
  return `${sentence} Confirm the suburb, timing, and access notes.`.slice(0, 4000);
}

export function detectTrade(text: string): TradeSlug | "" {
  for (const hint of TRADE_HINTS) {
    if (hint.pattern.test(text)) return hint.trade;
  }
  const named = TRADES.find((trade) => text.toLowerCase().includes(trade.name.toLowerCase()));
  return named?.slug ?? "";
}

function mentionsPlace(text: string, place: string): boolean {
  const escaped = place.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

export function detectPlace(text: string): { suburb: string; region: string } | null {
  const namedRegions = MARKETS.map((market) => market.region)
    .filter((region) => mentionsPlace(text, region))
    .sort((a, b) => b.length - a.length);
  const suburbMatches = SUBURBS.filter((place) => mentionsPlace(text, place.suburb)).sort(
    (a, b) => b.suburb.length - a.suburb.length,
  );

  if (mentionsPlace(text, "Hamilton")) {
    const nzHint = /\b(waikato|new zealand|\bnz\b)\b/i.test(text);
    const nswHint = /\b(newcastle|nsw|new south wales|charlestown|mayfield)\b/i.test(text);
    if (nzHint && !nswHint) {
      return { suburb: mentionsPlace(text, "Hamilton East") ? "Hamilton East" : "Hamilton", region: "Hamilton" };
    }
    return { suburb: "Hamilton", region: "Newcastle" };
  }

  if (/\bwaikato\b/i.test(text)) {
    return { suburb: "Hamilton", region: "Hamilton" };
  }

  if (namedRegions[0]) {
    const region = namedRegions[0];
    const localSuburb = suburbMatches.find((place) => place.region === region);
    return { suburb: localSuburb?.suburb ?? region, region };
  }

  if (/\b(nsw|new south wales)\b/i.test(text)) {
    const nswMatch = suburbMatches.find((place) =>
      ["Sydney", "Central Coast", "Newcastle", "Wider NSW"].includes(place.region),
    );
    return nswMatch ?? { suburb: "Sydney", region: "Sydney" };
  }

  if (/\b(new zealand|\bnz\b)\b/i.test(text)) {
    return { suburb: "Auckland", region: "Auckland" };
  }

  return suburbMatches[0] ?? null;
}

export function detectUrgency(text: string): JobDraft["urgency"] {
  if (/\b(urgent|asap|emergency|today|tonight)\b/i.test(text)) return "urgent";
  if (/\b(this week|soon|tomorrow)\b/i.test(text)) return "this_week";
  return "flexible";
}
