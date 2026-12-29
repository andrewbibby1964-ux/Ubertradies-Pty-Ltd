import { PublicJsonLd } from "@/components/PublicJsonLd";
import { T } from "@/components/T";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Referral terms",
  description:
    "Brief Uber Tradies referral terms. Tradie bonus credits have a cap and an activity trigger. Customer and partner invites have no cash or voucher reward.",
  path: "/referral-terms",
});

export default function ReferralTermsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Referral terms", path: "/referral-terms" }]} />
      <h1 className="text-4xl">
        <T k="referralTermsTitle" />
      </h1>
      <p className="muted mt-3 leading-7">
        <T k="referralTermsLead" />
      </p>
      <ul className="mt-6 grid gap-3 leading-7 list-disc pl-5">
        <li>
          <T k="referralBonusNote" />
        </li>
        <li>
          <T k="referralActiveTrigger" />
        </li>
        <li>
          <T k="referralCapNote" />
        </li>
        <li>
          <T k="referralNoReward" />
        </li>
        <li>
          <T k="referralAbuseNote" />
        </li>
      </ul>
    </div>
  );
}
