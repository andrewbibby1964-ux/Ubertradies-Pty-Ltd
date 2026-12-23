import { CreditsHub } from "@/components/CreditsHub";
import { OPERATOR } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Credits and platform fees",
  description:
    "Buy Uber Tradies platform credits and pay platform fees to UBERTRADIES PTY LTD through Stripe Checkout. Job and service settlements stay off-platform.",
  path: "/payments",
});

export default function PaymentsPage() {
  const ready = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  return (
    <div className="shell py-10 max-w-4xl">
      <h1 className="text-4xl">Credits & Platform Fees</h1>
      <p className="muted mt-3 leading-7">
        Every user group is a client of {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}. Registration is
        free. Ordinary job requests and quotes are free. Training inquiries, tenders, and contact after a credit pack
        use Stripe Checkout. Job and service settlements stay off-platform between the parties.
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
