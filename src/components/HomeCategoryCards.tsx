"use client";

import Link from "next/link";
import { useI18n } from "./I18nProvider";

const CARDS = [
  { href: "/jobs/new", title: "cardCustomersTitle", body: "cardCustomersBody", cta: "cardCustomersCta" },
  { href: "/register?role=provider", title: "cardTradiesTitle", body: "cardTradiesBody", cta: "registerBusinessPrimaryCta" },
  { href: "/categories#professional", title: "cardProfessionalsTitle", body: "cardProfessionalsBody", cta: "cardProfessionalsCta" },
  { href: "/insurance", title: "cardInsuranceTitle", body: "cardInsuranceBody", cta: "cardInsuranceCta" },
  { href: "/finance", title: "cardFinanceTitle", body: "cardFinanceBody", cta: "cardFinanceCta" },
  { href: "/categories#training", title: "cardEducatorsTitle", body: "cardEducatorsBody", cta: "cardEducatorsCta" },
  { href: "/categories#business", title: "cardSuppliersTitle", body: "cardSuppliersBody", cta: "cardSuppliersCta" },
] as const;

export function HomeCategoryCards() {
  const { t } = useI18n();
  return (
    <section className="shell py-6" aria-labelledby="home-category-cards">
      <h2 id="home-category-cards" className="text-3xl">
        {t("homeCardsTitle")}
      </h2>
      <p className="muted mt-1 mb-5 max-w-3xl leading-7">{t("homeCardsLead")}</p>
      <div className="grid-cards">
        {CARDS.map((card) => (
          <Link key={card.href} href={card.href} className="card p-5 no-underline">
            <h3 className="text-xl">{t(card.title)}</h3>
            <p className="muted text-sm mt-2 leading-6">{t(card.body)}</p>
            <p className="mt-4 text-sm font-semibold text-[var(--forest)]">{t(card.cta)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
