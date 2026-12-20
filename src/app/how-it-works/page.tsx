import { LIVE_MARKETPLACE_NOTICE, MARKETPLACE_DISCLAIMER } from "@/lib/entity";

export default function HowItWorksPage() {
  const steps = [
    {
      title: "Tell us what you need",
      body: "A customer posts a request for lawful work with category, suburb, budget, and timeframe in an opened market, starting with New South Wales. The automated secretary can draft a job from a short description. No phone line is connected.",
    },
    {
      title: "Find a suitable provider",
      body: "Browse listed providers by category, region, availability, and rating. Anyone offering lawful work can list a skill, trade, profession, or business. Sample listings stay labelled. Availability depends on the area and the job.",
    },
    {
      title: "Talk through the work",
      body: "Quote, licences, registrations, insurance, and timing are confirmed with the provider. A live booking is paid with Stripe Checkout in the market currency. Sample jobs are never charged. Provider payouts stay held.",
    },
    {
      title: "Complete the job",
      body: "A booked job can move through In Progress and Completed, then record a review. Collected booking payments stay with UBERTRADIES PTY LTD while tradie payouts remain held.",
    },
  ];
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">How it works</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Live path for customers and providers offering lawful skills, trades, professions, and businesses, launched first
        in NSW and then opened across Australia, New Zealand, the United Kingdom, Canada, the United States, and listed
        world markets.
      </p>
      <div className="notice mt-6">{LIVE_MARKETPLACE_NOTICE}</div>
      <p className="muted mt-4 max-w-3xl leading-7">{MARKETPLACE_DISCLAIMER}</p>
      <div className="grid gap-4 mt-8 md:grid-cols-2">
        {steps.map((step, index) => (
          <div key={step.title} className="card p-6">
            <p className="text-sm font-semibold text-[var(--copper)]">Step {index + 1}</p>
            <h2 className="text-2xl mt-2">{step.title}</h2>
            <p className="muted mt-2 leading-7">{step.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
