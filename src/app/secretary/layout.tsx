import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Dennis Cue",
  description:
    "Ask Dennis Cue, the Uber Tradies AI assistant, marketplace questions, draft a job, or draft a provider listing. Dennis Cue is an AI and cannot post, register, pay, or refund. Administration: +61 420 112 731.",
  path: "/secretary",
});

export default function SecretaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Secretary", path: "/secretary" }]} />
      {children}
    </>
  );
}
