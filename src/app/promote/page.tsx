import Link from "next/link";
import { AdCampaignPack } from "@/components/AdCampaignPack";
import { CampaignBuilder } from "@/components/CampaignBuilder";
import { PromoKit } from "@/components/PromoKit";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { OPERATOR } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export const metadata = pageMetadata({
  title: "Free worldwide promotion and media kit",
  description:
    "Copy ready social posts, country outreach notes, and a QR flyer for Uber Tradies. No paid ads or automated posting.",
  path: "/promote",
});

export default async function PromotePage() {
  const tradieViewer = canViewTradiePricing(await getCurrentUser());
  return (
    <div className="shell py-10 pb-24 max-w-5xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Promote", path: "/promote" }]} />
      <h1 className="text-4xl">
        <T k="promoKitTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="promoKitLead" />
      </p>
      <p className="muted mt-2 leading-7">
        {OPERATOR.legalName} · ABN {OPERATOR.abn} · ACN {OPERATOR.acn}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {tradieViewer ? (
          <Link href="/advertise" className="btn btn-ghost">
            <T k="footerAdvertise" />
          </Link>
        ) : (
          <Link href="/login?next=/advertise" className="btn btn-ghost">
            <T k="navTradieSignIn" />
          </Link>
        )}
        <Link href="/jobs/new" className="btn btn-primary">
          <T k="postJob" />
        </Link>
        <Link href="/register?role=provider" className="btn btn-forest">
          <T k="seoRegisterWork" />
        </Link>
      </div>
      <div className="mt-8 grid gap-8">
        <PromoKit />
        <CampaignBuilder />
        <AdCampaignPack />
      </div>
    </div>
  );
}
