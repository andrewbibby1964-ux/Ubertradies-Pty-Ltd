import { PublicJsonLd } from "@/components/PublicJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Dennis Cue",
  description:
    "Ask Dennis Cue marketplace questions, or draft a job or provider listing. Dennis Cue cannot post, register, pay, or refund.",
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
