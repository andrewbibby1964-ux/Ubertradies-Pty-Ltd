import Link from "next/link";
import { EntityBoundary } from "@/components/EntityBoundary";
import { T } from "@/components/T";
import { LICENSING_CAVEAT, OPERATOR, TRUST_READINESS_NOTICE } from "@/lib/entity";
import { LEGAL_REQUIREMENTS } from "@/lib/legal-requirements";
import { tradeName } from "@/lib/constants";
import { JURISDICTION_CAVEAT, PLATFORM_LIMITS, SAFETY_CHECKLIST, SCAM_STOP_SIGNS } from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Safety and compliance",
  description:
    "Check the business, job-specific authority, insurance and warning signs before work starts. Uber Tradies records operator document checks only and does not automatically verify licences.",
  path: "/safety",
});

export default function SafetyPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <h1 className="text-4xl">
        <T k="safetyTitle" />
      </h1>
      <p className="muted mt-3 leading-7">{TRUST_READINESS_NOTICE}</p>
      <p className="muted mt-3 leading-7">
        {OPERATOR.legalName} uses operator document-check statuses only. A listing is never described as checked by a
        government register. Automated checks against government registers are not enabled. A status applies only to the
        documents reviewed for this marketplace. It is not a global credential, licence decision, or insurance decision.{" "}
        <Link href="/legal-identification">Legal identification</Link> explains how the operator and each listing can be
        identified and cross-checked.
      </p>
      <p className="notice mt-4 leading-7">{PLATFORM_LIMITS}</p>

      <section className="mt-8" id="checklist">
        <h2 className="text-3xl">Check before work starts</h2>
        <p className="muted mt-2 leading-7">
          Use these checks before engaging a business directly. Pause and verify with the relevant authority when the
          exact job, licence, insurance or contract role is unclear. {JURISDICTION_CAVEAT}
        </p>
        <div className="mt-5 grid gap-4">
          {SAFETY_CHECKLIST.map((item) => (
            <article key={item.title} className="card p-6">
              <h3 className="text-xl">{item.title}</h3>
              <p className="muted mt-2 leading-7">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-3xl">Stop signs for unsafe or scam offers</h2>
        <ul className="mt-4 grid gap-3">
          {SCAM_STOP_SIGNS.map((item) => (
            <li key={item} className="card p-4 leading-7">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <div className="card p-6 mt-6 grid gap-4">
        <Item title="Unverified" body="The tradie has created a profile. No compliance documents have been submitted." />
        <Item
          title="Documents Submitted"
          body="ABN or business registration, licence and/or insurance details have been supplied for review. Submission is not approval."
        />
        <Item
          title="Under Review"
          body="An operator is checking the submitted documents for completeness and consistency. Review is incomplete while this status remains."
        />
        <Item
          title="Compliance Checked"
          body="An operator has recorded that the submitted documents were reviewed. This is an operator document check only, not an automatic check against a government register."
        />
      </div>
      <div className="notice mt-6 leading-7">
        A review does not guarantee licensing, registration, employment, insurance, work, immigration status, or
        international recognition. The regulator, issuing body, employer, or insurer makes the final decision. Confirm
        licences, insurance, and identity directly with the tradesperson before work starts, and check the relevant local
        register yourself. Do not send identity documents through ordinary email or social media. {LICENSING_CAVEAT}{" "}
        <Link href="/readiness">Use the Readiness Snapshot</Link> before you commit.
      </div>
      <div className="card p-6 mt-6 leading-7">
        <h2 className="text-2xl">Document readiness</h2>
        <p className="muted mt-2">
          Tradies can submit business, licence, and insurance details for operator review. A local licence in one country
          is not treated as approval in another. Pending means the review is incomplete. Ready for review is not
          approval. Uber Tradies does not claim automatic government licence verification.
        </p>
        <ul className="mt-4 grid gap-2 text-sm">
          <li>Every independent provider needs a legal name so the listing can be identified.</li>
          <li>Every listed business needs an ABN or local business registration number.</li>
          <li>Trades and building work need a trade or building licence number.</li>
          <li>Public and products liability needs the insurer name and policy number.</li>
          <li>Residential building jobs over $20,000 need the HBCF provider and policy number. Commercial jobs do not need HBCF.</li>
          <li>
            Residential building work over the local amount needs a written contract. See{" "}
            <Link href="/building-contracts">building contracts</Link> for the state, territory, and New Zealand rules.
          </li>
          <li>
            Public liability, HBCF, and other insurance can be arranged through an independent broker or insurer
            registered on the site. See <Link href="/insurance">insurance</Link>.
          </li>
          <li>
            Nurses, doctors, allied health, and other registered health practitioners need the qualification,
            institution, certificate number, registration body, profession, and registration number.
          </li>
          <li>Doctors and other Medicare billers need the Medicare provider number where it applies.</li>
          <li>
            NDIS and care listings need the NDIS Worker Screening Check, Working With Children Check, or National Police
            Check reference that applies to the work.
          </li>
          <li>
            Lawyers and solicitors need a practising certificate number and professional indemnity insurer and policy
            number.
          </li>
          <li>Tax and BAS agents need a Tax Practitioners Board registration number and professional indemnity cover.</li>
          <li>Insurance brokers, insurers, and financial services need an AFSL or authorised representative number in Australia, or the equivalent licence in the country where they work.</li>
          <li>Finance brokers and lenders need an Australian Credit Licence or credit representative number in Australia, or the equivalent licence in the country where they work.</li>
          <li>
            Insurers and finance companies can be in any country and can cover or finance lawful work anywhere in the
            world, as long as they are legal in the country where they work.
          </li>
          <li>Construction trades and labourers need a white card number.</li>
          <li>
            Trainers and training providers need an RTO or training provider number, a trainer and assessor credential
            and certificate number, and the training scope or units they deliver.
          </li>
          <li>
            Engineering, architecture, surveying, teaching, insurance, broking, and lending listings need the
            qualification, registration, practising number, or professional indemnity details that apply to that work.
          </li>
          <li>
            These numbers are listed so they can be cross-checked on the official register. Uber Tradies does not
            automatically verify them.
          </li>
        </ul>
      </div>
      <section className="mt-8">
        <h2 className="text-3xl">Legal details by trade and profession</h2>
        <p className="muted mt-2 leading-7">
          These are Australian starting points. The job location can have different rules. Providers must list the
          numbers that apply. Uber Tradies does not automatically verify them.
        </p>
        <div className="mt-5 grid gap-4">
          {LEGAL_REQUIREMENTS.map((item) => (
            <article key={item.slug} className="card p-6">
              <h3 className="text-xl">{tradeName(item.slug)}</h3>
              <p className="muted mt-2 leading-7">{item.summary}</p>
              <ul className="mt-3 text-sm grid gap-1">
                {item.mustList.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm">{item.officialCheck}</p>
              <a href={item.sourceHref} className="text-sm" rel="noreferrer" target="_blank">
                {item.sourceLabel}
              </a>
            </article>
          ))}
        </div>
      </section>
      <EntityBoundary />
    </div>
  );
}

function Item({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="text-xl">{title}</h2>
      <p className="muted mt-1 leading-7">{body}</p>
    </div>
  );
}
