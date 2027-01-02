"use client";

import { OPERATOR } from "@/lib/entity";
import { qrSvg } from "@/lib/qr-svg";
import { SITE_URL } from "@/lib/seo";
import { CopyButton } from "./CopyButton";
import { ShareUberTradies } from "./ShareUberTradies";
import { useI18n } from "./I18nProvider";

const ANNOUNCEMENTS = [
  { title: "promoRadioTitle", body: "promoRadioBody" },
  { title: "promoNewsTitle", body: "promoNewsBody" },
  { title: "promoSocialTitle", body: "promoSocialBody" },
  { title: "promoBoardTitle", body: "promoBoardBody" },
  { title: "promoLinkedInTitle", body: "promoLinkedInBody" },
] as const;

const FOUNDING_NOTES = [
  { title: "promoFoundingFacebookTitle", body: "promoFoundingFacebookBody" },
  { title: "promoFoundingCustomerTitle", body: "promoFoundingCustomerBody" },
  { title: "promoFoundingVideoTitle", body: "promoFoundingVideoBody" },
  { title: "promoFoundingLinkedInTitle", body: "promoFoundingLinkedInBody" },
  { title: "promoFoundingOutreachTitle", body: "promoFoundingOutreachBody" },
] as const;

const COUNTRY_NOTES = [
  { title: "promoNzSocialTitle", body: "promoNzSocialBody" },
  { title: "promoNzOutreachTitle", body: "promoNzOutreachBody" },
  { title: "promoUkSocialTitle", body: "promoUkSocialBody" },
  { title: "promoUkOutreachTitle", body: "promoUkOutreachBody" },
  { title: "promoUsSocialTitle", body: "promoUsSocialBody" },
  { title: "promoUsOutreachTitle", body: "promoUsOutreachBody" },
  { title: "promoCaSocialTitle", body: "promoCaSocialBody" },
  { title: "promoCaOutreachTitle", body: "promoCaOutreachBody" },
  { title: "promoBuilderTitle", body: "promoBuilderBody" },
  { title: "promoPropertyTitle", body: "promoPropertyBody" },
] as const;

export function PromoKit() {
  const { t } = useI18n();
  const svg = qrSvg(SITE_URL, { title: t("promoQrAlt") });

  return (
    <div className="grid gap-8 pb-16">
      <ShareUberTradies />
      <section aria-labelledby="promo-kit-title">
        <h2 id="promo-kit-title" className="text-3xl">
          {t("promoKitTitle")}
        </h2>
        <p className="muted mt-2 leading-7">{t("promoKitLead")}</p>
        <div className="grid gap-4 mt-6">
          {ANNOUNCEMENTS.map((item) => (
            <article key={item.title} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-2xl">{t(item.title)}</h3>
                <CopyButton text={t(item.body)} />
              </div>
              <p className="mt-3 leading-7">{t(item.body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="promo-founding-title">
        <h2 id="promo-founding-title" className="text-3xl">
          {t("promoFoundingTitle")}
        </h2>
        <p className="muted mt-2 leading-7">{t("promoFoundingLead")}</p>
        <div className="grid gap-4 mt-6">
          {FOUNDING_NOTES.map((item) => (
            <article key={item.title} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-2xl">{t(item.title)}</h3>
                <CopyButton text={t(item.body)} />
              </div>
              <p className="mt-3 leading-7">{t(item.body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="promo-country-title">
        <h2 id="promo-country-title" className="text-3xl">
          {t("promoCountryTitle")}
        </h2>
        <p className="muted mt-2 leading-7">{t("promoCountryLead")}</p>
        <div className="grid gap-4 mt-6">
          {COUNTRY_NOTES.map((item) => (
            <article key={item.title} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-2xl">{t(item.title)}</h3>
                <CopyButton text={t(item.body)} />
              </div>
              <p className="mt-3 leading-7">{t(item.body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="card p-6" aria-labelledby="promo-flyer-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="promo-flyer-title" className="text-3xl">
              {t("promoFlyerTitle")}
            </h2>
            <p className="muted mt-2 leading-7">{t("promoFlyerLead")}</p>
          </div>
          <button
            type="button"
            className="btn btn-primary tap-target no-print"
            onClick={() => {
              document.body.dataset.printTarget = "flyer";
              window.print();
              delete document.body.dataset.printTarget;
            }}
          >
            {t("promoPrintFlyer")}
          </button>
        </div>
        <article id="print-flyer" className="print-flyer mt-6">
          <p className="text-sm font-semibold uppercase tracking-wide">{OPERATOR.legalName}</p>
          <h3 className="text-3xl mt-2">{t("promoFlyerHeadline")}</h3>
          <p className="mt-3 leading-7">{t("promoFlyerScan")}</p>
          <div
            className="print-flyer-qr mt-4"
            dangerouslySetInnerHTML={{ __html: svg }}
            role="img"
            aria-label={t("promoQrAlt")}
          />
          <p className="mt-4 text-lg font-semibold">{SITE_URL}</p>
          <p className="mt-2 leading-7">
            ABN {OPERATOR.abn} · ACN {OPERATOR.acn}
          </p>
          <p className="leading-7">
            {OPERATOR.phone} · {OPERATOR.emails.enquiries}
          </p>
        </article>
      </section>
    </div>
  );
}
