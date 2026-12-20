import { LIVE_MARKETPLACE_NOTICE, MARKETPLACE_DISCLAIMER } from "@/lib/entity";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "Post a job from any country, compare provider quotes worldwide, confirm licences and timing, then settle the work directly. Uber Tradies is in worldwide live trading.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  const steps = [
    {
      title: "Tell us what you need",
      body: "A customer posts a request for lawful work with category, suburb, budget, and timeframe in an opened worldwide market. The automated secretary can draft a job from a short description. No phone line is connected.",
    },
    {
      title: "Find a suitable provider",
      body: "Browse listed providers by category, region, availability, and rating. Anyone offering lawful work can list a skill, trade, profession, or business. Sample listings stay labelled. Availability depends on the area and the job.",
    },
    {
      title: "Talk through the work",
      body: "Quote, licences, registrations, insurance, and timing are confirmed with the provider. Live users spend platform credits to post a job or unlock a lead. Sample jobs are never charged. Job payments are settled directly between the parties.",
    },
    {
      title: "Complete the job",
      body: "An accepted connection can move through In Progress and Completed, then record a review. Uber Tradies does not collect the job payment or hold provider payouts.",
    },
  ];
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">How it works</h1>
      <p className="muted mt-2 max-w-2xl leading-7">
        Live path for clients and providers offering lawful labour, skills, trades, training, and professional services.
        Worldwide live trading is open. Quotes use the job currency.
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
