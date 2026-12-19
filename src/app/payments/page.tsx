import { OPERATOR, DRAFT_LEGAL_FLAG } from "@/lib/entity";
import { stripeConfigured } from "@/lib/stripe";

export default function PaymentsPage() {
  const ready = stripeConfigured();
  return (
    <div className="shell py-10 max-w-3xl">
      <p className="badge badge-warn">{DRAFT_LEGAL_FLAG}</p>
      <h1 className="text-4xl mt-4">Payments</h1>
      <p className="muted mt-3 leading-7">
        Booking payments for non-sample jobs are collected by Stripe Checkout for {OPERATOR.legalName}, ABN {OPERATOR.abn}.
        Sample jobs and demo accounts are never charged.
      </p>
      <div className="card p-6 mt-6 grid gap-4 leading-7">
        <p>{ready ? "Stripe is connected. A customer can pay an accepted quote from the job page." : "Stripe is not connected yet. No charge is taken until the Stripe secret key is added."}</p>
        <p>
          Australian quote amounts are charged in Australian dollars when Stripe is connected. International catalogue
          jobs can be quoted and booked in local currency for private/team testing. International checkout stays held.
          Tradie payouts stay held and are not sent automatically.
        </p>
        <p>
          Stripe webhooks cannot reach this private app. After Checkout, the signed-in customer returns to the job page
          and the app confirms the payment with Stripe. Webhook delivery will work once the app is Public.
        </p>
        <p>Terms of Use and the Privacy Policy remain drafts pending formal legal review.</p>
      </div>
    </div>
  );
}
