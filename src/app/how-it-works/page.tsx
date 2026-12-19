import { LIVE_MARKETPLACE_NOTICE, MARKETPLACE_DISCLAIMER } from "@/lib/entity";

export default function HowItWorksPage() {
  const steps = [
    {
      title: "Tell us what you need",
      body: "A customer posts a job with trade, suburb, budget, and timeframe for Sydney, the Central Coast, Newcastle, or wider Australia. The automated secretary can draft a job from a short description. No phone line is connected.",
    },
    {
      title: "Find a suitable tradie",
      body: "Browse listed tradies by trade, region, availability, and rating. Sample listings stay labelled, including the global catalogue. Availability depends on the area and the job.",
    },
    {
      title: "Talk through the work",
      body: "Quote, licences, insurance, and timing are confirmed with the tradie. A live Australian booking is paid with Stripe Checkout. Sample jobs are never charged. International checkout and tradie payouts stay held.",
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
        Live path for customers and tradespeople in NSW. The global catalogue is available to browse. Cross-border live
        pathways stay deferred.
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
