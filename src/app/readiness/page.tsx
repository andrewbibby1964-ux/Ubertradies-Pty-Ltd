import Link from "next/link";
import { T } from "@/components/T";
import { FourStepRoute } from "@/components/FourStepRoute";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import { ReadinessSnapshot } from "@/components/ReadinessSnapshot";
import { RoleDistinctions } from "@/components/RoleDistinctions";
import { CustomerInformationForm } from "@/components/CustomerInformationForm";
import { StartingPoints } from "@/components/StartingPoints";
import {
  LICENSING_CAVEAT,
  MARKETPLACE_DISCLAIMER,
  OFF_PLATFORM_SETTLEMENT_NOTICE,
  OPERATOR,
  TRUST_READINESS_NOTICE,
} from "@/lib/entity";
import { CLARITY_CARDS, READINESS_PILLARS } from "@/lib/readiness";
import {
  INDEPENDENT_WORK_POINTS,
  JURISDICTION_CAVEAT,
  PLATFORM_LIMITS,
  PROJECT_TEAM_GATES,
  PROJECT_TEAM_ROLES,
  SKILL_STAGES,
} from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Readiness and pathways",
  description:
    "Clarify the task, location, scope, and safety questions before anyone commits. Uber Tradies explains what to check without acting as a regulator or licensing authority.",
  path: "/readiness",
});

export default function ReadinessPage() {
  return (
    <div className="shell py-10">
      <p className="badge badge-ok">
        <T k="readinessPathways" />
      </p>
      <h1 className="text-4xl md:text-5xl mt-4">
        <T k="readinessTitle" />
      </h1>
      <p className="muted mt-4 max-w-3xl text-lg leading-8">
        An information-first hub for trades, professions, skills and pathways. Clarify the exact task, scope,
        location or jurisdiction, and safety questions before anyone commits. Readiness comes before reach.{" "}
        {OPERATOR.legalName} explains what to check without acting as a regulator, insurer, employer or licensing
        authority.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/tradies" className="btn btn-primary">
          Browse live worldwide listings
        </Link>
        <Link href="/pathways" className="btn btn-ghost">
          Official source index
        </Link>
        <Link href="/safety" className="btn btn-ghost">
          Safety and compliance
        </Link>
      </div>
      <p className="notice mt-6 leading-7">{PLATFORM_LIMITS}</p>
      <StartingPoints />
      <CustomerInformationForm />
      <FourStepRoute />
      <RoleDistinctions />

      <section className="mt-10" id="trust">
        <h2 className="text-3xl">Trust, safety and government procurement readiness</h2>
        <p className="muted mt-2 max-w-3xl leading-7">{TRUST_READINESS_NOTICE}</p>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">Entity and billing</h3>
            <p className="muted text-sm mt-2 leading-6">
              {OPERATOR.legalName}, ABN {OPERATOR.abn}, ACN {OPERATOR.acn}, receives tiered connection-credit payments
              through Stripe Checkout. Uber Tradies accepts fees, commissions, and credit packs in any currency supported
              by Stripe, converted using daily exchange rates. Work, contracts, and invoices are settled directly
              off-platform.
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Security posture</h3>
            <p className="muted text-sm mt-2 leading-6">
              The live site uses HTTPS, HSTS, a content security policy compatible with Next.js and Stripe Checkout,
              frame protections, and signed-in sessions. Persistent marketplace records are stored in Postgres.
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Credentials and compliance</h3>
            <p className="muted text-sm mt-2 leading-6">
              Providers self-declare licences, registrations, insurance, and qualifications. Clients and government
              buyers must independently verify those credentials and local regulatory compliance before engaging. Uber
              Tradies does not claim automatic government, medical, legal, or credential verification.
            </p>
          </article>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Local and international live trading</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Live trading is open for local work in every city and region, and for international and cross-border jobs
          worldwide. Sample listings stay labelled. Providers remain responsible for licences in the job location.
        </p>
        <div className="mt-5">
          <LaunchRoadmap />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Start with the task, not a vague job title</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Clarify the exact scope, site, timing, jurisdiction and safety questions before you compare capability.
          Different people have different questions. These are planning tools, not job offers or approvals.
        </p>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">Exact task and scope</h3>
            <p className="muted text-sm mt-2 leading-6">Name the work, limits, equipment, and who controls the site.</p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Location and jurisdiction</h3>
            <p className="muted text-sm mt-2 leading-6">
              Separate where someone lives from where the work happens, including the Australian state or territory, or
              the New Zealand region.
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Work relationship and risk</h3>
            <p className="muted text-sm mt-2 leading-6">
              Confirm licences, insurance, supervision, and whether the work is regulated before booking.
            </p>
          </article>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Start broad. Get specific.</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Category names vary by country and industry. A category is a discovery aid, not proof of permission to perform
          regulated work. Browse the live worldwide marketplace from these occupation families.
        </p>
        <div className="grid-cards mt-5">
          {READINESS_PILLARS.map((pillar, index) => (
            <article key={pillar.id} className="card p-5">
              <p className="text-sm font-semibold text-[var(--forest)]">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="text-xl mt-1">{pillar.title}</h3>
              <p className="muted text-sm mt-2 leading-6">{pillar.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/tradies?trade=${encodeURIComponent(pillar.trades[0] ?? "")}`}
                  className="btn btn-ghost !py-1.5 !px-3 text-sm"
                >
                  Browse listings
                </Link>
                <Link href={`/categories#${pillar.id}`} className="btn btn-ghost !py-1.5 !px-3 text-sm">
                  See categories
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10" id="skill-stages">
        <h2 className="text-3xl">Eight honest stages. No shame and no false claims.</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          A person can move forward from any stage. The stage describes a pathway. It is not a judgement, qualification,
          licence or permission to perform restricted work. Uber Tradies does not assess a person’s age, circumstances,
          eligibility, work readiness or safety.
        </p>
        <div className="grid-cards mt-5">
          {SKILL_STAGES.map((stage, index) => (
            <article key={stage.id} className="card p-5">
              <p className="text-sm font-semibold text-[var(--forest)]">Stage {index + 1}</p>
              <h3 className="text-xl mt-1">{stage.title}</h3>
              <p className="muted text-sm mt-2 leading-6">{stage.summary}</p>
              <p className="mt-3 text-sm leading-6">Possible next step: {stage.nextStep}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10" id="independent-work">
        <h2 className="text-3xl">Prepare to work independently</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Independence can be a worthwhile goal, but it must be chosen and properly prepared. An ABN, invoice or business
          label does not remove employment, safety, licence, tax or consumer obligations. Fair Work Ombudsman guidance
          explains that employment and independent contracting have different rights and obligations.
        </p>
        <div className="grid-cards mt-5">
          {INDEPENDENT_WORK_POINTS.map((item) => (
            <article key={item.title} className="card p-5">
              <h3 className="text-xl">{item.title}</h3>
              <p className="muted text-sm mt-2 leading-6">{item.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-4">
          <Link href="/pathways#australia-start">Open Australian starting points</Link>
          {" · "}
          <Link href="/register?role=provider">List a skill or business</Link>
        </p>
      </section>

      <section className="mt-10" id="project-teams">
        <h2 className="text-3xl">One project may need a whole ecosystem of accountable businesses and workers.</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          A developer or project team may need builders, architects, engineers, certifiers, surveyors, consultants,
          trades, plant operators, labourers, apprentices and technology providers. Each role keeps its own registration,
          licence, insurance, safety, supervision, contract and conflict rules. Uber Tradies does not assemble a team,
          verify a practitioner, allocate legal duties or authorise work.
        </p>
        <div className="mt-6 grid gap-6">
          {PROJECT_TEAM_ROLES.map((group) => (
            <article key={group.group} className="card p-6">
              <h3 className="text-2xl">{group.group}</h3>
              <div className="grid-cards mt-4">
                {group.roles.map((role) => (
                  <div key={role.title}>
                    <h4 className="text-lg font-semibold">{role.title}</h4>
                    <p className="muted text-sm mt-2 leading-6">{role.body}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
        <h3 className="text-2xl mt-8">Twelve checks before a convenient shortcut becomes a dangerous one</h3>
        <ol className="mt-4 grid gap-2 md:grid-cols-2">
          {PROJECT_TEAM_GATES.map((gate, index) => (
            <li key={gate} className="card p-4">
              <span className="font-semibold text-[var(--forest)]">{String(index + 1).padStart(2, "0")}</span> {gate}
            </li>
          ))}
        </ol>
        <p className="mt-4">
          <Link href="/jobs/new">Post a project request</Link>
          {" · "}
          <Link href="/tradies">Browse providers</Link>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">New Zealand licensing checks</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          New Zealand regulated work stays with the responsible authority. Confirm the current licence or registration
          yourself before work starts. Uber Tradies does not run those government checks and is not a regulator,
          insurer, employer, or licensing authority.
        </p>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">Licensed Building Practitioners</h3>
            <p className="muted text-sm mt-2 leading-6">
              Restricted building work may need an LBP. Search the official register and confirm the licence class for
              the work.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.lbp.govt.nz/" target="_blank" rel="noopener noreferrer">
                lbp.govt.nz
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Electrical Workers Registration Board</h3>
            <p className="muted text-sm mt-2 leading-6">
              Prescribed electrical work needs a current practising licence. Check the EWRB public register before work
              starts.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.ewrb.govt.nz/" target="_blank" rel="noopener noreferrer">
                ewrb.govt.nz
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Plumbers, Gasfitters and Drainlayers Board</h3>
            <p className="muted text-sm mt-2 leading-6">
              Plumbing, gasfitting, and drainlaying have their own practising licences. Search the PGDB register for the
              person doing the work.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.pgdb.co.nz/" target="_blank" rel="noopener noreferrer">
                pgdb.co.nz
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">WorkSafe New Zealand</h3>
            <p className="muted text-sm mt-2 leading-6">
              Workplace health and safety duties sit with WorkSafe New Zealand. That guidance does not replace trade
              registration checks.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.worksafe.govt.nz/" target="_blank" rel="noopener noreferrer">
                worksafe.govt.nz
              </a>
            </p>
          </article>
        </div>
      </section>

      <section className="mt-10">
        <ReadinessSnapshot />
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Clarity is a safety feature</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          Exact requirements depend on the task, scope, client, work mode and jurisdiction. Check the responsible
          authority and insurer before acting.
        </p>
        <div className="grid-cards mt-5">
          {CLARITY_CARDS.map((card) => (
            <article key={card.title} className="card p-5">
              <h3 className="text-xl">{card.title}</h3>
              <p className="muted text-sm mt-2 leading-6">{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="notice mt-10 leading-7">
        {LICENSING_CAVEAT} {MARKETPLACE_DISCLAIMER} {OFF_PLATFORM_SETTLEMENT_NOTICE} {JURISDICTION_CAVEAT}
      </div>
    </div>
  );
}
