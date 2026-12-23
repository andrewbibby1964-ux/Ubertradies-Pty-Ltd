import Link from "next/link";
import { CustomerInformationForm } from "@/components/CustomerInformationForm";
import { FourStepRoute } from "@/components/FourStepRoute";
import { RoleDistinctions } from "@/components/RoleDistinctions";
import { StartingPoints } from "@/components/StartingPoints";
import { LIVE_MARKETPLACE_NOTICE, MARKETPLACE_DISCLAIMER, WORLDWIDE_LISTING_MODELS_NOTICE } from "@/lib/entity";
import { PLATFORM_LIMITS } from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "Explore occupation families, prepare with official starting points, check safety, then connect on the local and international Uber Tradies marketplace. Uber Tradies does not employ people or guarantee work.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  const steps = [
    {
      title: "Tell us what you need",
      body: "A customer posts a request for lawful work with category, suburb, budget, and timeframe in an opened worldwide market. Cue, the automated secretary, can draft a job from a short description. Email Cue at dennis603@bot.cue.im or call +61 420 112 731. You can ask for her or him.",
    },
    {
      title: "Find a suitable provider",
      body: "Browse listed providers by category, region, availability, and rating. Press View information to open the listing, or Visit website when a provider has registered one. Clients can also add a bio and website so contractors can open that information. Anyone offering lawful work can list a skill, trade, profession, or business. Sample listings stay labelled. Availability depends on the area and the job.",
    },
    {
      title: "Talk through the work",
      body: `${WORLDWIDE_LISTING_MODELS_NOTICE} Sample jobs are never charged. Chat, quotes, contracts, invoices, and stage payments are all done on the Uber Tradies website. Job payments are settled directly between the parties, with no commission on the job. A large job can be paid in stages rather than one full payment at the front.`,
    },
    {
      title: "Complete the job",
      body: "An accepted connection can move through In Progress and Completed, then record a review. Residential building work over the local amount needs a written contract, and that contract can be issued on the job. Clients and contractors can also get insurance or finance through a broker, insurer, or finance company registered on the site, in any country where that business is legal. Uber Tradies does not collect the job payment or hold provider payouts.",
    },
  ];
  return (
    <div className="shell py-10">
      <h1 className="text-4xl">How it works</h1>
      <p className="muted mt-2 max-w-3xl leading-7">
        Live path for clients and providers offering lawful labour, skills, trades, training, and professional services.
        Local and international live trading is open. Quotes use the job currency. Start with Explore, Prepare and Check, then Connect
        on the live marketplace.
      </p>
      <div className="notice mt-6">{LIVE_MARKETPLACE_NOTICE}</div>
      <p className="muted mt-4 max-w-3xl leading-7">{MARKETPLACE_DISCLAIMER}</p>
      <p className="notice mt-4 leading-7">{PLATFORM_LIMITS}</p>
      <StartingPoints />
      <CustomerInformationForm />
      <FourStepRoute />
      <RoleDistinctions />
      <section className="mt-10">
        <h2 className="text-3xl">Live marketplace steps</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          After you have explored, prepared and checked, these are the live trading steps. Uber Tradies does not employ
          providers, allocate workers, direct how services are performed, or become a party to a customer–provider
          contract.
        </p>
        <div className="grid gap-4 mt-8 md:grid-cols-2">
          {steps.map((step, index) => (
            <div key={step.title} className="card p-6">
              <p className="text-sm font-semibold text-[var(--forest)]">Step {index + 1}</p>
              <h3 className="text-2xl mt-2">{step.title}</h3>
              <p className="muted mt-2 leading-7">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/jobs/new" className="btn btn-primary">
          Post a job
        </Link>
        <Link href="/register?role=provider" className="btn btn-forest">
          List a skill or business
        </Link>
        <Link href="/payments" className="btn btn-ghost">
          Credits
        </Link>
      </div>
    </div>
  );
}
