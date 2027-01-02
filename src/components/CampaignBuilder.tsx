"use client";

import { useMemo, useState } from "react";
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_DESTINATIONS,
  DEFAULT_CAMPAIGN_NAME,
  DEFAULT_REGION_SLUG,
  DEFAULT_TRADE_SLUG,
  buildCampaignUrl,
  type CampaignChannel,
  type CampaignDestination,
} from "@/lib/campaign";
import { SEO_REGION_LANDINGS, SEO_TRADE_LANDINGS } from "@/lib/seo-landings";
import { qrSvg } from "@/lib/qr-svg";
import { CopyButton } from "./CopyButton";
import { useI18n } from "./I18nProvider";
import type { MessageKey } from "@/lib/i18n/dictionaries";

function BreakableUrl({ url }: { url: string }) {
  const parts = url.split(/([/?&=])/);
  return (
    <>
      {parts.map((part, index) => (
        <span key={`${part}-${index}`}>
          {part}
          {part === "/" || part === "?" || part === "&" || part === "=" ? <wbr /> : null}
        </span>
      ))}
    </>
  );
}

const DESTINATION_KEYS: Record<CampaignDestination, MessageKey> = {
  home: "campaignDestHome",
  job: "campaignDestJob",
  register: "campaignDestRegister",
  trade: "campaignDestTrade",
  region: "campaignDestRegion",
};

const CHANNEL_KEYS: Record<CampaignChannel, MessageKey> = {
  google: "campaignChannelGoogle",
  facebook: "campaignChannelFacebook",
  instagram: "campaignChannelInstagram",
  linkedin: "campaignChannelLinkedIn",
  youtube: "campaignChannelYoutube",
  radio: "campaignChannelRadio",
  newspaper: "campaignChannelNewspaper",
  flyer: "campaignChannelFlyer",
  ute: "campaignChannelUte",
  whatsapp: "campaignChannelWhatsApp",
  email: "campaignChannelEmail",
  partner: "campaignChannelPartner",
};

function printTarget(id: string) {
  document.body.dataset.printTarget = id;
  window.print();
  delete document.body.dataset.printTarget;
}

export function CampaignBuilder() {
  const { t } = useI18n();
  const [destination, setDestination] = useState<CampaignDestination>("home");
  const [channel, setChannel] = useState<CampaignChannel>("google");
  const [campaign, setCampaign] = useState(DEFAULT_CAMPAIGN_NAME);
  const [tradeSlug, setTradeSlug] = useState(DEFAULT_TRADE_SLUG);
  const [regionSlug, setRegionSlug] = useState(DEFAULT_REGION_SLUG);

  const url = useMemo(
    () => buildCampaignUrl({ destination, channel, campaign, tradeSlug, regionSlug }),
    [destination, channel, campaign, tradeSlug, regionSlug],
  );
  const svg = useMemo(() => qrSvg(url, { title: t("campaignQrAlt") }), [url, t]);

  function downloadSvg() {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `ubertradies-${channel}-${campaign || DEFAULT_CAMPAIGN_NAME}.svg`;
    link.click();
    URL.revokeObjectURL(href);
  }

  return (
    <section className="card p-6" aria-labelledby="campaign-builder-title">
      <h2 id="campaign-builder-title" className="text-3xl">
        {t("campaignBuilderTitle")}
      </h2>
      <p className="muted mt-2 leading-7">{t("campaignBuilderLead")}</p>
      <div className="campaign-builder-grid mt-6">
        <label className="campaign-field">
          <span>{t("campaignDestination")}</span>
          <select
            className="campaign-input"
            value={destination}
            onChange={(event) => setDestination(event.target.value as CampaignDestination)}
          >
            {CAMPAIGN_DESTINATIONS.map((item) => (
              <option key={item} value={item}>
                {t(DESTINATION_KEYS[item])}
              </option>
            ))}
          </select>
        </label>
        {destination === "trade" ? (
          <label className="campaign-field">
            <span>{t("campaignTrade")}</span>
            <select className="campaign-input" value={tradeSlug} onChange={(event) => setTradeSlug(event.target.value)}>
              {SEO_TRADE_LANDINGS.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {destination === "region" ? (
          <label className="campaign-field">
            <span>{t("campaignRegion")}</span>
            <select
              className="campaign-input"
              value={regionSlug}
              onChange={(event) => setRegionSlug(event.target.value)}
            >
              {SEO_REGION_LANDINGS.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="campaign-field">
          <span>{t("campaignChannel")}</span>
          <select
            className="campaign-input"
            value={channel}
            onChange={(event) => setChannel(event.target.value as CampaignChannel)}
          >
            {CAMPAIGN_CHANNELS.map((item) => (
              <option key={item} value={item}>
                {t(CHANNEL_KEYS[item])}
              </option>
            ))}
          </select>
        </label>
        <label className="campaign-field">
          <span>{t("campaignName")}</span>
          <input
            className="campaign-input"
            value={campaign}
            onChange={(event) => setCampaign(event.target.value)}
            placeholder={DEFAULT_CAMPAIGN_NAME}
            autoComplete="off"
          />
          <span className="muted text-sm">{t("campaignNameHint")}</span>
        </label>
      </div>
      <div className="mt-6">
        <p className="font-semibold">{t("campaignUrlLabel")}</p>
        <p className="campaign-url mt-2" data-testid="campaign-url">
          <BreakableUrl url={url} />
        </p>
        <div className="mt-4 flex flex-wrap gap-3 no-print">
          <CopyButton text={url} label={t("campaignCopyLink")} />
          <button type="button" className="btn btn-ghost tap-target" onClick={downloadSvg}>
            {t("campaignDownloadSvg")}
          </button>
          <button type="button" className="btn btn-primary tap-target" onClick={() => printTarget("campaign-card")}>
            {t("campaignPrintCard")}
          </button>
        </div>
      </div>
      <article id="print-campaign-card" className="print-sheet print-pocket mt-6">
        <p className="text-sm font-semibold uppercase tracking-wide">UBERTRADIES PTY LTD</p>
        <h3 className="text-2xl mt-2">{t("campaignPrintHeadline")}</h3>
        <div
          className="print-flyer-qr mt-4"
          dangerouslySetInnerHTML={{ __html: svg }}
          role="img"
          aria-label={t("campaignQrAlt")}
        />
        <p className="campaign-url mt-4 text-lg font-semibold">
          <BreakableUrl url={url} />
        </p>
        <p className="mt-2 leading-7">ABN 72 702 459 256 · +61 420 112 731</p>
      </article>
    </section>
  );
}
