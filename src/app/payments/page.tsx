import { CreditsHub } from "@/components/CreditsHub";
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
      <h1 className="text-4xl">Credits & Platform Fees</h1>
      <p className="muted mt-3 leading-7">
        Every user group is a client of {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}, and pays tiered
        platform fees and credits through Stripe Checkout. If an open live job has no quotes for more than 7 days, the
        lead price drops by 1 credit per full day after day 7 until it is a Free lead. Job and service settlements stay
        off-platform between the parties.
      </p>
      <div className="mt-6">
        <CreditsHub stripeReady={ready} webhookReady={webhookReady} />
      </div>
      <p className="muted mt-6 leading-7">
        See the <a href="/terms">Terms of Use</a> and <a href="/privacy">Privacy Policy</a> for marketplace and platform
        fee terms.
      </p>
    </div>
  );
}
