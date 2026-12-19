import { PRELAUNCH_HOLD } from "@/lib/entity";

export default function HowItWorksPage() {
  const steps = [
    {
      title: "Tell us what you need",
      body: "The automated secretary can draft a test job from a short description. A customer then checks the draft and records the job with trade, suburb, budget, and timeframe for Sydney, the Central Coast, or Newcastle. No phone line is connected.",
    },
    {
      title: "Look for a suitable connection",
      body: "Sample listings can be browsed for internal testing. Live public matching remains held. Availability depends on the area and the job.",
    },
    {
      title: "Talk through the work",
      body: "Quote, licences, insurance, and timing are confirmed with the tradie. A non-sample booking can be paid with Stripe Checkout. Sample jobs are never charged. Tradie payouts stay held.",
    },
    {
      title: "Record the test outcome",
      body: "A booked job can move through In Progress and Completed, then record a review. Collected booking payments stay with UBERTRADIES PTY LTD while tradie payouts remain held.",
    },
  ];
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">How it works</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Intended path for a later NSW launch, shown here as a controlled private/team test. Cross-border pathways are
        Deferred — future phase.
      </p>
      <div className="notice mt-6">{PRELAUNCH_HOLD}</div>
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
