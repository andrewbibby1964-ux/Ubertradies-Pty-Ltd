import { PublicJsonLd } from "@/components/PublicJsonLd";
import { RecommendationsBoard } from "@/components/RecommendationsBoard";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Genuine recommendations",
  description:
    "Read genuine recommendations from real Uber Tradies customers, tradies, professionals, and partners, or share your own. Sample testimonials are not published.",
  path: "/recommendations",
});

export default function RecommendationsPage() {
  return (
    <div className="shell py-10 max-w-3xl">
      <PublicJsonLd items={[{ name: "Home", path: "/" }, { name: "Recommendations", path: "/recommendations" }]} />
      <RecommendationsBoard />
    </div>
  );
}
