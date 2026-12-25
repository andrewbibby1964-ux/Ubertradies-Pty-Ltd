import { CreditsHub } from "@/components/CreditsHub";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { UponPledgeNotice } from "@/components/UponPledgeNotice";
import { OPERATOR } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Business advertising, pay per lead, and credit packs",
  description:
    "Advertise a business for $1,200 plus GST with unlimited quotes and leads, or pay per lead or buy a credit pack through Stripe Checkout. These options apply in every region, including Australia.",
  path: "/payments",
});

export default function PaymentsPage() {
  const ready = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  return (
    <div className="shell py-10 max-w-4xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Credits", path: "/payments" }]} />
      <h1 className="text-4xl">
        <T k="creditsTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="creditsLead" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
      </p>
      <UponPledgeNotice k="uponCreditsNote" />
      <div className="mt-6">
        <CreditsHub stripeReady={ready} webhookReady={webhookReady} />
      </div>
      <p className="muted mt-6 leading-7">
        <T k="seeTermsPrivacy" /> <a href="/terms"><T k="termsOfUse" /></a> · <a href="/privacy"><T k="privacyPolicy" /></a>
      </p>
    </div>
  );
}
