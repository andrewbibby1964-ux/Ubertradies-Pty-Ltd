import { PrivacyPolicyBody } from "@/components/PrivacyPolicyBody";
import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How UBERTRADIES PTY LTD handles personal information on the Uber Tradies marketplace. Privacy questions: Administration +61 420 112 731 or admin@ubertradies.org, Enquiries at enquiries@ubertradies.org, or Administration & Operations at operations@ubertradies.org.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Privacy", path: "/privacy" }]} />
      <PrivacyPolicyBody />
    </>
  );
}
