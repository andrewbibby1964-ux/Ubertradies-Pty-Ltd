import { OPERATOR } from "@/lib/entity";
import { stripeConfigured, stripeWebhookConfigured } from "@/lib/stripe";

export default function PaymentsPage() {
  const ready = stripeConfigured();
  const webhookReady = stripeWebhookConfigured();
  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">Payments</h1>
      <p className="muted mt-3 leading-7">
        Booking payments for live jobs are collected by Stripe Checkout for {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN{" "}
        {OPERATOR.acn}. Sample jobs, sample quotes, and demo accounts are never charged.
      </p>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>
          {ready
            ? "Stripe is connected. A customer can pay an accepted quote from the job page."
            : "Stripe Checkout is not connected yet. No charge is taken until Checkout is connected."}
        </p>
        <p>
          Live quote amounts are charged in the job market currency. Australian bookings use AUD. New Zealand bookings
          use NZD. United Kingdom bookings use GBP. Amounts are labelled with that currency. Tradie payouts stay held
          and are not sent automatically.
        </p>
        <p>
          {webhookReady
            ? "Stripe webhooks are connected. After Checkout, Stripe can confirm the booking, and the signed-in customer can also return to the job page to confirm payment."
            : "Webhook confirmation is not connected yet. After Checkout, the signed-in customer returns to the job page and the app confirms the payment with Stripe."}
        </p>
        <p>
          See the <a href="/terms">Terms of Use</a> and <a href="/privacy">Privacy Policy</a> for marketplace and payment
          terms.
        </p>
      </div>
    </div>
  );
}
