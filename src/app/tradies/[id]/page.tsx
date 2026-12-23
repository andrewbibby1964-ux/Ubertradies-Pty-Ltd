import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge, SampleBadge, VerificationBadge } from "@/components/Badges";
import { T } from "@/components/T";
import { TradeLabel } from "@/components/CatalogLabel";
import { JobPhotoGallery } from "@/components/JobPhotoGallery";
import { sharedCurrencyRegion, tradeName } from "@/lib/constants";
import { credentialsForTrades, needsMedicalRegistration } from "@/lib/credentials";
import { abrLookupUrl, officialRegisterLinks } from "@/lib/legal-identity";
import { formatDate, moneyForRegion, rateRange, stars } from "@/lib/format";
import { publicWebsiteHref } from "@/lib/photos";
import { getTradieById, listReviewsForTradie, listTradiePhotos } from "@/lib/queries";
import { pageMetadata, truncateDescription } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const tradie = await getTradieById(id);
  if (!tradie) {
    return pageMetadata({
      title: "Provider not found",
      description: "That Uber Tradies listing is not available.",
      path: `/tradies/${id}`,
      index: false,
    });
  }
  const trades = tradie.trades.map(tradeName).join(", ");
  const regions = tradie.regions.slice(0, 3).join(", ");
  return pageMetadata({
    title: tradie.business_name,
    description: truncateDescription(
      `${tradie.business_name} offers ${trades || "lawful work"} in ${regions || "listed markets"} on Uber Tradies. ${tradie.bio}`,
    ),
    path: `/tradies/${tradie.id}`,
  });
}

export default async function TradieProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tradie = await getTradieById(id);
  if (!tradie) notFound();
  const reviews = await listReviewsForTradie(tradie.id);
  const photos = await listTradiePhotos(tradie.id);
  const website = publicWebsiteHref(tradie.website_url);
  const rateRegion = sharedCurrencyRegion(tradie.regions);
  const requirements = credentialsForTrades(tradie.trades);
  const abnLookup = abrLookupUrl(tradie.abn);
  const registerLinks = officialRegisterLinks(tradie.trades);

  return (
    <div className="shell py-10 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <article className="card p-6">
        <div className="flex flex-wrap gap-2">
          <SampleBadge show={tradie.is_sample} />
          <VerificationBadge status={tradie.verification_status} />
          <AvailabilityBadge value={tradie.availability} />
          {tradie.advertised ? (
            <span className="badge badge-ok">
              <T k="advertised" />
            </span>
          ) : null}
        </div>
        {tradie.logo_url && publicWebsiteHref(tradie.logo_url) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tradie.logo_url} alt="" className="mt-4 h-16 w-auto" />
        ) : null}
        <h1 className="text-4xl mt-4">{tradie.business_name}</h1>
        <p className="muted mt-2">
          {tradie.trades.map((slug, index) => (
            <span key={slug}>
              {index > 0 ? " · " : ""}
              <TradeLabel slug={slug} fallback={tradeName(slug)} />
            </span>
          ))}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {website ? (
            <a href={website} className="btn btn-primary" rel="noreferrer" target="_blank">
              <T k="visitWebsite" />
            </a>
          ) : (
            <p className="muted text-sm leading-6">No website is registered. This page is the provider information.</p>
          )}
        </div>
        {website ? (
          <p className="mt-3">
            <a href={website} rel="noreferrer" target="_blank">
              {website}
            </a>
          </p>
        ) : null}
        <h2 className="text-2xl mt-6">About</h2>
        <p className="mt-3 leading-7">{tradie.bio || "This provider has not added a bio yet."}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <dt className="muted">Service areas</dt>
            <dd>{tradie.regions.join(", ")}</dd>
          </div>
          <div>
            <dt className="muted">Rates</dt>
            <dd>
              {rateRegion
                ? `${rateRange(tradie.hourly_rate_min, tradie.hourly_rate_max, rateRegion)}${
                    tradie.callout_fee ? ` · call-out or session ${moneyForRegion(tradie.callout_fee, rateRegion)}` : ""
                  }`
                : "Confirm rates with the provider. This listing covers more than one currency."}
            </dd>
          </div>
          <div>
            <dt className="muted">Rating</dt>
            <dd>
              {stars(tradie.rating_avg)} · {tradie.review_count} reviews
            </dd>
          </div>
          <div>
            <dt className="muted">
              <T k="formName" />
            </dt>
            <dd>{tradie.legal_name || tradie.owner_name || <T k="notSupplied" />}</dd>
          </div>
          <div>
            <dt className="muted">
              <T k="country" />
            </dt>
            <dd>{tradie.country || <T k="notSupplied" />}</dd>
          </div>
          <div>
            <dt className="muted">
              <T k="languageFilter" />
            </dt>
            <dd>{tradie.languages?.length ? tradie.languages.join(", ") : <T k="notSupplied" />}</dd>
          </div>
          <div>
            <dt className="muted">
              <T k="workMode" />
            </dt>
            <dd>{tradie.work_modes?.length ? tradie.work_modes.join(", ") : <T k="notSupplied" />}</dd>
          </div>
          <div>
            <dt className="muted">Website</dt>
            <dd>
              {website ? (
                <a href={website} rel="noreferrer" target="_blank">
                  {website}
                </a>
              ) : (
                <T k="notSupplied" />
              )}
            </dd>
          </div>
          <div>
            <dt className="muted">ABN / registration</dt>
            <dd>
              {tradie.abn || <T k="notSupplied" />}
              {abnLookup ? (
                <>
                  {" "}
                  ·{" "}
                  <a href={abnLookup} rel="noreferrer" target="_blank">
                    Check ABN Lookup
                  </a>
                </>
              ) : null}
            </dd>
          </div>
        </dl>
        {tradie.is_sample ? (
          <p className="notice mt-6">
            This is synthetic sample data. It does not represent a real business or a government-checked provider.
          </p>
        ) : null}
        <JobPhotoGallery photos={photos} />
        <h2 className="text-2xl mt-8">Reviews</h2>
        <div className="mt-3 grid gap-3">
          {reviews.length === 0 ? <p className="muted">No reviews yet.</p> : null}
          {reviews.map((review) => (
            <div key={review.id} className="border border-[var(--line)] rounded-xl p-4">
              <p className="font-semibold">
                {review.rating} ★ · {review.customer_name}
              </p>
              <p className="muted text-sm mt-1">{review.comment}</p>
              <p className="text-xs muted mt-2">{formatDate(review.created_at)}</p>
            </div>
          ))}
        </div>
      </article>
      <aside className="card p-6 h-fit">
        <h2 className="text-2xl">Compliance snapshot</h2>
        <p className="muted text-sm mt-2 leading-6">
          These identity and credential details are self-declared so the listing can be legally identified and
          cross-checked. Statuses are operator document checks only. Compliance Checked is not automatic government
          verification.
        </p>
        <ul className="mt-4 text-sm grid gap-2">
          <li>Legal name: {tradie.legal_name || tradie.owner_name || "Not supplied"}</li>
          <li>ABN or business registration: {tradie.abn || "Not supplied"}</li>
          {requirements.some((item) => item.field === "licence") || tradie.licence_number ? (
            <li>
              Licence or registration: {tradie.licence_type || "Not supplied"}{" "}
              {tradie.licence_number ? `· ${tradie.licence_number}` : ""}
            </li>
          ) : null}
          {needsMedicalRegistration(tradie.trades) ? (
            <li>
              Medical registration: {tradie.registration_body || "Not supplied"}
              {tradie.registration_profession ? ` · ${tradie.registration_profession}` : ""}
              {tradie.registration_number ? ` · ${tradie.registration_number}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "medicareProvider") || tradie.medicare_provider_number ? (
            <li>Medicare provider number: {tradie.medicare_provider_number || "Not supplied"}</li>
          ) : null}
          <li>
            Public and products liability: {tradie.public_liability_insurer || tradie.insurance_provider || "Not supplied"}
            {tradie.public_liability_policy || tradie.insurance_policy
              ? ` · ${tradie.public_liability_policy || tradie.insurance_policy}`
              : ""}
          </li>
          {requirements.some((item) => item.field === "hbcf") || tradie.hbcf_policy ? (
            <li>
              HBCF for residential jobs over $20,000: {tradie.hbcf_provider || "Not supplied"}
              {tradie.hbcf_policy ? ` · ${tradie.hbcf_policy}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "qualification") || tradie.qualification_name ? (
            <li>
              Qualification: {tradie.qualification_name || "Not supplied"}
              {tradie.qualification_institution ? ` · ${tradie.qualification_institution}` : ""}
              {tradie.qualification_number ? ` · ${tradie.qualification_number}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "ndisScreening") || tradie.ndis_screening_number ? (
            <li>NDIS Worker Screening Check: {tradie.ndis_screening_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "wwcc") || tradie.wwcc_number ? (
            <li>Working With Children Check: {tradie.wwcc_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "policeCheck") || tradie.police_check_reference ? (
            <li>National Police Check: {tradie.police_check_reference || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "whiteCard") || tradie.white_card_number ? (
            <li>White card: {tradie.white_card_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "arcLicence") || tradie.arc_licence_number ? (
            <li>ARC refrigerant handling licence: {tradie.arc_licence_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "practisingCertificate") || tradie.practising_certificate_number ? (
            <li>Practising certificate: {tradie.practising_certificate_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "tpbRegistration") || tradie.tpb_registration_number ? (
            <li>Tax Practitioners Board registration: {tradie.tpb_registration_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "afsl") || tradie.afsl_number ? (
            <li>Insurance or financial services licence: {tradie.afsl_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "creditLicence") || tradie.credit_licence_number ? (
            <li>Credit licence or representative: {tradie.credit_licence_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "rtoNumber") || tradie.rto_number ? (
            <li>RTO or training provider number: {tradie.rto_number || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "trainerCredential") || tradie.trainer_credential_name ? (
            <li>
              Trainer credential: {tradie.trainer_credential_name || "Not supplied"}
              {tradie.trainer_credential_number ? ` · ${tradie.trainer_credential_number}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "trainingScope") || tradie.training_scope ? (
            <li>Training scope: {tradie.training_scope || "Not supplied"}</li>
          ) : null}
          {requirements.some((item) => item.field === "foodRegistration") || tradie.food_registration_number ? (
            <li>Food business registration: {tradie.food_registration_number || "Not supplied"}</li>
          ) : null}
          {tradie.workers_comp_insurer || tradie.workers_comp_policy ? (
            <li>
              Workers compensation: {tradie.workers_comp_insurer || "Not supplied"}
              {tradie.workers_comp_policy ? ` · ${tradie.workers_comp_policy}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "professionalIndemnity") || tradie.professional_indemnity_policy ? (
            <li>
              Professional indemnity: {tradie.professional_indemnity_insurer || "Not supplied"}
              {tradie.professional_indemnity_policy ? ` · ${tradie.professional_indemnity_policy}` : ""}
            </li>
          ) : null}
        </ul>
        <Link href="/jobs/new?intent=quote" className="btn btn-primary mt-6 w-full">
          <T k="requestQuote" />
        </Link>
        <Link href="/jobs/new?intent=service" className="btn btn-ghost mt-3 w-full">
          <T k="signUpService" />
        </Link>
        <Link href="/jobs/new?intent=contact" className="btn btn-ghost mt-3 w-full">
          <T k="requestContact" />
        </Link>
        {website ? (
          <a href={website} className="btn btn-ghost mt-3 w-full" rel="noreferrer" target="_blank">
            <T k="visitWebsite" />
          </a>
        ) : null}
        {registerLinks.map((link) => (
          <a key={link.href} href={link.href} className="btn btn-ghost mt-3 w-full" rel="noreferrer" target="_blank">
            Cross-check {link.label}
          </a>
        ))}
        <Link href="/legal-identification" className="btn btn-ghost mt-3 w-full">
          Legal identification
        </Link>
        <Link href="/safety" className="btn btn-ghost mt-3 w-full">
          Verification guide
        </Link>
      </aside>
    </div>
  );
}
