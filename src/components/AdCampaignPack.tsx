"use client";

import {
  GOOGLE_CUSTOMER_ADS,
  GOOGLE_KEYWORDS,
  GOOGLE_SITELINKS,
  GOOGLE_TRADIE_ADS,
  LINKEDIN_ADS,
  META_ADS,
  PRINT_ASSETS,
  SHORT_SCRIPTS,
} from "@/lib/ad-campaigns";
import { qrSvg } from "@/lib/qr-svg";
import { SITE_URL } from "@/lib/seo";
import { CopyButton } from "./CopyButton";
import { useI18n } from "./I18nProvider";

function printTarget(id: string) {
  document.body.dataset.printTarget = id;
  window.print();
  delete document.body.dataset.printTarget;
}

function CopyBlock({ title, text }: { title: string; text: string }) {
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h4 className="text-xl">{title}</h4>
        <CopyButton text={text} />
      </div>
      <pre className="ad-copy mt-3">{text}</pre>
    </article>
  );
}

export function AdCampaignPack() {
  const { t } = useI18n();
  const svg = qrSvg(SITE_URL, { title: t("promoQrAlt") });
  const customerCopy = [
    t("adPackHeadlines"),
    ...GOOGLE_CUSTOMER_ADS.headlines,
    "",
    t("adPackDescriptions"),
    ...GOOGLE_CUSTOMER_ADS.descriptions,
  ].join("\n");
  const tradieCopy = [
    t("adPackHeadlines"),
    ...GOOGLE_TRADIE_ADS.headlines,
    "",
    t("adPackDescriptions"),
    ...GOOGLE_TRADIE_ADS.descriptions,
  ].join("\n");
  const sitelinkCopy = GOOGLE_SITELINKS.map((item) => `${item.text} — https://ubertradies.site${item.path}`).join("\n");
  const keywordCopy = [...GOOGLE_KEYWORDS.australia, ...GOOGLE_KEYWORDS.global].join("\n");
  const metaCopy = [
    t("adPackPrimaryText"),
    ...META_ADS.primaryText,
    "",
    t("adPackHeadlines"),
    ...META_ADS.headlines,
    "",
    t("adPackDescriptions"),
    ...META_ADS.descriptions,
    "",
    t("adPackCtas"),
    ...META_ADS.ctas,
  ].join("\n");
  const linkedInCopy = [
    ...LINKEDIN_ADS.audiences,
    "",
    ...LINKEDIN_ADS.headlines,
    "",
    ...LINKEDIN_ADS.body,
    "",
    ...LINKEDIN_ADS.ctas,
  ].join("\n");

  return (
    <div className="grid gap-8">
      <section aria-labelledby="ad-pack-title">
        <h2 id="ad-pack-title" className="text-3xl">
          {t("adPackTitle")}
        </h2>
        <p className="muted mt-2 leading-7">{t("adPackLead")}</p>
        <p className="muted mt-2 leading-7">{t("adPackEnglishNote")}</p>
      </section>

      <section className="grid gap-4" aria-labelledby="ad-google-title">
        <h3 id="ad-google-title" className="text-2xl">
          {t("adPackGoogleTitle")}
        </h3>
        <p className="muted leading-7">{t("adPackGoogleLead")}</p>
        <CopyBlock title={t("adPackCustomerGroup")} text={customerCopy} />
        <CopyBlock title={t("adPackTradieGroup")} text={tradieCopy} />
        <CopyBlock title={t("adPackSitelinks")} text={sitelinkCopy} />
        <CopyBlock title={t("adPackKeywords")} text={keywordCopy} />
      </section>

      <section className="grid gap-4" aria-labelledby="ad-meta-title">
        <h3 id="ad-meta-title" className="text-2xl">
          {t("adPackMetaTitle")}
        </h3>
        <p className="muted leading-7">{t("adPackMetaLead")}</p>
        <CopyBlock title={t("adPackMetaTitle")} text={metaCopy} />
      </section>

      <section className="grid gap-4" aria-labelledby="ad-linkedin-title">
        <h3 id="ad-linkedin-title" className="text-2xl">
          {t("adPackLinkedInTitle")}
        </h3>
        <p className="muted leading-7">{t("adPackLinkedInLead")}</p>
        <CopyBlock title={t("adPackLinkedInTitle")} text={linkedInCopy} />
      </section>

      <section className="grid gap-4" aria-labelledby="ad-scripts-title">
        <h3 id="ad-scripts-title" className="text-2xl">
          {t("adPackScriptsTitle")}
        </h3>
        <p className="muted leading-7">{t("adPackScriptsLead")}</p>
        <CopyBlock title={t("adPackScript15")} text={`${SHORT_SCRIPTS.radio15}\n\n${SHORT_SCRIPTS.video15}`} />
        <CopyBlock title={t("adPackScript30")} text={`${SHORT_SCRIPTS.radio30}\n\n${SHORT_SCRIPTS.video30}`} />
      </section>

      <section className="grid gap-4" aria-labelledby="ad-print-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id="ad-print-title" className="text-2xl">
              {t("adPackPrintTitle")}
            </h3>
            <p className="muted mt-2 leading-7">{t("adPackPrintLead")}</p>
          </div>
          <div className="flex flex-wrap gap-3 no-print">
            <button type="button" className="btn btn-primary tap-target" onClick={() => printTarget("poster")}>
              {t("adPackPrintPoster")}
            </button>
            <button type="button" className="btn btn-ghost tap-target" onClick={() => printTarget("pocket")}>
              {t("adPackPrintPocket")}
            </button>
          </div>
        </div>
        <article id="print-poster" className="print-sheet print-poster">
          <p className="text-sm font-semibold uppercase tracking-wide">{PRINT_ASSETS.legalName}</p>
          <h4 className="text-4xl mt-3">{t("adPackPosterTitle")}</h4>
          <p className="mt-3 text-xl leading-8">{PRINT_ASSETS.posterHeadline}</p>
          <p className="mt-2 leading-7">{PRINT_ASSETS.posterScan}</p>
          <div
            className="print-flyer-qr mt-6"
            dangerouslySetInnerHTML={{ __html: svg }}
            role="img"
            aria-label={t("promoQrAlt")}
          />
          <p className="mt-6 text-2xl font-semibold">{PRINT_ASSETS.site}</p>
          <p className="mt-2 leading-7">
            ABN {PRINT_ASSETS.abn} · ACN {PRINT_ASSETS.acn}
          </p>
          <p className="leading-7">
            {PRINT_ASSETS.phone} · {PRINT_ASSETS.email}
          </p>
        </article>
        <article id="print-pocket" className="print-sheet print-pocket">
          <p className="text-sm font-semibold uppercase tracking-wide">{PRINT_ASSETS.legalName}</p>
          <h4 className="text-2xl mt-2">{t("adPackPocketTitle")}</h4>
          <p className="mt-2 leading-7">{PRINT_ASSETS.pocketHeadline}</p>
          <div
            className="print-flyer-qr mt-4"
            dangerouslySetInnerHTML={{ __html: svg }}
            role="img"
            aria-label={t("promoQrAlt")}
          />
          <p className="mt-4 text-lg font-semibold">{PRINT_ASSETS.site}</p>
          <p className="mt-2 leading-7">
            ABN {PRINT_ASSETS.abn} · {PRINT_ASSETS.phone}
          </p>
        </article>
      </section>
    </div>
  );
}
