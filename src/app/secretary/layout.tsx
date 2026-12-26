import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Dennis Cue",
  description:
    "Ask Dennis Cue, the Uber Tradies AI secretary, marketplace questions or draft a job from a short description. Call Administration on +61 420 112 731. You can ask for her or him.",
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
