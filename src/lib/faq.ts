import type { FaqMessageKey } from "./i18n/faq-en";

export const FAQ_SECTIONS = [
  {
    id: "customers",
    titleKey: "faqSectionCustomers",
    items: [
      { id: "post-job", questionKey: "faqPostJobQ", answerKey: "faqPostJobA" },
      { id: "quotes-updates", questionKey: "faqQuotesUpdatesQ", answerKey: "faqQuotesUpdatesA" },
      { id: "verify", questionKey: "faqVerifyQ", answerKey: "faqVerifyA" },
      { id: "recommendations", questionKey: "faqRecommendationsQ", answerKey: "faqRecommendationsA" },
      { id: "voice-guide", questionKey: "faqVoiceGuideQ", answerKey: "faqVoiceGuideA" },
    ],
  },
  {
    id: "providers",
    titleKey: "faqSectionProviders",
    items: [
      { id: "who-can-list", questionKey: "faqWhoCanListQ", answerKey: "faqWhoCanListA" },
      { id: "yearly-packs", questionKey: "faqYearlyPacksQ", answerKey: "faqYearlyPacksA" },
      { id: "pay-per-lead", questionKey: "faqPayPerLeadQ", answerKey: "faqPayPerLeadA" },
      { id: "credit-decay", questionKey: "faqCreditDecayQ", answerKey: "faqCreditDecayA" },
      { id: "currencies", questionKey: "faqCurrenciesQ", answerKey: "faqCurrenciesA" },
      { id: "lead-alerts", questionKey: "faqLeadAlertsQ", answerKey: "faqLeadAlertsA" },
    ],
  },
  {
    id: "about",
    titleKey: "faqSectionAbout",
    items: [
      { id: "operator", questionKey: "faqOperatorQ", answerKey: "faqOperatorA" },
      { id: "upon", questionKey: "faqUponQ", answerKey: "faqUponA" },
      { id: "legal-review", questionKey: "faqLegalReviewQ", answerKey: "faqLegalReviewA" },
      { id: "contact", questionKey: "faqContactQ", answerKey: "faqContactA" },
    ],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  titleKey: FaqMessageKey;
  items: ReadonlyArray<{ id: string; questionKey: FaqMessageKey; answerKey: FaqMessageKey }>;
}>;

export const FAQ_ITEMS = FAQ_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({
    ...item,
    sectionId: section.id,
  })),
);
