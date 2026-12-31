import { BenchmarksCta } from "@/components/BenchmarksCta";
import { CreditsHub } from "@/components/CreditsHub";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { UponPledgeNotice } from "@/components/UponPledgeNotice";
import { PricingChoice } from "@/components/PricingChoice";
import { MonthlyPlans } from "@/components/MonthlyPlans";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { TradiePricingPrompt } from "@/components/TradiePricingPrompt";
import { OPERATOR } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { pageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { canViewTradiePricing } from "@/lib/tradie-access";

export const metadata = pageMetadata({
  title: "Fees and credits",
  description:
    "Sign in to manage Uber Tradies platform credits. Tradie pricing and lead packs are available after you sign in as a tradie. Operated by UBERTRADIES PTY LTD.",
  path: "/payments",
});

export default async function PaymentsPage() {
  const user = await getCurrentUser();
  const tradieViewer = canViewTradiePricing(user);
  const customerViewer = user?.role === "customer";
  const ready = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();

  if (!tradieViewer && !customerViewer) {
    return (
      <div className="shell py-10 max-w-3xl">
        <TradiePricingPrompt />
      </div>
    );
  }

  if (customerViewer) {
    return (
      <div className="shell py-10 max-w-5xl">
        <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Credits", path: "/payments" }]} />
        <h1 className="text-4xl">
          <T k="customerCreditsTitle" />
        </h1>
        <p className="muted mt-3 leading-7">
          <T k="customerCreditsLead" />
        </p>
        <UponPledgeNotice k="uponCreditsNote" />
        <div className="mt-6">
          <CreditsHub stripeReady={ready} webhookReady={webhookReady} customerOnly />
        </div>
        <p className="muted mt-6 leading-7">
          <T k="seeTermsPrivacy" /> <a href="/terms"><T k="termsOfUse" /></a> · <a href="/privacy"><T k="privacyPolicy" /></a>
        </p>
      </div>
    );
  }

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
      <div className="mt-6">
        <MonthlyPlans stripeReady={ready} />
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
