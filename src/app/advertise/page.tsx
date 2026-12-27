import Link from "next/link";
import { AdCampaignPack } from "@/components/AdCampaignPack";
import { CampaignBuilder } from "@/components/CampaignBuilder";
import { PromoKit } from "@/components/PromoKit";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { PricingChoice } from "@/components/PricingChoice";
import { T } from "@/components/T";
import { TradiePricingGate } from "@/components/TradiePricingGate";
import { OPERATOR, WORLDWIDE_LISTING_MODELS_NOTICE } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

const notices = [
  {
    title: "Short public notice",
    body: "Uber Tradies is the local and international marketplace for trades, labour, training and professional services, live at https://ubertradies.site. Local work is listed in every city and region, and international or cross-border jobs can be posted from any country. Anyone in any country can post a job or service request, and providers in any other country can view and quote. People offering lawful labour, skills, trades, training, or professional services can register and list their details. Operated by UBERTRADIES PTY LTD.",
  },
  {
    title: "For people looking for work",
    body: "If you have a lawful skill, trade, profession, or business, list it on Uber Tradies: https://ubertradies.site/register?role=provider. Nurses, doctors, engineers, brokers, lenders, NDIS providers, trainers, teachers, tradespeople, and other providers can publish their details.",
  },
  {
    title: "For customers and businesses",
    body: "Need lawful work done? Post a job on Uber Tradies and compare provider quotes: https://ubertradies.site/jobs/new. Browse listings at https://ubertradies.site/tradies.",
  },
  {
    title: "For free directories and community boards",
    body: "Uber Tradies — local and international marketplace for trades, labour, training and professional services. Local work in every city and region, plus international and cross-border jobs worldwide. Public site: https://ubertradies.site. Categories: https://ubertradies.site/categories. Markets: https://ubertradies.site/markets.",
  },
];

export const metadata = pageMetadata({
  title: "Advertise Uber Tradies",
  description:
    "Public notices for listing Uber Tradies on free directories, community boards, and business networks. Operated by UBERTRADIES PTY LTD.",
  path: "/advertise",
});

export default function AdvertisePage() {
  return (
    <TradiePricingGate>
    <div className="shell py-10 pb-24 max-w-5xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Advertise", path: "/advertise" }]} />
      <h1 className="text-4xl">
        <T k="advertiseTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="advertiseLead" vars={{ entity: OPERATOR.legalName }} />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/register?role=provider" className="btn btn-primary">
          <T k="listSkillOrBusiness" />
        </Link>
        <Link href="/jobs/new" className="btn btn-ghost">
          <T k="postJob" />
        </Link>
        <Link href="/categories" className="btn btn-ghost">
          <T k="navCategories" />
        </Link>
        <Link href="/promote" className="btn btn-ghost">
          <T k="promoOpenKit" />
        </Link>
      </div>
      <div className="mt-8 grid gap-8">
        <PromoKit />
        <CampaignBuilder />
        <AdCampaignPack />
      </div>
      <div className="grid gap-4 mt-8">
        {notices.map((notice) => (
          <article key={notice.title} className="card p-6">
            <h2 className="text-2xl">{notice.title}</h2>
            <p className="mt-3 leading-7">{notice.body}</p>
          </article>
        ))}
      </div>
      <div className="mt-8">
        <PricingChoice />
      </div>
      <article className="card p-6 mt-8">
        <h2 className="text-2xl">
          <T k="advertiseBusiness" />
        </h2>
        <p className="mt-3 leading-7">
          Providers can choose the Annual Unlimited Lead Pack at $1,200 + GST for 12 months with unlimited lead releases,
          unlimited postcodes, and unlimited service radiuses, a yearly lead credit pack, or pay per lead. Yearly packs
          are Lite A$30 + GST / year for 55 credits, Starter A$80 + GST / year, Advanced A$200 + GST / year, Premium A$400 + GST / year, and Platinum
          A$600 + GST / year, all with unlimited postcodes. Anyone who buys a lead pack gets lead quotes at 10% less than the
          advertised pay-per-lead price, in addition to the 30-minute priority window and quote priority. In the first 30
          minutes every new lead goes first to lead-credit-pack holders, and priority is given to their quotes. After 30
          minutes the lead is released to pay-per-lead providers. After 7 days with no quotes,
          the lead scales down by 1 credit per day until it is free. Each job lead can be
          accepted by up to 3 businesses unless the client asks for more. Professional listings and other non-trade
          providers use a directory model, where clients find the listing and send an enquiry. {WORLDWIDE_LISTING_MODELS_NOTICE}{" "}
          Uber Tradies does not take a commission on the job.
        </p>
        <Link href="/payments" className="btn btn-primary mt-4">
          <T k="advertiseOrBuy" />
        </Link>
      </article>
      <p className="muted mt-6 leading-7">
        Public listings show real registered providers only. Platform credits are
        purchased with Stripe Checkout in any currency supported by Stripe with daily exchange-rate conversion. Job
        payments are settled directly between the parties. Only lawful work may be listed.
      </p>
    </div>
    </TradiePricingGate>
  );
}
