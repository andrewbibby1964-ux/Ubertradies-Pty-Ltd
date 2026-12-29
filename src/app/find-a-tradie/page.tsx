import { AudienceLandingView } from "@/components/AudienceLandingView";
import { audienceLandingByPath, audienceLandingJsonLd, audienceLandingMetadata } from "@/lib/audience-landings";
import { localeFromPageSearch } from "@/lib/page-locale";

const landing = audienceLandingByPath("/find-a-tradie")!;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return audienceLandingMetadata(landing, await localeFromPageSearch(searchParams));
}

export default function FindATradiePage() {
  return <AudienceLandingView landing={landing} jsonLd={audienceLandingJsonLd(landing)} />;
}
