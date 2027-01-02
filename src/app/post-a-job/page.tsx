import { AudienceLandingView } from "@/components/AudienceLandingView";
import { audienceLandingByPath, audienceLandingJsonLd, audienceLandingMetadata } from "@/lib/audience-landings";
import { localeFromPageSearch } from "@/lib/page-locale";

const landing = audienceLandingByPath("/post-a-job")!;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return audienceLandingMetadata(landing, await localeFromPageSearch(searchParams));
}

export default function PostAJobPage() {
  return <AudienceLandingView landing={landing} jsonLd={audienceLandingJsonLd(landing)} />;
}
