import Link from "next/link";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { UponPledgeNotice } from "@/components/UponPledgeNotice";
import { ComplianceCheckNotice } from "@/components/ComplianceCheckNotice";
import { FourStepRoute } from "@/components/FourStepRoute";
import { LaunchRoadmap } from "@/components/LaunchRoadmap";
import { ReadinessSnapshot } from "@/components/ReadinessSnapshot";
import { RoleDistinctions } from "@/components/RoleDistinctions";
import { CustomerInformationForm } from "@/components/CustomerInformationForm";
import { StartingPoints } from "@/components/StartingPoints";
import { OPERATOR, TRUST_READINESS_NOTICE } from "@/lib/entity";
import { READINESS_PILLARS } from "@/lib/readiness";
import { SKILL_STAGES } from "@/lib/roadmap";
import { pageMetadata } from "@/lib/seo";

const FAMILY_TITLE = {
  construction: "familyConstruction",
  engineering: "familyEngineering",
  technology: "familyTechnology",
  logistics: "familyLogistics",
  apprenticeships: "familyApprenticeships",
  business: "familyBusiness",
  health: "familyHealth",
  creative: "familyCreative",
  hospitality: "familyHospitality",
} as const;

const FAMILY_SUMMARY = {
  construction: "familyConstructionSummary",
  engineering: "familyEngineeringSummary",
  technology: "familyTechnologySummary",
  logistics: "familyLogisticsSummary",
  apprenticeships: "familyApprenticeshipsSummary",
  business: "familyBusinessSummary",
  health: "familyHealthSummary",
  creative: "familyCreativeSummary",
  hospitality: "familyHospitalitySummary",
} as const;

const STAGE_TITLE = {
  exploring: "stageExploring",
  entry: "stageEntry",
  supervised: "stageSupervised",
  apprentice: "stageApprentice",
  experienced: "stageExperienced",
  qualified: "stageQualified",
  licensed: "stageLicensed",
  independent: "stageIndependent",
} as const;

const STAGE_SUMMARY = {
  exploring: "stageExploringSummary",
  entry: "stageEntrySummary",
  supervised: "stageSupervisedSummary",
  apprentice: "stageApprenticeSummary",
  experienced: "stageExperiencedSummary",
  qualified: "stageQualifiedSummary",
  licensed: "stageLicensedSummary",
  independent: "stageIndependentSummary",
} as const;

const STAGE_NEXT = {
  exploring: "stageExploringNext",
  entry: "stageEntryNext",
  supervised: "stageSupervisedNext",
  apprentice: "stageApprenticeNext",
  experienced: "stageExperiencedNext",
  qualified: "stageQualifiedNext",
  licensed: "stageLicensedNext",
  independent: "stageIndependentNext",
} as const;

const INDEPENDENT_KEYS = [
  { title: "independentNoFalse", body: "independentNoFalseBody" },
  { title: "independentChoose", body: "independentChooseBody" },
  { title: "independentLearn", body: "independentLearnBody" },
  { title: "independentArrangement", body: "independentArrangementBody" },
  { title: "independentGenuine", body: "independentGenuineBody" },
] as const;

const PROJECT_GROUPS = [
  {
    group: "projectAuthority",
    roles: [
      { title: "roleDeveloper", body: "roleDeveloperBody" },
      { title: "roleOwner", body: "roleOwnerBody" },
      { title: "roleBuilder", body: "roleBuilderBody" },
      { title: "roleProjectManager", body: "roleProjectManagerBody" },
    ],
  },
  {
    group: "designIndependence",
    roles: [
      { title: "roleArchitect", body: "roleArchitectBody" },
      { title: "roleEngineer", body: "roleEngineerBody" },
      { title: "roleCertifier", body: "roleCertifierBody" },
      { title: "roleSurveyor", body: "roleSurveyorBody" },
    ],
  },
  {
    group: "siteDelivery",
    roles: [
      { title: "roleTradeContractor", body: "roleTradeContractorBody" },
      { title: "rolePlant", body: "rolePlantBody" },
      { title: "roleLabourer", body: "roleLabourerBody" },
      { title: "roleLearner", body: "roleLearnerBody" },
    ],
  },
  {
    group: "digitalSystems",
    roles: [{ title: "roleTech", body: "roleTechBody" }],
  },
] as const;

const GATE_KEYS = ["gate1", "gate2", "gate3", "gate4", "gate5", "gate6", "gate7", "gate8", "gate9", "gate10", "gate11", "gate12"] as const;

const CLARITY_KEYS = [
  { title: "clarityWork", body: "clarityWorkBody" },
  { title: "clarityPlace", body: "clarityPlaceBody" },
  { title: "clarityEvidence", body: "clarityEvidenceBody" },
  { title: "clarityEscalate", body: "clarityEscalateBody" },
] as const;

export const metadata = pageMetadata({
  title: "Readiness Checklist",
  description:
    "Use the private 8-step Readiness Checklist before posting or accepting work on ubertradies.site. Ubertradies is a marketplace, not a regulator, insurer, employer, or licensing authority.",
  path: "/readiness",
});

export default function ReadinessPage() {
  return (
    <div className="shell py-10">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Readiness", path: "/readiness" }]} />
      <p className="badge badge-ok">
        <T k="readinessPathways" />
      </p>
      <h1 className="text-4xl md:text-5xl mt-4">
        <T k="readinessTitle" />
      </h1>
      <p className="muted mt-4 max-w-3xl text-lg leading-8">
        <T k="readinessLead" vars={{ entity: OPERATOR.legalName }} />
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/readiness#checklist" className="btn btn-primary">
          <T k="openReadinessChecklist" />
        </Link>
        <Link href="/jobs/new" className="btn btn-forest">
          <T k="postJob" />
        </Link>
        <Link href="/tradies" className="btn btn-ghost">
          <T k="browseLiveWorldwide" />
        </Link>
        <Link href="/pathways" className="btn btn-ghost">
          <T k="officialSourceIndex" />
        </Link>
        <Link href="/safety" className="btn btn-ghost">
          <T k="safetyAndCompliance" />
        </Link>
      </div>
      <p className="notice mt-6 leading-7">
        <T k="readinessMarketplaceNote" />
      </p>
      <p className="notice mt-4 leading-7">
        <T k="platformLimits" />
      </p>

      <section className="mt-10">
        <ReadinessSnapshot />
      </section>

      <section className="mt-10" id="clarity">
        <h2 className="text-3xl">
          <T k="claritySafety" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="claritySafetyLead" />
        </p>
        <div className="grid-cards mt-5">
          {CLARITY_KEYS.map((card) => (
            <article key={card.title} className="card p-5">
              <h3 className="text-xl">
                <T k={card.title} />
              </h3>
              <p className="muted text-sm mt-2 leading-6">
                <T k={card.body} />
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="card p-6 mt-10">
        <h2 className="text-3xl">
          <T k="readinessNextTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="readinessNextBody" />
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/jobs/new" className="btn btn-primary">
            <T k="postJob" />
          </Link>
          <Link href="/tradies" className="btn btn-ghost">
            <T k="browseProviders" />
          </Link>
        </div>
      </section>

      <StartingPoints />
      <CustomerInformationForm />
      <FourStepRoute />
      <RoleDistinctions />

      <section className="mt-10" id="trust">
        <h2 className="text-3xl">
          <T k="trustTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">{TRUST_READINESS_NOTICE}</p>
        <UponPledgeNotice k="uponTrustNote" />
        <div className="mt-4">
          <ComplianceCheckNotice />
        </div>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="entityAndBilling" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="entityAndBillingBody" vars={{ entity: OPERATOR.legalName, abn: OPERATOR.abn, acn: OPERATOR.acn }} />
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="securityPosture" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="securityPostureBody" />
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="credentialsCompliance" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="credentialsComplianceBody" />
            </p>
          </article>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="liveTradingTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="liveTradingReadinessBody" />
        </p>
        <div className="mt-5">
          <LaunchRoadmap />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="startWithTask" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="startWithTaskLead" />
        </p>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="exactTaskScope" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="exactTaskScopeBody" />
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="locationJurisdiction" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="locationJurisdictionBody" />
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="workRelationshipRisk" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="workRelationshipRiskBody" />
            </p>
          </article>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="startBroad" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="startBroadLead" />
        </p>
        <div className="grid-cards mt-5">
          {READINESS_PILLARS.map((pillar, index) => (
            <article key={pillar.id} className="card p-5">
              <p className="text-sm font-semibold text-[var(--forest)]">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="text-xl mt-1">
                <T k={FAMILY_TITLE[pillar.id as keyof typeof FAMILY_TITLE] ?? "familyConstruction"} />
              </h3>
              <p className="muted text-sm mt-2 leading-6">
                <T k={FAMILY_SUMMARY[pillar.id as keyof typeof FAMILY_SUMMARY] ?? "familyConstructionSummary"} />
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/tradies?trade=${encodeURIComponent(pillar.trades[0] ?? "")}`}
                  className="btn btn-ghost !py-1.5 !px-3 text-sm"
                >
                  <T k="browseListings" />
                </Link>
                <Link href={`/categories#${pillar.id}`} className="btn btn-ghost !py-1.5 !px-3 text-sm">
                  <T k="seeCategories" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10" id="skill-stages">
        <h2 className="text-3xl">
          <T k="eightStages" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="eightStagesLead" />
        </p>
        <div className="grid-cards mt-5">
          {SKILL_STAGES.map((stage, index) => (
            <article key={stage.id} className="card p-5">
              <p className="text-sm font-semibold text-[var(--forest)]">
                <T k="stageN" vars={{ n: index + 1 }} />
              </p>
              <h3 className="text-xl mt-1">
                <T k={STAGE_TITLE[stage.id as keyof typeof STAGE_TITLE]} />
              </h3>
              <p className="muted text-sm mt-2 leading-6">
                <T k={STAGE_SUMMARY[stage.id as keyof typeof STAGE_SUMMARY]} />
              </p>
              <p className="mt-3 text-sm leading-6">
                <T k={STAGE_NEXT[stage.id as keyof typeof STAGE_NEXT]} />
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10" id="independent-work">
        <h2 className="text-3xl">
          <T k="prepareIndependent" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="prepareIndependentLead" />
        </p>
        <div className="grid-cards mt-5">
          {INDEPENDENT_KEYS.map((item) => (
            <article key={item.title} className="card p-5">
              <h3 className="text-xl">
                <T k={item.title} />
              </h3>
              <p className="muted text-sm mt-2 leading-6">
                <T k={item.body} />
              </p>
            </article>
          ))}
        </div>
        <p className="mt-4">
          <Link href="/pathways#australia-start">
            <T k="openAustralianStartingPoints" />
          </Link>
          {" · "}
          <Link href="/register?role=provider">
            <T k="listSkillOrBusiness" />
          </Link>
        </p>
      </section>

      <section className="mt-10" id="project-teams">
        <h2 className="text-3xl">
          <T k="projectTeamTitle" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="projectTeamLead" />
        </p>
        <div className="mt-6 grid gap-6">
          {PROJECT_GROUPS.map((group) => (
            <article key={group.group} className="card p-6">
              <h3 className="text-2xl">
                <T k={group.group} />
              </h3>
              <div className="grid-cards mt-4">
                {group.roles.map((role) => (
                  <div key={role.title}>
                    <h4 className="text-lg font-semibold">
                      <T k={role.title} />
                    </h4>
                    <p className="muted text-sm mt-2 leading-6">
                      <T k={role.body} />
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
        <h3 className="text-2xl mt-8">
          <T k="twelveChecks" />
        </h3>
        <ol className="mt-4 grid gap-2 md:grid-cols-2">
          {GATE_KEYS.map((gate, index) => (
            <li key={gate} className="card p-4">
              <span className="font-semibold text-[var(--forest)]">{String(index + 1).padStart(2, "0")}</span> <T k={gate} />
            </li>
          ))}
        </ol>
        <p className="mt-4">
          <Link href="/jobs/new">
            <T k="postProjectRequest" />
          </Link>
          {" · "}
          <Link href="/tradies">
            <T k="browseProviders" />
          </Link>
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">
          <T k="nzLicensingChecks" />
        </h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          <T k="nzLicensingChecksLead" />
        </p>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="lbpTitle" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="lbpBody" />
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.lbp.govt.nz/" target="_blank" rel="noopener noreferrer">
                lbp.govt.nz
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="ewrbTitle" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="ewrbBody" />
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.ewrb.govt.nz/" target="_blank" rel="noopener noreferrer">
                ewrb.govt.nz
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="pgdbTitle" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="pgdbBody" />
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.pgdb.co.nz/" target="_blank" rel="noopener noreferrer">
                pgdb.co.nz
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">
              <T k="worksafeTitle" />
            </h3>
            <p className="muted text-sm mt-2 leading-6">
              <T k="worksafeBody" />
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
        <h2 className="text-3xl">United Kingdom licensing checks</h2>
        <p className="muted mt-2 max-w-3xl leading-7">
          United Kingdom regulated work stays with the responsible authority. Confirm the current registration or scheme
          yourself before work starts. Ubertradies does not run those government checks and is not a regulator, insurer,
          employer, or licensing authority.
        </p>
        <div className="grid-cards mt-5">
          <article className="card p-5">
            <h3 className="text-xl">Gas Safe Register</h3>
            <p className="muted text-sm mt-2 leading-6">
              Gas work needs a currently registered engineer. Search Gas Safe Register before gas work starts.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.gassaferegister.co.uk/" target="_blank" rel="noopener noreferrer">
                gassaferegister.co.uk
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Competent person schemes</h3>
            <p className="muted text-sm mt-2 leading-6">
              Some electrical, plumbing, and building work uses an authorised competent person scheme. Check the current
              GOV.UK scheme list and the provider’s membership yourself.
            </p>
            <p className="mt-3 text-sm">
              <a
                href="https://www.gov.uk/guidance/competent-person-scheme-current-schemes-and-how-schemes-are-authorised"
                target="_blank"
                rel="noopener noreferrer"
              >
                GOV.UK competent person schemes
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">Health and Safety Executive</h3>
            <p className="muted text-sm mt-2 leading-6">
              Workplace health and safety duties in Great Britain sit with the Health and Safety Executive. Northern
              Ireland uses separate workplace safety arrangements.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.hse.gov.uk/" target="_blank" rel="noopener noreferrer">
                hse.gov.uk
              </a>
            </p>
          </article>
          <article className="card p-5">
            <h3 className="text-xl">CSCS</h3>
            <p className="muted text-sm mt-2 leading-6">
              Some sites ask for a CSCS card. A card is not a trade licence. Confirm the site requirement yourself.
            </p>
            <p className="mt-3 text-sm">
              <a href="https://www.cscs.uk.com/" target="_blank" rel="noopener noreferrer">
                cscs.uk.com
              </a>
            </p>
          </article>
        </div>
      </section>

      <div className="notice mt-10 leading-7">
        <T k="licensingCaveat" /> <T k="marketplaceDisclaimer" /> <T k="jurisdictionCaveat" />
      </div>
    </div>
  );
}
