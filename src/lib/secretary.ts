import { TRADES, isInternationalRegion, tradeName, type TradeSlug } from "./constants";

export type JobDraft = {
  title: string;
  trade: TradeSlug | "";
  suburb: string;
  region: string;
  description: string;
  urgency: "flexible" | "this_week" | "urgent";
  deferred: boolean;
};

export type SecretaryReply = {
  answer: string;
  links: { href: string; label: string }[];
  draft?: string;
  job?: JobDraft;
};

const LINKS = {
  tradies: { href: "/tradies", label: "Find sample tradies" },
  job: { href: "/jobs/new", label: "Post a test job" },
  pathways: { href: "/pathways", label: "NSW Pathways" },
  safety: { href: "/safety", label: "Safety and compliance" },
  how: { href: "/how-it-works", label: "How it works" },
  privacy: { href: "/privacy", label: "Draft privacy policy" },
  secretary: { href: "/secretary", label: "Ask the secretary" },
};

const SUBURBS: { suburb: string; region: string }[] = [
  { suburb: "Surry Hills", region: "Sydney" },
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
];

const TRADE_HINTS: { trade: TradeSlug; pattern: RegExp }[] = [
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
      answer: "Ask about posting a test job, finding a sample tradie, verification, NSW pathways, or what is still held.",
      links: [LINKS.how, LINKS.tradies],
    };
  }

  if (/(phone|call|telephone|sms|text me)/.test(text)) {
    return {
      answer:
        "No phone line or SMS service is connected, and no public number is published. This secretary answers on the website and app only. It cannot place calls or speak for a tradie.",
      links: [LINKS.how],
    };
  }

  if (/(pay|payment|payout|paid lead|fee|invoice)/.test(text)) {
    return {
      answer:
        "Non-sample bookings can be paid with Stripe Checkout once the Stripe keys are connected. Sample jobs are never charged. Tradie payouts stay held. Terms and Privacy remain drafts pending formal legal review.",
      links: [LINKS.how, LINKS.privacy],
    };
  }

  if (/(verif|licence|license|insurance|compliance|checked)/.test(text)) {
    return {
      answer:
        "Statuses are Unverified, Documents Submitted, Under Review, and Compliance Checked. Compliance Checked is an operator document check only. It is not an automatic check against a government register. Confirm licences and insurance with the tradie and the official NSW register.",
      links: [LINKS.safety, LINKS.pathways],
    };
  }

  if (/(pathway|apprentice|training|grant|workers compensation|vevo)/.test(text)) {
    return {
      answer:
        "NSW Pathways is an information index for work, workers, training, insurance, licensing, and finance. It is not legal, licensing, insurance, or financial advice, and the external links are not endorsements.",
      links: [LINKS.pathways],
    };
  }

  if (/(privacy|terms|legal|abn|operator|company)/.test(text)) {
    return {
      answer:
        "The operator named for this app is UBERTRADIES PTY LTD, ABN 72 702 459 256, ACN 702 459 256. Privacy Policy and Terms of Use are drafts pending formal legal review.",
      links: [LINKS.privacy, { href: "/terms", label: "Draft terms" }],
    };
  }

  const job = draftJob(raw);
  if (job && (job.trade || job.suburb || /(job|post|book|repair|leak|install|need|fix)/.test(text))) {
    return jobReply(job);
  }

  if (/(international|overseas|auckland|wellington|london|manchester|singapore|dubai|global|cross-border|markets)/.test(text)) {
    return {
      answer:
        "The primary launch area is Sydney, the Central Coast, and Newcastle. Wider Australia and the global catalogue — Auckland, Wellington, London, Manchester, Singapore, and Dubai — are open for private/team browsing and test jobs. Public cross-border launch and international checkout stay held.",
      links: [{ href: "/markets", label: "Browse markets" }, LINKS.tradies],
    };
  }

  if (/(tradie|plumber|electrician|find|search|quote)/.test(text)) {
    return {
      answer:
        "Use Find tradies or Markets to browse synthetic sample listings for NSW, wider Australia, and the global catalogue. A tradie can quote only jobs that match their trade and service area. Availability depends on the area and the job.",
      links: [LINKS.tradies, LINKS.job],
    };
  }

  return {
    answer:
      "I am the automated Uber Tradies secretary. I can explain the private trading workflow, draft a test job from what you type, and point you to sample listings, verification, and NSW Pathways. I cannot approve work, verify a licence, take a payment, or place a phone call.",
    links: [LINKS.how, LINKS.safety, LINKS.pathways],
  };
}

export function draftJob(question: string): JobDraft | null {
  const cleaned = question.replace(/\s+/g, " ").trim().slice(0, 400);
  if (cleaned.length < 3) return null;

  const place = detectPlace(cleaned);
  const trade = detectTrade(cleaned);
  const urgency = detectUrgency(cleaned);
  const deferred = false;
  const where = place?.suburb || "the confirmed suburb";
  const title = `${trade ? tradeName(trade) : "Test"} job in ${where}`.slice(0, 120);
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
  const international = isInternationalRegion(job.region);

  if (international) {
    return {
      answer: missing.length
        ? `I drafted a private/team test job for the global catalogue and still need you to confirm the ${missing.join(" and ")}. Public cross-border launch and international checkout stay held.`
        : `I drafted a ${tradeName(job.trade)} test job for ${job.suburb}, ${job.region}. This is a global catalogue private/team test. Public cross-border launch and international checkout stay held. Check the draft, then post it yourself.`,
      links: [
        {
          href: `/tradies?region=${encodeURIComponent(job.region)}`,
          label: "See matching sample listings",
        },
        LINKS.job,
      ],
      draft: job.description,
      job,
    };
  }
  const links = [LINKS.job];
  if (job.trade && job.region) {
    links.unshift({
      href: `/tradies?trade=${encodeURIComponent(job.trade)}&region=${encodeURIComponent(job.region)}`,
      label: "See matching sample listings",
    });
  } else {
    links.unshift(LINKS.tradies);
  }

  return {
    answer: missing.length
      ? `I drafted a test job brief and still need you to confirm the ${missing.join(" and ")}. Check the draft, then post it yourself. Live public matching remains held, and nothing is sent to a tradie until you submit the job form.`
      : `I drafted a ${tradeName(job.trade)} test job for ${job.suburb}, ${job.region}. Check the draft, then post it yourself. Live public matching remains held, and nothing is sent to a tradie until you submit the job form.`,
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

function detectTrade(text: string): TradeSlug | "" {
  for (const hint of TRADE_HINTS) {
    if (hint.pattern.test(text)) return hint.trade;
  }
  const named = TRADES.find((trade) => text.toLowerCase().includes(trade.name.toLowerCase()));
  return named?.slug ?? "";
}

function detectPlace(text: string): { suburb: string; region: string } | null {
  const lower = text.toLowerCase();
  const ranked = [...SUBURBS].sort((a, b) => b.suburb.length - a.suburb.length);
  for (const place of ranked) {
    if (lower.includes(place.suburb.toLowerCase())) return place;
  }
  return null;
}

function detectUrgency(text: string): JobDraft["urgency"] {
  if (/\b(urgent|asap|emergency|today|tonight)\b/i.test(text)) return "urgent";
  if (/\b(this week|soon|tomorrow)\b/i.test(text)) return "this_week";
  return "flexible";
}
