import { BenchmarksCta } from "@/components/BenchmarksCta";
import { CreditsHub } from "@/components/CreditsHub";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { UponPledgeNotice } from "@/components/UponPledgeNotice";
import { PricingChoice } from "@/components/PricingChoice";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { OPERATOR } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Business advertising, pay per lead, and credit packs",
  description:
    "Providers can choose the Annual Unlimited Lead Pack at $1,200 + GST for 12 months, a monthly lead credit pack, or pay per lead. New leads go first to lead-credit-pack holders for 30 minutes. Stripe supports any currency with daily exchange-rate conversion.",
  path: "/payments",
});

export default function PaymentsPage() {
  const ready = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  return (
    <div className="shell py-10 max-w-5xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Credits", path: "/payments" }]} />
      <h1 className="text-4xl">
        <T k="creditsTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="creditsLead" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
      </p>
      <UponPledgeNotice k="uponCreditsNote" />
      <BenchmarksCta />
      <div className="mt-6">
        <PricingChoice compact />
      </div>
      <div className="mt-4">
        <ComplianceCheckNotice />
      </div>
      <div className="mt-6">
        <CreditsHub stripeReady={ready} webhookReady={webhookReady} />
      </div>
      <p className="muted mt-6 leading-7">
        <T k="seeTermsPrivacy" /> <a href="/terms"><T k="termsOfUse" /></a> · <a href="/privacy"><T k="privacyPolicy" /></a>
      </p>
    </div>
  );
}
