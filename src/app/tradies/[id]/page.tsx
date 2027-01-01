import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityBadge, VerificationBadge } from "@/components/Badges";
import { TrustBadges } from "@/components/TrustBadges";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { TradeLabel } from "@/components/CatalogLabel";
import { BeforeAfterGallery } from "@/components/BeforeAfterGallery";
import { JobPhotoGallery } from "@/components/JobPhotoGallery";
import { ReportAccountForm } from "@/components/ReportAccountForm";
import { ShareUberTradies } from "@/components/ShareUberTradies";
import { sharedCurrencyPlace, tradeName } from "@/lib/constants";
import { credentialsForTrades, needsMedicalRegistration } from "@/lib/credentials";
import { abrLookupUrl, officialRegisterLinks } from "@/lib/legal-identity";
import { formatDate, moneyForRegion, rateRange, stars } from "@/lib/format";
import { publicWebsiteHref } from "@/lib/photos";
import { getTradieById, listReviewsForTradie, listTradiePhotos } from "@/lib/queries";
import { listWorkPairsForTradie } from "@/lib/work-photo-store";
import { formatResponseHours, loadProviderPublicStats, publicRatingVisible } from "@/lib/provider-stats";
import { pageMetadata, truncateDescription } from "@/lib/seo";
import { cleanBusinessName } from "@/lib/validate";
import { ReviewShowcase } from "@/components/ReviewShowcase";
import { customerCanWriteReview, loadShowcase, MIN_PROFILE_REVIEWS, showcaseVisible } from "@/lib/review-showcase";
import { getCurrentUser } from "@/lib/auth";
import { tradieIdFromParam, tradiePublicPath } from "@/lib/tradie-urls";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const tradie = await getTradieById(tradieIdFromParam(id));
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
  const safeName = cleanBusinessName(tradie.business_name, 80) || "Provider";
  return pageMetadata({
    title: safeName,
    description: truncateDescription(
      `${safeName} offers ${trades || "lawful work"} in ${regions || "listed markets"} on Uber Tradies. ${tradie.bio}`,
    ),
    path: tradiePublicPath(tradie.id, safeName),
  });
}

export default async function TradieProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tradie = await getTradieById(tradieIdFromParam(id));
  if (!tradie) notFound();
  const reviews = await listReviewsForTradie(tradie.id);
  const photos = await listTradiePhotos(tradie.id);
  const workPairs = await listWorkPairsForTradie(tradie.id);
  const stats = await loadProviderPublicStats(tradie.id).catch(() => ({
    completedJobs: 0,
    averageResponseHours: null,
    responseSampleCount: 0,
  }));
  const showcase = await loadShowcase(tradie.id, 8).catch(() => ({ reviews: [], reviewCount: 0, ratingAvg: 0 }));
  const viewer = await getCurrentUser();
  const canWriteReview =
    viewer?.role === "customer" ? await customerCanWriteReview(viewer.id, tradie.id).catch(() => false) : false;
  const website = publicWebsiteHref(tradie.website_url);
  const ratePlace = sharedCurrencyPlace(tradie);
  const requirements = credentialsForTrades(tradie.trades);
  const abnLookup = abrLookupUrl(tradie.abn);
  const registerLinks = officialRegisterLinks(tradie.trades);

  return (
    <div className="shell py-10 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: tradie.business_name,
          description: tradie.bio,
          url: `${SITE_URL}${tradiePublicPath(tradie.id, tradie.business_name)}`,
          areaServed: tradie.regions,
        }}
      />
      <PublicJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Find providers", path: "/tradies" },
          { name: tradie.business_name, path: tradiePublicPath(tradie.id, tradie.business_name) },
        ]}
      />
      <article className="card p-6">
        <div className="flex flex-wrap gap-2">
          <VerificationBadge status={tradie.verification_status} />
          <AvailabilityBadge value={tradie.availability} />
          <TrustBadges
            abn={tradie.abn}
            licenceNumber={tradie.licence_number}
            verificationStatus={tradie.verification_status}
            abnChecked={tradie.abn_checked}
            licenceChecked={tradie.licence_checked}
            insuranceChecked={tradie.insurance_checked}
            identityChecked={tradie.identity_checked}
          />
          {tradie.advertised ? (
            <span className="badge badge-ok">
              <T k="advertised" />
            </span>
          ) : null}
          {tradie.subscription_plan === "pro" ? (
            <span className="badge badge-ok">
              <T k="planBadgePro" />
            </span>
          ) : null}
          {tradie.subscription_plan === "business" ? (
            <span className="badge badge-ok">
              <T k="planBadgeBusiness" />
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
            <p className="muted text-sm leading-6">
              <T k="noWebsiteRegistered" />
            </p>
          )}
        </div>
        {website ? (
          <p className="mt-3">
            <a href={website} rel="noreferrer" target="_blank">
              {website}
            </a>
          </p>
        ) : null}
        <h2 className="text-2xl mt-6">
          <T k="about" />
        </h2>
        <p className="mt-3 leading-7">{tradie.bio || <T k="noBio" />}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <dt className="muted">
              <T k="serviceAreas" />
            </dt>
            <dd>{tradie.regions.join(", ")}</dd>
          </div>
          <div>
            <dt className="muted">
              <T k="rates" />
            </dt>
            <dd>
              {ratePlace
                ? `${rateRange(tradie.hourly_rate_min, tradie.hourly_rate_max, ratePlace.region, ratePlace.country)}${
                    Number(tradie.callout_fee) > 0
                      ? ` · call-out or session ${moneyForRegion(tradie.callout_fee, ratePlace.region, ratePlace.country)}`
                      : ""
                  }`
                : <T k="confirmRatesMultiCurrency" />}
            </dd>
          </div>
          {publicRatingVisible(tradie.review_count) ? (
            <div>
              <dt className="muted">
                <T k="rating" />
              </dt>
              <dd>
                {stars(tradie.rating_avg)} · <T k="reviewsCount" vars={{ count: tradie.review_count }} />
              </dd>
            </div>
          ) : null}
          {stats.completedJobs > 0 ? (
            <div>
              <dt className="muted">Completed jobs</dt>
              <dd>{stats.completedJobs}</dd>
            </div>
          ) : null}
          {stats.averageResponseHours != null ? (
            <div>
              <dt className="muted">Average response time</dt>
              <dd>{formatResponseHours(stats.averageResponseHours)}</dd>
            </div>
          ) : null}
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
            <dt className="muted">
              <T k="website" />
            </dt>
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
            <dt className="muted">
              <T k="abnRegistration" />
            </dt>
            <dd>
              {tradie.abn || <T k="notSupplied" />}
              {abnLookup ? (
                <>
                  {" "}
                  ·{" "}
                  <a href={abnLookup} rel="noreferrer" target="_blank">
                    <T k="checkAbnLookup" />
                  </a>
                </>
              ) : null}
            </dd>
          </div>
        </dl>
        <JobPhotoGallery photos={photos} />
        <BeforeAfterGallery pairs={workPairs} />
        <div className="mt-6">
          <ShareUberTradies
            compact
            url={`https://ubertradies.site/tradies/${tradie.id}`}
            text={`${tradie.business_name} on Uber Tradies`}
            subject={`${tradie.business_name} on Uber Tradies`}
          />
        </div>
        <ReportAccountForm tradieId={tradie.id} />
        {showcaseVisible(showcase.reviewCount, MIN_PROFILE_REVIEWS) ? (
          <div className="mt-8">
            <ReviewShowcase
              reviews={showcase.reviews}
              reviewCount={showcase.reviewCount}
              ratingAvg={showcase.ratingAvg}
              canWrite={canWriteReview}
              writeHref="/dashboard"
            />
          </div>
        ) : null}
        <h2 className="text-2xl mt-8">
          <T k="reviews" />
        </h2>
        <div className="mt-3 grid gap-3">
          {reviews.length === 0 ? (
            <p className="muted">
              <T k="noReviews" />
            </p>
          ) : null}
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
        <h2 className="text-2xl">
          <T k="complianceSnapshot" />
        </h2>
        <p className="muted text-sm mt-2 leading-6">
          <T k="complianceSnapshotLead" />
        </p>
        <ul className="mt-4 text-sm grid gap-2">
          <li>
            <T k="legalName" />: {tradie.legal_name || tradie.owner_name || <T k="notSupplied" />}
          </li>
          <li>
            <T k="abnOrRegistration" />: {tradie.abn || <T k="notSupplied" />}
          </li>
          {requirements.some((item) => item.field === "licence") || tradie.licence_number ? (
            <li>
              <T k="licenceOrRegistration" />: {tradie.licence_type || <T k="notSupplied" />}{" "}
              {tradie.licence_number ? `· ${tradie.licence_number}` : ""}
            </li>
          ) : null}
          {needsMedicalRegistration(tradie.trades) ? (
            <li>
              <T k="medicalRegistration" />: {tradie.registration_body || <T k="notSupplied" />}
              {tradie.registration_profession ? ` · ${tradie.registration_profession}` : ""}
              {tradie.registration_number ? ` · ${tradie.registration_number}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "medicareProvider") || tradie.medicare_provider_number ? (
            <li>
              <T k="medicareProviderNumber" />: {tradie.medicare_provider_number || <T k="notSupplied" />}
            </li>
          ) : null}
          <li>
            <T k="publicLiability" />: {tradie.public_liability_insurer || tradie.insurance_provider || <T k="notSupplied" />}
            {tradie.public_liability_policy || tradie.insurance_policy
              ? ` · ${tradie.public_liability_policy || tradie.insurance_policy}`
              : ""}
            {tradie.public_liability_expiry || tradie.insurance_expiry
              ? ` · ${tradie.public_liability_expiry || tradie.insurance_expiry}`
              : ""}
          </li>
          {requirements.some((item) => item.field === "hbcf") || tradie.hbcf_policy ? (
            <li>
              <T k="hbcfResidential" />: {tradie.hbcf_provider || <T k="notSupplied" />}
              {tradie.hbcf_policy ? ` · ${tradie.hbcf_policy}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "qualification") || tradie.qualification_name ? (
            <li>
              <T k="qualification" />: {tradie.qualification_name || <T k="notSupplied" />}
              {tradie.qualification_institution ? ` · ${tradie.qualification_institution}` : ""}
              {tradie.qualification_number ? ` · ${tradie.qualification_number}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "ndisScreening") || tradie.ndis_screening_number ? (
            <li>
              <T k="ndisScreening" />: {tradie.ndis_screening_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "wwcc") || tradie.wwcc_number ? (
            <li>
              <T k="wwcc" />: {tradie.wwcc_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "policeCheck") || tradie.police_check_reference ? (
            <li>
              <T k="policeCheck" />: {tradie.police_check_reference || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "whiteCard") || tradie.white_card_number ? (
            <li>
              <T k="whiteCard" />: {tradie.white_card_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "arcLicence") || tradie.arc_licence_number ? (
            <li>
              <T k="arcLicence" />: {tradie.arc_licence_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "practisingCertificate") || tradie.practising_certificate_number ? (
            <li>
              <T k="practisingCertificate" />: {tradie.practising_certificate_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "tpbRegistration") || tradie.tpb_registration_number ? (
            <li>
              <T k="tpbRegistration" />: {tradie.tpb_registration_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "afsl") || tradie.afsl_number ? (
            <li>
              <T k="afslLicence" />: {tradie.afsl_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "creditLicence") || tradie.credit_licence_number ? (
            <li>
              <T k="creditLicence" />: {tradie.credit_licence_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "rtoNumber") || tradie.rto_number ? (
            <li>
              <T k="rtoNumber" />: {tradie.rto_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "trainerCredential") || tradie.trainer_credential_name ? (
            <li>
              <T k="trainerCredential" />: {tradie.trainer_credential_name || <T k="notSupplied" />}
              {tradie.trainer_credential_number ? ` · ${tradie.trainer_credential_number}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "trainingScope") || tradie.training_scope ? (
            <li>
              <T k="trainingScope" />: {tradie.training_scope || <T k="notSupplied" />}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "foodRegistration") || tradie.food_registration_number ? (
            <li>
              <T k="foodRegistration" />: {tradie.food_registration_number || <T k="notSupplied" />}
            </li>
          ) : null}
          {tradie.workers_comp_insurer || tradie.workers_comp_policy ? (
            <li>
              <T k="workersComp" />: {tradie.workers_comp_insurer || <T k="notSupplied" />}
              {tradie.workers_comp_policy ? ` · ${tradie.workers_comp_policy}` : ""}
            </li>
          ) : null}
          {requirements.some((item) => item.field === "professionalIndemnity") || tradie.professional_indemnity_policy ? (
            <li>
              <T k="professionalIndemnity" />: {tradie.professional_indemnity_insurer || <T k="notSupplied" />}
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
            <T k="crossCheck" vars={{ label: link.label }} />
          </a>
        ))}
        <Link href="/legal-identification" className="btn btn-ghost mt-3 w-full">
          <T k="footerLegalId" />
        </Link>
        <Link href="/safety" className="btn btn-ghost mt-3 w-full">
          <T k="verificationGuide" />
        </Link>
      </aside>
    </div>
  );
}
